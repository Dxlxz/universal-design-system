# Backend decision cheatsheet (one screen)

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17  

Full tables: [`backend.md`](./backend.md). Protocol: [`agents/decisions/00-decision-protocol.md`](../../../agents/decisions/00-decision-protocol.md).  
Folder index: [`../README.md`](../README.md) · versions: [`../version-matrix-2026.md`](../version-matrix-2026.md) · tips: [`../tips-and-tricks.md`](../tips-and-tricks.md).

---

## Always default to

| Domain | Pick |
|--------|------|
| Architecture | **Modular monolith** — extract worker/service only when measured need |
| Runtime | **Node 22 LTS** (engines `>=20`) · TypeScript strict |
| HTTP | **Hono** (portable/edge/BFF) · **Fastify** (long-running Node RPS) |
| Nest / Express | Nest **only if team wants full framework** · Express = **legacy** |
| API internal | **tRPC + Zod** (TS monorepo) |
| API public | **REST + OpenAPI** `/v1` |
| Validation | **Zod** on server always (client types ≠ trust) |
| DB | **Postgres 16** · managed (Neon / Supabase / RDS) |
| ORM | **Drizzle *or* Prisma** — **one** |
| Cache | **Redis / Upstash** (not OLTP) |
| Jobs | **BullMQ** (Node+Redis) *or* **Inngest** (durable) — **one** |
| Auth | **Better Auth** (own DB) · **Clerk** headless+UDS · **Supabase Auth** if SB stack |
| Tenancy | **`org_id` + server context** · RLS when isolation demands |
| Errors | Stable **`{ error: { code, message, details?, requestId } }`** · honest HTTP status |
| Pagination | **Cursor** default · offset only for small admin lists |
| Idempotency | **Idempotency-Key** / natural external ids for money, creates, webhooks |
| Webhooks | **HMAC verify** inbound · sign outbound · retries + DLQ |
| Time | **UTC storage** · localize at UI edge (`Intl`) |
| Naming | **snake_case** DB · **camelCase** JSON · **kebab** REST paths · stable **error codes** · map at boundary · [`naming-standardization-versioning-playbook`](../../guides/naming-standardization-versioning-playbook.md) |
| Normalize | Zod at edge · cursor lists · one money unit · status/enums fixed · no dual null semantics |
| Search | **Postgres FTS** first · Meili/Typesense when UX needs |
| Vectors / RAG | **pgvector** first · dedicated vector DB when scale needs |
| Files | **R2/S3** private + **presigned** URLs |
| Email | **Resend** (+ React Email templates) |
| Payments | **Stripe** · webhook verify + idempotent handlers |
| Observability | **Sentry** errors · structured logs · **OTel** when multi-hop pain |
| Product analytics | **PostHog** (or privacy-first) — not a substitute for Sentry |
| Secrets | **Doppler / Infisical / platform** — never commit `.env` with secrets |
| Local deps | **Docker Compose**: Postgres 16 + Redis 7 — [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md) |
| Hosting API | **Fly / Railway / Cloud Run** · thin BFF on Vercel/Workers OK |
| Containers | Compose first · **K8s only** if multi-service proven |
| Test | **Vitest** · API integration · contract tests for public API |
| Client UI | **UDS** + **TanStack Query** — JSON not UI from API |
| Reuse (server) | **Shared modules + ports** · workers import same domain · shared Zod/`AppError` — no copy-paste handlers · [`reusability.md`](../../design/reusability.md) |
| FE stack decisions | [`agents/decisions/tech-stack.md`](../../../agents/decisions/tech-stack.md) |
| Versions | [`../version-matrix-2026.md`](../version-matrix-2026.md) — verify npm before pin |
| Research evidence | [`docs/research/README.md`](../../research/README.md) `top-api` · `top-backend-http` · `top-databases` · `top-caching-queues` · `top-auth` · `top-observability` |

---

## Reject immediately

| Smell | Why |
|-------|-----|
| Microservices “for scale” (one team) | Platform tax |
| Dual ORM (Drizzle + Prisma) | Dual schema debt |
| Dual job systems for same work | Dual retry semantics |
| Redis as system of record | Data loss |
| Unbounded list queries | Prod melt |
| UI-only authz | Security theater |
| Trust `orgId` from body without membership | Cross-tenant leak |
| Webhooks without signature verify | Fake events |
| Stack traces / ORM errors to clients | Security + UX fail |
| HTML/CSS/component maps in JSON as chrome | Second design system |
| Apollo + tRPC dual without plan | Dual client stacks |
| Fire-and-forget email/money in request thread only | Lost work |
| Nest for 3-route CRUD MVP | Structure tax |
| Express greenfield without reason | Prefer Hono/Fastify |
| Five observability vendors day one | Cost + noise |
| Dual JSON dialects (snake + camel) same API | Map once at boundary |
| Free-text as error `code` | Stable SCREAMING_SNAKE / dotted codes |
| Rename public API field without version/migration | Semver / expand-contract |

---

## Decision block (paste)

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

## 30-second stack (copy)

```text
Modular monolith
  → Hono or Fastify
  → tRPC+Zod (internal) · REST+OpenAPI (public)
  → Postgres 16 + (Drizzle|Prisma)
  → Redis + (BullMQ|Inngest)
  → Better Auth | Clerk | Supabase Auth
  → Sentry + requestId logs
  → UDS client + TanStack Query
```

---

## Domain router

| Question | File |
|----------|------|
| Full server tables? | `backend.md` |
| npm majors / edge limits? | `../version-matrix-2026.md` |
| Debug / ops tips? | `../tips-and-tricks.md` |
| Backend folder index? | `../README.md` |
| Client stack / UDS UI? | `agents/decisions/tech-stack.md` · `CHEATSHEET.md` (agents) |
| Local Compose? | `docs/guides/compose-fullstack-local.md` |
| tRPC + UDS screens? | `docs/guides/trpc-query-uds.md` |
