# Load & chaos with k6 — SLOs, scripts, CI gates

**Purpose:** Run **k6** load tests against meaningful P0 paths, wire results to **SLOs / thresholds**, practice **lite chaos** (dependency faults), and know **when CI should block** vs nightly soak — without load-testing production by accident.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`../research/reliability-scale-2026.md`](../research/reliability-scale-2026.md) · [`../research/testing-backend-2026.md`](../research/testing-backend-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-cicd-2026.md`](../../research/top-cicd-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md)  
**Related:** [`health-readiness.md`](./health-readiness.md) · [`rate-limit-redis.md`](./rate-limit-redis.md) · [`otel-api-instrumentation.md`](./otel-api-instrumentation.md) · [`testcontainers-api.md`](./testcontainers-api.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Scriptable load tests (k6 ⭐) on P0 APIs | Dual k6 + Artillery + Locust without reason |
| Thresholds on **p95** + error rate tied to SLOs | “Average latency looked fine” pass criteria |
| Staged profiles: smoke → load → stress → soak | Only max-RPS death tests |
| Lite chaos: kill Redis/queue/deps in **non-prod** | Unplanned prod chaos without approval |
| CI smoke / nightly load as appropriate | Full soak on every PR |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Before major launch / pricing change / auth rewrite | **k6 load** ⭐ on staging |
| Every PR | **k6 smoke** (tiny VU, short) optional |
| Nightly / pre-release | Load + soak |
| Finding timeout/retry bugs | Chaos lite in staging |
| Unit logic | Vitest — not k6 |

**Do not use:** load tests against production without written approval, cost caps, and traffic shaping; treating k6 as a substitute for correct indexes / pooling.

---

## Prerequisites

- Staging (or ephemeral) environment with **production-like** data shape.
- Seeded test users / API keys; **never** real customer PII.
- k6 installed locally / CI image (`grafana/k6`).
- Observability: metrics for DB pool wait, Redis, queue lag, HTTP p95 ([otel](./otel-api-instrumentation.md)).
- Rate limits understood so tests don’t only measure your own 429s unless intentional.

---

## SLO / SLI primer (wire tests to targets)

| Term | Example |
|------|---------|
| **SLI** | % of requests with status 2xx/3xx; latency p95 |
| **SLO** | 99.9% success monthly; p95 `< 500ms` on `GET /api/health` & core reads |
| **Error budget** | Allowed failure; burn → freeze risky deploys |
| **Threshold (k6)** | Automated fail if SLI breaks in the test window |

```text
Product SLO (monthly)  ≠  k6 threshold (10-minute window)
  Use tighter thresholds in tests so you catch regressions before budget burns.
```

---

## What to test (priority)

| Priority | Paths |
|----------|--------|
| **P0** | Login/session, core reads, checkout/webhook intake, health/ready |
| **P1** | Search, cursor lists, job enqueue |
| **P2** | Admin export, bulk, rare reports |

Always watch **dependencies**, not only HTTP status: Postgres CPU, pool wait, Redis, worker lag.

---

## Architecture sketch

```text
k6 VUs ──HTTP──► API (staging)
                   │
                   ├─ Postgres
                   ├─ Redis / BullMQ
                   └─ external fakes (Stripe test, email mock)

thresholds ──► CI exit code / Grafana k6 output
dashboards ──► p95, rps, errors, pool wait, queue depth
```

---

## Step-by-step

### 1. Project layout

```text
apps/api/
  k6/
    smoke.js
    load.js
    stress.js
    lib/
      auth.js
      config.js
```

### 2. Config via env

```js
// k6/lib/config.js
export const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";
export const TEST_EMAIL = __ENV.TEST_EMAIL;
export const TEST_PASSWORD = __ENV.TEST_PASSWORD;
```

Never hardcode prod URLs in committed defaults.

### 3. Smoke script (CI-friendly)

```js
// k6/smoke.js
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 2,
  duration: "30s",
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<800"],
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/health`);
  check(res, { "health 200": (r) => r.status === 200 });
  sleep(1);
}
```

### 4. Load script with stages

```js
// k6/load.js — sketch
import http from "k6/http";
import { check, sleep } from "k6";
import { BASE_URL } from "./lib/config.js";

export const options = {
  stages: [
    { duration: "1m", target: 20 },  // ramp
    { duration: "3m", target: 20 },  // sustain
    { duration: "1m", target: 0 },   // ramp down
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500", "p(99)<1500"],
    checks: ["rate>0.99"],
  },
};

export function setup() {
  // login once; return token/cookie jar material
  const login = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ email: __ENV.TEST_EMAIL, password: __ENV.TEST_PASSWORD }),
    { headers: { "Content-Type": "application/json" } },
  );
  check(login, { "login ok": (r) => r.status === 200 });
  return { cookie: login.cookies };
}

export default function (data) {
  const res = http.get(`${BASE_URL}/api/items?limit=20`, {
    headers: { /* auth from setup */ },
  });
  check(res, {
    "list 200": (r) => r.status === 200,
    "json envelope": (r) => String(r.body).includes("data"),
  });
  sleep(0.5);
}
```

### 5. Auth patterns in k6

| Approach | Notes |
|----------|--------|
| Setup() login + cookie | Matches browser session apps |
| API key header | Machine paths ([api-keys](./api-keys.md)) |
| Pre-minted tokens | Faster; rotate secrets in CI vault |

Avoid unique constraint storms: reuse users or allocate ids deliberately.

### 6. Stress vs soak

| Profile | Intent |
|---------|--------|
| **Stress** | Push past expected peak; find cliffs (pool exhaustion) |
| **Soak** | Hours at moderate load; find leaks, connection growth |
| **Spike** | Sudden VU jump; autoscaling / queue behavior |

### 7. Thresholds mapped to SLOs

| SLO idea | k6 threshold sketch |
|----------|---------------------|
| Availability | `http_req_failed: ['rate<0.01']` |
| Latency core read | `http_req_duration: ['p(95)<500']` |
| Webhook intake | custom metric on `/webhooks/*` route group |
| Auth | separate scenario + tighter error budget |

Use **route tags**:

```js
http.get(url, { tags: { name: "GetItems", route: "items_list" } });
```

### 8. Chaos lite (staging only)

| Experiment | Expect |
|------------|--------|
| Stop Redis 60s | Rate-limit / sessions degrade **gracefully**; no data corruption |
| Stop worker | Jobs queue; UI shows pending; no silent bulk success |
| Kill one API replica | Load balancer continues; readiness removes bad instance |
| Postgres CPU stress | Timeouts surface; no dual-write corruption |
| ClickHouse / Meili down | CRUD OK; search/analytics degraded ([clickhouse](./clickhouse-analytics.md), [cdc](./cdc-search-warehouse.md)) |

Rules:

- Written **hypothesis** + abort conditions.  
- **Non-prod** unless game-day approved.  
- Observe with dashboards, not only k6 exit code.  
- Pair with outbox drills ([outbox-pattern](./outbox-pattern.md)).

### 9. CI policy

| Pipeline | What runs | Blocks merge? |
|----------|-----------|---------------|
| **PR** | `k6 run k6/smoke.js` against preview/ephemeral (optional) | Optional; keep **short** |
| **Main / nightly** | load.js against staging | Yes if thresholds fail |
| **Release** | load + critical path stress | Yes |
| **Weekly** | soak (long) | Alert team; may not block green main if separate job |

```yaml
# sketch — GitHub Actions
- name: k6 smoke
  run: k6 run apps/api/k6/smoke.js
  env:
    BASE_URL: ${{ vars.STAGING_URL }}
    TEST_EMAIL: ${{ secrets.K6_EMAIL }}
    TEST_PASSWORD: ${{ secrets.K6_PASSWORD }}
```

**Cost caps:** max VUs, max duration, staging autoscale limits, never unbounded cloud k6 against shared DBs without isolation.

---

## Failure modes checklist

| Failure | Mitigation |
|---------|------------|
| Test hammers shared staging | Schedule windows; separate load env |
| 429 from your rate limit | Dedicated test tenant limits or tag bypass in staging only |
| Unrealistic empty DB | Seed production-like volumes |
| Only measures edge CDN | Hit origin API intentionally when needed |
| Secrets in repo | CI secrets / Doppler |
| False green (thresholds too loose) | Align to SLO with safety margin |

---

## Security notes

| Rule | Why |
|------|-----|
| No prod load without approval | Customer impact + cost |
| Synthetic accounts only | PII / legal |
| Don’t disable auth in staging “for k6” permanently | Forgotten open staging |
| Scrub k6 logs of tokens | CI log exfil |

---

## Verify

- [ ] P0 paths covered; thresholds on p95 + errors.
- [ ] Smoke is short enough for CI if enabled.
- [ ] Staging data shape is realistic.
- [ ] Dashboards watched during load (DB, pool, Redis, queue).
- [ ] Chaos experiments documented with expect/abort.
- [ ] Prod is not the default `BASE_URL`.
- [ ] Failures file bugs with metric screenshots, not “it felt slow.”

```bash
k6 run apps/api/k6/smoke.js -e BASE_URL=http://localhost:3000
k6 run apps/api/k6/load.js -e BASE_URL=https://staging.example.com
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`health-readiness.md`](./health-readiness.md) | Probes under load |
| [`connection-pooling.md`](./connection-pooling.md) | Pool exhaustion is a top load-test finding |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | 429 behavior under abuse/load |
| [`otel-api-instrumentation.md`](./otel-api-instrumentation.md) | Correlate traces with k6 tags |
| [`testcontainers-api.md`](./testcontainers-api.md) | Functional tests vs load tests |
| [`backup-restore-drill.md`](./backup-restore-drill.md) | DR drills ≠ load tests |

---

## Decision block template

```text
Decision: Load testing = k6 ⭐; PR smoke optional; nightly/staging load gates on p95 + error thresholds
Rejected: dual load frameworks; prod load without approval; average-only pass criteria
Chaos: staging lite dependency faults with hypothesis + abort; not unplanned prod
```
