# Meilisearch index pipeline

**Purpose:** Keep a **Meilisearch** index in sync with Postgres via **events/outbox + workers**, with bulk reindex, tenant filters, and no dual-SSOT chaos.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-search-2026.md`](../../research/top-search-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md)  
**Before you need this:** [`search-postgres-fts.md`](./search-postgres-fts.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Near-real-time index updates from domain writes | Synchronous Meili write inside every request without retry story |
| Full reindex job that is safe to re-run | Manual dashboard-only index as SSOT |
| Search API enforces **tenant filters** | Trusting only the client’s filter string |
| One search engine | Meili + Typesense + Algolia for the same documents |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Instant search, typos, facets | **Meilisearch** ⭐ (or Typesense — pick one) |
| Small admin search | Postgres FTS first |
| Hosted Algolia budget/DX | Algolia — different ops; same **pipeline shape** |

**Do not use:** writing index only from a nightly job with no incremental path when UX needs freshness.

---

## Prerequisites

- Meilisearch instance (Docker local / cloud).
- `MEILI_HOST`, `MEILI_API_KEY` (admin key server-only; search-only key if browser-direct — prefer server proxy).
- Outbox or queue ([outbox-pattern](./outbox-pattern.md), [bullmq-workers](./bullmq-workers.md)).
- Document mapper: DB row → search document.

---

## Architecture sketch

```text
DB write  → outbox event document.upsert / document.delete
          → worker loads row → meili index.addDocuments / deleteDocument
API search → server builds filter org_id = X → meili.search
Nightly/manual → reindex job streams all rows
```

```text
Postgres = system of record
Meilisearch = derived index (rebuildable)
```

---

## Step-by-step

### 1. Index settings

```ts
// sketch — run on deploy / migration job
await meili.index("documents").updateSettings({
  searchableAttributes: ["title", "body", "tags"],
  filterableAttributes: ["orgId", "status", "updatedAt"],
  sortableAttributes: ["updatedAt"],
  displayedAttributes: ["id", "title", "status", "updatedAt", "orgId"],
});
```

Primary key: stable `id` (string).

### 2. Document shape

```ts
type DocumentDoc = {
  id: string;
  orgId: string;
  title: string;
  body: string;
  status: string;
  tags: string[];
  updatedAt: number; // unix ms for sorting
};
```

Strip HTML to text before index; don’t index secrets.

### 3. Incremental upsert job

```ts
// sketch
async function upsertDocument(documentId: string) {
  const row = await db.document.findUnique({ where: { id: documentId } });
  if (!row || row.deletedAt) {
    await meili.index("documents").deleteDocument(documentId);
    return;
  }
  await meili.index("documents").addDocuments([toDoc(row)]);
}
```

Enqueue on create/update/delete via outbox event `document.changed`.

### 4. Task waiting (optional)

Meili is async; for admin “reindex finished” UX:

```ts
const task = await index.addDocuments(batch);
await meili.waitForTask(task.taskUid, { timeout: 60_000 });
```

High-volume path: fire-and-forget + monitor task failures.

### 5. Full reindex

```ts
// sketch
async function reindexAll(orgId?: string) {
  // optional: index.swap or reindex into documents_v2 then swap
  for await (const batch of streamDocuments(orgId, 500)) {
    await meili.index("documents").addDocuments(batch.map(toDoc));
  }
}
```

- Run as admin job ([admin-export-job](./admin-export-job.md) pattern for status UI).  
- Prefer **zero-downtime**: build `documents_new` → swap.

### 6. Search API (server-side filters)

```ts
// sketch
async function searchDocuments(orgId: string, q: string) {
  return meili.index("documents").search(q, {
    filter: `orgId = "${orgId}"`,
    limit: 20,
  });
}
```

**Never** accept raw `filter` from the client without allowlisting. Build filters on the server from auth context.

### 7. Browser vs proxy

| Approach | When |
|----------|------|
| Server proxy ⭐ | Default — hide admin key, enforce tenant |
| Tenant search key | Advanced; still scope keys carefully |

### 8. Backfill & lag monitoring

- Metric: outbox unpublished age for `document.changed`.  
- Metric: Meili task failure rate.  
- Spot-check: sample DB id must appear in index.

---

## Security notes

| Rule | Why |
|------|-----|
| Admin API key server-only | Full index wipe/export |
| Server-side tenant filter | Cross-org search |
| Don’t index tokens / private notes by mistake | Leak via search hit |
| Network-restrict Meili | Open instance risk |
| Separate prod/staging indexes | Data bleed |

---

## Verify

- [ ] Create/update/delete reflects in search within SLO.
- [ ] Reindex rebuilds from Postgres alone (delete Meili data → reindex works).
- [ ] Tenant A cannot see B’s hits.
- [ ] HTML stripped; secrets not searchable.
- [ ] Only one engine receives product search traffic.

```bash
docker run -p 7700:7700 getmeili/meilisearch:latest
pnpm tsx scripts/meili-reindex.ts
curl "$MEILI_HOST/indexes/documents/search" ...
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`search-postgres-fts.md`](./search-postgres-fts.md) | Simpler default |
| [`outbox-pattern.md`](./outbox-pattern.md) | Reliable index events |
| [`bullmq-workers.md`](./bullmq-workers.md) | Worker |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Search abuse |

---

## Decision block template

```text
Decision: Instant search = Meilisearch derived index; Postgres SSOT; server-side tenant filters
Rejected: client-supplied filters; dual engines; index as only copy of data
```
