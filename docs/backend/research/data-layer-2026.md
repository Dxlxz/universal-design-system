# Data layer patterns (2026 research)

**Purpose:** Design **SaaS-ready schemas, transactions, pooling, read paths, migrations, and test DBs** without dual ORMs, connection storms, or irreversible migrate debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Data **patterns**. Not a full database/ORM product catalog.  
**Tools already covered:** Databases & ORMs → [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · multi-tenancy → [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · audit product logs → [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) · backup/DR → [`top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md) · search → [`top-search-2026.md`](../../research/top-search-2026.md) · caching → [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · testing → [`top-testing-2026.md`](../../research/top-testing-2026.md) · containers → [`top-containers-k8s-wsl-2026.md`](../../research/top-containers-k8s-wsl-2026.md).

**This doc owns:** SaaS column kit (`tenant_id`, soft delete, audit cols), isolation/transactions, pooling/PgBouncer/serverless, read replicas / CQRS-lite, OLAP vs OLTP, zero-downtime expand/contract migrations, seeds, anonymization, Testcontainers / PGlite.

Sources: Postgres docs (isolation, logical replication), expand/contract migration literature, PgBouncer/Neon pooler guidance, Prisma/Drizzle migration practice, GDPR anonymization patterns, Testcontainers + PGlite 2025–2026 DX.

---

## Core problems (don’t mix them)

| Problem | Prefer |
|---------|--------|
| Product CRUD integrity | One OLTP (Postgres ⭐) |
| Tenant isolation | `tenant_id` + RLS / server scope ⭐ |
| “Who changed this row?” | Audit columns +/or audit event log |
| Serverless connection storms | Pooler ⭐ |
| Heavy reports vs OLTP | Replica or warehouse — not huge joins on primary forever |
| Schema change without downtime | Expand/contract ⭐ |
| Realistic tests | Testcontainers Postgres or PGlite with clear tradeoffs |

**Hard rule:** **UI never holds DB credentials.** Access via server/API only. Secrets in config research, not here.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One primary OLTP ⭐** | Dual-write without plan = corruption risk |
| **Postgres default** | Constraints, JSONB escape hatch, RLS | 
| **`tenant_id` on business rows ⭐** | Multi-tenant SaaS baseline (shared schema) |
| **Server enforces tenant** | Client filters are not security |
| **Soft delete is a product decision** | Not free; indexes and uniques change |
| **Audit columns ≠ compliance audit log** | Both may exist; different jobs |
| **Pooler in front of serverless/many nodes ⭐** | Exhaustion otherwise |
| **Migrations expand/contract for prod ⭐** | Lock + expand carefully |
| **OLAP off the write path** | Analytics must not sink OLTP |
| **Anonymize/mask in non-prod** | Prod dumps in laptops = incident |
| **Tests against real SQL dialect when logic is SQL-heavy** | Mocking the DB hides bugs |

---

## SaaS schema kit ⭐

### Columns almost every business table needs

| Column | Type (typical) | Rule |
|--------|----------------|------|
| `id` | UUID/ULID PK | Opaque external ids |
| **`tenant_id` ⭐** | UUID FK / not null | Every tenant-owned row |
| `created_at` | timestamptz | Set once |
| `updated_at` | timestamptz | Maintain in app or trigger |
| `created_by` | UUID null | Actor; null = system |
| `updated_by` | UUID null | Actor |
| `deleted_at` | timestamptz null | Soft delete if product needs restore/audit UX |
| `version` / `etag` | int / row version | Optimistic concurrency when concurrent edits |

### Optional but common

| Column | When |
|--------|------|
| `archived_at` | Distinct from soft delete (user-facing archive) |
| `metadata` JSONB | Truly sparse attributes — don’t invent 40 null columns |
| `external_id` | Partner sync |
| `idempotency` uniqueness tables | Separate or partial unique |

### Index patterns

| Index | Why |
|-------|-----|
| **`(tenant_id, id)`** or tenant-first composites | Almost all queries are tenant-scoped |
| **Partial unique** `WHERE deleted_at IS NULL` | Soft delete + natural keys |
| **`(tenant_id, created_at DESC)`** | Common lists |
| Avoid unscoped global unique on tenant data | Collisions across tenants OK; within tenant not |

### Soft delete rules

| Rule | Why |
|------|-----|
| **Decide per aggregate** | Not every table needs it |
| **Unique constraints must account for it** | Partial indexes |
| **Default queries filter `deleted_at IS NULL`** | Centralize in access layer |
| **Hard delete after retention** | Jobs; legal holds |
| **FK children policy** | Cascade soft vs restrict — document |

### Audit columns vs audit log

| Mechanism | Answers | Stance |
|-----------|---------|--------|
| **`created_at` / `updated_by`** | Last touch on row | ⭐ Always |
| **Append-only audit events** | Full history, security, compliance | ⭐ Sensitive actions — see audit research |
| **Temporal tables / history tables** | Row version history | When product needs time travel |
| **Trigger writing free-form dumps** | Often noisy | Use structured events |

---

## Multi-tenant data patterns (summary)

Full UX/isolation matrix: [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md).

| # | Strategy | Stance |
|---|----------|--------|
| **1** | Shared schema + `tenant_id` + **RLS ⭐** | Default |
| **2** | Shared schema + app filters only | Early; promote to RLS |
| **3** | Schema per tenant | Compliance / noisy neighbor |
| **4** | DB per tenant | Rare enterprise |

**RLS rule:** Policies use session `app.tenant_id` (or equivalent) set **after** auth on each connection/transaction — never a global bypass in app roles used by the API.

---

## Transactions & isolation

### Defaults

| Setting | Stance |
|---------|--------|
| **Postgres default `READ COMMITTED` ⭐** | Most web apps |
| **`REPEATABLE READ` / `SERIALIZABLE`** | When write skew hurts (inventory, ledgers) — measure retries |
| **Explicit transactions for multi-write invariants** | Don’t rely on luck across statements |
| **Keep transactions short** | No HTTP calls inside open transactions |
| **One transaction per use-case boundary** | Not “one giant request transaction” including email send |

### Patterns

| Pattern | Use |
|---------|-----|
| **Unit of work** | Single use-case commit |
| **Optimistic locking** (`version`) | Concurrent editors |
| **Pessimistic lock** `SELECT … FOR UPDATE` | Hot rows (inventory seat) — short critical section |
| **Outbox in same TX as state change ⭐** | Reliable events/side effects |
| **Idempotent upserts** | Webhooks / retries |

### Anti-patterns

| Anti-pattern | Why |
|--------------|-----|
| Auto-commit spaghetti multi-step money flow | Partial commits |
| Long `SERIALIZABLE` with high contention | Retry storms |
| Holding locks while calling Stripe | Latency + deadlocks |
| Nested transactions without savepoint discipline | Surprises |

---

## Connection pooling / PgBouncer / serverless ⭐

### Why

| Deploy | Risk without pooler |
|--------|---------------------|
| Many Node instances | `max_connections` exhaustion |
| Serverless invocations | Connection-per-request death |
| Burst traffic | Spike connections |

### Ranked approaches

| # | Approach | Stance |
|---|----------|--------|
| **1** | **Managed pooler (Neon/Supabase pooler) ⭐** | Hosted Postgres default |
| **2** | **PgBouncer (transaction mode) ⭐** | Self-host / VMs / k8s |
| **3** | **Driver adapters / serverless drivers** | As documented by ORM + host |
| **4** | **One long-lived pool per process** | Traditional Node servers (still respect max) |
| **5** | **New connection every query** | ❌ |

### Rules

| Rule | Why |
|------|-----|
| **Transaction pooling ≠ session features casually** | Temp tables, prepared statements, `SET` session vars need care |
| **Set tenant GUC carefully with poolers** | Prefer `SET LOCAL` in transaction or pooler-safe patterns |
| **Size pools from math** | `instances × pool ≤ Postgres budget` |
| **Separate pool for migrations/admin** | Session mode / direct when needed |
| **Idle timeouts** | Don’t leak |

**Serverless:** Prefer **external pooler endpoint** (or vendor serverless driver) over naive `Pool` per cold start.

---

## Read replicas & CQRS-lite

### Ranked read-scaling steps

| # | Step | When |
|---|------|------|
| **1** | **Indexes + query fix ⭐** | Always first |
| **2** | **Cache (Redis) for hot keys** | Read-heavy endpoints |
| **3** | **Read replica for heavy reads ⭐** | Reports, export, search hydration |
| **4** | **CQRS-lite projection tables** | Dedicated read models fed by events/outbox |
| **5** | **Full CQRS + separate stores** | Only when complexity justified |

### Replica rules

| Rule | Why |
|------|-----|
| **Replica lag is real** | Don’t read-your-writes from replica after mutate without care |
| **Pin writes + “need fresh” reads to primary** | User just saved → primary |
| **Route analytics to replica/warehouse** | Protect OLTP |
| **No migrations only on replica** | Primary is source |

### CQRS-lite (pragmatic)

```text
Write model (normalized OLTP)
  → outbox event
  → projector updates read table / search index
  → API list endpoints hit read model
```

**Don’t** dual-write from app to two stores without outbox/idempotency.

---

## OLTP vs OLAP

| | **OLTP ⭐ product DB** | **OLAP / warehouse** |
|--|----------------------|----------------------|
| Job | Correctness, transactions | Aggregations, BI, long scans |
| Store | Postgres (primary) | ClickHouse, BigQuery, Snowflake, etc. |
| Latency | ms–tens of ms | seconds OK |
| Shape | Normalized + some JSONB | Columnar facts/dimensions |

```text
Product path stays on OLTP
ETL/ELT → warehouse on schedule or CDC
Never run “CEO dashboard full scan” on primary at noon
```

**Embedded analytics** still should not thrash primary — see BI research if present; pattern is **replica or warehouse**.

---

## Migrations: zero-downtime expand / contract ⭐

### Ranked safety

| # | Technique | Stance |
|---|-----------|--------|
| **1** | **Expand / contract ⭐** | Default for prod tables |
| **2** | **Online schema tools** (pt-osc, gh-ost, pgroll, etc.) | Large tables / tough locks |
| **3** | **Maintenance window** | Small products, accepted downtime |
| **4** | **Rewrite table in place unplanned** | ❌ |

### Expand / contract lifecycle

```text
1. EXPAND: add new column/table nullable (or new dual structure)
2. DEPLOY app that writes BOTH old + new (or dual-read)
3. BACKFILL data
4. DEPLOY app that reads new (still write both if needed)
5. CONTRACT: stop writing old; remove old column/code
```

| Change | Safe approach |
|--------|---------------|
| Add column | Nullable first → backfill → not null |
| Rename column | Add new → dual write → switch read → drop old |
| Change type | New column + cast backfill |
| Add index | `CREATE INDEX CONCURRENTLY` (Postgres) |
| Drop column | Remove code paths first → drop |
| NOT NULL without default | Expand with default/backfill first |

### Migration ops rules

| Rule | Why |
|------|-----|
| **Migrations in CI; reviewed** | Schema is product API |
| **Forward-only in prod** (prefer) | Reverses are expand/contract too |
| **Lock budget awareness** | Long ACCESS EXCLUSIVE kills app |
| **Separate data backfill jobs** | Don’t hold deploy on 2h backfill |
| **Never edit applied migrations** | New migration instead |
| **Multi-tenant RLS policies versioned** | Same as schema |

---

## Seeds

| Seed type | Env | Rules |
|-----------|-----|-------|
| **Schema reference** (roles, feature flags) | All | Idempotent upserts |
| **Demo product data** | Dev/staging | Realistic shapes; fake PII |
| **E2E fixtures** | Test | Minimal, stable ids |
| **Prod seeds** | Rare | Only non-tenant globals; audited |

| Rule | Why |
|------|-----|
| **Idempotent seeds** | Re-run safe |
| **No prod customer PII in repo** | Leak |
| **Tenant-aware fixtures** | Match RLS reality |
| **Don’t couple seeds to UI copy forever** | Drift |

---

## Anonymization & non-prod data

| Approach | Stance |
|----------|--------|
| **Synthetic seeds ⭐ for most dev** | Safest |
| **Masked/anonymized subset from prod** | When bugs need shape realism |
| **Full prod copy on laptops** | ❌ |

### Anonymize rules

| Rule | Why |
|------|-----|
| **Irreversible for direct identifiers** | Emails, phones, names |
| **Preserve format/cardinality when needed** | Bugs depend on shape |
| **Keep referential integrity** | FKs still work |
| **Strip secrets/tokens** | API keys, hashes optional reset |
| **Legal basis / DPA** | Even internal use |
| **Access control on staging** | Staging is still sensitive if masked poorly |

---

## Test databases: Testcontainers / PGlite

### Ranked options

| # | Tool | Best for | Stance |
|---|------|----------|--------|
| **1** | **Testcontainers Postgres ⭐** | CI integration closest to prod | Default for serious SQL |
| **2** | **PGlite / embedded Postgres-ish** | Fast unit/integration on dev machines | ⭐ Speed path; know dialect gaps |
| **3** | **Shared docker compose Postgres** | Local manual + tests | OK; watch test pollution |
| **4** | **SQLite standing in for Postgres** | Only if you accept dialect drift | ⚠️ |
| **5** | **Mocked repository only** | Pure domain unit tests | OK **above** ports; not for SQL |

### Rules

| Rule | Why |
|------|-----|
| **Migrations applied in tests** | Schema truth |
| **Isolate data per test** | Transactions rollback or unique tenant ids |
| **RLS tests with set context** | Multi-tenant footguns |
| **CI uses same major Postgres as prod** | Version drift bugs |
| **PGlite: verify extensions you need** | Not 100% Postgres |

---

## Access layer patterns (not tool wars)

Tools: [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) — Prisma / Drizzle ⭐ lean TS, etc.

| Pattern | Stance |
|---------|--------|
| **One access style per app ⭐** | No Prisma + Knex + raw chaos |
| **Repository/port at module boundary** | Architecture doc |
| **Raw SQL for complex reports** | Allowed; tested |
| **N+1 discipline** | DataLoader/joins; measure |
| **Tenant scope in one place** | Middleware + RLS belt-and-suspenders |

---

## Decision tree

```text
Greenfield product data?
  → Postgres OLTP ⭐ + tenant_id + audit cols
  → Soft delete only where restore matters

Serverless or many app nodes?
  → Pooler ⭐ (managed or PgBouncer)

Lists slow?
  → Indexes first → cache → replica → read model

Analytics?
  → Warehouse/replica — not giant scans on primary

Schema change in prod?
  → Expand/contract ⭐

Tests for SQL?
  → Testcontainers Postgres ⭐ (PGlite for speed when dialect OK)
```

---

## Anti-patterns

| Anti-pattern | Do instead |
|--------------|------------|
| Mongo “because JSON” for relational product | Postgres + JSONB |
| Missing `tenant_id` | SaaS kit ⭐ |
| Global unique email without tenant plan | Model identity carefully |
| Soft delete without partial uniques | Correct indexes |
| Connection per serverless invoke | Pooler ⭐ |
| Report warehouse queries on primary | OLAP path |
| Drop column in one deploy with old code live | Expand/contract |
| Prod DB dump in Slack | Anonymized subset / synthetic |
| SQLite tests only for Postgres-specific SQL | Testcontainers |
| Dual ORM | One access layer |
| Business logic only in DB triggers (opaque) | Prefer app + thin DB constraints; triggers sparingly |

---

## Related

| Doc | Owns |
|-----|------|
| [`architecture-patterns-2026.md`](./architecture-patterns-2026.md) | Module data ownership |
| [`api-design-2026.md`](./api-design-2026.md) | Cursor pagination on lists |
| [`authn-authz-2026.md`](./authn-authz-2026.md) | RLS vs policy engines |
| [`error-taxonomy-2026.md`](./error-taxonomy-2026.md) | Unique violation → 409 codes |
| [`request-correlation-2026.md`](./request-correlation-2026.md) | request_id in app logs, not row SSOT |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Postgres + tenant_id/RLS + audit cols; PgBouncer/managed pooler; expand/contract migrations; Testcontainers in CI |
| **Domain** | Data layer |
| **Why** | SaaS isolation, serverless-safe connections, zero-downtime schema, realistic tests |
| **Rejected** | DB-per-tenant greenfield; offset-only lists; prod dumps for dev |
| **Debt risk** | Low with RLS tests; med if soft-delete uniques ignored |
| **Source** | docs/backend/research/data-layer-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| `tenant_id` + RLS ⭐ | App-only filters forever |
| Short transactions + outbox | HTTP inside TX |
| Pooler for scale-out/serverless | Connection storms |
| Expand/contract migrations | Hot rename drops |
| Replica/warehouse for heavy reads | Kill primary with BI |
| Testcontainers/PGlite deliberately | Untested SQL in prod only |
| Anonymize non-prod | Raw prod on laptops |

---

## References

- PostgreSQL documentation — transaction isolation, `CREATE INDEX CONCURRENTLY`, logical replication  
- Expand/contract (parallel change) migration pattern  
- PgBouncer features / pooling modes  
- Neon/Supabase pooling guides  
- OWASP / privacy engineering — data minimization & anonymization  
- Testcontainers; PGlite docs  

**Last research pass:** 2026-07-17
