# Backend tips & tricks

Scannable power-user list for humans and agents shipping **product APIs** as the **backend layer of Full-Stack UDS** (next to UDS clients).

**Motto:** *Simple. Optimal. No hidden debt.*  

**API playbook (must/avoid/tips):** [`guides/api-design-playbook.md`](./guides/api-design-playbook.md)  
**DB features matrix:** [`guides/database-features-matrix.md`](./guides/database-features-matrix.md)  
**Last updated:** 2026-07-17

### Full-stack + anti-slop (start here)

| Pointer | Why |
|---------|-----|
| **Backend layer of Full-Stack UDS** | This tree = system of records for API/data/jobs — **not** `@uds/server`; index: [`README.md`](./README.md) |
| **Pair with FE** | Client presentation uses `@uds/*` + [`../guides/tips-and-tricks.md`](../guides/tips-and-tricks.md); map errors via async empty/error guides |
| **Reject AI / product slop** | Dual HTTP stacks, microservices-for-scale theater, silent bulk jobs, UI-only authz, leaking stack traces as “UX” — see [anti-slop gallery](../design/anti-slop-gallery.md) · [ai-slop research](../research/ai-slop-anti-patterns-2026.md) · cheatsheet Reject rows |
| **Full-stack definition** | [`../research/full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md) |
| **JSON not UI** | Stable error `code` + message + requestId; never return design-system chrome from the API |

| Need more depth | Open |
|-----------------|------|
| Backend SSOT index | [`README.md`](./README.md) |
| Server decision tables | [`decisions/backend.md`](./decisions/backend.md) |
| One-screen defaults | [`decisions/CHEATSHEET.md`](./decisions/CHEATSHEET.md) |
| Version lines | [`version-matrix-2026.md`](./version-matrix-2026.md) |
| Tool evidence (`top-*`) | [`../research/README.md`](../research/README.md) |
| FE tips (parallel) | [`../guides/tips-and-tricks.md`](../guides/tips-and-tricks.md) |
| Local Compose | [`../guides/compose-fullstack-local.md`](../guides/compose-fullstack-local.md) |
| tRPC + UDS UI | [`../guides/trpc-query-uds.md`](../guides/trpc-query-uds.md) |
| Naming · normalize · API dialect | [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) · [`guides/api-design-playbook.md`](./guides/api-design-playbook.md) |
| Package SemVer (when publishing contracts) | [`../governance/versioning.md`](../governance/versioning.md) |

### Naming (backend defaults)

| Layer | Dialect |
|-------|---------|
| DB | `snake_case` |
| JSON | `camelCase` (map once) |
| REST paths | kebab plural `/v1/…` |
| Error codes | stable `SCREAMING_SNAKE` or dotted |
| Time | UTC storage · ISO-8601 wire |

---

## Agent workflow

| Tip | Why |
|-----|-----|
| **Cheatsheet → `backend.md` ⭐ → Decision block → research only if needed** | Stops option-spam |
| **Research = what/why · Guides = how · Decisions = pick** | Don’t re-rank tools while writing SQL |
| **JSON not UI** | Never return design-system chrome from the API |
| **Emit Decision block** on stack/data/auth/jobs choice | Protocol: `agents/decisions/00-decision-protocol.md` |
| **Ask only for legal/compliance / true product forks** | Defaults cover most SaaS APIs |
| **Share Zod semantics with FE; re-validate on server** | Client types are not trust |

### Decision block (paste)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | |
| **Domain** | Stack \| Backend |
| **Why** | |
| **Rejected** | — |
| **Debt risk** | Low \| Med \| High |
| **Source table** | `docs/backend/decisions/backend.md` § |
```

---

## Architecture & API

| Tip | Why |
|-----|-----|
| **Modular monolith until it hurts** | Microservices tax is real |
| **One HTTP host per domain** | Dual middleware = dual bugs |
| **tRPC internal · REST public** | Audience-shaped contracts |
| **Thin adapters, fat domain functions** | tRPC and REST can share logic |
| **Version public APIs** (`/v1`) | Breaking changes need a home |
| **Idempotency-Key on creates/money** | Retries and double-clicks happen |
| **Cursor pagination by default** | Offset deep pages get expensive |
| **Stable error `code` + `message` + `requestId`** | UDS can show what/why/next; support can correlate |
| **Honest HTTP status** | Don’t 200 everything with `{ success: false }` only |
| **No unbounded `findMany()`** | Prod melt waiting to happen |

---

## Data & ORM

| Tip | Why |
|-----|-----|
| **Postgres is SoR; Redis is not** | Durability story |
| **One ORM (Drizzle *or* Prisma)** | Dual migrate = debt |
| **Migrations in CI; expand/contract for hot columns** | Zero-downtime discipline |
| **Index what you filter/sort/join** | `EXPLAIN ANALYZE` before guessing |
| **N+1: batch or join deliberately** | ORMs hide loops — profile list endpoints |
| **Transactions for multi-row invariants** | Partial writes corrupt trust |
| **Soft-delete needs query defaults** | Forgotten `deleted_at` filters = ghosts |
| **JSONB before second database** | Most “document” needs fit PG |
| **pgvector before dedicated vector DB** | One less system until scale forces it |
| **UTC timestamps in DB** | Localize in UI with `Intl` |

### Dual-write smells

| Smell | Prefer |
|-------|--------|
| Write Postgres **and** Mongo/Elastic in one request without outbox | **Outbox** / CDC / single write + async project |
| Update cache and DB without invalidation order | **DB first**, then invalidate; or TTL + accept stale bound |
| “Fire webhook + commit” without transactional outbox | **Outbox table** → worker delivers |
| Dual ORM writing same tables | **One** access layer |

---

## Connections, pools, serverless

| Tip | Why |
|-----|-----|
| **Pooler URL on serverless** | Neon/Supabase/PgBouncer exist for a reason |
| **Set pool `max` per instance deliberately** | N instances × max = can exceed PG `max_connections` |
| **Don’t hold connections across await of external HTTP** | Pool starvation |
| **Workers ≠ lambda for BullMQ** | Long-lived process for Redis queues |
| **Health check: DB + Redis, not only process up** | Ready vs alive |
| **Compose PG 16 + Redis 7 locally** | Match prod majors — [`compose-fullstack-local.md`](../guides/compose-fullstack-local.md) |

### Pool exhaustion — quick checks

1. How many app instances × pool size?  
2. Using transaction pooler vs session pooler correctly?  
3. Leaked clients (connect without release)?  
4. Long transactions / ` fore UPDATE` locks?  
5. Migration or admin tool holding sessions?

---

## Auth, tenancy, security

| Tip | Why |
|-----|-----|
| **Authz on every mutation + sensitive read** | Login ≠ authorization |
| **Never trust client `orgId` alone** | Bind to session membership |
| **Server enforces RBAC; UI only reflects** | Hide ≠ secure |
| **httpOnly cookies · deliberate SameSite · CSRF story** | Session theft / cross-site posts |
| **Hash secrets at rest; never log tokens** | Breach surface |
| **Rate-limit auth and public write routes** | Credential stuffing / abuse |
| **Webhook: verify signature before side effects** | Fake Stripe/GitHub events |
| **Principle of least privilege on DB roles** | Migrations role ≠ app role when possible |

---

## Jobs, webhooks, async

| Tip | Why |
|-----|-----|
| **One job system** (BullMQ *or* Inngest) | One retry/DLQ mental model |
| **Retries with backoff + jitter** | Thundering herd |
| **Idempotent consumers** | At-least-once delivery is normal |
| **Dead-letter + alert** | Silent failure is the worst failure |
| **Don’t do heavy work in the request** | Timeouts + user-facing latency |
| **Surface job status to UI** | UDS loading/progress/error — research job UX doc |
| **Webhook retries will hit you** | Idempotency + signature + 2xx only when committed |

### Webhook handler recipe (inbound)

```text
1. Read raw body
2. Verify HMAC / provider signature
3. Parse + validate payload (Zod)
4. Dedupe on provider event id (idempotent store)
5. Enqueue domain work OR apply in transaction
6. Return 2xx quickly
```

---

## Observability & debug order

When production “is slow / wrong / 500s,” work **top → bottom**; stop at first solid fix:

### Debug order (API)

1. **`requestId` / `traceId`** — can you find one failing request end-to-end?  
2. **Status class** — 4xx (client/authz/validation) vs 5xx (server) vs 429  
3. **Sentry / error group** — new release? regression?  
4. **Logs around the id** — validation fail, authz deny, timeout  
5. **DB** — slow query, locks, pool wait, connection errors  
6. **Redis / queue** — backlog, failed jobs, memory  
7. **Downstream** — Stripe/Resend/S3 latency or outage  
8. **Deploy / config** — bad env, wrong pooler URL, cert, region  
9. **Load / abuse** — traffic spike, missing rate limit  
10. **Code path** — N+1, full table scan, unbounded list  

### Observability hygiene

| Tip | Why |
|-----|-----|
| **Tag Sentry with `requestId`, release, tenant hash** | Supportable |
| **Structured JSON logs** | Grep/aggregate beats string soup |
| **OTel when multi-service or mystery p95** | Don’t buy five APMs day one |
| **Alert on user pain** (error rate, latency SLO) | Not every debug log |
| **PII discipline** | No raw emails/tokens in logs by default |
| **UI still shows errors** | Sentry ≠ empty/error state |

---

## Time, money, correctness

| Tip | Why |
|-----|-----|
| **Store UTC; display local** | Off-by-one-day bugs |
| **Money as integer minor units** (cents) | Float debt |
| **Idempotent payment / seat changes** | Double charge / double seat |
| **Compare timestamps with clear rules** | Trial expiry, grace periods |
| **Feature flags for risky rollouts** | Server-side entitlements truth |

---

## Testing that pays rent

| Tip | Why |
|-----|-----|
| **Unit domain logic without HTTP when pure** | Fast |
| **Integration: authz allow + deny paths** | Security regressions |
| **One test that hits real PG in CI** (or testcontainers) | ORM fantasy vs SQL reality |
| **Contract tests for public REST** | Partner breakages |
| **Don’t only MSW the client** | Server bugs hide |
| **Load-test list endpoints before launch** | N+1 shows up under concurrency |

---

## DX power commands (typical product monorepo)

```bash
# versions (verify before pin)
pnpm view hono version
pnpm view drizzle-orm version
pnpm view bullmq version

# local infra
docker compose up -d   # postgres:16 redis:7

# quality gates (names vary by app)
pnpm exec tsc --noEmit
pnpm test
pnpm db:migrate        # or drizzle-kit / prisma migrate

# redis / queue sanity
redis-cli ping
# bullmq: check failed counts in your board / metrics
```

---

## “Usually don’t” (hidden debt)

| Smell | Prefer |
|-------|--------|
| Microservices for one deploy unit | Modular monolith |
| Dual ORM | One of Drizzle / Prisma |
| Dual queues for same jobs | BullMQ *or* Inngest |
| GraphQL + tRPC same product no plan | One primary style per audience |
| Redis as SoR | Postgres |
| Nest for tiny CRUD | Hono / Fastify |
| Express greenfield “because tutorials” | Hono / Fastify |
| HTML email *and* JSON both invented ad hoc | Resend + React Email + stable API errors |
| God `utils/db.ts` with ambient tenant | Explicit context per request |
| Silent catch + empty return | Log + typed error + metrics |
| “We’ll add indexes later” on hot paths | Index with the query |
| Returning stack traces to browsers | Stable error contract |
| API design tokens / CSS classes | **JSON not UI** — UDS on client |

---

## Pair with UDS client (don’t forget)

| Server responsibility | Client (UDS) responsibility |
|----------------------|-----------------------------|
| Authz + stable errors | Map `code` → copy + next action |
| Pagination cursors | Infinite query / table state |
| Job status API | Progress / empty / error chrome |
| Rate limit `Retry-After` | Respect + message |
| No UI chrome in JSON | Tokens, radius, components |

FE recipe: skeleton + empty + error on every async surface — [`async-states-empty-error.md`](../guides/async-states-empty-error.md).

---

## Related

| Doc | Role |
|-----|------|
| [`decisions/backend.md`](./decisions/backend.md) | Full decision tables |
| [`decisions/CHEATSHEET.md`](./decisions/CHEATSHEET.md) | Defaults |
| [`version-matrix-2026.md`](./version-matrix-2026.md) | Target majors |
| [`../guides/tips-and-tricks.md`](../guides/tips-and-tricks.md) | FE parallel tips |
| [`../research/top-observability-2026.md`](../research/top-observability-2026.md) | Sentry / OTel |
| [`../research/top-webhooks-integrations-2026.md`](../research/top-webhooks-integrations-2026.md) | HMAC / retries |
| [`../research/top-caching-queues-2026.md`](../research/top-caching-queues-2026.md) | Redis / BullMQ / Inngest |
| [`../research/top-databases-orms-2026.md`](../research/top-databases-orms-2026.md) | PG / ORM |
| [`../../../agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md) | Product/FE cheatsheet |

**Last updated:** 2026-07-17
