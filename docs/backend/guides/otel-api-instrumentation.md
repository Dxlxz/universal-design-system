# OpenTelemetry API instrumentation

**Purpose:** Instrument the **Node API** with **OpenTelemetry** for traces (and optional metrics/logs) so latency, errors, and dependency calls are visible — without drowning in custom `console.time` spaghetti.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-analytics-telemetry-2026.md`](../../research/top-analytics-telemetry-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Auto-instrument HTTP + DB + common clients | 100% custom spans for every function |
| Export to one backend (Grafana/Tempo/Honeycomb/etc.) | Dual OTel + random APM agents on the same process without a plan |
| Trace ids in logs | Using OTel as product analytics |
| Sampling that won’t bankrupt you | Always-on 100% detailed body capture |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Production API latency debugging | **OTel traces** ⭐ |
| Unexpected exceptions UX | **Sentry** ([sentry-backend](./sentry-backend.md)) — pair both |
| Product funnels | PostHog/etc. — not OTel |

**Do not use:** logging PII spans as a substitute for audit logs ([audit-log-write-path](./audit-log-write-path.md)).

---

## Prerequisites

- Node ≥20 API process.
- OTLP endpoint + credentials (Grafana Cloud, Honeycomb, self-hosted collector).
- Separate **service.name** for `api` vs `worker`.
- Decision on **head sampling** rate (e.g. 5–20% prod, 100% staging).

---

## Architecture sketch

```text
API process
  otel SDK (auto instrumentations)
    → spans: HTTP request, pg query, redis, fetch
    → OTLP exporter → Collector / vendor
Worker process
  same SDK, service.name=worker
    → spans for job handlers; link job id attribute
```

```text
Client request
  traceparent header (optional)
  → API root span
    → child DB / Redis / outbound HTTP
```

---

## Step-by-step

### 1. Dependencies

```bash
pnpm add @opentelemetry/sdk-node @opentelemetry/auto-instrumentations-node \
  @opentelemetry/exporter-trace-otlp-http @opentelemetry/resources \
  @opentelemetry/semantic-conventions
```

### 2. Bootstrap **before** app imports

```ts
// instrumentation.ts — sketch — must load first
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME ?? "api",
  }),
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT,
    // headers: { Authorization: ... } via env often
  }),
  instrumentations: [
    getNodeAutoInstrumentations({
      "@opentelemetry/instrumentation-fs": { enabled: false },
    }),
  ],
});

sdk.start();
```

```bash
# run
node --import ./dist/instrumentation.js dist/server.js
# or NODE_OPTIONS=--require ./instrumentation.cjs
```

### 3. Environment

```bash
OTEL_SERVICE_NAME=api
OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.example/v1/traces
OTEL_EXPORTER_OTLP_HEADERS=authorization=Bearer%20...
OTEL_TRACES_SAMPLER=parentbased_traceidratio
OTEL_TRACES_SAMPLER_ARG=0.1
```

Prefer vendor docs for exact env names; keep secrets out of git ([secrets](../../research/top-secrets-config-2026.md)).

### 4. Custom spans (sparingly)

```ts
import { trace } from "@opentelemetry/api";

const tracer = trace.getTracer("billing");

await tracer.startActiveSpan("applyStripeEvent", async (span) => {
  span.setAttribute("stripe.event_type", event.type);
  span.setAttribute("stripe.event_id", event.id);
  try {
    await apply(event);
  } catch (e) {
    span.recordException(e as Error);
    span.setStatus({ code: 2, message: String(e) });
    throw e;
  } finally {
    span.end();
  }
});
```

Add attributes that aid debugging: `org.id`, `job.id`, `http.route` (auto often). Avoid raw emails in attributes if policy forbids.

### 5. Logs correlation

```ts
// sketch — include trace_id in structured logs
const span = trace.getActiveSpan();
const ctx = span?.spanContext();
logger.info({ trace_id: ctx?.traceId, msg: "checkout completed" });
```

### 6. Workers & queues

- Instrument worker entry; attribute `messaging.message_id` / `job.id`.  
- Optionally continue trace from producer if you inject context into job payload (advanced).

### 7. Metrics (optional second phase)

Start with **traces**. Add RED metrics (rate, errors, duration) via OTel metrics or host metrics when needed.

### 8. Collector vs direct

| Path | When |
|------|------|
| Direct OTLP to vendor | Fast start |
| OpenTelemetry Collector | Redaction, tail sampling, multi-export ⭐ as you scale |

---

## Security notes

| Rule | Why |
|------|-----|
| Redact Authorization bodies | Span attribute leaks |
| Don’t capture full request bodies by default | PII |
| OTLP credentials server-only | Telemetry hijack / bill shock |
| Sampling in prod | Cost + noise |

---

## Verify

- [ ] A single HTTP request shows DB child spans in the backend UI.
- [ ] `service.name` distinguishes api vs worker.
- [ ] Sampling env applied in prod.
- [ ] No secrets in span attributes (spot-check).
- [ ] Deploy doesn’t start without instrumentation load order correct.
- [ ] Sentry still captures exceptions ([sentry-backend](./sentry-backend.md)).

```bash
# local: run Jaeger/Grafana LGTM stack or vendor sandbox
OTEL_TRACES_SAMPLER_ARG=1.0 pnpm --filter api dev
curl -i http://localhost:3000/health
# confirm trace export in vendor UI
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`sentry-backend.md`](./sentry-backend.md) | Errors |
| [`bullmq-workers.md`](./bullmq-workers.md) | Worker service name |
| [`deploy-api-fly.md`](./deploy-api-fly.md) | Env on host |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Span on 429 optional |

---

## Decision block template

```text
Decision: API/worker tracing = OpenTelemetry auto-instrument + OTLP export; sample in prod
Rejected: console-only perf; dual competing APM agents without purpose
Pair: Sentry for exceptions; OTel for distributed latency
```
