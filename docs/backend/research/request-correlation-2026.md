# Request correlation patterns (2026 research)

**Purpose:** Propagate **request ids and trace context** across HTTP, workers, logs, and errors so one user action is reconstructable end-to-end — without inventing five incompatible id schemes.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Correlation **patterns** (ids, headers, log fields, worker handoff). Not vendor catalog for log hosts.  
**Tools already covered:** Observability backends → [`top-observability-2026.md`](../../research/top-observability-2026.md) · analytics/telemetry → [`top-analytics-telemetry-2026.md`](../../research/top-analytics-telemetry-2026.md) · security → [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · queues → [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · webhooks → [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md).

**This doc owns:** `request-id` vs `traceparent`, generation/validation rules, log correlation fields, worker/async propagation, client echo, multi-service baggage discipline.

Sources: W3C Trace Context, OpenTelemetry context propagation, RFC 7239 / common `X-Request-Id` practice, Google Cloud/AWS correlation guidance, OWASP logging cheat sheet.

---

## Core problems (don’t mix them)

| Problem | Prefer |
|---------|--------|
| Support asks “what happened on this error?” | `request_id` on error + logs |
| “Which service was slow?” | Distributed **trace** (`trace_id` / spans) |
| “Which tenant/user?” | Structured log fields (policy-aware) — not only ids |
| Async job after HTTP returns | Propagate trace + origin `request_id` into job payload |
| Multiple id headers from gateways | Accept + **normalize** to one internal context |

**Hard rule:** **Logs without correlation fields are anecdotes.** Traces without log injection are half-blind.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Every request gets a `request_id` ⭐** | Human/support-friendly handle |
| **W3C `traceparent` for distributed tracing ⭐** | Interop with OTel, gateways, meshes |
| **Generate server-side if missing** | Never trust client alone; still **accept** inbound when valid |
| **Echo `request_id` on responses + errors** | Clients/UI/support can quote it |
| **One structured log context** | `request_id`, `trace_id`, `span_id`, `tenant_id`, `actor_id` (as policy allows) |
| **Propagate into workers** | Async is still the same product action |
| **Don’t put PII in ids** | Ids are shared widely |
| **Validate inbound format** | Header injection / log forging |
| **Sample traces; always keep request_id in logs for errors** | Cost vs forensics |
| **Baggage is not a free session bus** | Sensitive data in baggage leaks across vendors |

---

## Two identifiers (both)

| Id | Purpose | Format (typical) | Header |
|----|---------|------------------|--------|
| **`request_id` ⭐** | Single request handle for support, logs, error bodies | ULID or UUID | `X-Request-Id` (or `X-Correlation-Id`) |
| **`trace_id` ⭐** | Distributed trace join key | W3C 16-byte hex | Inside `traceparent` |

| Also | Purpose |
|------|---------|
| **`span_id`** | Current operation within a trace |
| **`job_id` / `operation_id`** | Long-running work resource (API design doc) — **link** to origin request/trace |
| **`idempotency_key`** | Retry identity — **not** a substitute for request_id |

```text
One browser click
  → request_id = 01J…          (support quotes this)
  → trace_id   = 4bf9…         (OTel/Jaeger/Datadog joins spans)
  → spans: gateway → api → db → enqueue
  → worker span continues same trace_id (parent link)
```

**Do not** pick only one and call it done. They solve different UX/ops jobs.

---

## Ranked correlation strategies

| # | Strategy | Stance |
|---|----------|--------|
| **1** | **`request_id` + W3C Trace Context + OTel ⭐** | Default modern stack |
| **2** | **`request_id` only** (no traces yet) | Acceptable early MVP; plan OTel |
| **3** | **Vendor-only ids** (Datadog/etc. without W3C) | Lock-in; migrate to W3C extract/inject |
| **4** | **Unstructured log message concatenation** | ❌ |
| **5** | **New custom header per service** | ❌ |

---

## `request_id` rules

### Generation

| Rule | Detail |
|------|--------|
| **Algorithm** | ULID ⭐ (sortable) or UUIDv4/v7 |
| **Who creates** | Edge/gateway/API middleware if inbound missing/invalid |
| **Inbound accept** | If present **and** matches allowlist pattern (length/charset) |
| **Reject/forged** | Invalid → generate new; never crash |
| **Uniqueness** | High entropy; don’t use autoincrement |

### Headers (pick primary, accept aliases)

| Header | Role |
|--------|------|
| **`X-Request-Id` ⭐** | Primary app request id |
| `X-Correlation-Id` | Alias many enterprises send — map to same internal field |
| `cf-ray` / cloud vendor | **Additional** log field; don’t replace yours |

### Response

```http
X-Request-Id: 01JABC…
```

Also include in Problem Details: `"request_id": "01JABC…"` — see [`error-taxonomy-2026.md`](./error-taxonomy-2026.md).

### Client guidance

| Client | Behavior |
|--------|----------|
| Browser SPA | May send id; **must** display server echo on unexpected errors |
| Mobile | Same |
| Server-to-server | Generate per attempt; pass through outbound |
| Retries | **New** `request_id` per HTTP attempt is OK; keep **Idempotency-Key** stable for mutates |

---

## W3C `traceparent` (and friends)

### Headers

| Header | Role |
|--------|------|
| **`traceparent` ⭐** | `version-traceid-parentid-flags` |
| `tracestate` | Vendor-specific trace state (propagate carefully) |
| **`baggage`** | W3C baggage — **minimal**, non-sensitive only |

### Rules

| Rule | Why |
|------|-----|
| **Extract at edge, inject on outbound** | Continues trace across services |
| **Create root span if missing** | Don’t drop observability because client omitted header |
| **Honor sampling flags** | Cost control |
| **Never put tokens/PII in baggage** | Hop-by-hop leakage |
| **Prefer OTel SDK** over hand-rolled parsers | Subtle spec bugs |

### Relation to `request_id`

```text
Log/record:
  request_id=01J…
  trace_id=4bf9…     // from traceparent
  span_id=00f0…
```

Optional: span attribute `app.request_id=01J…` so trace UIs search by support id.

---

## Log correlation (structured fields)

### Minimum field set ⭐

| Field | Required | Notes |
|-------|----------|-------|
| `timestamp` | Yes | UTC |
| `level` | Yes | |
| `message` | Yes | |
| `request_id` | Yes (request path) | |
| `trace_id` | When tracing on | |
| `span_id` | When tracing on | |
| `service` | Yes | |
| `env` | Yes | |
| `tenant_id` | When known | Multi-tenant |
| `actor_id` / `user_id` | When known | Prefer internal id; policy on PII |
| `route` / `procedure` | Recommended | |
| `http_status` | On response log | |

### Anti-patterns

| Don’t | Why |
|-------|-----|
| Only `console.log(err)` | No ids |
| Put full Authorization headers in logs | Secret leak |
| Different field names per service (`reqId` vs `requestId` vs `request_id`) | Breaks search — **standardize snake or one OTel mapping** |
| Log every health check at info with full context tax | Sample / lower level |

### Logger pattern

```text
middleware:
  context = { request_id, trace_id, span_id, tenant_id, actor_id }
  childLogger = base.child(context)
  all handlers use childLogger
```

Async local storage / OTel context is preferred over manual argument drilling — **but** workers must re-bind context explicitly.

---

## Propagation matrix

| Boundary | Propagate | How |
|----------|-----------|-----|
| Inbound HTTP | Accept/create request_id + extract traceparent | Middleware first |
| Outbound HTTP | Inject traceparent + optional X-Request-Id | Client middleware |
| gRPC/Connect | OTel interceptors / metadata | Binary + metadata keys |
| Queue/job publish | Payload fields + carrier | See below ⭐ |
| DB | Optional `SET` comment / `application_name` | Debug only; not SSOT |
| Email to user | **request_id only if support flow** | Never full trace dumps |
| Browser error UI | Show `request_id` | From response body/header |
| Webhook outbound | Your event id + trace as attrs | Partner may ignore |
| Webhook inbound | New request_id; store provider delivery id | Don’t trust partner as your SSOT alone |

---

## Async / workers ⭐

HTTP returns; work continues — correlation **must** continue.

### Job payload (minimum)

```json
{
  "job_id": "…",
  "type": "export.csv",
  "payload": { },
  "correlation": {
    "request_id": "01J…",
    "trace_id": "4bf9…",
    "span_id": "00f0…",
    "tenant_id": "…",
    "actor_id": "…"
  }
}
```

| Rule | Why |
|------|-----|
| **Store origin `request_id`** | Support links click → job |
| **Start child span with parent linkage** | Trace shows enqueue → process |
| **Re-bind log context in worker** | Or every job log is orphan |
| **New request_id for pure scheduled cron optional** | Use `job_id` as primary; still create trace |
| **Don’t drop tenant/actor** | Authz + audit in worker |

### Outbox / events

Domain events should carry `correlation` or `metadata.trace` consistently. Consumers continue the chain.

---

## Multi-service & BFF

```text
Client
  → BFF (creates/accepts ids)
    → Service A (inject)
      → Service B
    → Service C
```

| Rule | Why |
|------|-----|
| **BFF is not a trace black hole** | Child spans for each dependency |
| **Fan-out: same trace_id, different span_ids** | |
| **Timeouts/cancellation propagate** | Avoid orphan work without context |
| **Edge gateway ids** | Log both gateway id and app `request_id` |

---

## Security & privacy

| Rule | Why |
|------|-----|
| **Validate header charset/length** | Log injection (`\n` in id) |
| **Don’t accept unbounded baggage** | Header bomb / leak |
| **Actor in logs ≠ email always** | Prefer opaque user id |
| **tenant_id required in multi-tenant logs when known** | Cross-tenant debug mistakes |
| **Public error only request_id** | Not internal host + stack |
| **Sampling doesn’t remove error logs** | Always log errors with ids |

---

## Comparison matrix — id schemes

| Scheme | Support UX | Distributed joins | Interop | Stance |
|--------|------------|-------------------|---------|--------|
| **ULID/UUID request_id + W3C trace ⭐** | Excellent | Excellent | Best | **Default** |
| request_id only | Good | Weak | OK | MVP ok |
| OTel alone, no request_id | Weak for CS | Excellent | Best | Add request_id |
| Integer autoincrement | Guessable | Weak | Poor | ❌ |
| Random free text from client | Spoofable | Weak | Poor | Validate/replace |

---

## Decision tree

```text
Any HTTP API or worker?
  → Middleware: ensure request_id ⭐
  → Echo on response + error body

Using OTel or any APM?
  → W3C traceparent extract/inject ⭐
  → Span attr app.request_id

Enqueue job from request?
  → Copy correlation block into job ⭐
  → Worker child span + child logger

Support needs one string from user?
  → Always request_id (not trace hex alone)
```

---

## Anti-patterns

| Anti-pattern | Do instead |
|--------------|------------|
| No ids at all | request_id + trace |
| Trust client id without validation | Allowlist pattern; else generate |
| Different field names per service | Org-wide schema |
| Trace id only in APM, never in logs | Dual write fields |
| Losing context at queue boundary | Correlation payload ⭐ |
| Putting session tokens in baggage | Auth headers only, properly |
| Showing trace dumps to end users | Show request_id |
| One global mutable “current id” without ALS | Request-scoped context |
| Health checks flooding correlated info logs | Filter |

---

## Implementation checklist

- [ ] Inbound middleware: parse/validate/`generate` `request_id`
- [ ] OTel (or APM) instrumentation with W3C propagation
- [ ] Response header `X-Request-Id`
- [ ] Error envelope includes `request_id`
- [ ] Structured logger child bindings
- [ ] Outbound HTTP client injects `traceparent` (+ optional request id)
- [ ] Job publisher writes `correlation`
- [ ] Worker restores context + child span
- [ ] UI copies request_id on unexpected errors
- [ ] Document headers for partners

---

## Related

| Doc | Owns |
|-----|------|
| [`error-taxonomy-2026.md`](./error-taxonomy-2026.md) | `request_id` in Problem Details |
| [`api-design-2026.md`](./api-design-2026.md) | Operations ids vs request ids |
| [`architecture-patterns-2026.md`](./architecture-patterns-2026.md) | Boundaries where propagation breaks |
| [`data-layer-2026.md`](./data-layer-2026.md) | Audit columns (not the same as request logs) |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | X-Request-Id (ULID) + W3C traceparent via OTel; correlation block on all jobs |
| **Domain** | Observability / API |
| **Why** | Support handle + distributed joins; async not orphaned |
| **Rejected** | Logs without ids; vendor-only proprietary headers as sole scheme |
| **Debt risk** | Low with middleware discipline; med if workers skip context |
| **Source** | docs/backend/research/request-correlation-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| request_id on every request ⭐ | Rely on “approx timestamp search” |
| W3C traceparent ⭐ | Custom multi-header inventiveness |
| Echo id to clients | Hide ids only in vendor UI |
| Propagate into workers | Fire-and-forget without metadata |
| Structured fields | String-concat ids into messages only |
| Validate inbound ids | Log raw header injection |

---

## References

- W3C Trace Context / Baggage  
- OpenTelemetry — Context propagation  
- RFC 9457 Problem Details (`instance` / custom `request_id`)  
- OWASP Logging Cheat Sheet  
- Cloud provider correlation id practices (GCP `X-Cloud-Trace-Context` legacy — prefer W3C)  

**Last research pass:** 2026-07-17
