# Error taxonomy patterns (2026 research)

**Purpose:** Define a **single, stable error contract** for APIs and server actions — Problem Details, codes, i18n-safe messages, HTTP mapping — so clients, UI, and partners never parse free-form strings or see internal guts.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Error **shape and semantics**. Not logging backends or UI component catalogs.  
**Tools already covered:** Observability → [`top-observability-2026.md`](../../research/top-observability-2026.md) · API layers → [`top-api-2026.md`](../../research/top-api-2026.md) · empty/loading/error **UI** → [`top-empty-loading-error-2026.md`](../../research/top-empty-loading-error-2026.md) · i18n libs → [`top-i18n-libraries-2026.md`](../../research/top-i18n-libraries-2026.md) · rate limits → [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) · security → [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md).

**This doc owns:** RFC 7807/9457 Problem Details ⭐, stable `code` catalog, i18n-safe message strategy, HTTP status mapping, field errors, never-leak rules, tRPC/GraphQL/gRPC mapping notes.

Sources: RFC 7807, RFC 9457, Google AIP-193, Microsoft API error guidelines, Stripe/GitHub error shapes, OWASP error handling, HTTP semantics (RFC 9110).

---

## Core problems (don’t mix them)

| Problem | Audience | Prefer |
|---------|----------|--------|
| **Machine handling** | Clients, UI logic | Stable `code` |
| **Human explanation** | User / developer | Localized or English `message` + docs URL |
| **Field repair** | Forms | `errors[]` with paths |
| **Ops debug** | Engineers | Correlation id + **server** logs/traces |
| **Security** | Attackers | Minimal disclosure |

**Hard rule:** **UI shows UDS error states**; API provides **codes + safe messages**. Sentry/OTel get the stack — the client response does not.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One error envelope for all public HTTP** | Per-route JSON snowflakes break clients |
| **Stable, documented `code` strings** | Logic branches on codes, not English |
| **HTTP status is coarse; `code` is precise** | Many codes can share one status |
| **Never leak internals** | No stack, SQL, paths, hostnames, secrets |
| **i18n-safe: code → client catalog ⭐** | Server English is fallback, not the only SSOT for product UI |
| **Correlation id on every error** | Support can find logs (see correlation doc) |
| **Validation ≠ authz ≠ not found** | Different codes and often different statuses |
| **Don’t 500 for expected business rules** | 409/422 with codes |
| **Log verbosely server-side; respond sparsely** | Forensics without disclosure |
| **Same taxonomy for tRPC/REST edge** | One mental model |

---

## ⭐ Default envelope: Problem Details (RFC 7807 / 9457)

**Content-Type:** `application/problem+json` (public REST).  
Internal tRPC may use a typed equivalent — **same fields**.

### Canonical fields

| Field | Required | Notes |
|-------|----------|-------|
| `type` | Recommended | URI identifying problem class; may be docs URL or tag URI |
| `title` | Recommended | Short stable summary (usually **not** localized) |
| `status` | Recommended | HTTP status copy (integer) |
| `detail` | Optional | Human-readable occurrence explanation (careful with i18n) |
| `instance` | Optional | URI of this occurrence (path or urn with id) |
| `code` | ⭐ **Required in this system** | Stable machine code: `project.not_found` |
| `request_id` | ⭐ **Required** | Echo correlation id |
| `errors` | Optional | Field-level array for validation |
| `retryable` | Optional | Boolean hint for clients |
| `docs_url` | Optional | Human docs for this code |

### Example

```http
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
X-Request-Id: 01J… 

{
  "type": "https://api.example.com/problems/not-found",
  "title": "Resource not found",
  "status": 404,
  "detail": "No project exists with the given id.",
  "code": "project.not_found",
  "request_id": "01J…",
  "instance": "/v1/projects/abc"
}
```

### Validation example

```json
{
  "type": "https://api.example.com/problems/validation",
  "title": "Validation failed",
  "status": 422,
  "code": "validation_failed",
  "request_id": "01J…",
  "errors": [
    {
      "path": "email",
      "code": "validation.email_invalid",
      "message": "Must be a valid email address.",
      "params": { "max": 254 }
    }
  ]
}
```

| Field error piece | Role |
|-------------------|------|
| `path` | Dot/JSON-pointer path for forms |
| `code` | ⭐ Machine / i18n key |
| `message` | Dev fallback English |
| `params` | Interpolations (`{ max: 32 }`) — **never** untrusted raw HTML |

---

## Error code catalog design

### Naming

```text
domain.reason
project.not_found
billing.payment_required
auth.session_expired
validation.field_required
rate_limit.exceeded
```

| Rule | Why |
|------|-----|
| **Lowercase snake or dot namespace** | Consistent |
| **Stable forever** | Treat as public API |
| **No HTTP status in the code name** | Status can be remapped carefully; code stays |
| **No PII in codes** | Codes are enumerable |
| **Catalog in repo** | Single markdown/JSON SSOT for partners + UI |

### Ranked code tiers

| Tier | Examples | Client behavior |
|------|----------|-----------------|
| **Authn** | `auth.unauthenticated`, `auth.session_expired` | Re-login / refresh |
| **Authz** | `auth.forbidden`, `auth.tenant_mismatch` | Show no-access empty |
| **Not found** | `*.not_found` | Empty / 404 page |
| **Validation** | `validation_*` / field codes | Inline field errors |
| **Conflict** | `*.already_exists`, `*.version_conflict` | Refresh + retry UX |
| **Rate limit** | `rate_limit.exceeded` | Backoff |
| **Business rule** | `billing.quota_exceeded` | Upgrade CTA |
| **Dependency** | `upstream.unavailable` | Retryable banner |
| **Internal** | `internal_error` | Generic apology + request id |

---

## i18n-safe messages

### Ranked strategies

| # | Strategy | Stance |
|---|----------|--------|
| **1** | **Client maps `code` (+ `params`) → locale strings ⭐** | Product UI default |
| **2** | **Server returns `message_key` + `params`** | Same idea; explicit key field |
| **3** | **Server-localized `detail` via Accept-Language** | OK for pure API products; harder for dual web+mobile catalogs |
| **4** | **English-only forever** | ❌ For multi-locale products |

### Rules

| Rule | Why |
|------|-----|
| **Codes are locale-invariant** | Branching and analytics |
| **Params are data, not sentences** | `params: { limit: 100 }` |
| **Don’t concatenate user content into codes** | Injection of display logic |
| **Developer `title`/`detail` may stay English** | OpenAPI/dev UX |
| **Unsafe to show raw `detail` from upstream** | May contain internals |

**UI mapping sketch:**

```text
code: validation.too_long + params.max
  → t('errors.validation.too_long', { max })
fallback: message/detail English
always show: request_id on unexpected errors (support)
```

---

## HTTP status mapping

| Status | When | Example codes |
|--------|------|---------------|
| **400** | Malformed request / unsensible JSON | `request.malformed` |
| **401** | Not authenticated | `auth.unauthenticated` |
| **403** | Authenticated but not allowed | `auth.forbidden` |
| **404** | Resource missing **or** hidden (see note) | `project.not_found` |
| **405** | Method not allowed | `request.method_not_allowed` |
| **409** | Conflict / state clash | `project.name_taken`, `*.version_conflict` |
| **412** | Precondition failed (ETag/If-Match) | `precondition_failed` |
| **415** | Unsupported media type | `request.unsupported_media_type` |
| **422** | Semantically invalid but well-formed ⭐ validation | `validation_failed` |
| **429** | Rate limited | `rate_limit.exceeded` |
| **202** | Accepted async (not an error) | — |
| **500** | Unexpected bug | `internal_error` only |
| **502/503/504** | Gateway / dependency / timeout | `upstream.unavailable`, `upstream.timeout` |

### 404 vs 403 (existence leak)

| Approach | Stance |
|----------|--------|
| **404 for both missing and inaccessible private resources ⭐** | Default for IDOR-sensitive resources |
| **403 when existence is intentional** | Public resources, explicit share links |
| **Always 403** | Reveals existence of ids |

Document per resource class. **Default private multi-tenant:** **404**.

### 401 vs 403

| Situation | Status |
|-----------|--------|
| No/invalid credentials | **401** |
| Valid identity, insufficient permission | **403** |
| CSRF failure on cookie session | **403** (or 401 per app policy — **pick one**, document) |

### 400 vs 422

| Situation | Status |
|-----------|--------|
| Unparseable JSON, wrong types at transport | **400** |
| Business/schema validation on parsed body | **422 ⭐** |

---

## Mapping table (domain → HTTP + code)

| Domain situation | HTTP | `code` pattern | `retryable` |
|------------------|------|----------------|-------------|
| Not logged in | 401 | `auth.unauthenticated` | false |
| Session expired | 401 | `auth.session_expired` | false |
| MFA required | 401/403 | `auth.mfa_required` | false |
| No permission | 403 | `auth.forbidden` | false |
| Wrong tenant | 403/404 | `auth.tenant_mismatch` | false |
| Missing row | 404 | `{resource}.not_found` | false |
| Validation | 422 | `validation_failed` + field codes | false |
| Duplicate key | 409 | `{resource}.already_exists` | false |
| Stale version / ETag | 409/412 | `*.version_conflict` | true (after refresh) |
| Quota | 403/409 | `billing.quota_exceeded` | false |
| Rate limit | 429 | `rate_limit.exceeded` | true |
| Idempotency payload clash | 409 | `idempotency.key_reuse_mismatch` | false |
| Dependency down | 503 | `upstream.unavailable` | true |
| Unhandled exception | 500 | `internal_error` | true (limited) |

---

## Never leak internals

### Strip list (response)

| Never return to client | Why |
|------------------------|-----|
| Stack traces | Exploit + noise |
| SQL / query text | Injection intel |
| Internal hostnames, IPs, container ids | Recon |
| Absolute disk paths | Recon |
| Raw exception `message` from libraries | Often leaks schema |
| Secrets, tokens, session ids | Account takeover |
| Other tenants’ existence details | IDOR |
| Upstream vendor raw error bodies | Unpredictable PII |

### Server-side always keep

| Keep in logs/traces | Notes |
|---------------------|-------|
| Full exception + stack | OTel/Sentry |
| `request_id` / `trace_id` | Correlation |
| Actor id, tenant id | Forensics (policy-aware) |
| Input **summary** redacted | Not passwords |

### Production defaults

```text
NODE_ENV=production (or equivalent)
  → internal_error detail = generic
  → request_id always present
  → no framework debug pages
```

---

## Protocol mapping notes

### REST

- ⭐ `application/problem+json` body.
- Mirror `status` to HTTP status line.
- Validation → 422 + `errors[]`.

### tRPC / typed RPC

| Map | To |
|-----|-----|
| `UNAUTHORIZED` | 401 + `auth.*` |
| `FORBIDDEN` | 403 + `auth.forbidden` |
| `NOT_FOUND` | 404 |
| `BAD_REQUEST` / `PARSE` | 400/422 |
| `CONFLICT` | 409 |
| `TOO_MANY_REQUESTS` | 429 |
| `INTERNAL_SERVER_ERROR` | 500 `internal_error` |

Expose **`data.code`**, **`data.errors`**, **`data.request_id`** in error shape so UI matches REST.

### GraphQL

- Transport often **200** with `errors[]` — still use **stable extensions.code**.
- Prefer `extensions: { code, request_id, http: { status } }` for gateways that map status.
- Field errors: path array + code.

### gRPC / Connect

- Use rich status + detail payloads; at public edge **translate** to Problem Details.
- Don’t forward raw internal proto messages to browsers.

### Webhooks (outbound)

- Your **clients** need the same catalog if you push errors; inbound webhook **handler** errors are logs + retry, not Problem Details to strangers.

---

## Client handling recipe

```text
1. Read HTTP status (coarse)
2. Parse Problem Details / equivalent
3. Switch on `code` (and field `errors[].code`)
4. Localize via catalog
5. For internal_error / unknown: show generic copy + request_id
6. If retryable && safe method or idempotent: backoff retry
7. Report to error tracker with request_id (no double PII)
```

**UI:** loading / empty / error still required — see [`top-empty-loading-error-2026.md`](../../research/top-empty-loading-error-2026.md). Status semantics: **icon + label + color**, never color alone.

---

## Anti-patterns

| Anti-pattern | Do instead |
|--------------|------------|
| `{ "error": "something went wrong" }` only | Problem Details + `code` |
| Branching UI on English substrings | Branch on `code` |
| Different shapes per endpoint | One envelope |
| 200 OK with `{ success: false }` | Correct HTTP status |
| 500 for “email already used” | 409 + code |
| Stack trace in JSON “for debuggability” | Logs + request_id |
| Localizing by returning 12 languages from server always | Client catalog ⭐ |
| Recycling codes with new meanings | New code |
| Field errors as flat string blob | `errors[]` paths |
| Revealing “user exists” on login | Generic `auth.invalid_credentials` |

---

## Minimal code catalog (starter)

| Code | HTTP | Notes |
|------|------|-------|
| `request.malformed` | 400 | |
| `validation_failed` | 422 | Use with `errors[]` |
| `auth.unauthenticated` | 401 | |
| `auth.session_expired` | 401 | |
| `auth.forbidden` | 403 | |
| `auth.invalid_credentials` | 401 | No user enumeration |
| `*.not_found` | 404 | |
| `*.already_exists` | 409 | |
| `*.version_conflict` | 409/412 | |
| `rate_limit.exceeded` | 429 | Include retry-after when possible |
| `idempotency.key_reuse_mismatch` | 409 | |
| `upstream.unavailable` | 503 | retryable |
| `internal_error` | 500 | Generic detail only |

Expand per domain; never invent one-off shapes.

---

## Related

| Doc | Owns |
|-----|------|
| [`api-design-2026.md`](./api-design-2026.md) | Pagination, bulk partial errors, idempotency conflicts |
| [`request-correlation-2026.md`](./request-correlation-2026.md) | `request_id` propagation |
| [`authn-authz-2026.md`](./authn-authz-2026.md) | Auth challenge codes, MFA |
| [`architecture-patterns-2026.md`](./architecture-patterns-2026.md) | Edge vs internal error translation |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | RFC 9457 Problem Details + required `code` + `request_id`; client i18n from codes |
| **Domain** | API errors |
| **Why** | One envelope; machine-safe; no internal leaks |
| **Rejected** | Ad-hoc `{ message }` per route; server-only English as SSOT for UI |
| **Debt risk** | Low if catalog governed; med if codes proliferate without review |
| **Source** | docs/backend/research/error-taxonomy-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| `application/problem+json` | Random error JSON |
| Stable `code` catalog | Parse human sentences |
| 422 field `errors[]` | One string for 12 fields |
| Generic 500 + request_id | Stack traces in prod responses |
| Client i18n maps | Assume all clients speak English |
| 404 for private IDOR | Enumerate resources via 403 |

---

## References

- RFC 7807 / RFC 9457 — Problem Details for HTTP APIs  
- RFC 9110 — HTTP semantics (status codes)  
- Google AIP-193 — Errors  
- OWASP — Improper error handling  
- Stripe API errors (industry DX benchmark)  

**Last research pass:** 2026-07-17
