# Connection pooling (Postgres)

**Purpose:** Size and wire **Postgres connection pools** correctly — PgBouncer / Neon / Supabase poolers, serverless limits, and per-instance `max` — so you never melt `max_connections`.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`../research/data-layer-2026.md`](../research/data-layer-2026.md) · [`../research/ops-deploy-2026.md`](../research/ops-deploy-2026.md) · [`../research/multi-tenancy-data-2026.md`](../research/multi-tenancy-data-2026.md) · [`../../research/top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`../../research/top-hosting-2026.md`](../../research/top-hosting-2026.md)  
**Guides:** [`database-features-matrix.md`](./database-features-matrix.md) · [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) · [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) · [`health-readiness.md`](./health-readiness.md) · [`rls-postgres.md`](./rls-postgres.md) · [`query-performance-n1.md`](./query-performance-n1.md)  
**Pins:** [`../version-matrix-2026.md`](../version-matrix-2026.md) · tips [`../tips-and-tricks.md`](../tips-and-tricks.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| App instances share DB via a **pooler** ⭐ | One Postgres connection per HTTP request forever |
| Math: `instances × pool ≤ Postgres budget` | “max: 100” on every lambda “to be safe” |
| Transaction pooling for serverless / many nodes | Session features without understanding pool mode |
| Separate admin/migrate path when needed | Migrations through the tiniest transaction pooler blindly |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Neon / Supabase / RDS many app tasks | **Managed pooler URL** ⭐ |
| Self-host / k8s / VMs | **PgBouncer** (transaction mode) ⭐ |
| Traditional long-lived Node (Fly, VM) | Process pool **with deliberate max** + optional PgBouncer in front |
| Serverless (Vercel/Lambda/Cloud Functions) | **Pooler endpoint** or vendor serverless driver ⭐ |
| Migrations, `LISTEN`, session GUCs, temp tables | **Session mode** or **direct** connection |

**Do not use:** opening a new TCP connection per query; copying production `DATABASE_URL` into every preview without pool budget; RLS `SET` session vars without transaction-local discipline.

---

## Prerequisites

- Know Postgres plan **`max_connections`** (and reserved superuser slots).
- Know **how many app instances / concurrent workers** you run (web + jobs).
- Distinct URLs if vendor splits **direct** vs **pooled** (Neon/Supabase do).

---

## Mental model

```text
┌────────────┐   ┌────────────┐   ┌────────────┐
│ API × N    │   │ Worker × M │   │ Cron / one │
│ pool max=P │   │ pool max=Q │   │ off         │
└─────┬──────┘   └─────┬──────┘   └──────┬─────┘
      │                │                 │
      └──────────┬─────┴─────────────────┘
                 ▼
         PgBouncer / Neon pooler / Supabase pooler
                 │  (many client conns → few server conns)
                 ▼
            Postgres primary
         max_connections ≈ budget
```

**Budget rule:**

```text
server_conns ≈ (N × P) + (M × Q) + admin_headroom + other_services
server_conns  ≤  max_connections − reserved − safety_margin
```

If you put **PgBouncer** in front, **app pool sizes** can be larger **on the client side** of the pooler; what matters to Postgres is **PgBouncer → Postgres** pool size.

---

## Pooler modes

| Mode | Behavior | Use |
|------|----------|-----|
| **Transaction** ⭐ | Connection returned to pool after each transaction | Serverless, many nodes, most CRUD APIs |
| **Session** | Held for whole client session | Migrations, prepared-statement-heavy legacy, session `SET` |
| **Statement** | Return after each statement | Rare; breaks multi-statement transactions |

### Transaction mode footguns

| Footgun | Mitigation |
|---------|------------|
| Session `SET app.tenant_id` leaks / breaks | Prefer **`SET LOCAL`** inside a transaction ([`rls-postgres.md`](./rls-postgres.md)) |
| Prepared statements / some drivers | Use pooler-compatible settings (e.g. Prisma/Neon adapters as documented) |
| Temp tables across requests | Don’t — or use session/direct |
| `LISTEN/NOTIFY` session affinity | Direct/session connection for listener process |
| Long transactions | Hold pool slots — keep tx short ([`transactions-consistency.md`](./transactions-consistency.md)) |

---

## Vendor notes

### Neon

| URL kind | Use |
|----------|-----|
| **Pooled** (often `-pooler` host) | App runtime ⭐ |
| **Direct** | Migrations, some session features |
| Serverless driver | Edge/serverless when documented path |

Set ORM pool **small** per instance (e.g. 1–5) when each isolate is short-lived; rely on Neon pooler for multiplexing.

### Supabase

| URL kind | Use |
|----------|-----|
| **Transaction pooler** (Supavisor / PgBouncer port) | Serverless / many clients ⭐ |
| **Session pooler** | When you need session semantics |
| **Direct** | Migrations, replication slots, admin |

Match **port/mode** to workload; don’t run migrate against the wrong pooler mode.

### Self-host PgBouncer

```ini
; sketch — pgbouncer.ini
[databases]
app = host=postgres port=5432 dbname=app

[pgbouncer]
pool_mode = transaction
default_pool_size = 20
max_client_conn = 1000
listen_port = 6432
; auth per your setup
```

| Setting | Guidance |
|---------|----------|
| `default_pool_size` | Server conns **per DB/user** toward Postgres — size from budget |
| `max_client_conn` | App-side fan-in ceiling |
| `pool_mode` | `transaction` for APIs ⭐ |
| Admin DB | Optional separate entry / session pool for migrate |

### RDS Proxy / cloud proxies

Same idea: proxy multiplexes; still size **app + proxy → DB** and watch idle client timeouts.

---

## Step-by-step

### 1. Inventory connections

```text
Web processes:     N = 4  (e.g. Fly count / K8s replicas)
Workers:           M = 2
Pool per web:      P = 10
Pool per worker:   Q = 10
Other:             BI tool, Nest, etc. = 5
Headroom:          10

Need ≈ 4×10 + 2×10 + 5 + 10 = 75 server-side (without external pooler)
```

If Postgres allows 100, you are tight. Prefer **PgBouncer** with `default_pool_size` 20–40 and **lower** app pools or accept pooler math.

### 2. Configure the ORM pool (Node long-lived)

**Drizzle + `pg`:**

```ts
// sketch
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // pooled URL in runtime
  max: Number(process.env.DB_POOL_MAX ?? 10),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

export const db = drizzle(pool);
```

**Prisma:**

```prisma
// schema — URL points at pooler for runtime
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // directUrl = env("DATABASE_URL_DIRECT") // migrate
}
```

```ts
// sketch
const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } },
  // connection_limit via URL ?connection_limit=5 or Prisma defaults — set deliberately
});
```

Prisma: use **`directUrl`** for migrations when `DATABASE_URL` is the pooler.

### 3. Serverless defaults

| Deploy | Guidance |
|--------|----------|
| Lambda / Cloud Function | Pool **max 1** (or vendor serverless driver); **pooled** URL ⭐ |
| Vercel / edge | Prefer serverless driver + pooler; avoid large `Pool` |
| Many concurrent isolates | Assume **worst-case** concurrent isolates × max |

```ts
// sketch — serverless-ish
const pool = new Pool({
  connectionString: process.env.DATABASE_URL_POOLED,
  max: 1,
  idleTimeoutMillis: 10_000,
});
```

### 4. Env split

```bash
# runtime (API + workers)
DATABASE_URL=postgres://…@pooler-host:6432/app   # transaction pooler

# migrate / admin jobs
DATABASE_URL_DIRECT=postgres://…@primary:5432/app
```

```ts
// sketch migrate entrypoint
process.env.DATABASE_URL = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL;
// run drizzle-kit / prisma migrate
```

### 5. RLS + poolers

```ts
// sketch — transaction-local tenant GUC (pool-safe)
await db.transaction(async (tx) => {
  await tx.execute(sql`SELECT set_config('app.tenant_id', ${tenantId}, true)`); // true = LOCAL
  // queries under RLS
});
```

Never set a session GUC on a borrowed connection and return it to a transaction pool without reset — **`SET LOCAL` / transaction scope** only. See [`rls-postgres.md`](./rls-postgres.md).

### 6. Health / readiness

Readiness may check “can borrow a connection + `SELECT 1`” — but **don’t** hold connections open in the probe loop. See [`health-readiness.md`](./health-readiness.md).

### 7. Observe saturation

| Metric / log | Action |
|--------------|--------|
| `connection timeout` / `too many connections` | Lower app max, add pooler, raise plan, fix N+1 |
| Pool wait time high | More server pool **or** fewer slow queries |
| Postgres `max_connections` near cap | Rebalance; kill idle; pooler |
| Idle in transaction | Fix app bug — holds slots |

N+1 multiplies connections and time: [`query-performance-n1.md`](./query-performance-n1.md).

---

## Sizing cheat sheet

| Topology | Starting point (adjust with metrics) |
|----------|--------------------------------------|
| 1 Node API, no pooler | `max` 10–20; leave headroom for psql/migrate |
| N APIs + workers, PgBouncer | App `max` 5–15; PgBouncer `default_pool_size` from PG budget |
| Serverless | `max` 1 + **pooled** URL |
| Neon free/small | Stay low; prefer pooler host always for web |
| Heavy workers (BullMQ concurrency 20) | Worker pool ≥ concurrency is **wrong** — queries share pool; size from in-flight queries, not job concurrency alone |

```text
Rough: peak_in_flight_queries ≈ concurrent_requests × queries_per_request
If queries_per_request is 40 (N+1), you need a fix, not a bigger pool alone.
```

---

## Hard rules

1. **Runtime uses pooler URL** on serverless / multi-instance ⭐  
2. **Migrations use direct/session** when required ⭐  
3. **Math the budget** before raising `max`  
4. **Transaction-local** tenant settings with transaction pooling  
5. **Short transactions** — pool slots are money  
6. **One primary OLTP** — dual databases double pool complexity  
7. **Fix N+1 before “just add connections”**

---

## Verify

- [ ] Runtime `DATABASE_URL` is the **pooled** endpoint where applicable.
- [ ] Migrate CI uses **direct** URL / session mode.
- [ ] `instances × pool` (or PgBouncer server pool) **fits** `max_connections` with margin.
- [ ] Load test does **not** throw `too many connections`.
- [ ] RLS tenant GUC is transaction-local under transaction pooling.
- [ ] Workers and web share one budget story (documented).

```sql
-- on primary
SHOW max_connections;
SELECT count(*) FROM pg_stat_activity;
SELECT usename, application_name, state, count(*)
FROM pg_stat_activity
GROUP BY 1, 2, 3
ORDER BY 4 DESC;
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`database-features-matrix.md`](./database-features-matrix.md) | Postgres as OLTP default |
| [`query-performance-n1.md`](./query-performance-n1.md) | Fewer queries → less pool pressure |
| [`rls-postgres.md`](./rls-postgres.md) | Pool-safe tenant context |
| [`transactions-consistency.md`](./transactions-consistency.md) | Short txns |
| [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) / [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) | Client setup |
| [`preview-env-database.md`](./preview-env-database.md) | Ephemeral DB budgets |
| [`../research/data-layer-2026.md`](../research/data-layer-2026.md) | Pooling research section |

---

## Decision block template

```text
Decision: Runtime DATABASE_URL = managed transaction pooler (Neon/Supabase/PgBouncer)
App pool max: <N> per instance; budget math: …
Migrate: DATABASE_URL_DIRECT / session
RLS: set_config LOCAL inside transaction only
Not chosen: per-request connections, max=100 on serverless, session SET without LOCAL
```
