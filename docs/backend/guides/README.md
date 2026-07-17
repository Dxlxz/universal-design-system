# Backend guides index

How-to recipes for **APIs, data, auth, jobs, and ops** that pair with UDS product UI.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17  
**Parent:** [`docs/backend/README.md`](../README.md) · Decisions: [`../decisions/CHEATSHEET.md`](../decisions/CHEATSHEET.md)  
**UI guides:** [`docs/guides/README.md`](../../guides/README.md)

---

## Start here

| You need… | Start with |
|-----------|------------|
| New TypeScript API | [`hono-api-starter.md`](./hono-api-starter.md) or [`fastify-api-starter.md`](./fastify-api-starter.md) |
| Stable error codes | [`error-code-registry.md`](./error-code-registry.md) · `@uds/validation` |
| Full-stack golden path | [`../../guides/golden-path-fullstack.md`](../../guides/golden-path-fullstack.md) |
| API must / avoid / tips | [`api-design-playbook.md`](./api-design-playbook.md) |
| Public REST + OpenAPI | [`openapi-public-api.md`](./openapi-public-api.md) |
| Which DB / features | [`database-features-matrix.md`](./database-features-matrix.md) |
| N+1 / poolers | [`query-performance-n1.md`](./query-performance-n1.md) · [`connection-pooling.md`](./connection-pooling.md) |
| Project folders | [`backend-project-layout.md`](./backend-project-layout.md) |
| Postgres + ORM | [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) (or Prisma) |
| Auth sessions | [`auth-server-sessions.md`](./auth-server-sessions.md) |
| Background jobs / sagas | [`workflow-automation.md`](./workflow-automation.md) · [`saga-cookbook.md`](./saga-cookbook.md) · [`outbox-pattern.md`](./outbox-pattern.md) |
| Stripe money + entitlements | [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) · [`billing-entitlements-state.md`](./billing-entitlements-state.md) |
| Realtime | [`sse-notifications-api.md`](./sse-notifications-api.md) · [`websocket-server.md`](./websocket-server.md) |
| Idempotency-Key | [`idempotency-store.md`](./idempotency-store.md) |
| Analytics off OLTP | [`clickhouse-analytics.md`](./clickhouse-analytics.md) |
| Load / SLOs | [`load-chaos-k6.md`](./load-chaos-k6.md) |
| Ship container | [`docker-api-image.md`](./docker-api-image.md) · [`deploy-api-fly.md`](./deploy-api-fly.md) |

---

## Foundation (11)

| Guide | Job |
|-------|-----|
| [`hono-api-starter.md`](./hono-api-starter.md) | Hono + Zod + health + sample routes |
| [`fastify-api-starter.md`](./fastify-api-starter.md) | Fastify alternative starter |
| [`api-design-playbook.md`](./api-design-playbook.md) | **Must / avoid / tips** for APIs |
| [`error-code-registry.md`](./error-code-registry.md) | Shared `ErrorCode` + HTTP + UI hints |
| [`openapi-public-api.md`](./openapi-public-api.md) | Public REST OpenAPI `/v1` + portal + contracts |
| [`backend-project-layout.md`](./backend-project-layout.md) | Layers / composition root |
| [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) | Parse input at the edge |
| [`error-handling-api.md`](./error-handling-api.md) | Stable error envelope |
| [`cors-cookies-csrf.md`](./cors-cookies-csrf.md) | Browser + cookie rules |
| [`health-readiness.md`](./health-readiness.md) | Liveness vs readiness |
| [`pagination-filtering.md`](./pagination-filtering.md) | Cursor pagination + allowlists |
| [`database-features-matrix.md`](./database-features-matrix.md) | **Features of each DB** + ORM matrix |

## Data (15)

| Guide | Job |
|-------|-----|
| [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) | Drizzle schema + migrate |
| [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) | Prisma path |
| [`migrations-zero-downtime.md`](./migrations-zero-downtime.md) | Expand/contract |
| [`transactions-consistency.md`](./transactions-consistency.md) | Short txns, consistency |
| [`idempotency-store.md`](./idempotency-store.md) | Idempotency-Key store + response replay |
| [`connection-pooling.md`](./connection-pooling.md) | PgBouncer / Neon / Supabase poolers + pool math |
| [`query-performance-n1.md`](./query-performance-n1.md) | N+1, batching, indexes, EXPLAIN |
| [`seed-and-fixtures.md`](./seed-and-fixtures.md) | Idempotent non-prod seed |
| [`testcontainers-api.md`](./testcontainers-api.md) | Integration tests + real PG |
| [`search-postgres-fts.md`](./search-postgres-fts.md) | Postgres FTS |
| [`meilisearch-index-pipeline.md`](./meilisearch-index-pipeline.md) | Derived Meili index |
| [`cdc-search-warehouse.md`](./cdc-search-warehouse.md) | CDC → Meili / warehouse pitfalls |
| [`clickhouse-analytics.md`](./clickhouse-analytics.md) | OLAP vs Postgres; outbox/CDC ingest |
| [`preview-env-database.md`](./preview-env-database.md) | Ephemeral PR databases |
| [`backup-restore-drill.md`](./backup-restore-drill.md) | Restore drills |

## Auth & tenancy (6)

| Guide | Job |
|-------|-----|
| [`auth-server-sessions.md`](./auth-server-sessions.md) | Opaque cookie sessions |
| [`rbac-server.md`](./rbac-server.md) | Role → permission server-side |
| [`rls-postgres.md`](./rls-postgres.md) | Row-level security |
| [`api-keys.md`](./api-keys.md) | Hashed machine keys |
| [`impersonation.md`](./impersonation.md) | Support login + audit |
| [`billing-entitlements-state.md`](./billing-entitlements-state.md) | Plan / seats / grace state machine |

## Jobs & integrations (18)

| Guide | Job |
|-------|-----|
| [`workflow-automation.md`](./workflow-automation.md) | Choose stack + product automation shape |
| [`bullmq-workers.md`](./bullmq-workers.md) | Redis queues + workers |
| [`inngest-workflows.md`](./inngest-workflows.md) | Durable multi-step |
| [`saga-cookbook.md`](./saga-cookbook.md) | Orchestration / choreography / compensation |
| [`outbox-pattern.md`](./outbox-pattern.md) | Commit then publish |
| [`cron-jobs.md`](./cron-jobs.md) | Schedules without dual systems |
| [`webhook-sender.md`](./webhook-sender.md) | Outbound signed delivery |
| [`webhook-receiver.md`](./webhook-receiver.md) | Inbound verify + fast ACK |
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Payments ledger SSOT |
| [`email-queue.md`](./email-queue.md) | Transactional email via jobs |
| [`inbound-email-sms-push.md`](./inbound-email-sms-push.md) | Inbound email/SMS/push → queue → UDS notify |
| [`file-processing-worker.md`](./file-processing-worker.md) | Upload process pipeline |
| [`sse-notifications-api.md`](./sse-notifications-api.md) | Authenticated SSE |
| [`websocket-server.md`](./websocket-server.md) | WS vs SSE, rooms, Redis fanout, UDS client |
| [`admin-export-job.md`](./admin-export-job.md) | Async bulk export |
| [`feature-flags-server.md`](./feature-flags-server.md) | Server-side evaluation |
| [`audit-log-write-path.md`](./audit-log-write-path.md) | Append-only audit events |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Shared Redis rate limits |

## Ops (5)

| Guide | Job |
|-------|-----|
| [`otel-api-instrumentation.md`](./otel-api-instrumentation.md) | OpenTelemetry |
| [`sentry-backend.md`](./sentry-backend.md) | Sentry server SDK |
| [`load-chaos-k6.md`](./load-chaos-k6.md) | k6 load, SLOs, chaos lite, CI |
| [`docker-api-image.md`](./docker-api-image.md) | Multi-stage API image |
| [`deploy-api-fly.md`](./deploy-api-fly.md) | Fly.io web + worker |

**Count:** 55 guides (Foundation 11 · Data 15 · Auth 6 · Jobs 18 · Ops 5).

---

## Pair with UDS UI

| Backend | Client guide |
|---------|----------------|
| Auth sessions | [`auth-ui-uds.md`](../../guides/auth-ui-uds.md) |
| Stripe ledger / entitlements | [`billing-stripe-shell.md`](../../guides/billing-stripe-shell.md) · [`billing-entitlements-state.md`](./billing-entitlements-state.md) |
| Upload worker | [`file-upload-presigned.md`](../../guides/file-upload-presigned.md) |
| Email queue / notify | [`email-resend-react-email.md`](../../guides/email-resend-react-email.md) · in-app notify research |
| tRPC procedures | [`trpc-query-uds.md`](../../guides/trpc-query-uds.md) |
| Job status | [`async-states-empty-error.md`](../../guides/async-states-empty-error.md) |
| Analytics series / charts | [`charts-with-uds.md`](../../guides/charts-with-uds.md) |
| Errors / 429 | Same async + content decisions |

---

## Related

- Pattern research: [`../research/`](../research/)  
- Tool top-10s: [`../../research/README.md`](../../research/README.md)  
- OLAP ranking: [`../../research/top-olap-analytics-stores-2026.md`](../../research/top-olap-analytics-stores-2026.md)  
- Version pins: [`../version-matrix-2026.md`](../version-matrix-2026.md)  
- Tips: [`../tips-and-tricks.md`](../tips-and-tricks.md)
