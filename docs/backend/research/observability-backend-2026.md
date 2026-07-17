# Backend observability (2026 research)

**Purpose:** Instrument backends so you can **debug, alert, and audit** without drowning in PII, dual logging stacks, or “metrics that don’t map to user pain.”  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Structured logs, OpenTelemetry map, RED/USE metrics, alerting taxonomy, and the **three pipelines** (audit vs product analytics vs eng logs). Tool catalog: [`top-observability-2026.md`](../../research/top-observability-2026.md).

**Companions:**  
[`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-analytics-telemetry-2026.md`](../../research/top-analytics-telemetry-2026.md) · [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) · [`top-status-incidents-2026.md`](../../research/top-status-incidents-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`reliability-scale-2026.md`](./reliability-scale-2026.md) · [`jobs-events-2026.md`](./jobs-events-2026.md) · [`security-server-2026.md`](./security-server-2026.md)

Sources: OpenTelemetry semantic conventions; Google SRE / RED (Weaveworks) / USE (Brendan Gregg); structured logging (pino); privacy-aware logging; multi-pipeline telemetry architectures 2025–2026.

---

## Three pipelines (do not conflate)

| Pipeline | Audience | Question | ⭐ Tool class | Retention |
|----------|----------|----------|---------------|-----------|
| **Eng observability** | Engineers / SRE | What broke? Why slow? | Logs + metrics + traces + errors (Sentry/OTel/…) | Days–weeks (hot); longer cold optional |
| **Product analytics** | Product / growth | What do users do? | PostHog-class events | Months; product policy |
| **Audit / compliance** | Security / legal / support | Who did what to what? | Append-only audit store | Months–years (policy) |

```text
User clicked “Export” 
  → product event: export_started (analytics)
  → eng log/trace: handler latency, job id (observability)
  → audit: actor exported resource R (if compliance-relevant)
```

**Hard rule:** One event does **not** automatically belong in all three. Dual-shipping everything triples cost and privacy risk.

Cross-links:  
- Tools — [`top-observability-2026.md`](../../research/top-observability-2026.md)  
- Product — [`top-analytics-telemetry-2026.md`](../../research/top-analytics-telemetry-2026.md)  
- Audit — [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md)

---

## Hard rules

| Rule | Why |
|------|-----|
| **Structured logs (JSON) ⭐** | Queryable; not prose soup |
| **Redact PII/secrets by default** | Logs are a breach surface |
| **Correlate with ids** | `traceId` / `requestId` / `jobId` / hashed `userId` |
| **OTel for portability ⭐** | Avoid single-vendor-only instrumentation early |
| **Sample traces at scale** | 100% full traces = cost cliff |
| **RED for services; USE for resources** | Different questions |
| **Alert on symptoms + burn rate** | Not every debug log |
| **Errors ≠ analytics** | Sentry is not funnels |
| **Audit ≠ debug logs** | Different integrity/retention |
| **Cardinality discipline** | Unbounded labels kill Prometheus-class systems |
| **UI still shows errors** | Observability doesn’t replace product error states |

---

## Structured logging + redaction

### Logger defaults ⭐

| Practice | Detail |
|----------|--------|
| **Library** | `pino` (Node) or language equivalent — JSON stdout |
| **Level** | `info` prod baseline; `debug` sampled or env-gated |
| **Context** | Bind `service`, `env`, `version`, `requestId` |
| **Errors** | `err` serialized with message + stack (stack only eng pipeline) |
| **Destination** | stdout → collector (platform/Datadog/Better Stack/Axiom/Loki) |

### Fields to include

| Field | Notes |
|-------|-------|
| `time` | ISO or epoch ms |
| `level` | severity |
| `msg` | Short human message |
| `requestId` / `traceId` / `spanId` | Correlation |
| `route` / `method` / `statusCode` | HTTP |
| `userId` | Prefer internal id; hash if needed |
| `tenantId` | B2B |
| `jobId` / `queue` | Workers |
| `durationMs` | Timing |

### Redaction denylist ⭐

| Never log raw | Prefer |
|---------------|--------|
| Passwords, tokens, `Authorization` | Presence boolean / last4 only if needed |
| Cookie headers | Omit |
| Full payment PAN / bank accounts | Tokenized refs |
| Session ids | Truncate or hash |
| Email / phone | Hash or omit unless support tool policy allows |
| PII in URLs | Strip query secrets |
| Webhook signing secrets | Omit |
| Entire request/response bodies by default | Explicit allowlist debug mode |

**Implementation:** central redact paths (`req.headers.authorization`, `*.password`, `*.ssn`). Review when adding fields.

### Anti-patterns

| Smell | Prefer |
|-------|--------|
| `console.log(user)` | Structured + schema |
| Different log formats per service | One JSON contract |
| Debug body logging left on in prod | Flag + sample + short retention |
| Logging inside tight loops at info | Metrics counter instead |

---

## OpenTelemetry map (HTTP / DB / queue)

**OTel ⭐** is the instrumentation layer; backends (Jaeger, Tempo, Datadog, Honeycomb…) are replaceable.

### Minimum span map

| Area | Span / instrumentation | Key attributes |
|------|------------------------|----------------|
| **Inbound HTTP** | Server request span | `http.method`, `http.route`, `http.status_code` |
| **Outbound HTTP** | Client span | Peer service, status, target (redact secrets in URL) |
| **DB** | Client span per query family | `db.system`, operation, **not** full SQL with PII binds in prod if policy forbids |
| **Queue publish** | Producer span | `messaging.system`, destination, message id |
| **Queue consume** | Consumer span + link to producer | Same + delivery attempt |
| **Workflow step** | Span per step | `job.type`, attempt |

```text
HTTP server span
  ├─ db.query users.find
  ├─ redis.get session
  ├─ http.client POST email-provider
  └─ messaging.publish jobs.email
       └─ (async) messaging.process jobs.email
            └─ db.query …
```

### Propagation

| Concern | Practice |
|---------|----------|
| **W3C traceparent** | ⭐ Default HTTP propagation |
| **Job payloads** | Carry `traceId` / `correlationId` in message metadata |
| **Workers** | Continue or link traces; don’t drop correlation |
| **Cron** | New root trace per run + `cron.name` |

### Sampling

| Stage | Guidance |
|-------|----------|
| Dev | Often 100% |
| Prod small | 10–100% depending on volume |
| Prod large | Head/tail sampling; always keep errors |
| High-cardinality user ids as span names | ❌ Never |

---

## RED & USE metrics

### RED ⭐ (request-driven services)

| Metric | Meaning |
|--------|---------|
| **Rate** | Requests / jobs per second |
| **Errors** | Failed requests ratio (define failure) |
| **Duration** | Latency distribution (p50/p95/p99) |

Apply per **route**, **RPC**, **queue consumer**, **dependency**.

### USE ⭐ (resources)

| Metric | Meaning |
|--------|---------|
| **Utilization** | % busy (CPU, pool connections in use) |
| **Saturation** | Queue depth, pool wait, load average, disk wait |
| **Errors** | Hardware/soft errors, restarts |

Apply to **CPU, memory, disk, network, DB pool, Redis, worker concurrency**.

### Golden backend dashboard (minimum)

| Panel | Type |
|-------|------|
| RPS + error rate | RED |
| p95 latency by route | RED |
| DB pool in-use / wait | USE |
| Queue depth + DLQ depth | Saturation + health |
| Dependency error rate (email, Stripe…) | RED on clients |
| Instance CPU/memory | USE |

**Cardinality rule:** labels = bounded enums (`route` template `/users/:id` not raw id).

---

## Alerting taxonomy

| Severity | Response | Examples |
|----------|----------|----------|
| **Page (P1)** | Human now | API error budget burning fast; payment path down; DLQ exploding; data loss risk |
| **Ticket (P2)** | Business hours | Elevated p95; single non-critical dep flaky |
| **Info** | Watch / auto | Deploy markers; scaling events |

### Alert design rules ⭐

| Rule | Why |
|------|-----|
| **Symptom-based first** | User pain > raw CPU |
| **Multi-window burn rates** for SLOs | Avoid flapping |
| **Runbook link** | Every page |
| **Dedup / group** | Alert storms |
| **Inhibit on deploy** carefully | Don’t silence real outages forever |
| **No page on empty dashboards** | Fix scrape first as ticket |
| **Test alerts** | Synthetic fail once per quarter |

### What to page on (starter)

| Alert | Signal |
|-------|--------|
| API availability SLO burn | Error ratio + traffic |
| Latency SLO burn | p95/p99 |
| Queue lag / DLQ depth | Jobs not completing |
| Dependency critical down | Payments/auth provider |
| Certificate / disk full | Classic ops |

### What **not** to page on

| Noise | Prefer |
|-------|--------|
| Single 500 | Metric threshold over window |
| Debug log “error” string | Structured error metrics |
| Preview env failures | Separate routing |
| Known bot 404 storms | Filter at edge |

Incidents communication: [`top-status-incidents-2026.md`](../../research/top-status-incidents-2026.md).

---

## Audit vs product analytics vs logs (detail)

| Dimension | Logs / traces | Product analytics | Audit |
|-----------|---------------|-------------------|-------|
| **Primary key** | request/trace/job | anonymous/user product id | actor + resource + action |
| **Integrity** | Best-effort | Best-effort | **Tamper-evident / append-only** preference |
| **PII** | Redact hard | Policy + consent | Often necessary; strict ACL |
| **Schema** | Loose-structured | Versioned events | Strict event types |
| **Query** | “Why did this fail?” | “Where do users drop?” | “Did admin X export Y?” |
| **Success metric** | MTTR, reliability | Activation, retention | Compliance, forensics |

### When an action needs audit ⭐

| Action class | Audit? |
|--------------|--------|
| Login / logout / MFA changes | Yes |
| Permission / role changes | Yes |
| Data export / delete | Yes |
| Billing / plan changes | Yes |
| Admin impersonation | Yes |
| Marketing page view | No (analytics) |
| Handler debug timing | No (logs/metrics) |

---

## Instrumentation checklist by surface

| Surface | Logs | Metrics | Traces | Notes |
|---------|------|---------|--------|-------|
| **HTTP API** | Access + error | RED | Server spans | Route templates |
| **Webhooks inbound** | Signature fail reasons | Rate, fail | Span + provider attr | Idempotency key |
| **Workers** | Start/end/fail | RED + lag + DLQ | Consumer spans | Attempt number |
| **Cron** | Run result | Success/fail, duration | Root per run | Overlap detection |
| **DB** | Slow query sample | Pool USE | Query spans | Statement timeout metrics |
| **Cache** | Optional miss debug | Hit ratio, errors | Optional | Don’t log values |
| **Auth** | Security events carefully | Login fail rate | Light | Prefer audit for account changes |

---

## ⭐ Default stack shapes

| App shape | Errors | Logs | Metrics | Traces | Product | Audit |
|-----------|--------|------|---------|--------|---------|-------|
| **Early SaaS** | Sentry | Structured → Better Stack/Axiom | Platform basics | OTel later | PostHog when product Qs | DB audit table critical actions |
| **K8s / serious ops** | Sentry | Loki/vendor | Prometheus + Grafana ⭐ | OTel → Tempo | PostHog | Dedicated audit store |
| **Enterprise one-vendor** | Datadog suite | Datadog | Datadog | Datadog | PostHog or enterprise | SIEM export |
| **Serverless** | Sentry | Vendor log drain | CloudWatch/OTel | OTel/X-Ray-class | PostHog | Same principles |

Avoid: Datadog + triple log vendors + dual product analytics on day one.

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | pino JSON logs with redaction; OTel HTTP+DB+queue; RED dashboards; Sentry errors; PostHog product only; append-only audit for admin/PII actions |
| **Domain** | Backend observability |
| **Why** | Three pipelines; portable instrumentation; alert on user pain |
| **Rejected** | console.log; dual product analytics; full body logging; page on every 500 |
| **Debt risk** | Low–Med (sampling + cardinality need owners) |
| **Source** | docs/backend/research/observability-backend-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| JSON logs + central redaction | Ad-hoc string logs with secrets |
| Propagate trace/job ids | Orphan worker failures |
| RED for APIs; USE for pools | 200 custom metrics before RED |
| Page with runbooks | Alert on CPU only |
| Separate audit store | “grep logs for compliance” |
| Bounded metric labels | `userId` as Prometheus label |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Single Elasticsearch index for debug + audit + analytics | Three pipelines |
| 100% traces forever | Sample + keep errors |
| Dashboard without SLO | Define SLI first ([`reliability-scale-2026.md`](./reliability-scale-2026.md)) |
| PII in exception breadcrumbs | Scrubbers in Sentry/OTel |
| Metrics named differently per service | Semantic conventions |
| On-call pages for staging | Route by env |

---

## Related research

| Doc | Use for |
|-----|---------|
| [`top-observability-2026.md`](../../research/top-observability-2026.md) | Sentry, OTel, Grafana, PostHog, Datadog |
| [`top-analytics-telemetry-2026.md`](../../research/top-analytics-telemetry-2026.md) | Product analytics |
| [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) | Audit design |
| [`top-status-incidents-2026.md`](../../research/top-status-incidents-2026.md) | Status page / comms |
| [`reliability-scale-2026.md`](./reliability-scale-2026.md) | SLO / error budgets |
| [`jobs-events-2026.md`](./jobs-events-2026.md) | Queue lag / DLQ signals |

---

## References

- OpenTelemetry docs & semantic conventions  
- Brendan Gregg USE method; Weaveworks RED method  
- Google SRE workbook (alerting on SLOs)  
- pino / structured logging guides  
- OWASP logging cheat sheet (sensitive data)  

**Last research pass:** 2026-07-17
