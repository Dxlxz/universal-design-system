# Backend — decision maker

**Domain:** Server architecture, HTTP, API contracts, data, auth, jobs, ops for products that use **UDS on the client**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

Pick the **smallest set** that meets constraints. Do not collect frameworks.  
**JSON not UI** — APIs never become a second design system.

**Companions:**

| Doc | Role |
|-----|------|
| [`CHEATSHEET.md`](./CHEATSHEET.md) | One-screen defaults |
| [`../version-matrix-2026.md`](../version-matrix-2026.md) | Target majors / living pins |
| [`../tips-and-tricks.md`](../tips-and-tricks.md) | Ops & debug |
| [`../README.md`](../README.md) | Backend folder index |
| [`../../../agents/decisions/00-decision-protocol.md`](../../../agents/decisions/00-decision-protocol.md) | Decision block protocol |
| [`../../../agents/decisions/tech-stack.md`](../../../agents/decisions/tech-stack.md) | Client stack |
| Research | [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-vector-db-rag-infra-2026.md`](../../research/top-vector-db-rag-infra-2026.md) |

---

## 0. Hard constraints (answer first)

| Question | Impacts |
|----------|---------|
| One TS team, monorepo? | tRPC internal vs REST-only |
| Public / multi-language clients? | REST + OpenAPI required |
| Edge isolate vs long-running Node? | Hono portable vs Fastify Node; job runners |
| Multi-tenant SaaS? | org isolation, RLS vs app checks |
| Money / webhooks / bulk import? | Idempotency + queues |
| Team size / structure need? | Modular monolith vs Nest vs microservices |
| Time to first ship? | Fewer packages, no K8s day one |

If unanswered, assume: **TypeScript monorepo, one product team, Postgres, authenticated web app with UDS UI, internal API + maybe later public REST**.

---

## Hard rules (do not break)

| # | Rule | Why |
|---|------|-----|
| 1 | **One primary HTTP host** per domain API | Dual Express+Nest+ad-hoc handlers = drift |
| 2 | **One contract style per audience** | tRPC internal · REST public — planned bridge, not spaghetti |
| 3 | **Validate every input on the server** | Client types are not trust |
| 4 | **Stable error shape** | UDS clients need code + message + safe details — not stack dumps |
| 5 | **Authz on every mutation (and sensitive read)** | Middleware ≠ “checked at login once” |
| 6 | **One OLTP database** | Dual-write Postgres+Mongo without plan = debt |
| 7 | **One ORM / access layer** | Drizzle *or* Prisma — never both on same domain |
| 8 | **One job system** | BullMQ *or* Inngest — not dual queues for the same work |
| 9 | **Idempotency for money, webhooks, “create” retries** | Networks retry; users double-click |
| 10 | **JSON not UI** | No HTML/CSS/design tokens in API payloads as chrome |
| 11 | **UTC in storage; localize at edges** | Timezone bugs are silent data corruption |
| 12 | **Secrets never in git / client bundles** | Doppler/Infisical/platform secrets |
| 13 | **Server enforces tenancy** | UI org switcher is not a security boundary |
| 14 | **Prefer modular monolith** until multi-team deploy pain is real | Microservices tax is real |

---

## 1. Architecture

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Modular monolith** ⭐ | One deploy, clear modules, simple ops | Needs discipline on boundaries | **Low** | Default for almost all product APIs |
| Modular monolith + **extract worker** | Scale jobs independently | Two processes | Low–Med | Heavy jobs / different scaling curve |
| **Microservices** | Independent deploy/scale | Network, versioning, dual stores | **High** | Multi-team, proven scale seams |
| Serverless functions only | Cheap idle, simple deploy | Timeouts, cold start, connection limits | Med | Thin BFF / webhooks; not complex domains |
| “Distributed monolith” (many services, one DB, chatty) | — | Worst of both | **Very high** | Never |

**UDS default:** **Modular monolith** (packages or folders by domain: `auth`, `billing`, `core`, …) on **one** HTTP process (+ optional worker).

```text
Need independent scale/release for one seam after measuring?
  → Extract that module (worker or service)
Else
  → Stay modular monolith
```

---

## 2. HTTP framework

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Hono** ⭐ portable / edge | Multi-runtime, tiny, great DX | Compose your own structure | Low | Edge, Workers, portable TS API, BFF |
| **Fastify** ⭐ Node long-running | Throughput, schema plugins, mature Node | Node-centric | Low | Container/VM Node API, high RPS |
| **NestJS** | Structure, DI, enterprise patterns | Heavy for small apps | Med–High | Large team *wants* full framework |
| **Express** | Universal tutorials | Unstructured mega-apps; weaker defaults | Med–High | **Legacy only** — not greenfield ideal |
| **Next Route Handlers / Actions** | Colocated with UI | Easy to trap whole domain in Next | Med | Webhooks, uploads, cookie mutations, thin BFF |
| **Elysia** | Bun-native types/speed | Bun lock-in | Med | Intentional Bun runtime only |

**UDS default:**

- **Hono** when portable/edge/BFF or “one router everywhere.”
- **Fastify** when long-running **Node** service is the home and RPS matters.
- **Nest** only if team size + structure demand it (emit Decision with debt).
- **Express** = maintain or strangler; don’t start greenfield.

tRPC / OpenAPI sit **on** the host — they are not a substitute for choosing the server.

---

## 3. API style (contract)

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **tRPC + Zod** ⭐ internal | E2E TS types, Query-friendly | TS clients mainly | Low | TS monorepo web/RN |
| **REST + OpenAPI** ⭐ public | Universal, docs, SDKs | More boilerplate | Low–Med | Partners, mobile non-TS, public API |
| **ts-rest / oRPC** | Types + OpenAPI hybrid | Newer ecosystems | Med | Want both without dual stacks |
| **GraphQL** | Flexible reads | N+1 culture, complexity | Med–High | Org already has a graph |
| **gRPC** | Service-to-service perf | Poor browser story | Med | Internal mesh only |
| **Server Actions as only API** | Fast Next demos | Multi-client / public API pain | High if forced | Trivial mutations only |

**UDS default:** **tRPC + Zod** for first-party TS clients · **REST + OpenAPI** (`/v1`) for public/multi-client.  
**Reject:** Apollo + tRPC dual clients for the same product without a written plan.

Client data layer (not this table): **TanStack Query** — see FE `tech-stack.md`.

---

## 4. Validation

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Zod** ⭐ | Share with FE/RHF, tRPC native | Bundle size if mis-shared to edge | Low | Default TS monorepo |
| Valibot / ArkType | Lighter / different DX | Split schemas if FE is Zod | Med | New greenfield all-in |
| Fastify JSON Schema / TypeBox | Fastify-native | Dual with Zod on tRPC | Med | Fastify-only REST |
| Hand-rolled checks | No deps | Bugs, drift | High | Never for non-trivial APIs |

**Rule:** Same **semantic** constraints as the form where possible; **always** re-validate on server.

---

## 5. Database (OLTP)

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Postgres** ⭐ | Relational integrity, JSONB, FTS, ecosystem | You run/migrations | **Low** | Default product OLTP |
| **Neon / Supabase / RDS** (hosted PG) | Ops offload, branching (Neon) | Vendor specifics | Low | Prefer managed |
| MySQL / PlanetScale | Fine if committed | Dual PG+MySQL | Med | Existing MySQL shop |
| Mongo as primary | Document flexibility | Relational pain later | Med–High | Truly document-native domain |
| **Redis as primary** | Fast | Not durable SoR | **High** | Never for system of record |
| SQLite | Simple single-node | Multi-instance limits | Low–Med | Local/edge single-writer tools |

**UDS default:** **Postgres 16** (see version matrix). Use **JSONB** before adopting a second database.  
**Search:** Postgres FTS first → Meili/Typesense when product UX needs it.  
**Vectors:** **pgvector** beside OLTP first → dedicated vector DB when scale demands.

---

## 6. ORM / data access

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Drizzle** ⭐ lean | SQL-feel, thin, edge-friendlier | More SQL literacy | Low | Lean monorepos, explicit queries |
| **Prisma** ⭐ batteries | Great DX, migrations story | Heavier client; serverless care | Low–Med | Team wants Prisma DX |
| Kysely | Typed SQL | Less “full ORM” | Low | Query-builder preference |
| Raw `pg` only | Full control | Boilerplate, safety | Med | Tiny services |
| **Drizzle + Prisma dual** | — | Two schemas, two migrate stories | **High** | Never |

**UDS default:** Pick **one** — **Drizzle *or* Prisma** — and stick to it for the domain.  
Emit Decision naming which and why (team fluency is a valid reason).

---

## 7. Cache

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Redis / Upstash** ⭐ | Cache, rate-limit, sessions, BullMQ backend | Another moving part | Low | Default when you need any of those |
| In-process memory | Zero infra | Multi-instance wrong | High if multi-node | Single process only |
| CDN / HTTP cache | Great for public GETs | Auth complexity | Low | Public/cacheable assets & GETs |
| “Cache everything in Redis without TTL” | — | Stale ghosts | High | Never |

**Rule:** Redis is **not** OLTP. Design for cache miss = recompute from Postgres.

---

## 8. Jobs / background work

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **BullMQ** ⭐ Node + Redis | Retries, delays, familiar worker model | You run workers | Low | Containers/VMs, already have Redis |
| **Inngest** ⭐ durable / serverless-friendly | Ops-light durable steps | Vendor/workflow model | Low–Med | Serverless-ish, complex multi-step |
| Trigger.dev | Similar durable DX | Another vendor choice | Med | Team preference vs Inngest |
| SQS + workers | AWS-native | AWS gravity | Med | AWS-only shop |
| “Fire async in request without queue” | Fast to code | Lost work on crash | **High** | Never for money/email/webhooks |
| **BullMQ + Inngest dual** for same jobs | — | Two dashboards, two retry semantics | **High** | Never |

**UDS default:** **BullMQ** if long-running Node + Redis · **Inngest** if you want durable functions without owning workers.  
**UI:** job status must surface progress/failure — research `top-background-job-ux-2026.md`; client still uses UDS empty/error/loading.

---

## 9. Auth

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Better Auth** ⭐ own DB | Users in your Postgres, TS-first | You own security updates | Low | Default own-auth monorepo |
| **Clerk** ⭐ speed | Fast ship, hosted | Vendor + UI chrome risk | Low–Med | Speed; **headless + UDS** for screens |
| **Supabase Auth** ⭐ | With Supabase PG/RLS | Platform coupling | Low–Med | Whole Supabase stack |
| Auth.js / NextAuth | Familiar Next | Config maze historically | Med | Existing NextAuth apps |
| Custom JWT from scratch | — | Foot-guns | **High** | Avoid |
| Vendor-styled auth widgets as primary chrome | Fast | Dual design system | **High** | Prefer headless + UDS |

**Rules:**

- Sessions/cookies: secure, httpOnly, SameSite deliberate; CSRF story for cookie sessions.
- **RBAC/ABAC enforced on server**; UI only reflects (`top-permissions-rbac-ui-2026.md`).
- Auth screens: [`docs/guides/auth-ui-uds.md`](../../guides/auth-ui-uds.md).

---

## 10. Tenancy

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Shared DB + `org_id` (app enforcement)** ⭐ | Simple, portable | Bug = leak risk | Low–Med | Most SaaS MVPs with careful middleware |
| **Shared DB + Postgres RLS** ⭐ | DB enforces | Policy complexity | Low–Med | Supabase-style / strong isolation needs |
| Schema-per-tenant | Stronger isolation | Migrate N schemas | Med–High | Compliance-driven |
| DB-per-tenant | Strongest isolation | Ops explosion | High | Enterprise contracts require it |

**UDS default:** **`org_id` on rows + server middleware** that sets tenant context on every request; consider **RLS** when using Supabase or when leak risk demands DB-level guarantees.  
**Never** trust `orgId` from the client without binding to the session membership.

---

## 11. Errors (API → client)

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Stable JSON error contract** ⭐ | UDS can map to message + action | Requires discipline | Low | Default |
| Problem Details (RFC 9457) | Standard | Slightly more formal | Low | Public APIs |
| Ad-hoc `{ error: string }` only | Fast | No codes, i18n pain | Med | Tiny prototypes only |
| Raw stack / ORM errors to client | — | Security + UX fail | **High** | Never |

**Recommended shape (internal):**

```json
{
  "error": {
    "code": "BILLING_SEAT_LIMIT",
    "message": "Your workspace is out of seats.",
    "details": { "limit": 5 },
    "requestId": "req_…"
  }
}
```

| Field | Rule |
|-------|------|
| `code` | Stable machine code (client may branch) |
| `message` | Human, safe to show (what + why; next action can be client-side) |
| `details` | Optional non-sensitive structured context |
| `requestId` | Correlate with logs/Sentry |

Map HTTP status honestly: `400` validation · `401` unauthenticated · `403` forbidden · `404` · `409` conflict · `429` · `500`.  
**Do not** put UDS token names, classNames, or component trees in errors.

---

## 12. Pagination

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Cursor-based** ⭐ | Stable under inserts, scales | Slightly harder UX “page numbers” | Low | Default lists/feeds |
| Offset/limit | Simple page numbers | Drift, expensive deep pages | Med | Admin small tables only |
| Keyset on indexed columns | Fast | Needs stable sort key | Low | High-volume lists |
| Unbounded `findMany()` | — | Melts prod | **High** | Never |

**Default response meta:** `{ items, nextCursor, hasMore }` (names may vary; keep consistent).  
Client tables: TanStack Query infinite query + UDS table chrome.

---

## 13. Idempotency

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Idempotency-Key header + store** ⭐ | Safe retries | Need TTL store (Redis/PG) | Low | Payments, creates, webhooks |
| Natural idempotency (upsert by external id) | Elegant | Not always available | Low | Stripe event ids, provider ids |
| “Hope client doesn’t double-submit” | — | Double charges / dup rows | **High** | Never for money |

**Default:** For any **non-safe** operation that can be retried or double-clicked: accept `Idempotency-Key` (or body `clientMutationId`), persist result for TTL, replay response on duplicate.

---

## 14. Observability

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Sentry** ⭐ errors | Fast value, releases | Not full metrics | Low | Default errors/APM-lite |
| **OpenTelemetry** ⭐ traces | Portable, correlates services | Setup cost | Low–Med | When p95 / multi-hop pain appears |
| Structured logs (`requestId`) | Debug lifeline | Need retention plan | Low | Always |
| PostHog (product) | Product analytics | PII policy | Low | Product funnels — not a substitute for Sentry |
| Datadog all-in | One vendor suite | Cost/gravity | Med | Org already standardized |
| Five overlapping dashboards | — | Alert fatigue | **High** | Avoid |

**UDS default:** **Sentry** (errors) + structured logs with **`requestId`/`traceId`** → add **OTel** when you need distributed traces. Product analytics separate (PostHog).  
**UI still shows errors** — observability does not replace empty/error states.

---

## 15. Hosting (API process)

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Fly / Railway / Cloud Run** ⭐ | Simple long-running Node | Vendor differences | Low | Default API hosts |
| **Vercel** (Next handlers) | UI colocation | Timeouts; not all job types | Med | Thin BFF + UI |
| Cloudflare Workers | Edge | Runtime limits, Node compat | Med | Edge-first Hono |
| Raw K8s day one | Control | Platform tax | **High** | Only multi-service proven need |
| “Serverless + long BullMQ worker on same function” | — | Broken model | **High** | Split worker |

FE hosting may be Vercel while API is Fly/Railway — that split is fine.

---

## 16. Recommended stacks (copy-paste)

### A — Default product API (optimal)

| Layer | Pick |
|-------|------|
| Architecture | Modular monolith |
| HTTP | **Hono** (or **Fastify** if Node-RPS focused) |
| Contract | **tRPC + Zod** internal |
| DB | **Postgres 16** + **Drizzle *or* Prisma** (one) |
| Cache / jobs | Redis · **BullMQ** *or* **Inngest** (one) |
| Auth | **Better Auth** (or Clerk/Supabase per table) |
| Tenancy | `org_id` + server context |
| Errors | Stable JSON + `requestId` |
| Observability | Sentry + structured logs |
| Client | UDS + TanStack Query |

**Debt:** Low. **Simplicity:** High.

### B — Public API + internal app

| Layer | Pick |
|-------|------|
| Same as A | + **REST `/v1` + OpenAPI** for public |
| Versioning | URL or explicit version policy |
| Contract tests | OpenAPI / Pact-class when partners depend |

**Debt:** Med (two surfaces). Worth it for external clients.

### C — Edge BFF

| Layer | Pick |
|-------|------|
| HTTP | **Hono** on Workers / edge |
| Data | Prefer HTTP to origin API; careful with PG drivers |
| Jobs | Prefer queue on long-running side, not edge timeouts |

**Debt:** Med if you pretend edge is a full monolith.

### D — Legacy Express / Nest shop

| Layer | Pick |
|-------|------|
| Strategy | Strangler: new modules Hono/Fastify *or* disciplined Nest modules |
| Don’t | Dual auth + dual ORM “just for the new thing” without plan |

---

## 17. Explicitly non-optimal (reject list)

| Smell | Why reject |
|-------|------------|
| Microservices for one team / one deploy unit | Platform tax |
| Express + Nest + Next handlers for same domain | Three error shapes |
| Drizzle **and** Prisma | Dual migrate / dual models |
| BullMQ **and** Inngest for same job types | Dual retry semantics |
| Mongo + Postgres dual-write without outbox | Lost consistency |
| Redis as system of record | Data loss |
| GraphQL + tRPC dual without audience split | Dual client stacks |
| Returning HTML/CSS/“component props” as API chrome | Second design system |
| UI-only permission checks | Security theater |
| Unbounded list queries | Prod melt |
| Ignoring webhook signature verify | Account takeover / fake events |
| Logging raw tokens / passwords / full card data | Compliance + breach |
| Soft-delete everything with no query discipline | Ghost data forever |
| Shared mutable “god” DbContext without tenant scope | Cross-tenant leaks |
| Nest for a 3-route CRUD MVP | Structure tax |

---

## 18. Decision tree

```text
Public multi-language API needed?
  → REST + OpenAPI (/v1)  [Stack B]
  → still OK to keep tRPC for first-party web

Edge isolate / multi-runtime?
  → Hono
  → else Fastify if long-running Node RPS is the goal
  → Nest only if team requires full framework

Jobs needed?
  → Long-lived Node + Redis? BullMQ
  → Durable/serverless steps? Inngest
  → never dual

ORM?
  → Team Prisma fluency? Prisma
  → else Drizzle (lean default)

Multi-tenant?
  → org_id + server enforcement (RLS if platform/isolation demands)

Always
  → Modular monolith until proven extract
  → Zod validate · stable errors · Sentry · UTC storage
```

Emit **Decision** block naming Stack A/B/C/D or custom with debt score.

---

## 19. Package / service add rule

Before adding a dependency or new service:

| Check | Fail means |
|-------|------------|
| Solved by Postgres / Redis / std lib / existing module? | Don’t add |
| Second pattern for same job (ORM, queue, auth)? | Don’t add |
| Team can debug it at 2am? | Don’t add |
| Connection limits known on target host? | Measure or skip |
| Failure mode documented (retry, DLQ, user-visible)? | Don’t ship silent |

**Default:** refuse the dependency or new microservice; justify exceptions in the Decision block.

---

## 20. Decision block (paste)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | |
| **Domain** | Stack \| Backend |
| **Why** | |
| **Rejected** | — |
| **Debt risk** | Low \| Med \| High — |
| **Source table** | `docs/backend/decisions/backend.md` § |
```

---

## 21. Scoring (when two options feel equal)

Score 1–5; pick highest. Ties → **lower debt** → **simpler** → **UDS default ⭐**.

| Criterion | 5 means | 1 means |
|-----------|---------|---------|
| **Simplicity** | Few moving parts | Many concepts / services |
| **Clarity** | Obvious failure modes | Tribal knowledge |
| **Fit** | Matches team + product | Fashion-driven |
| **Safety** | Authz, validation, tenancy clear | Trust-the-client |
| **Debt** *(invert)* | Easy to change | Dual systems / lock-in |
| **Ops** | Debuggable at 2am | Mystery vendor soup |

**Hidden debt checklist** (any yes → debt ≥ Med):

- [ ] Second ORM or second job system  
- [ ] Dual API styles for the same audience  
- [ ] Microservices without multi-team need  
- [ ] Cache without TTL / invalidation story  
- [ ] Webhooks without verify + idempotency  
- [ ] Errors without stable codes / requestId  
- [ ] Tenant id from client without membership check  
- [ ] API returning UI chrome (HTML/CSS/tokens as design system)

---

**Last updated:** 2026-07-17
