# Database features matrix (2026)

**Purpose:** Compare **what each major store is good at** so agents pick **one primary OLTP** and optional specialists — not “Mongo because JSON.”  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`../../research/top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`../research/data-layer-2026.md`](../research/data-layer-2026.md) · [`../../research/top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`../../research/top-search-2026.md`](../../research/top-search-2026.md) · [`../../research/top-vector-db-rag-infra-2026.md`](../../research/top-vector-db-rag-infra-2026.md)

**UDS rule:** UI never talks to DB drivers. API/tRPC only. Loading/empty/error on the client.

---

## Default stack

| Role | Pick |
|------|------|
| **Primary OLTP** | **PostgreSQL** ⭐ (Neon / Supabase / RDS / self-host) |
| **Access (TS)** | **Drizzle** ⭐ or **Prisma** ⭐ — **one** |
| **Cache / queue / rate limit** | **Redis** / Upstash ⭐ |
| **Search (start)** | **Postgres FTS** → Meilisearch/Typesense when UX needs it |
| **Vectors / RAG** | **pgvector** first ⭐ |
| **Analytics OLAP** | ClickHouse / warehouse — **not** primary app DB |

---

## Features of each store (cheat sheet)

### PostgreSQL ⭐ default product DB

| Feature | Support | Notes |
|---------|---------|-------|
| Relational model + SQL | Excellent | Joins, constraints, views |
| ACID transactions | Excellent | Default isolation; use short txns |
| JSON / JSONB | Excellent | Index with GIN; don’t replace schema entirely |
| Full-text search | Good | `tsvector` / GIN; fine until product search UX outgrows it |
| Arrays / ranges / enums | Excellent | Handy domain types |
| Partial / expression indexes | Excellent | Perf for filtered lists |
| Row Level Security (RLS) | Excellent | Multi-tenant patterns |
| Extensions | Excellent | **pgvector**, PostGIS, pg_trgm, citext… |
| CTEs / window functions | Excellent | Reporting without ETL |
| Listen/notify | Basic | Prefer Redis/SSE for product realtime |
| Horizontal write scale | Hard | Read replicas OK; sharding is a project |
| Serverless | Via Neon/Supabase/etc. | Need **pooler** |

**Use for:** Almost all product OLTP.  
**Avoid as:** Sole analytics warehouse for huge events (use OLAP).

---

### SQLite / libSQL / Turso

| Feature | Support | Notes |
|---------|---------|-------|
| Embedded file DB | Excellent | Zero ops local |
| SQL + transactions | Strong | Single-writer classic model |
| Concurrent writers | Limited | Not multi-node OLTP |
| Server deploy | Edge/local-first | Turso/libSQL for edge replicas |
| JSON | Good enough | Weaker ecosystem than PG |
| Extensions | Limited vs PG | |

**Use for:** Tests, CLI, local-first, single-tenant edge.  
**Avoid for:** Multi-writer multi-tenant SaaS primary.

---

### MySQL / MariaDB

| Feature | Support | Notes |
|---------|---------|-------|
| Relational SQL | Excellent | Mature |
| JSON | Good | Less ergonomic than PG JSONB historically |
| Transactions | Excellent | InnoDB |
| FTS | Built-in | Different from PG |
| Serverless | PlanetScale / managed | Vitess path for scale |
| Windows enterprise shops | Common | Legacy gravity |

**Use for:** Existing MySQL shops.  
**Greenfield UDS default:** Prefer Postgres unless org-locked.

---

### MongoDB

| Feature | Support | Notes |
|---------|---------|-------|
| Document model | Excellent | Flexible nested docs |
| Multi-doc transactions | Yes (with care) | Not free |
| Joins | `$lookup` | Awkward vs SQL |
| Flexible schema | Double-edged | Drift without discipline |
| Change streams | Good | Event-ish |
| Horizontal scale | Strong story | Ops knowledge required |

**Use for:** Document-native domains (CMS-like trees, highly variable payloads).  
**Avoid:** “We hate migrations” as the only reason — you’ll reinvent joins.

---

### Redis (and Redis-compatible)

| Feature | Support | Notes |
|---------|---------|-------|
| KV + data structures | Excellent | Strings, hashes, sets, streams, ZSET |
| Durability as SoR | Weak / optional | AOF/RDB ≠ product source of truth |
| Latency | Excellent | Microseconds–ms |
| Pub/sub / streams | Good | Realtime glue; not full Kafka |
| Queues | Via lists/streams + BullMQ | ⭐ job backend |
| Rate limiting | Excellent | Token bucket patterns |
| Sessions | Common | Or encrypted cookies + server session store |

**Use for:** Cache, sessions, rate limits, queues, locks.  
**Never:** Sole system of record for money/users without a real DB.

---

### Neon (serverless Postgres)

| Feature | Support | Notes |
|---------|---------|-------|
| Postgres wire compat | Full | Real Postgres |
| Scale to zero / branching | Excellent | Preview DBs per PR |
| Pooling | Built-in story | Still design connections carefully |
| Cold start | Exists | Warm sensitive paths |

**Use for:** Modern hosted PG + branch previews.  
**Same features as Postgres** + platform DX.

---

### Supabase (Postgres platform)

| Feature | Support | Notes |
|---------|---------|-------|
| Postgres | Full | Primary store |
| Auth / storage / realtime | Platform | Great if you adopt the stack |
| RLS | First-class DX | Aligns with multi-tenant guides |
| Vendor coupling | Real | Auth/storage choices stick |

**Use for:** Fast product with PG + auth + storage.  
**Avoid:** Using only as “random PG host” while fighting the platform model.

---

### ClickHouse (and OLAP peers)

| Feature | Support | Notes |
|---------|---------|-------|
| Analytical queries | Excellent | Columns, compression |
| High ingest | Excellent | Events, logs, metrics |
| Point OLTP updates | Poor fit | Not your user-row store |
| Joins / mutations | Different model | Design for append-ish analytics |

**Use for:** Product analytics, large event history.  
**Avoid:** Primary SaaS OLTP.

---

### DynamoDB / Firestore (specialists)

| Store | Strength | Weakness |
|-------|----------|----------|
| **DynamoDB** | AWS scale, single-table design | Access patterns must be known; hard ad-hoc query |
| **Firestore** | Mobile/realtime DX | Query limits; vendor model |

**Use when:** Platform/access-pattern fit is real.  
**Not** default for generic UDS CRUD apps.

---

### Vector (pgvector vs specialist)

| Option | Strength | When |
|--------|----------|------|
| **pgvector** ⭐ | One DB ops; good enough early RAG | Most products start here |
| **Pinecone / Qdrant / Weaviate** | Scale, filters, ANN ops | Search-heavy RAG at scale |

---

## Feature matrix (at a glance)

| Capability | PG | SQLite | MySQL | Mongo | Redis | ClickHouse |
|------------|----|--------|-------|-------|-------|------------|
| Primary OLTP SaaS | ⭐ | — | OK | Maybe | ❌ | ❌ |
| Strong multi-row ACID | ⭐ | ⭐* | ⭐ | Care | — | — |
| Flexible documents | JSONB | Limited | JSON | ⭐ | — | — |
| Ad-hoc SQL reporting | ⭐ | OK | ⭐ | Weak | ❌ | ⭐ analytics |
| Full-text built-in | Good | Limited | Good | Text idx | — | Different |
| Cache / TTL | — | — | — | — | ⭐ | — |
| Job queue backend | SKIP LOCKED | — | — | — | ⭐ | — |
| Vector search | pgvector | — | — | Atlas etc. | modules | — |
| Multi-tenant RLS | ⭐ | — | App-level | App-level | — | — |
| Horizontal write scale | Hard | No | Vitess/etc. | Stronger | Cluster | Shards |

\*SQLite: excellent single-writer local ACID; not multi-node writers.

---

## ORM / access layer features (TS)

| Feature | Prisma | Drizzle | Kysely | Raw driver |
|---------|--------|--------|--------|------------|
| Schema-as-code | ⭐ Prisma schema | ⭐ TS schema | External | Manual |
| Migrations | ⭐ Excellent | Strong | Plugins/external | Manual |
| SQL feel | Abstract | ⭐ Close to SQL | ⭐ QB | Full |
| Edge/serverless DX | Good + adapters | ⭐ Excellent | Good | DIY |
| Relation API | ⭐ Rich | Good | Manual joins | Manual |
| Footgun | N+1, magic | DIY conventions | Verbose | Injection/strings |

**Rule:** One of Prisma **or** Drizzle for the app — not both.

---

## Tips

| Tip | Detail |
|-----|--------|
| **Constraints in DB** | FKs, unique, check — don’t rely on app only |
| **Migrations expand/contract** | Zero-downtime ([`migrations-zero-downtime.md`](./migrations-zero-downtime.md)) |
| **Pooler on serverless** | Neon/Supabase/PgBouncer |
| **Indexes for list APIs** | Match cursor sort + tenant_id |
| **Soft delete consciously** | Partial unique indexes for “active” rows |
| **Don’t dual-write PG+Mongo** | Without outbox/saga plan |
| **Redis failure mode** | App must work degraded (cache miss, not black hole) |

---

## Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Postgres (Neon) + Drizzle; Redis for cache/queues; pgvector later if RAG |
| **Domain** | Backend · Stack |
| **Why** | Default OLTP; one ORM; Redis not SoR |
| **Rejected** | Mongo primary “for speed”; Prisma+Drizzle dual |
| **Source** | docs/backend/guides/database-features-matrix.md |
```

**API side:** [`api-design-playbook.md`](./api-design-playbook.md)
