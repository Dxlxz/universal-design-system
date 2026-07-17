# Backend version matrix (2026) — **CRITICAL SSOT**

**Purpose:** Single source of truth for **target major lines** of server-side runtime and libraries when building product APIs that pair with UDS clients.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**As of:** **2026-07-17**  
**Note:** Versions don’t design UI — wrong majors and dual ORMs do (connection storms, type drift, dual migrate). APIs stay **JSON not UI**.

**Verify at install time:** Patch lines move weekly. Run `npm view <pkg> version` / `pnpm view <pkg> version` before locking. This doc records **supported lines**, not eternal pins.

**Companions:**

| Doc | Role |
|-----|------|
| [`decisions/backend.md`](./decisions/backend.md) | What to pick (⭐) |
| [`decisions/CHEATSHEET.md`](./decisions/CHEATSHEET.md) | One screen |
| [`README.md`](./README.md) | Backend index |
| [`../research/frontend-version-matrix-2026.md`](../research/frontend-version-matrix-2026.md) | **Client** majors / UDS peers |
| [`../research/top-backend-http-frameworks-2026.md`](../research/top-backend-http-frameworks-2026.md) · [`top-api-2026.md`](../research/top-api-2026.md) · [`top-databases-orms-2026.md`](../research/top-databases-orms-2026.md) · [`top-caching-queues-2026.md`](../research/top-caching-queues-2026.md) · [`top-js-runtimes-2026.md`](../research/top-js-runtimes-2026.md) | Evidence |

UDS monorepo itself is FE/DS packages — it may not pin every server library below. **Product apps** own their lockfiles; this matrix is the **recommended greenfield line**.

---

## How to read this SSOT

| Column | Meaning |
|--------|---------|
| **Target line** | Major (and recommended band) for greenfield product backends (2026-07-17) |
| **Living pin policy** | How to treat patches / minors |
| **Notes** | Breakages, serverless/edge, dual-stack debt |

**Policy:** Prefer **one major** of each tool per app. Dual ORM, dual HTTP frameworks for the same domain, or dual job systems = hidden debt.

---

## Living pins policy

| Rule | Practice |
|------|----------|
| **Matrix = target lines** | Not a substitute for lockfile |
| **Verify npm before major bumps** | `pnpm view hono version` · `pnpm view drizzle-orm version` · etc. |
| **One TypeScript major** across monorepo | Align API package with web app |
| **CI is truth for a given repo** | `pnpm run verify` / test/migrate gates |
| **Re-check quarterly** | Pair with [`research-freshness-cadence.md`](../research/research-freshness-cadence.md) |
| **Document intentional lag** | If you stay on Express 4, say so in a Decision block |

```bash
# examples — run at install / upgrade time
pnpm view node version
pnpm view hono version
pnpm view fastify version
pnpm view @trpc/server version
pnpm view zod version
pnpm view drizzle-orm version
pnpm view prisma version
pnpm view ioredis version
pnpm view bullmq version
pnpm view inngest version
pnpm view @opentelemetry/api version
pnpm view @sentry/node version
```

---

## Hard rules

| Rule | Why |
|------|-----|
| **Node prefer 22 LTS** | 20 still OK if `engines` allow; 18 EOL for new work |
| **One HTTP framework per domain API** | Error/auth middleware drift |
| **One ORM** | Dual migrate paths |
| **One job system** for the same work | Dual retry/DLQ semantics |
| **Serverless = pooler-aware** | Exhausted PG connections melt Neon/Supabase |
| **Edge ≠ full Node** | Native modules, long jobs, some ORMs fail on Workers |
| **Align Zod major with FE** when sharing schemas | Avoid dual Zod copies / type skew |

---

## Core runtime & language

| Tool | Target line (2026-07-17) | Living pin policy | Notes |
|------|--------------------------|-------------------|-------|
| **Node.js** | **22.x LTS** (prefer); **20.x** OK | Pin minor in `.nvmrc` / Volta / CI image | UDS monorepo `engines: >=20` — prefer 22 for APIs |
| **TypeScript** | **5.8+** (5.8 / 5.9 band) | One version workspace-wide | Match FE matrix |
| **pnpm** | **9.x** | `packageManager` field | Don’t mix npm/yarn lockfiles |
| **Bun** | Optional runtime | Only if intentional | Elysia path; verify native addons |
| **Deno** | Opt-in | — | Not default UDS product API |

---

## HTTP frameworks

| Tool | Target line | Stance | Notes |
|------|-------------|--------|-------|
| **Hono** | **Current stable 4.x** (verify npm) | ⭐ Portable / edge / BFF | Multi-runtime; pair with Zod / tRPC adapter |
| **Fastify** | **5.x** (verify npm; 4.x maintain) | ⭐ Long-running Node | Schema plugins; Node-first |
| **NestJS** | **11.x** band (verify npm) | Caution — team structure only | Heavy for small CRUD; OK if org-standard |
| **Express** | **4.x** legacy; **5.x** if upgrading legacy | Legacy — not greenfield ideal | Prefer Hono/Fastify for new |
| **Next.js route handlers** | Match app **Next 15.x** (FE matrix) | Thin BFF / webhooks | Don’t trap whole domain forever |

See [`top-backend-http-frameworks-2026.md`](../research/top-backend-http-frameworks-2026.md).

---

## API contracts & validation

| Tool | Target line | Stance | Notes |
|------|-------------|--------|-------|
| **tRPC** | **11.x** (`@trpc/*` — verify npm) | ⭐ Internal TS monorepo | Pair TanStack Query on client |
| **Zod** | **3.x** still common; **4.x** if ecosystem ready (verify) | ⭐ Default schemas | **Align FE + API**; don’t dual-major without care |
| **OpenAPI** | 3.1 documents | ⭐ Public APIs | Codegen optional (Orval, openapi-typescript) |
| **ts-rest / oRPC** | Current stable (verify) | Hybrid option | Don’t stack with tRPC for same routes |
| **GraphQL Yoga / Apollo** | Current (verify) | Only if org graph exists | Not default |

---

## Database & ORM

| Tool | Target line | Stance | Notes |
|------|-------------|--------|-------|
| **PostgreSQL** | **16.x** (⭐); 17 when host supports | ⭐ OLTP SoR | Local Compose: `postgres:16` |
| **Drizzle ORM** | Current stable **0.x / kit** (verify npm) | ⭐ Lean pick | `drizzle-kit` migrate; edge-friendlier |
| **Prisma** | **6.x** band (verify npm) | ⭐ Batteries pick | Serverless: driver adapters / accelerate patterns |
| **pg / postgres.js** | Current (verify) | Drivers | Prefer via ORM unless tiny service |
| **@neondatabase/serverless** | Current | Serverless Neon | WebSocket / pooler URLs |
| **MySQL** | 8.x if committed | Non-default | Don’t dual with PG |
| **SQLite** | 3.x | Tools / single-node | Not multi-instance SaaS default |

**Dual ORM = debt.** Pick Drizzle *or* Prisma.

---

## Cache, queues, realtime infra

| Tool | Target line | Stance | Notes |
|------|-------------|--------|-------|
| **Redis** | **7.x** | ⭐ Cache / jobs / rate-limit | Compose: `redis:7` · Upstash for serverless |
| **Valkey** | Redis-compatible | OK substitute | Same protocol care |
| **BullMQ** | **5.x** (verify npm) | ⭐ Node workers | Needs long-lived process + Redis persistence story |
| **Inngest** | Current stable SDK (verify) | ⭐ Durable jobs | Good when workers are painful |
| **ioredis** / **node-redis** | Current matching Redis 7 | Client | Prefer one Redis client lib |
| **SSE / WS libs** | App-specific | SSE first | See `top-realtime-2026.md` |

---

## Auth (server)

| Tool | Target line | Stance | Notes |
|------|-------------|--------|-------|
| **Better Auth** | Current stable (verify) | ⭐ Own-DB default | Users in Postgres |
| **Clerk** SDK | Current (verify) | Speed / hosted | Headless + UDS UI |
| **@supabase/supabase-js** / auth helpers | Current (verify) | If Supabase stack | RLS pairing |
| **Auth.js** | Current v5 band (verify) | Legacy/Next paths | Don’t invent parallel session stores |

---

## Search, vectors, storage (common)

| Tool | Target line | Stance | Notes |
|------|-------------|--------|-------|
| **pgvector** | Extension on PG 16 | ⭐ First RAG path | Same OLTP DB until scale forces split |
| **Meilisearch / Typesense** | Current major (verify) | When FTS UX needs | Not day-one required |
| **S3 / R2 SDKs** | AWS SDK v3 · CF R2 S3-compatible | ⭐ Private + presigned | See object-storage research |
| **Stripe** | API version pinned in code | ⭐ Payments | Webhook signing secret rotate story |

---

## Observability

| Tool | Target line | Stance | Notes |
|------|-------------|--------|-------|
| **OpenTelemetry** (API + SDK) | **Current stable OTel JS** (verify) | ⭐ Traces when needed | Export to Tempo/Jaeger/vendor |
| **Sentry** (`@sentry/node`) | **Current 8+/9+ band** (verify npm) | ⭐ Errors default | Release + `requestId` tag |
| **pino** / structured logs | Current | ⭐ JSON logs | Correlate `requestId` / `traceId` |
| **PostHog** | Current | Product analytics | PII policy; not APM substitute |

---

## Testing (API)

| Tool | Target line | Stance | Notes |
|------|-------------|--------|-------|
| **Vitest** | **3.x** (align FE matrix) | ⭐ Unit / integration | One runner with monorepo |
| **Playwright** | Recent 1.4x–1.5x | E2E through UI | Full-stack critical paths |
| **MSW** | Current | Client mocks | Don’t mock away authz tests on server |
| **Pact / OpenAPI contract** | As needed | Public API | See `top-contract-testing-2026.md` |

---

## Compatibility notes (serverless, edge, poolers)

### Serverless Postgres poolers

| Topic | Guidance |
|-------|----------|
| **Problem** | Each lambda/instance opens PG connections → **pool exhaustion** |
| **Do** | Use provider **pooler URL** (Neon pooler, Supabase pooler, PgBouncer, RDS Proxy) |
| **Do** | Prefer **few** connections per instance; set pool `max` deliberately |
| **Drizzle / Prisma** | Follow current serverless driver / adapter docs for your host |
| **Don’t** | Huge `connection_limit` on every serverless instance |
| **Don’t** | Long transactions in short-lived functions |

### Edge / Workers limits

| Topic | Guidance |
|-------|----------|
| **CPU / time** | Short requests only; no heavy BullMQ workers on the isolate |
| **Node APIs** | Not all `node:*` modules exist — prefer Hono portable code |
| **ORM** | Some Prisma engines need Node; Drizzle + HTTP/ws drivers often easier |
| **Secrets** | Platform secret store; never ship in client |
| **Split** | Edge BFF → origin API (Fly/Railway) for DB-heavy work |

### Redis on serverless

| Topic | Guidance |
|-------|----------|
| **Upstash** | REST/HTTP-friendly; good for cache/rate-limit |
| **BullMQ** | Wants **long-lived workers** — run worker as separate process/service |
| **Persistence** | Job queues need Redis durability settings appropriate to loss tolerance |

### Nest caution

| Topic | Guidance |
|-------|----------|
| **When** | Large team, established Nest standards, DI-heavy domain |
| **When not** | MVP CRUD, small team, edge-first |
| **Debt** | Module boilerplate + upgrade surface — accept consciously |

### Express legacy

| Topic | Guidance |
|-------|----------|
| **Maintain** | Security patches, wrap in modular boundaries |
| **Greenfield** | Prefer **Hono** or **Fastify** |
| **Strangler** | New routes on new host behind gateway if needed — one auth story |

### tRPC + public REST

| Topic | Guidance |
|-------|----------|
| **OK** | tRPC for web app · REST `/v1` for partners |
| **Debt** | Two uncoordinated write paths to same tables without shared services |
| **Do** | Domain functions shared; adapters thin |

---

## Snapshot defaults (agent quick map)

| Area | Target |
|------|--------|
| Node | **22 LTS** |
| HTTP | **Hono** or **Fastify** |
| Internal API | **tRPC + Zod** |
| Public API | **REST + OpenAPI** |
| DB | **Postgres 16** |
| ORM | **Drizzle *or* Prisma** |
| Cache | **Redis 7** |
| Jobs | **BullMQ *or* Inngest** |
| Vectors | **pgvector** |
| Errors product | **Sentry** |
| Traces | **OpenTelemetry** when needed |
| Local | Compose **PG 16 + Redis 7** |

---

## Related FE pins (don’t confuse)

Client React/Next/Vite/Tailwind lines live in [`frontend-version-matrix-2026.md`](../research/frontend-version-matrix-2026.md).  
`@uds/react` still requires **Tailwind v4** and React **>=18** (ship 19.x) — backend versions do not relax that.

---

**Last updated:** 2026-07-17 · **As of date for target lines:** 2026-07-17
