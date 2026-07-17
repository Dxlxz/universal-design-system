# Backend testing (2026 research)

**Purpose:** Build a **backend test pyramid** that catches real failures — unit vs integration, HTTP via supertest, contracts, Testcontainers, load/chaos, and migration up/down — without flaky dual runners and mock-only false confidence.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Server/API/worker testing strategy. Frontend UI testing catalog: [`top-testing-2026.md`](../../research/top-testing-2026.md). Contracts: [`top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md).

**Companions:**  
[`top-testing-2026.md`](../../research/top-testing-2026.md) · [`top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`jobs-events-2026.md`](./jobs-events-2026.md) · [`security-server-2026.md`](./security-server-2026.md) · [`reliability-scale-2026.md`](./reliability-scale-2026.md) · [`runtimes-languages-2026.md`](./runtimes-languages-2026.md)

Sources: Vitest/Jest + Supertest; Testcontainers; Pact/Schemathesis contract testing; k6; chaos engineering lite; Flyway/Liquibase/Prisma migrate discipline 2025–2026.

---

## Pyramid (backend edition)

| Layer | Question | Speed | Flake risk | ⭐ Share of suite |
|-------|----------|-------|------------|------------------|
| **Unit** | Pure logic, policy, parsers, pricing | Fastest | Lowest | **Most** |
| **Integration** | App + real DB/Redis/queue (or Testcontainers) | Med | Low–Med | **Significant** |
| **HTTP API** | Routes, authz, validation, status codes | Med | Low–Med | Critical paths |
| **Contract** | Producer/consumer schema compatibility | Med | Low | Public/partner APIs |
| **E2E full stack** | Browser + API (Playwright) | Slow | Higher | Few journeys |
| **Load** | Capacity / regressions | Slow | Env-bound | Pre-release / scheduled |
| **Chaos** | Failure modes | Slow | Controlled | Mature services |

```text
Many unit  →  solid integration (DB)  →  fewer API tests  →  tiny E2E  →  occasional load/chaos
```

**Rule:** Mocks at the **outer boundary** (email provider, Stripe), not around your own repositories until unit-testing pure domain.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One unit runner per package** | Vitest ⭐ for TS; don’t dual Vitest+Jest |
| **Real DB in integration ⭐** | Mocking SQL lies about constraints/transactions |
| **Test authz positive *and* negative** | IDOR is a product bug |
| **Idempotency & retry paths tested** | At-least-once will double-run |
| **Migrations up **and** down** (or expand/contract) | Rollback story |
| **Deterministic time/ids when asserting** | Flakes from `now()` |
| **Isolate tests** | No order dependence; clean schema or transactions |
| **Secrets: test doubles** | Never real prod keys in CI |
| **Flakes are bugs** | Quarantine is temporary |
| **Contract tests for published APIs** | Break consumers in CI, not prod |

---

## Unit vs integration

| Concern | Unit | Integration |
|---------|------|-------------|
| Domain pure functions | ⭐ | Optional |
| Zod schema edge cases | ⭐ | + wire format |
| ORM query correctness | Weak with mocks | ⭐ Real DB |
| Transactions / unique constraints | Poor | ⭐ |
| HTTP middleware order | Possible with inject | ⭐ Full app |
| Queue handler + DB | Partial | ⭐ |
| Third-party HTTP | Mock/MSW ⭐ | Optional sandbox |

### Unit ⭐ practices (TS)

| Practice | Detail |
|----------|--------|
| **Runner** | Vitest ([`top-testing-2026.md`](../../research/top-testing-2026.md)) |
| **Focus** | Money math, state machines, RBAC policy functions, mappers |
| **Time** | Fake timers / injected clock |
| **Randomness** | Seeded |

### Integration ⭐ practices

| Practice | Detail |
|----------|--------|
| **DB** | Testcontainers Postgres ⭐ or dedicated CI DB |
| **Redis** | Testcontainers when code depends on it |
| **Migrate first** | Apply migrations before suite |
| **Data** | Factories/builders; minimal fixtures |
| **Parallelism** | Separate schemas/DBs or serial critical sections |
| **Cleanup** | Truncate by table list or transaction rollback pattern |

---

## HTTP testing (Supertest & friends)

| Stack | Approach | Stance |
|-------|----------|--------|
| **Express / Node app export** | **Supertest** against `app` | ⭐ Classic |
| **Fastify** | `app.inject()` | ⭐ Fastify-native |
| **Hono** | `app.request()` | ⭐ |
| **Next.js route handlers** | Integration helpers / Playwright for full | Prefer testing domain + thin handlers |
| **tRPC** | Caller tests + HTTP layer few | ⭐ Caller for logic |

### What every API test should assert (critical routes)

| Check | Why |
|-------|-----|
| Status code | Contract |
| Response schema (Zod parse) | Drift |
| Authn required | Security |
| Authz denied for other user/tenant | **IDOR** |
| Validation 400 shape | DX + clients |
| Side effects (DB row, job enqueued) | Correctness |

```text
// Pattern (conceptual)
// authenticated agent → POST /orders → 201 + body
// other user GET /orders/:id → 404/403
// invalid body → 400
// job table/queue → email job present
```

**Avoid:** Only testing happy path 200s.

---

## Contract tests (pointer)

Full matrix: [`top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md).

| Style | ⭐ When |
|-------|--------|
| **OpenAPI truth + schema validation** | Public REST; generate or specta-first |
| **Pact / consumer-driven** | Multi-team microservices |
| **Schemathesis / Dredd-class** | Property fuzz against OpenAPI |
| **tRPC/Zod shared package** | Monorepo same-language clients |
| **Async message contracts** | Event schema registry / versioned Zod |

**Rule:** Publish **versioned** contracts; CI fails on incompatible producer changes.

---

## Testcontainers ⭐

| Use | Image examples |
|-----|----------------|
| Postgres | `postgres:16` |
| Redis | `redis:7` |
| Kafka (when needed) | bitnami/confluent images — heavy |
| LocalStack | AWS API emulation — use sparingly |

### Practices

| Do | Don’t |
|----|-------|
| Reuse containers across files when safe (testcontainers reuse) | New cluster per tiny unit test |
| Wait for readiness | Race migrations |
| Map random ports | Hardcode 5432 on busy CI |
| Prefer Postgres over sqlite for PG-specific SQL | “sqlite in CI, PG in prod” surprises |
| Tear down on CI finish | Orphan Docker resource leak |

**When not required:** pure unit tests; true serverless with remote ephemeral branches (Neon) if that’s the team standard — still apply migrations.

---

## Load & chaos

### Load

Cross-link: [`reliability-scale-2026.md`](./reliability-scale-2026.md) (k6 ⭐).

| Test type | Goal |
|-----------|------|
| **Smoke** | Script works |
| **Load** | Expected peak |
| **Stress** | Find breaking point |
| **Soak** | Leaks / connection growth |

Assert **thresholds** (p95, error rate), not vibes.

### Chaos (lite)

| Experiment | Safe starting point |
|------------|---------------------|
| Kill one API pod | K8s multi-replica |
| Block dependency (toxiproxy) | Email provider down → degrade |
| DB failover (staging) | With owner + runbook |
| Latency injection | Timeout/circuit behavior |
| Queue consumer pause | Lag + alert fires |

**Rules:** Staging first; blast radius limited; abort criteria; never random chaos on unpaid prod without culture/process.

---

## Migration testing (up / down)

| Strategy | Stance |
|----------|--------|
| **Expand/contract ⭐** | Backward-compatible multi-step deploys; safest for zero-downtime |
| **Up + down tested in CI** | Classic; verify down actually works |
| **Forward-only** | Acceptable if restore-from-backup is the rollback — **document it** |

### CI migration suite ⭐

```text
1. Empty DB
2. migrate up to HEAD
3. Optional: seed
4. Run integration tests
5. migrate down one-by-one (or to 0) if down supported
6. migrate up again (idempotent path)
```

| Check | Why |
|-------|-----|
| No destructive column drop without expand/contract | Zero-downtime |
| Locks considered | `ALTER` on huge tables |
| Data migrations runnable twice | At-least-once deploys |
| RLS/policies (if any) covered | Security regressions |

**Anti-pattern:** Hand-edit prod schema; migrations diverge from reality.

---

## Workers & jobs testing

Cross-link: [`jobs-events-2026.md`](./jobs-events-2026.md).

| Case | Assert |
|------|--------|
| Happy path | Side effect + ack |
| Duplicate delivery | Idempotent — one effect |
| Permanent fail | No infinite retry; DLQ/failed state |
| Transient fail | Retry scheduled / error thrown correctly |
| Poison payload | Validation fail path |
| Outbox publisher | Row becomes published |

Prefer **real DB + in-memory or Testcontainers queue** over mocking the handler’s own unit of work.

---

## Security-minded tests (minimum)

| Test | Layer |
|------|-------|
| Unauthenticated → 401 | API |
| Other tenant resource → 403/404 | API + DB |
| CSRF (if cookie auth) | API |
| Oversized body rejected | API |
| Upload disallowed type | API/job |
| SSRF allowlist (if feature exists) | Unit/integration |
| Zod rejects unknown privilege fields | Unit |

Pair with scanners in [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) — tests don’t replace Semgrep/ZAP.

---

## Tool matrix (backend)

| Tool | Role | Stance |
|------|------|--------|
| **Vitest** | Unit/integration runner (TS) | ⭐ Default |
| **Supertest** | HTTP against Express-like app | ⭐ |
| **Fastify inject / Hono request** | Framework-native HTTP | ⭐ |
| **Testcontainers** | Real deps in CI | ⭐ |
| **MSW** | Mock external HTTP | ⭐ Boundary |
| **Playwright** | Full E2E few paths | ⭐ Critical journeys |
| **k6** | Load | ⭐ |
| **Pact / OpenAPI validators** | Contracts | When multi-team/public |
| **pytest + httpx** | Python FastAPI | ⭐ Python default |
| **Go `testing` + httptest** | Go | Language default |
| **Testcontainers-go / -python** | Same idea | ⭐ |

---

## CI layout (recommended)

| Job | Contents | Gate |
|-----|----------|------|
| **unit** | Fast tests every PR | Required |
| **integration** | Testcontainers + migrate | Required |
| **contract** | If public API | Required when applicable |
| **e2e** | Smoke critical | Required smoke / nightly full |
| **load** | Nightly or pre-release | Non-blocking early; gate later |
| **migrate-down** | If supported | Required or scheduled |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vitest unit + Testcontainers Postgres integration + supertest/inject HTTP; MSW for Stripe/email; migration up/down in CI; k6 smoke on main nightly |
| **Domain** | Backend testing |
| **Why** | Real constraints caught early; mocked only at true boundaries |
| **Rejected** | Sqlite≠Postgres dual; mock repository for all SQL; E2E-only coverage |
| **Debt risk** | Low–Med (container CI time — reuse & parallelize carefully) |
| **Source** | docs/backend/research/testing-backend-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Real DB integration for persistence | Mock away unique violations |
| Negative authz tests | Happy-path-only APIs |
| Factory builders | 50MB shared JSON fixtures |
| Fake time for billing windows | Sleep(5) flakes |
| Test idempotent job double-run | Assume exactly-once in tests only |
| Expand/contract migrations | Drop column same release as code that still reads it |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| 90% coverage of getters, 0% authz | Risk-based tests |
| Shared mutable global DB state | Per-test isolation |
| Production Stripe keys in CI | Test mode + mocks |
| “Works on my Docker” only | CI parity |
| Skipping down migrations forever without backup policy | Explicit rollback story |
| Load test in CI every PR at full peak | Smoke thresholds; full load scheduled |
| Contract tests that always regenerate & never fail | Consumer verification |

---

## Related research

| Doc | Use for |
|-----|---------|
| [`top-testing-2026.md`](../../research/top-testing-2026.md) | Vitest, Playwright, MSW |
| [`top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md) | Pact/OpenAPI contracts |
| [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) | ORM/migrate tools |
| [`reliability-scale-2026.md`](./reliability-scale-2026.md) | k6, SLOs |
| [`jobs-events-2026.md`](./jobs-events-2026.md) | Job/outbox cases |
| [`security-server-2026.md`](./security-server-2026.md) | What to assert for safety |

---

## References

- Vitest / Jest docs; Supertest  
- Testcontainers documentation  
- Prisma/Drizzle/Flyway migration guides  
- Pact + OpenAPI contract testing materials  
- k6 docs; principles of chaos engineering (lite application)  

**Last research pass:** 2026-07-17
