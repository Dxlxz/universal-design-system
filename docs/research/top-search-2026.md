# Top search engines & libraries (2026 research)

**Purpose:** Pick **full-text / faceted / typo-tolerant search** for products using UDS — when SQL `LIKE` dies, and when *not* to buy a second search stack.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Search results need **loading / empty / error** (UDS). Highlight with tokens, not random yellow hex. Facets are chrome — style with `@uds/react`, not Algolia InstantSearch default skins as product brand.  
**NDOS path:** Postgres FTS first for domain data; promote to Typesense/Meilisearch when relevance UX or volume demands it.

Sources: Postgres FTS / `tsvector` docs, Meilisearch vs Typesense vs Algolia 2025–2026 comparisons, OpenSearch/Elastic licensing notes, Orama/Pagefind static-search guides, pgvector hybrid-search patterns.

---

## When you actually need search

| Symptom | Prefer |
|---------|--------|
| Admin table filter on few columns | SQL `WHERE` + indexes |
| Simple product catalog, one language, low volume | **Postgres FTS** |
| Typo tolerance, ranking UX, facets, “as you type” | Dedicated search (Meili / Typesense / Algolia) |
| Logs / observability / security analytics | Elasticsearch / OpenSearch (ops domain) |
| Static docs / marketing site | **Pagefind** (or Orama static) |
| “Find similar meaning” / RAG | **Vector** (pgvector / dedicated) — *not* a FTS replacement alone |

**Rule:** One primary search path for product UX. Don’t run Algolia + Meilisearch + ES for the same user-facing index.

---

## Top search options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **Postgres FTS** (`tsvector` / `tsquery`, optional `pg_trgm`) | In-DB full-text | Domain data already in PG; cost control | ⭐ **Default until proven insufficient** |
| **2** | **[Meilisearch](https://www.meilisearch.com)** | OSS search engine | Fast typo-tolerant product search; self-host or cloud | ⭐ **Default dedicated OSS** |
| **3** | **[Typesense](https://typesense.org)** (+ Cloud) | OSS search engine | Facets, geo, multi-tenant SaaS search | ⭐ **Strong alt / Cloud default** |
| **4** | **[Algolia](https://www.algolia.com)** | Hosted search SaaS | Instant UX, merchandising, low ops | ⭐ Speed/ops; watch cost + UI kit |
| **5** | **Elasticsearch / [OpenSearch](https://opensearch.org)** | Search + analytics platform | Logs, complex aggregations, enterprise search | Ops / analytics; heavy for simple apps |
| **6** | **[Orama](https://orama.com)** | In-process / edge search | Small–mid corpora in JS/TS; offline/edge | ⭐ Edge / embed when index fits |
| **7** | **[Pagefind](https://pagefind.app)** | Static site search | Docs, blogs, marketing SSG | ⭐ Docs sites |
| **8** | **[Sonic](https://github.com/valeriansaliou/sonic)** | Lightweight inverted index | Simple keyword search, low resource | Niche lean self-host |
| **9** | **Typesense Cloud / Meilisearch Cloud** | Managed OSS engines | Same API as OSS, less ops | ⭐ When team won’t run search nodes |
| **10** | **Vector search** (`pgvector`, etc.) | Semantic / hybrid | RAG, “similar items,” embeddings | ⭐ Companion to FTS, not default alone |

**Honorable:** ZincSearch/Quickwit (logs-ish), Typesense vs Meili bake-offs, Lucene/Solr (legacy enterprise), Redis Search / RediSearch (if Redis is already SO), ParadeDB / specialized PG search extensions, Elasticsearch Serverless, Typesense + Algolia migration guides.

---

## Comparison matrix

| Engine | Typo / ranking UX | Self-host | Ops burden | Cost curve | Facets / geo | Debt if misused |
|--------|-------------------|-----------|------------|------------|--------------|-----------------|
| **Postgres FTS** | Good enough (tunable) | N/A (your DB) | Low extra | DB CPU/disk | Limited vs engines | High if you never re-evaluate UX |
| **Meilisearch** | **Excellent** product UX | Yes | Med | Infra or cloud $ | Strong | Dual index + PG without sync plan |
| **Typesense** | **Excellent** | Yes | Med | Infra or Cloud $ | **Strong** (geo etc.) | Same dual-write debt |
| **Algolia** | Best-in-class polish | No | **Lowest** | Can spike with records/ops | Excellent | Vendor + InstantSearch skin dual-UI |
| **ES / OpenSearch** | Powerful, complex | Yes | **High** | Infra / license / cloud | Excellent (agg) | Using for tiny product search |
| **Orama** | Good for size | In-app | Low | Free (memory) | Varies | Huge corpus in browser RAM |
| **Pagefind** | Good for docs | Build-time | Low | Free | Limited | Dynamic app data |
| **Sonic** | Keyword-lean | Yes | Low–Med | Cheap infra | Limited | Expecting Algolia-class ranking |
| **Managed Meili/Typesense** | Same as OSS | No | Low | Subscription | Same as OSS | Lock on cloud tier only |
| **pgvector / vectors** | Semantic, not lexical | Yes (PG) | Med | Embed + storage | N/A alone | Vector-only for exact SKU search |

---

## Deep dives

### 1. Postgres FTS ⭐ default in-DB

| | |
|--|--|
| **What** | `tsvector` columns, GIN indexes, `ts_rank` / `websearch_to_tsquery`; often + `pg_trgm` for fuzzy |
| **Pros** | No second system; transactional consistency; free with PG you already run |
| **Cons** | Typo UX and “instant search” polish lag dedicated engines; multi-language analyzers need care |
| **Debt** | **Low** until product search is a differentiator |
| **Choose when** | CRUD app, admin search, moderate catalog, one primary language |
| **Avoid when** | Marketing demands Algolia-class as-you-type + merchandising day one |
| **Pair with** | Proper indexes; maybe materialized rank; promote later without rewriting product tables |

**Pattern:** Store searchable text denormalized; index `to_tsvector('english', …)`; expose ranked results via tRPC/REST; UI debounce 150–300ms.

---

### 2. Meilisearch ⭐ default dedicated OSS

| | |
|--|--|
| **What** | Typo-tolerant, relevant-by-default search engine; REST API; self-host or cloud |
| **Pros** | Excellent DX; fast; great for product/catalog/docs app search |
| **Cons** | Second data store — you must sync from PG/source |
| **Debt** | **Med** if sync is ad-hoc (cron-only, no delete propagation) |
| **Choose when** | User-facing search quality matters; team can run Docker/K8s or pay cloud |
| **UI** | Build search box + results with UDS; optional Instant-style libs only as headless |

---

### 3. Typesense ⭐ strong OSS / SaaS alt

| | |
|--|--|
| **What** | OSS search with strong facets, geo, sorting; **Typesense Cloud** for managed |
| **Pros** | Predictable relevance knobs; good multi-tenant patterns; Cloud reduces ops |
| **Cons** | Same dual-write/sync obligations as Meili |
| **Debt** | **Med** without a clear indexing pipeline |
| **Choose when** | Faceted e-commerce/admin; geo search; prefer Typesense Cloud SLAs |
| **vs Meili** | Bake-off on *your* corpus — both are ⭐-tier; pick one, not both |

---

### 4. Algolia ⭐ hosted polish

| | |
|--|--|
| **What** | Fully managed search + merchandising + analytics |
| **Pros** | Fastest path to excellent UX; minimal ops; mature React integrations |
| **Cons** | Pricing scales with records & search operations; InstantSearch **look** ≠ UDS |
| **Debt** | **Med–High** vendor + temptation to ship vendor chrome |
| **Choose when** | Search is core revenue UX and eng time > SaaS cost |
| **UDS tip** | Use API/client headless; style hits, facets, empty states with `@uds/react` |

---

### 5. Elasticsearch / OpenSearch

| | |
|--|--|
| **What** | Distributed search & analytics (Lucene family). OpenSearch = AWS-led OSS fork path |
| **Pros** | Aggregations, logs, security analytics, complex enterprise retrieval |
| **Cons** | Ops weight, cluster expertise, easy overkill for product typeahead |
| **Debt** | **High** if adopted “because Netflix” for a 10k-row catalog |
| **Choose when** | Observability stack, large multi-index enterprise search, existing ES skills |
| **Avoid when** | MVP SaaS product search — prefer Meili/Typesense/PG |

---

### 6. Orama ⭐ in-process / edge

| | |
|--|--|
| **What** | JS/TS search that can run in Node, browser, edge — index in process |
| **Pros** | No separate server for small corpora; great offline/docs/edge cases |
| **Cons** | Memory/size limits; not a cluster for huge catalogs |
| **Debt** | **Low** at right scale; **High** if forced past size |
| **Choose when** | Edge functions, client-side help center, moderate document sets |

---

### 7. Pagefind ⭐ static docs

| | |
|--|--|
| **What** | Fully static search index generated at build for static sites |
| **Pros** | Zero runtime search server; perfect for docs/marketing |
| **Cons** | Not for per-user dynamic app data |
| **Debt** | **Low** |
| **Choose when** | Astro/Next static docs, design-system documentation sites |
| **UDS** | Style Pagefind UI shell to tokens or replace chrome entirely |

---

### 8. Sonic

| | |
|--|--|
| **What** | Fast, schema-light inverted index (Rust); push/query protocol |
| **Pros** | Tiny resource footprint; simple keyword use cases |
| **Cons** | Fewer “product search” features than Meili/Typesense |
| **Debt** | **Med** if you outgrow and must re-platform |
| **Choose when** | Constrained VPS, simple autocomplete, you control indexing carefully |

---

### 9. Typesense Cloud / Meilisearch Cloud ⭐ managed OSS APIs

| | |
|--|--|
| **What** | Vendor-hosted Meilisearch or Typesense-compatible operations |
| **Pros** | Keep engine API familiarity without cluster babysitting |
| **Cons** | Monthly cost; still need index sync from source of truth |
| **Debt** | **Low–Med** (portable API vs pure Algolia lock-in often better) |
| **Choose when** | Team wants Meili/Typesense features without SRE for search |

---

### 10. Vector search note (pgvector & friends) ⭐ hybrid companion

| | |
|--|--|
| **What** | Embedding similarity (`pgvector`, dedicated vector DBs) for semantic match |
| **Pros** | “Meaning” search, RAG retrieval, similar-item recommendations |
| **Cons** | Bad at exact SKUs, filters alone, or typo-fixed lexical match without hybrid |
| **Debt** | **Med** if embeddings become unversioned tribal knowledge |
| **Choose when** | Semantic discovery, AI features, hybrid rank (keyword + vector) |
| **Pattern** | **Hybrid:** FTS or Meili/Typesense for lexical + pgvector for semantic; merge/rerank in app |
| **Avoid** | Replacing all product search with vectors only |

**UDS:** AI “search” still needs empty (“no similar results”), loading embeddings, and clear non-color-only status if retrieval fails.

---

## Indexing & sync hard rules

| Rule | Detail |
|------|--------|
| **Source of truth** | Your DB (usually Postgres) owns records; search is a projection |
| **Sync path** | Outbox / queue / CDC preferred over nightly-only for user-facing search |
| **Deletes** | Propagate deletes/tombstones — stale hits are trust debt |
| **Idempotent upserts** | Same document id re-index safely |
| **Schema version** | Version index fields; plan reindex |
| **PII** | Don’t index secrets; respect tenant isolation in filters |
| **One writer path** | Avoid five services each pushing partial docs |

---

## Search UI + UDS

| Concern | Guidance |
|---------|----------|
| **Debounce** | ~150–300ms for typeahead (motion tier: chrome) |
| **States** | Loading skeleton, empty query hint, zero results, error retry |
| **Highlight** | Semantic token (e.g. muted mark), not random brand gradient |
| **Facets** | Checkbox/chip patterns from UDS — not vendor InstantSearch theme |
| **Keyboard** | Arrow/enter/escape for command-palette style |
| **A11y** | `role="search"`, live regions for result count, focus management |
| **Status** | Never color-alone for “indexed / failed sync” admin views |

---

## Decision tree

```text
Static docs / marketing site only?
  → Pagefind (or Orama at build)

Data already in Postgres, search is “good enough” admin/catalog?
  → Postgres FTS (+ pg_trgm if fuzzy)

User-facing typo-tolerant product search, self-host OK?
  → Meilisearch OR Typesense (pick one via bake-off)

Want managed, OSS-shaped API?
  → Typesense Cloud or Meilisearch Cloud

Search is revenue-critical merchandising + zero ops appetite?
  → Algolia (headless UI + UDS chrome)

Logs / SIEM / heavy aggregations?
  → OpenSearch or Elasticsearch (separate from product typeahead if possible)

Small corpus at edge / offline?
  → Orama

Tiny keyword box, minimal features, tight RAM?
  → Sonic (or stay on PG)

Semantic / RAG / similar items?
  → pgvector (or vector service) + keep lexical search for exact match
  → hybrid rank when both matter

Tempted by Algolia + Meili + ES for one app?
  → No — one product search + optional analytics ES
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Postgres FTS now; Typesense when typeahead/facets outgrow PG |
| **Domain** | Stack |
| **Why** | No second system until search UX is a product requirement; Typesense portable if promoted |
| **Rejected** | Elasticsearch day-one for catalog — ops debt without analytics need |
| **Debt risk** | Low (PG); Med when adding Typesense without outbox sync |
| **Source** | docs/research/top-search-2026.md |
```

---

## Recommended stacks with UDS

| App shape | Search pick |
|-----------|-------------|
| **CRUD SaaS / admin** | **Postgres FTS** |
| **Product catalog / in-app help** | **Meilisearch** or **Typesense** (+ Cloud if no ops) |
| **Docs site** | **Pagefind** |
| **Edge / offline knowledge** | **Orama** |
| **Merchandised e-commerce search** | **Algolia** or Typesense Cloud |
| **AI assistant retrieval** | **pgvector** hybrid with FTS/engine |
| **Observability** | **OpenSearch/ES** (not your product search UI) |

| Layer | Pick |
|-------|------|
| **API** | tRPC/REST search endpoint wrapping engine |
| **Client** | TanStack Query + debounced input |
| **UI** | UDS Input, List, Empty, Skeleton — headless hits |
| **Sync** | Queue/outbox from PG writes |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Start with Postgres FTS when data is in PG | `LIKE '%term%'` on large unindexed tables in prod |
| One dedicated engine if you leave PG | Algolia + Meilisearch dual for same index |
| Headless search UI + UDS | Ship InstantSearch default skin as brand |
| Sync deletes and tenant filters | Stale cross-tenant hits |
| Hybrid lexical + vector when AI search ships | Vectors alone for SKU/exact match |
| Empty + loading + error for every query | Spinner-less hung search box |

---

## Anti-patterns (hidden debt)

| Pattern | Why it hurts |
|---------|--------------|
| Nightly full reindex only | Hours of wrong results after edits |
| Search as source of truth | Diverges from business DB |
| Unbounded prefix queries | Cost bombs on Algolia/ES |
| Indexing secrets / raw tokens | Security incident class |
| Custom ranking with no eval set | Relevance “feels worse” forever |
| ES cluster for 5k docs | On-call for no benefit |

---

## References

- PostgreSQL full-text search documentation (`tsvector`, ranking, GIN)  
- Meilisearch vs Typesense vs Algolia comparison roundups 2025–2026  
- OpenSearch vs Elasticsearch licensing/ops notes  
- Orama / Pagefind project docs (static & in-process search)  
- Sonic GitHub / lightweight search discussions  
- pgvector + hybrid search (lexical + embedding) patterns  
- Algolia InstantSearch headless guidance (style your own UI)  

**Last research pass:** 2026-07-17
