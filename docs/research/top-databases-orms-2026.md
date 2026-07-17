# Top 10 databases & ORMs (2026 research)

**Purpose:** Choose a **data store** and **access layer** for UDS-era products without dual ORMs, accidental NoSQL, or serverless connection debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** The DB never paints pixels — UDS owns loading / empty / error around every query. Schema and RLS do not excuse missing UI states.  
**NDOS path:** Postgres + typed access (Drizzle or Prisma) + TanStack Query on the client is the proven monorepo default.

Sources: State of JS / DB 2025–2026 surveys, Prisma vs Drizzle 2026 comparisons, Neon/Supabase serverless Postgres docs, PlanetScale MySQL guidance, Redis-as-primary vs cache debates.

---

## Two decisions in one doc

| Decision | Question |
|----------|----------|
| **A — Database** | Where does durable product data live? |
| **B — Access layer** | How does TypeScript talk to that store (ORM / query builder / client)? |

Don’t pick Mongo “because JSON” and Prisma *and* raw Knex for the same domain. One primary DB. One primary access style.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One primary OLTP store** | Dual-write Postgres + Mongo without a plan = debt |
| **SQL default for product apps** | Relations, constraints, migrations, reporting win long-term |
| **NoSQL when the data shape demands it** | Document trees, ephemeral sessions, search indexes — not “we hate joins” |
| **Redis is not your system of record** | Cache / sessions / queues; lose it and the app must recover |
| **ORM ≠ schema SSOT forever** | Migrations and constraints still belong in the DB |
| **Serverless needs a pooler** | Neon/Supabase poolers or PgBouncer — raw connection-per-request dies |
| **UI never talks to DB drivers** | API / server actions / tRPC only; secrets stay server-side |

---

## Top 10

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **[PostgreSQL](https://www.postgresql.org)** | Relational DB | Default product OLTP, JSONB when needed | ⭐ **Default database** |
| **2** | **[SQLite](https://sqlite.org)** (libSQL / Turso optional) | Embedded SQL | Local-first, CLI, edge single-tenant, tests | ⭐ Local / edge / offline |
| **3** | **MySQL / [MariaDB](https://mariadb.org)** | Relational DB | Existing MySQL shops, some PaaS defaults | Compatible; not greenfield default |
| **4** | **[MongoDB](https://www.mongodb.com)** | Document NoSQL | Flexible documents, high-write event-ish shapes | When document model is real |
| **5** | **[Redis](https://redis.io)** *(data-store note)* | In-memory KV | Cache, sessions, rate limits, queues | ⭐ Cache/session — **not** primary OLTP |
| **6** | **[Neon](https://neon.tech)** | Serverless Postgres | Branching, scale-to-zero, Vercel-ish DX | ⭐ Hosted Postgres default |
| **7** | **[Supabase Postgres](https://supabase.com)** | Hosted Postgres + platform | Auth, RLS, storage, realtime with one vendor | ⭐ If whole Supabase stack |
| **8** | **[Prisma](https://www.prisma.io)** | ORM | Schema-first DX, migrations, broad adapters | ⭐ Safe default ORM |
| **9** | **[Drizzle](https://orm.drizzle.team)** | TS query builder / light ORM | SQL-feel, thin layer, edge-friendly | ⭐ Preferred lean TS access |
| **10** | **[Kysely](https://kysely.dev)** *(or PlanetScale)* | Type-safe QB / MySQL platform | Max SQL control; MySQL serverless lineage | Advanced SQL / MySQL path |

**Honorable:** CockroachDB / Yugabyte (distributed SQL), DynamoDB (AWS single-table), PlanetScale (Vitess MySQL — serverless MySQL story), Turso (libSQL), ClickHouse (analytics OLAP — not OLTP), Firestore (mobile/Firebase stack).

---

## Comparison matrix — databases

| Store | Model | Transactions | Serverless story | Ops burden | JSON flexibility | Debt if misused |
|-------|-------|--------------|------------------|------------|------------------|-----------------|
| **PostgreSQL** | Relational + JSONB | **Strong** | Via Neon/Supabase/RDS | Med (self) / Low (hosted) | JSONB when needed | Over-normalizing *or* JSONB soup |
| **SQLite** | Relational file/embed | Strong (single writer) | Edge / local | **Lowest** | Limited vs PG | Multi-writer horizontal scale |
| **MySQL/MariaDB** | Relational | Strong | PlanetScale / managed | Med | Weaker JSON story vs PG | Legacy schema sprawl |
| **MongoDB** | Documents | Multi-doc (with care) | Atlas | Med | **Native** | Using as SQL without joins discipline |
| **Redis** | KV / structures | Limited / modules | Upstash etc. | Low–Med | N/A | **Treating as primary DB** |
| **Neon** | Postgres (hosted) | Postgres | **Best-in-class branching** | Low | Postgres | Ignoring cold start / compute limits |
| **Supabase PG** | Postgres + platform | Postgres | Strong + RLS story | Low–Med | Postgres | Coupling app forever to SB features |

---

## Comparison matrix — access layers

| Layer | Mental model | Type safety | Migrations | Raw SQL escape | Edge / serverless | Learning | Debt if misused |
|-------|--------------|-------------|------------|----------------|-------------------|----------|-----------------|
| **Prisma** | Schema → client | Excellent | **First-class** | `$queryRaw` | OK (driver adapters) | Low–Med | N+1, god client, ignore SQL |
| **Drizzle** | Schema-in-TS → SQL | Excellent | Strong | Natural | **Excellent** | Low if you know SQL | DIY patterns without conventions |
| **Kysely** | Query builder | Excellent | External / plugins | Natural | Good | Med | No “batteries” ORM ergonomics |
| **Raw `pg` / mysql2** | Driver | Manual | Manual | Always | Depends | Low API / high discipline | Stringly SQL, no shared types |

---

## SQL vs NoSQL (when)

```text
Most product SaaS (users, orgs, billing, CRUD, reports)?
  → PostgreSQL

Need offline / single-file / local-first / embedded?
  → SQLite (or libSQL/Turso)

Document trees with unstable shape, rare relational reporting?
  → MongoDB (or Postgres JSONB if “mostly relational”)

Ultra-hot keys, sessions, rate limits, pub/sub?
  → Redis (beside Postgres — not instead)

Analytics / OLAP / huge time-series?
  → Separate warehouse (ClickHouse, BigQuery…) — not your OLTP
```

| Prefer SQL when | Prefer document/NoSQL when |
|-----------------|----------------------------|
| Multi-table integrity matters | Aggregate documents map 1:1 to API payloads |
| Reporting / joins are routine | Schema churn is extreme *and* relations are rare |
| Team already thinks in tables | Team is document-native *and* accepts query limits |
| Compliance wants constraints | Ephemeral or cache-shaped data |

**UDS stance:** Start **Postgres**. Use **JSONB** columns before adopting Mongo. Add Redis only for cache/queue/session jobs.

---

## Serverless Postgres (2026)

| Option | Strength | Watch-out |
|--------|----------|-----------|
| **Neon** | DB branching (preview envs), scale-to-zero, modern DX | Cold starts; pick always-on for prod latency SLOs |
| **Supabase** | Auth + Storage + Realtime + RLS one console | Platform lock if you lean on every feature |
| **RDS / Cloud SQL / Azure PG** | Enterprise familiarity, VPC | Heavier ops; connection pooling still required |
| **Vercel Postgres** (Neon-backed historically) | Same ecosystem as frontend deploy | Confirm current provider/contract |

**Connection rule:** Serverless functions + naive `Pool` per invocation = exhaustion. Use **pooler** (Neon pooler, Supabase pooler, PgBouncer, Prisma Accelerate / driver adapters as documented).

---

## ORM vs query builder vs driver

| Style | You get | You pay | Choose when |
|-------|---------|---------|-------------|
| **ORM (Prisma)** | Migrations, studio, relations API | Abstraction distance from SQL | Team wants guardrails fast |
| **Light ORM / SQL-TS (Drizzle)** | Schema in code, SQL-shaped queries | Slightly more SQL literacy | ⭐ Lean monorepos, edge |
| **Query builder (Kysely)** | Full control, great types | More DIY (repos, migrations) | SQL-heavy, performance-critical |
| **Driver only** | Zero magic | Zero safety | Tiny scripts — not product cores |

**Dual ORM = debt.** Pick Drizzle *or* Prisma for the app domain. Kysely is an alternative path, not a second parallel stack.

---

## Deep dives

### 1. PostgreSQL ⭐ default database

| | |
|--|--|
| **What** | Battle-tested relational engine; JSONB, full-text, extensions (PostGIS, pgvector) |
| **Pros** | Integrity, ecosystem, one DB for most product needs |
| **Cons** | You (or a host) operate backups, upgrades, pooling |
| **Debt** | **Low** as primary OLTP |
| **Choose when** | Almost every multi-user product |
| **Pair with** | Drizzle or Prisma; Neon or Supabase for hosted |

---

### 2. SQLite ⭐ local / edge / test

| | |
|--|--|
| **Pros** | Zero ops, single file, excellent for tests and local-first |
| **Cons** | Concurrent multi-writer web scale is not the sweet spot |
| **Debt** | Low for the right shape |
| **Choose when** | Desktop, CLI, embedded, edge single-tenant, CI fixtures |
| **Avoid when** | Multi-region high-concurrency SaaS primary |

---

### 3. MySQL / MariaDB

| | |
|--|--|
| **Pros** | Ubiquitous hosting; MariaDB-compatible forks; PlanetScale lineage |
| **Cons** | Greenfield TS SaaS discourse is Postgres-first in 2026 |
| **Choose when** | Existing MySQL estate, org standard, specific PaaS |
| **UDS** | Fine if already committed — don’t dual-run MySQL + Postgres |

---

### 4. MongoDB

| | |
|--|--|
| **Pros** | Flexible documents; horizontal stories; Atlas ops |
| **Cons** | Relational reporting pain; easy to skip constraints |
| **Debt** | **Med–High** if used as “SQL without schema” |
| **Choose when** | True document aggregates, content-ish trees, team expertise |
| **Prefer instead** | Postgres + JSONB for “mostly relational + some blobs” |

---

### 5. Redis — data store *note* (not primary OLTP)

| | |
|--|--|
| **Use for** | Cache, session store, rate limiting, leaderboards, BullMQ backend |
| **Do not use for** | Canonical user/orders tables, financial ledger, sole source of truth |
| **Failure mode** | Process must rehydrate from Postgres (or accept ephemeral loss) |
| **Hosted** | Redis Cloud, Upstash, ElastiCache — see caching/queues research |

---

### 6. Neon ⭐ serverless Postgres host

| | |
|--|--|
| **Pros** | Branch DBs per PR; scale-to-zero; modern developer workflow |
| **Cons** | Cold compute; pricing model literacy required |
| **Debt** | Low if connection strategy is correct |
| **Choose when** | Next/Vercel-style deploy, preview environments matter |
| **Pair with** | Drizzle/Prisma + pooler URL for serverless |

---

### 7. Supabase Postgres ⭐ platform Postgres

| | |
|--|--|
| **Pros** | Auth, RLS, storage, realtime, dashboard; open-source core |
| **Cons** | Gravity toward “all features = all lock-in” |
| **Debt** | Low if you treat **Postgres as portable** and features as optional |
| **Choose when** | You want BaaS speed *and* real SQL |
| **UDS tip** | Auth screens still UDS-styled; RLS is not a substitute for API authz checks where required |

---

### 8. Prisma ⭐ safe default ORM

| | |
|--|--|
| **Pros** | Schema file, migrate, generate client, broad DB support, excellent docs |
| **Cons** | Heavier client; historically awkward edge; easy N+1 |
| **Debt** | Low–Med if you learn `include` / `select` discipline |
| **Choose when** | Team wants batteries, migrations, Studio, multi-DB flexibility |
| **Avoid** | Ignoring generated SQL; dual Prisma + Drizzle |

---

### 9. Drizzle ⭐ lean TypeScript default

| | |
|--|--|
| **Pros** | Schema-in-TS, SQL-shaped API, small surface, edge-friendly |
| **Cons** | Slightly less “magic”; conventions are team-owned |
| **Debt** | **Low** for TS monorepos that know SQL |
| **Choose when** | Performance transparency, serverless, SQL literacy present |
| **Pair with** | Postgres (Neon/Supabase), Zod at API boundary |

---

### 10. Kysely (and PlanetScale note)

| | |
|--|--|
| **Kysely** | Type-safe query builder; maximum SQL control; migrations often external |
| **PlanetScale** | MySQL/Vitess platform historically famous for branching + serverless MySQL |
| **Choose Kysely when** | You want QB types without ORM relations magic |
| **Choose PlanetScale when** | Org is MySQL-first and wants that ops model |
| **UDS greenfield** | Prefer **Postgres + Drizzle/Prisma** unless MySQL is mandated |

---

## Decision tree

```text
Need a primary product database?
  → PostgreSQL (hosted: Neon or Supabase or cloud PG)

Already all-in on Supabase (auth/storage/realtime)?
  → Supabase Postgres + RLS discipline

Preview branches / serverless scale-to-zero first-class?
  → Neon

Local-first, embedded, or test DB?
  → SQLite

Org mandates MySQL?
  → MySQL/MariaDB (+ Prisma/Drizzle/Kysely); consider PlanetScale-class host if serverless MySQL needed

True document model with weak relational needs?
  → MongoDB (revisit JSONB first)

Cache / sessions / rate limits / job backend?
  → Redis (beside Postgres)

TypeScript access layer?
  Prefer SQL transparency / edge / lean monorepo?
    → Drizzle ⭐
  Prefer schema-first migrations + Studio + wide adapters?
    → Prisma ⭐
  Maximum query-builder control, minimal ORM?
    → Kysely
  Public multi-language + no TS client?
    → SQL + OpenAPI; not ORM-on-the-wire
```

---

## Recommended UDS app stacks

| App type | Database | Access | Notes |
|----------|----------|--------|-------|
| **Default serious SaaS** | **Postgres** (Neon or managed) | **Drizzle** *or* **Prisma** | Pick one access layer |
| **Supabase stack** | **Supabase Postgres** | Drizzle/Prisma *or* SB client for simple RLS paths | Don’t dual-write |
| **Vite SPA + API** | Postgres | Drizzle/Prisma on API only | Browser never holds DB URL |
| **Edge / Workers** | Neon/Supabase + pooler | **Drizzle** often lighter | Watch connection limits |
| **Local-first / CLI** | SQLite | Drizzle/Prisma SQLite | Great for tests too |
| **Cache layer** | Redis / Upstash | ioredis / Upstash SDK | See caching research |

**UDS apps: prefer Postgres + Drizzle or Prisma.**

---

## Hard rules (data + UI)

| Rule | Detail |
|------|--------|
| **Migrations in CI** | Schema changes are code reviews, not prod console clicks |
| **Validate at boundary** | Zod (or equiv) on inputs; DB constraints as last line |
| **No secrets in client** | Connection strings server-only |
| **Index what you filter** | UI “slow table” is often missing indexes |
| **Soft delete consciously** | Status tokens in UI (`neutral` / `danger`) — not color-only |
| **Loading / empty / error** | Mandatory around list/detail fetches (UDS) |
| **One write path** | Avoid app + random scripts mutating without shared schema |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | PostgreSQL on Neon + Drizzle |
| **Domain** | Stack |
| **Why** | Default OLTP; branching previews; SQL-transparent TS access; low long-term debt |
| **Rejected** | Mongo as primary — relational SaaS data; Prisma dual-stack; Redis as system of record |
| **Debt risk** | Low — manage pooler + migrations discipline |
| **Source** | docs/research/top-databases-orms-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Postgres as primary OLTP | Mongo “because JSON” for relational domains |
| One of Drizzle **or** Prisma | Both ORMs in one app |
| Serverless pooler URLs | Max connections × every lambda |
| Redis for cache/sessions | Redis as only user/orders database |
| Migrations in repo | Production schema drift via GUI only |
| UDS empty/error on queries | Silent failed fetches |
| JSONB for flexible fields | Second database for every flexible column |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| “We’ll sync Postgres and Mongo later” | One source of truth now |
| ORM-only engineers never reading EXPLAIN | Teach indexes; log slow queries |
| Shared dev DB with no branches | Neon branch / Docker compose per env |
| Business logic only in DB triggers | App domain + constraints, not trigger spaghetti |
| Caching without TTL/invalidation plan | Explicit cache keys + invalidation on write |

---

## References

- PostgreSQL, SQLite, MySQL/MariaDB, MongoDB, Redis official docs  
- Neon — serverless Postgres + branching  
- Supabase — Postgres platform, RLS, Auth adjacency  
- Prisma vs Drizzle 2025–2026 community comparisons  
- Kysely docs; PlanetScale MySQL/Vitess materials  
- State of JS / DB surveys (ORM & data-layer trends)  
- Companion: [`top-api-2026.md`](./top-api-2026.md), [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md), [`top-caching-queues-2026.md`](./top-caching-queues-2026.md)

**Last research pass:** 2026-07-17
