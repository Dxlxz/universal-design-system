# Postgres full-text search (FTS)

**Purpose:** Ship **good-enough search** with **Postgres FTS** (`tsvector` / `tsquery`) before adopting an external engine — ranked results, indexes, and honest limits.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-search-2026.md`](../../research/top-search-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Indexed FTS for titles/bodies in Postgres | `LIKE '%foo%'` as the long-term plan |
| Stable ranking + pagination | Elasticsearch on day one for a small catalog |
| Clear upgrade path to Meilisearch/Typesense | Dual-write search with no owner |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Admin tables, docs < ~medium scale, one language | **Postgres FTS** ⭐ |
| Typo tolerance, facets, instant search UX | **Meilisearch** ([pipeline](./meilisearch-index-pipeline.md)) |
| Multi-tenant huge corpora, relevance tuning team | Dedicated search engine |

**Do not use:** unindexed `ILIKE` on hot paths; storing only HTML without a text extraction path.

---

## Prerequisites

- Postgres 14+ recommended.
- Columns to search identified; language/config chosen (`english` or `simple`).
- API authz filters **always** applied with search (tenant isolation).

---

## Architecture sketch

```text
documents(title, body, org_id)
    → generated tsvector column / trigger
    → GIN index
API q=  → plainto_tsquery / websearch_to_tsquery
    → WHERE org_id = $1 AND vector @@ query
    → ORDER BY rank DESC, id
```

---

## Step-by-step

### 1. Schema with generated tsvector

```sql
-- sketch
ALTER TABLE documents
  ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(body, '')), 'B')
  ) STORED;

CREATE INDEX documents_search_gin ON documents USING GIN (search_vector);
CREATE INDEX documents_org_id ON documents (org_id);
```

For older patterns: maintain `search_vector` via trigger on INSERT/UPDATE.

### 2. Query API

```ts
// sketch
const q = websearchQuery; // user string
const rows = await db.$queryRaw`
  SELECT id, title,
         ts_rank(search_vector, websearch_to_tsquery('english', ${q})) AS rank
  FROM documents
  WHERE org_id = ${orgId}
    AND search_vector @@ websearch_to_tsquery('english', ${q})
  ORDER BY rank DESC, id
  LIMIT ${limit} OFFSET ${offset}
`;
```

- Prefer `websearch_to_tsquery` for user-facing syntax.  
- Prefer `plainto_tsquery` if you want to ignore operators.

### 3. Ranking weights

| Weight | Typical |
|--------|---------|
| A | title, name |
| B | summary |
| C/D | body, comments |

Tune with `setweight`; re-index means rewrite generated column / update rows.

### 4. Prefix / autocomplete (light)

```sql
-- simple prefix with pg_trgm for typeahead (optional companion)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX documents_title_trgm ON documents USING GIN (title gin_trgm_ops);
```

Use trigram for short autocomplete; FTS for multi-word search. Don’t confuse the two.

### 5. Multi-language

- One `regconfig` per row if mixed languages (`language` column).  
- Or separate vectors — keep it simple early (one config).

### 6. Security & tenancy

```sql
-- always AND org_id / rbac in the same query
WHERE org_id = $1 AND search_vector @@ ...
```

Never run global FTS then filter in app memory.

### 7. When to graduate

| Signal | Action |
|--------|--------|
| Need typos / ranking UX polish | Meilisearch/Typesense |
| Facets + instant search | External engine |
| Heavy write + complex analyzers | External engine |
| FTS still fine | Stay — less ops |

Index pipeline for external: [meilisearch-index-pipeline](./meilisearch-index-pipeline.md).

---

## Performance notes

- GIN index size grows with corpus — monitor.  
- Avoid leading-wildcard LIKE.  
- Paginate with keyset when deep pages matter (`(rank, id) < ...`).  
- Highlighting: `ts_headline` sparingly (CPU).

---

## Security notes

| Rule | Why |
|------|-----|
| Tenant predicates on every search | Cross-org leak |
| Limit query length | Pathological inputs |
| Rate-limit search endpoints | Abuse / CPU |
| Don’t search secret columns | Tokens in FTS index |

---

## Verify

- [ ] `EXPLAIN` shows GIN/Bitmap index usage.
- [ ] Org isolation tested with two tenants.
- [ ] Empty query handled (no full table dump).
- [ ] Pagination stable.
- [ ] Write path keeps vector updated (generated column preferred).

```sql
EXPLAIN ANALYZE
SELECT id FROM documents
WHERE org_id = '...' AND search_vector @@ websearch_to_tsquery('english', 'invoice unpaid');
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`meilisearch-index-pipeline.md`](./meilisearch-index-pipeline.md) | Next step engine |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Protect search API |
| [`otel-api-instrumentation.md`](./otel-api-instrumentation.md) | Slow query traces |

---

## Decision block template

```text
Decision: Default product search = Postgres FTS + GIN; upgrade when typo/facet needs appear
Rejected: LIKE %q% on hot paths; dual unowned search indexes
```
