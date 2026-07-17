# Sentry for backend Node APIs & workers

**Purpose:** Capture **exceptions, releases, and performance** from API and worker processes with **Sentry**, with PII scrubbing and clear separation from product analytics.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-analytics-telemetry-2026.md`](../../research/top-analytics-telemetry-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-cicd-2026.md`](../../research/top-cicd-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Crash/exception visibility with stack traces + release | Using Sentry as the only product analytics tool |
| Source maps / release health for Node | Shipping DSN in mobile public blogs carelessly without scrubbing |
| Tag `orgId` / `jobId` for triage | Logging passwords in `extra` |
| Pair with OTel or use Sentry perf deliberately | Three overlapping APM tools unsupervised |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Production Node API + workers | **Sentry** ⭐ errors |
| Distributed latency deep dive | OTel ([otel-api-instrumentation](./otel-api-instrumentation.md)) |
| Funnel charts | PostHog — not Sentry |

**Hard rule:** Error monitoring ≠ product analytics ([telemetry research](../../research/top-analytics-telemetry-2026.md)).

---

## Prerequisites

- Sentry project (Node).
- `SENTRY_DSN` server-side (and build-time auth token for upload if using releases).
- CI release name = git SHA or semver.
- PII policy.

---

## Architecture sketch

```text
API process          Worker process
  Sentry.init          Sentry.init
  request handler      job.failed → capture
  unhandledRejection   unhandledRejection
         │                    │
         └──────────┬─────────┘
                    ▼
                 Sentry.io
            issues by release / env
```

---

## Step-by-step

### 1. Install

```bash
pnpm add @sentry/node
# optional: @sentry/profiling-node
```

### 2. Init early

```ts
// sentry.ts — sketch
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  release: process.env.SENTRY_RELEASE,
  tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? "0.1"),
  sendDefaultPii: false,
  beforeSend(event) {
    return scrub(event);
  },
});
```

Load before routes. For ESM, ensure import order like OTel.

### 3. Framework integration

```ts
// Express-style sketch
import * as Sentry from "@sentry/node";
// Sentry.setupExpressErrorHandler(app);

// Hono / custom: capture in onError
app.onError((err, c) => {
  Sentry.captureException(err);
  return c.json({ error: "internal" }, 500);
});
```

Do **not** report expected 4xx (validation, 401) as exceptions unless product wants noise.

### 4. Worker failures

```ts
worker.on("failed", (job, err) => {
  Sentry.withScope((scope) => {
    scope.setTag("job_name", job?.name);
    scope.setTag("job_id", job?.id);
    scope.setContext("job", { queue: job?.queueName, attempts: job?.attemptsMade });
    Sentry.captureException(err);
  });
});
```

### 5. Scope: user & tenant

```ts
Sentry.setUser({ id: user.id }); // avoid email if policy says so
Sentry.setTag("org_id", user.orgId);
```

Clear scope between requests if you reuse isolates poorly — prefer request isolation APIs in current Sentry Node SDK.

### 6. Releases & source maps

```bash
# CI sketch
export SENTRY_RELEASE="$GIT_SHA"
# build with source maps
# sentry-cli releases new $SENTRY_RELEASE
# sentry-cli releases files $SENTRY_RELEASE upload-sourcemaps ./dist
# sentry-cli releases finalize $SENTRY_RELEASE
```

Set the same `release` string at runtime.

### 7. Scrubbing

| Remove | Why |
|--------|-----|
| `Authorization`, cookies | Session theft |
| Raw bodies with PII | GDPR / trust |
| Stripe secrets, webhook secrets | Account takeover |

```ts
function scrub(event: Sentry.Event): Sentry.Event | null {
  // strip headers, rewrite URLs with tokens, drop breadcrumb bodies
  return event;
}
```

### 8. Alerts

- New issue high priority on `payment` / `webhook` tags.  
- Regression on release.  
- Avoid paging on noisy validation errors.

---

## Security notes

| Rule | Why |
|------|-----|
| DSN is not a secret like a root password but treat carefully | Event injection / noise |
| Auth token for sentry-cli CI-only | Org control |
| `sendDefaultPii: false` default | Accidental PII |
| Separate projects per env optional | Cross-env clutter |

---

## Verify

- [ ] `throw new Error("sentry smoke")` on a protected admin route appears in Sentry with correct release.
- [ ] Worker failure creates an issue with `job_id` tag.
- [ ] 400 validation does not flood issues.
- [ ] Source maps resolve to TypeScript.
- [ ] Scrub test: Authorization header absent in event.
- [ ] Staging vs prod environment tags correct.

```bash
SENTRY_DSN=... SENTRY_RELEASE=local pnpm --filter api dev
curl -X POST https://localhost/api/debug/sentry-smoke  # admin-only, disable in prod
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`otel-api-instrumentation.md`](./otel-api-instrumentation.md) | Traces |
| [`bullmq-workers.md`](./bullmq-workers.md) | failed handlers |
| [`deploy-api-fly.md`](./deploy-api-fly.md) | env / release |
| [`webhook-receiver.md`](./webhook-receiver.md) | noisy vs real errors |

---

## Decision block template

```text
Decision: Backend errors = Sentry (release + scrubbing); perf sampling modest
Rejected: Sentry as product analytics SSOT; capturing all 4xx
Pair: OTel for deep traces if needed
```
