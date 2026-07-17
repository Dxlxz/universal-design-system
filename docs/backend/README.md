# Backend layer of Full-Stack UDS

**Purpose:** Decisions, patterns, version pins, tips, research, and how-tos for the **backend layer** of the **Full-Stack Universal Design System** — product APIs, data, auth, jobs, and ops that ship next to a **UDS client**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17  
**Location:** `docs/backend/` (dedicated backend tree — not mixed into FE-only guides)

**Full-stack, not a second package.** Runtime packages stay **FE/DS** (`@uds/tokens|css|tailwind|react`). This folder is the **system-of-records backend layer** — it does **not** invent `@uds/server` or a second design system. APIs return **JSON contracts**; loading / empty / error **presentation** stays on the client (`@uds/react` / `.uds-*`).

| Layer | Owns |
|-------|------|
| **`@uds/*` packages** | Tokens, CSS, Tailwind, React facade (FE runtime only) |
| **`docs/backend` (this tree)** | **Backend layer of Full-Stack UDS** — server architecture, API shape, data, auth, jobs, ops |
| **`agents/decisions/*`** | FE / product UI decisions (use together with this layer) |
| **`docs/research/*`** | Tool landscape + [full-stack DS](../research/full-stack-design-system-2026.md) + [AI slop](../research/ai-slop-anti-patterns-2026.md) |
| **`docs/architecture/*`** | [System architecture index](../architecture/README.md) — product deploy shape, FE/BE boundaries |
| **`docs/guides/*`** | Frontend + full-stack consume recipes |
| **`docs/team/*`** | Multi-POV ownership, review matrix |

**Hard rule:** JSON not UI — no HTML fragments, CSS class maps, or dual kit props from the API.

### Reference implementations (monorepo)

Skeletons live under `apps/*` / `packages/*` — **demo only**, not production databases or dual `@uds/server`.

| Package / app | Role |
|---------------|------|
| [`packages/validation`](../../packages/validation) (`@uds/validation`) | Shared **Zod** health schemas + **`AppError`** codes |
| [`apps/api`](../../apps/api) (`@uds/api`) | **Hono** reference API — `/health`, `/v1/items`, request id, stable error envelope (in-memory store) |
| [`apps/worker`](../../apps/worker) (`@uds/worker`) | In-process **job runner** demo (`ping` / `echo`); swap to BullMQ per [`guides/bullmq-workers.md`](./guides/bullmq-workers.md) |

```bash
pnpm --filter @uds/validation build
pnpm dev:api      # http://127.0.0.1:8787
pnpm dev:worker   # demo jobs, no Redis required
```

---

## Start here

| You need… | Open |
|-----------|------|
| **One-screen defaults** | [`decisions/CHEATSHEET.md`](./decisions/CHEATSHEET.md) |
| **Full server decisions** | [`decisions/backend.md`](./decisions/backend.md) |
| **Naming · normalize · SemVer** | [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) · [`../governance/versioning.md`](../governance/versioning.md) |
| **Error codes** | [`guides/error-code-registry.md`](./guides/error-code-registry.md) |
| **Golden path** | [`../guides/golden-path-fullstack.md`](../guides/golden-path-fullstack.md) |
| **Version pins** | [`version-matrix-2026.md`](./version-matrix-2026.md) |
| **Power tips / debug order** | [`tips-and-tricks.md`](./tips-and-tricks.md) |
| **How-to recipes** | [`guides/README.md`](./guides/README.md) |
| **Pattern research** | [Research index below](#backend-research-patterns) |
| **System architecture (cross-cutting)** | [`docs/architecture/README.md`](../architecture/README.md) · [`top-system-architectures-2026.md`](../research/top-system-architectures-2026.md) |
| **Tool catalogs (Stripe, Hono list…)** | [`docs/research/README.md`](../research/README.md) |
| **Local app + Postgres + Redis** | [`../guides/compose-fullstack-local.md`](../guides/compose-fullstack-local.md) |
| **tRPC + UDS screens** | [`../guides/trpc-query-uds.md`](../guides/trpc-query-uds.md) |
| **Who owns what / reviews** | [`../team/README.md`](../team/README.md) · [`../team/review-matrix.md`](../team/review-matrix.md) |

### Agent decision rule

1. Cheatsheet / `backend.md` → pick ⭐  
2. Open matching `research/*` pattern doc if needed  
3. Implement via `guides/*`  
4. Emit Decision block (`agents/decisions/00-decision-protocol.md`)  
5. Client maps errors/loading via UDS (`docs/guides/async-states-empty-error.md`)

---

## Snapshot defaults

| Area | Pick |
|------|------|
| Architecture | **Modular monolith** + optional workers |
| HTTP | **Hono** (portable/edge) or **Fastify** (Node RPS) |
| Internal API | **tRPC + Zod** (TS monorepo) |
| Public API | **REST + OpenAPI** |
| DB | **Postgres** + **Drizzle or Prisma** (one) |
| Cache / jobs | **Redis** + **BullMQ or Inngest** (not dual) |
| Auth | Sessions / Better Auth · Clerk headless · Supabase if already there |
| Tenancy | `tenant_id` + **RLS** or app-enforced checks (server truth) |
| Errors | Problem Details-style envelope + stable `code` |
| Pagination | **Cursor / keyset** |
| Events | **Transactional outbox** for after-commit side effects |
| Search | **Postgres FTS** first → Meili when UX needs it |
| Observability | Structured logs + **Sentry** + OTel when ready |
| Deploy | PaaS / Fly / containers — K8s only if needed |

---

## Catalog

| Bucket | Count | Path |
|--------|------:|------|
| Root (README, matrix, tips) | 3 | `docs/backend/*.md` |
| Decisions | 2 | `decisions/` |
| Pattern research | **17** | `research/` |
| How-to guides | **55** | `guides/` (+ index) |
| **Total markdown** | **~78** | |

---

## Backend research (patterns)

Tool picks live in `docs/research/top-*`. These docs own **server patterns**.

| Doc | Topic |
|-----|--------|
| [`research/architecture-patterns-2026.md`](./research/architecture-patterns-2026.md) | Modular monolith, BFF, when to split |
| [`research/api-design-2026.md`](./research/api-design-2026.md) | Versioning, pagination, bulk, LRO, idempotency |
| [`research/error-taxonomy-2026.md`](./research/error-taxonomy-2026.md) | Problem Details, codes, no leak |
| [`research/request-correlation-2026.md`](./research/request-correlation-2026.md) | request-id, traceparent |
| [`research/data-layer-2026.md`](./research/data-layer-2026.md) | Schema, poolers, migrations, seeds, tests |
| [`research/authn-authz-2026.md`](./research/authn-authz-2026.md) | Sessions/JWT, MFA, API keys, authz engines |
| [`research/multi-tenancy-data-2026.md`](./research/multi-tenancy-data-2026.md) | RLS vs schema vs DB isolation |
| [`research/jobs-events-2026.md`](./research/jobs-events-2026.md) | Jobs, outbox, workflows, DLQ |
| [`research/reliability-scale-2026.md`](./research/reliability-scale-2026.md) | Cache, rate limit, resilience, SLO |
| [`research/security-server-2026.md`](./research/security-server-2026.md) | Threat model, CSRF/CORS, PII, KMS |
| [`research/observability-backend-2026.md`](./research/observability-backend-2026.md) | Logs, OTel, metrics, three pipelines |
| [`research/testing-backend-2026.md`](./research/testing-backend-2026.md) | Integration, contract, load, migrations |
| [`research/runtimes-languages-2026.md`](./research/runtimes-languages-2026.md) | Node ⭐, Python/Go, serverless |
| [`research/integrations-2026.md`](./research/integrations-2026.md) | Webhooks, sync, payments ledger, media |
| [`research/ops-deploy-2026.md`](./research/ops-deploy-2026.md) | 12-factor, probes, canary, images |
| [`research/server-time-scheduling-2026.md`](./research/server-time-scheduling-2026.md) | UTC, cron TZ, leases |
| [`research/graphql-grpc-internal-2026.md`](./research/graphql-grpc-internal-2026.md) | GraphQL/gRPC when justified |

---

## Backend guides (how-to)

Full index: [`guides/README.md`](./guides/README.md)

### Foundation
| Guide | Job |
|-------|-----|
| [`guides/hono-api-starter.md`](./guides/hono-api-starter.md) | Greenfield Hono API |
| [`guides/fastify-api-starter.md`](./guides/fastify-api-starter.md) | Greenfield Fastify API |
| [`guides/backend-project-layout.md`](./guides/backend-project-layout.md) | Folders & layers |
| [`guides/zod-on-the-boundary.md`](./guides/zod-on-the-boundary.md) | Parse at the edge |
| [`guides/error-handling-api.md`](./guides/error-handling-api.md) | Stable error envelope |
| [`guides/cors-cookies-csrf.md`](./guides/cors-cookies-csrf.md) | Browser security |
| [`guides/health-readiness.md`](./guides/health-readiness.md) | Live/ready probes |
| [`guides/pagination-filtering.md`](./guides/pagination-filtering.md) | Cursor + allowlists |
| [`guides/openapi-public-api.md`](./guides/openapi-public-api.md) | Public REST OpenAPI `/v1` |
| [`guides/idempotency-store.md`](./guides/idempotency-store.md) | Idempotency-Key store |

### Data
| Guide | Job |
|-------|-----|
| [`guides/postgres-drizzle-starter.md`](./guides/postgres-drizzle-starter.md) | Drizzle + migrate |
| [`guides/postgres-prisma-starter.md`](./guides/postgres-prisma-starter.md) | Prisma path |
| [`guides/migrations-zero-downtime.md`](./guides/migrations-zero-downtime.md) | Expand/contract |
| [`guides/transactions-consistency.md`](./guides/transactions-consistency.md) | Txns, idempotency |
| [`guides/connection-pooling.md`](./guides/connection-pooling.md) | Poolers + pool math |
| [`guides/query-performance-n1.md`](./guides/query-performance-n1.md) | N+1, EXPLAIN, batching |
| [`guides/seed-and-fixtures.md`](./guides/seed-and-fixtures.md) | Non-prod data |
| [`guides/testcontainers-api.md`](./guides/testcontainers-api.md) | Real Postgres in tests |
| [`guides/search-postgres-fts.md`](./guides/search-postgres-fts.md) | FTS implementation |
| [`guides/meilisearch-index-pipeline.md`](./guides/meilisearch-index-pipeline.md) | Derived search index |
| [`guides/preview-env-database.md`](./guides/preview-env-database.md) | Ephemeral PR DBs |
| [`guides/backup-restore-drill.md`](./guides/backup-restore-drill.md) | Restore practice |

### Auth & tenancy
| Guide | Job |
|-------|-----|
| [`guides/auth-server-sessions.md`](./guides/auth-server-sessions.md) | Cookie sessions |
| [`guides/rbac-server.md`](./guides/rbac-server.md) | Roles / `can()` server |
| [`guides/rls-postgres.md`](./guides/rls-postgres.md) | Row-level security |
| [`guides/api-keys.md`](./guides/api-keys.md) | Machine auth |
| [`guides/impersonation.md`](./guides/impersonation.md) | Support login + audit |

### Jobs & integrations
| Guide | Job |
|-------|-----|
| [`guides/workflow-automation.md`](./guides/workflow-automation.md) | Choose BullMQ / Inngest / Temporal / iPaaS |
| [`guides/bullmq-workers.md`](./guides/bullmq-workers.md) | Redis workers |
| [`guides/inngest-workflows.md`](./guides/inngest-workflows.md) | Durable functions |
| [`guides/saga-cookbook.md`](./guides/saga-cookbook.md) | Sagas / compensation |
| [`guides/outbox-pattern.md`](./guides/outbox-pattern.md) | After-commit publish |
| [`guides/cron-jobs.md`](./guides/cron-jobs.md) | Schedules |
| [`guides/webhook-sender.md`](./guides/webhook-sender.md) | Outbound HMAC |
| [`guides/webhook-receiver.md`](./guides/webhook-receiver.md) | Inbound verify |
| [`guides/stripe-webhooks-ledger.md`](./guides/stripe-webhooks-ledger.md) | Payments SSOT |
| [`guides/billing-entitlements-state.md`](./guides/billing-entitlements-state.md) | Plan / seats / grace |
| [`guides/email-queue.md`](./guides/email-queue.md) | Resend via jobs |
| [`guides/file-processing-worker.md`](./guides/file-processing-worker.md) | Upload pipeline |
| [`guides/sse-notifications-api.md`](./guides/sse-notifications-api.md) | Server push |
| [`guides/websocket-server.md`](./guides/websocket-server.md) | WS rooms + Redis fanout |
| [`guides/admin-export-job.md`](./guides/admin-export-job.md) | Async CSV export |
| [`guides/feature-flags-server.md`](./guides/feature-flags-server.md) | Server evaluation |
| [`guides/audit-log-write-path.md`](./guides/audit-log-write-path.md) | Append-only audit |
| [`guides/rate-limit-redis.md`](./guides/rate-limit-redis.md) | 429 middleware |

### Ops
| Guide | Job |
|-------|-----|
| [`guides/otel-api-instrumentation.md`](./guides/otel-api-instrumentation.md) | OpenTelemetry |
| [`guides/sentry-backend.md`](./guides/sentry-backend.md) | Server Sentry |
| [`guides/docker-api-image.md`](./guides/docker-api-image.md) | API Dockerfile |
| [`guides/deploy-api-fly.md`](./guides/deploy-api-fly.md) | Fly deploy |

---

## Related FE / research bridges

| Client concern | Doc |
|----------------|-----|
| Async UI states | [`../guides/async-states-empty-error.md`](../guides/async-states-empty-error.md) |
| Auth screens | [`../guides/auth-ui-uds.md`](../guides/auth-ui-uds.md) |
| Billing UI | [`../guides/billing-stripe-shell.md`](../guides/billing-stripe-shell.md) |
| Upload UI | [`../guides/file-upload-presigned.md`](../guides/file-upload-presigned.md) |
| tRPC + Query | [`../guides/trpc-query-uds.md`](../guides/trpc-query-uds.md) |
| Tool top-10s | [`../research/README.md`](../research/README.md) |

---

## How layers fit

```text
docs/research/top-*        →  pick tools (Hono, Stripe, Redis…)
docs/backend/decisions     →  server ⭐ defaults
docs/backend/research      →  patterns (outbox, RLS, errors…)
docs/backend/guides        →  step-by-step implement
docs/guides/*              →  UDS UI + full-stack consume
@uds/*                     →  pixels only
```

**Last bulk pass:** 2026-07-17 (full backend tree)
