# Top webhooks & integrations delivery (2026 research)

**Purpose:** Design **outbound** webhooks your product sends to customers and **inbound** webhooks you receive from Stripe, GitHub, auth providers, etc. — with signing, retries, idempotency, and honest reliability.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Customer-facing webhook settings need UDS-quality forms: endpoint URL, secret rotation, delivery logs, redacted payloads, empty/error states — not a bare text field with no audit trail.  
**Scope:** HMAC signing, retry/backoff, dead letters, queue-backed delivery, Svix/Hookdeck-class platforms vs DIY, inbound verification patterns. Not: replacing your entire iPaaS (Zapier) strategy; not GraphQL subscriptions (see realtime).

**Companions:** [`top-api-2026.md`](./top-api-2026.md) · [`top-backend-http-frameworks-2026.md`](./top-backend-http-frameworks-2026.md) · [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) · [`top-message-brokers-2026.md`](./top-message-brokers-2026.md) · [`top-realtime-2026.md`](./top-realtime-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) · [`top-payments-2026.md`](./top-payments-2026.md) · [`top-observability-2026.md`](./top-observability-2026.md)

Sources: Stripe / GitHub webhook signature docs; Svix and Hookdeck product docs; webhook.site patterns; RFC-ish industry practices for HMAC timestamps; idempotency key guides; “at-least-once delivery” systems design notes 2025–2026.

---

## Two directions

| Direction | Who calls whom | Your job |
|-----------|----------------|----------|
| **Inbound** | Stripe/GitHub/Clerk → **your** HTTPS endpoint | Verify signature, idempotent handle, fast ACK |
| **Outbound** | **Your** product → customer URLs | Sign payloads, retry, log, DLQ, portal UX |
| **Platform** | Svix/Hookdeck-style | Outsource delivery reliability & dashboards |
| **iPaaS** | Zapier/Make | End-user automation — different product surface |

**Rule:** Treat webhook delivery as **at-least-once**. Handlers and customers must be **idempotent**.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Verify signatures on every inbound** | Shared secret in query string is not enough alone; use HMAC + timestamp |
| **Reject stale timestamps** | Replay window (e.g. 5 minutes) |
| **Idempotency keys / event IDs** | Providers and you will retry |
| **ACK fast; work async** | Timeout → duplicate delivery storms |
| **Sign outbound with HMAC** | Customers must verify authenticity |
| **Exponential backoff + max attempts** | Don’t hammer dead endpoints forever without DLQ |
| **Never log full secrets or raw cards** | Redact; respect PCI/PII |
| **HTTPS only endpoints** | No cleartext customer webhook URLs in prod |
| **SSR F-safe raw body for verify** | Signature is over raw bytes — don’t parse-then-restringify |
| **One delivery system** | DIY + Svix + random cron double-sends = debt |

---

## Top 10

| # | Name / pattern | Type | Best for | UDS / product stance |
|---|----------------|------|----------|----------------------|
| **1** | **DIY thin outbound** (queue + HMAC + retries) | Build | Early product, few endpoints, full control | ⭐ **Default early** |
| **2** | **[Svix](https://www.svix.com)**-class webhook platform | SaaS delivery | Customer-facing reliability, portal, retries | ⭐ **Default when customers depend on you** |
| **3** | **[Hookdeck](https://hookdeck.com)** | Inbound/outbound ops | Debugging, queueing, devops for webhooks | ⭐ Strong ops / multi-source |
| **4** | **Stripe-style inbound verify** | Pattern | Payments & mature SaaS inbound | ⭐ **Copy this pattern** |
| **5** | **GitHub-style inbound verify** | Pattern | Devtools, app marketplace installs | ⭐ Devtools default |
| **6** | **Queue-backed delivery** (SQS/BullMQ/Inngest) | Infra | Reliable outbound without platform fee | ⭐ Pair with DIY |
| **7** | **Dead letter + replay UI** | Ops | Failed customer endpoints | ⭐ Required past MVP |
| **8** | **Customer webhook settings UI** | Product | Endpoint CRUD, secrets, logs | ⭐ UDS forms + tables |
| **9** | **Outbound idempotency + event catalog** | Design | Versioned event types, stable payloads | ⭐ Public integration quality |
| **10** | **Standard Webhooks / open specs** | Spec | Interop, consistent signing headers | Prefer when documenting public webhooks |

**Honorable:** Zapier/Make (user automation), n8n (self-host iPaaS), Amazon EventBridge API Destinations, Cloudflare Queues consumers, webhook relay tools for local dev (ngrok, Cloudflare Tunnel), Convoy (OSS webhooks), Outbox pattern + CDC for “emit after commit.”

---

## Comparison matrix

| Approach | Time to first webhook | Reliability polish | Customer portal | Ops burden | Cost | When |
|----------|----------------------|--------------------|-----------------|------------|------|------|
| **DIY thin** | Fast | You build it | You build it | Med | Low $ | Early / simple |
| **Svix-class** | Fast | **Excellent** | **Included** | **Low** | SaaS $ | Customer-critical |
| **Hookdeck** | Fast | Excellent ops | Ops-centric | Low–Med | SaaS $ | Inbound chaos / multi-source |
| **Raw HTTP loop in request** | Instant | **Poor** | None | Hidden failures | “Free” | **Anti-pattern** |
| **Queue only, no signing** | Medium | Medium | DIY | Med | Infra | Incomplete |
| **Full iPaaS as only API** | N/A | N/A | External | Low eng | Per task | Not a substitute for product webhooks |

---

## Deep dives

### 1. DIY thin outbound ⭐ early product default

**Minimum viable outbound:**

1. Persist event (`delivery_id`, `type`, `payload`, `status`) in DB  
2. Enqueue job (BullMQ / SQS / Inngest — see caching-queues)  
3. Worker POSTs JSON with headers:  
   - `Idempotency-Key` / `X-Event-Id`  
   - `X-Signature` (HMAC-SHA256 over timestamp + body)  
   - `X-Timestamp`  
4. Retry with exponential backoff + jitter; cap attempts  
5. Mark `delivered` / `failed`; move to DLQ after max  

| | |
|--|--|
| **Pros** | Full control, no vendor, good learning |
| **Cons** | You own portal, retries edge cases, SSRF protections when calling customer URLs |
| **Choose when** | Few customers, early integrations roadmap |
| **Graduate when** | Support burden on “did you get my webhook?” dominates |

**SSRF note:** Validate customer URLs (HTTPS, block link-local/metadata IPs) before delivery.

---

### 2. Svix-class platforms ⭐ when customers depend on reliability

| | |
|--|--|
| **Pros** | Delivery, retries, rate limits, customer-facing docs/portal patterns, signing, observability |
| **Cons** | Cost; another vendor; still need clean event taxonomy in your app |
| **Choose when** | Webhooks are a product feature (API platform, B2B SaaS) |
| **Avoid when** | Internal-only notifications better served by email/Slack |

Similar category: other “webhooks as a service” providers — evaluate SOC2, region, and DX the same way.

---

### 3. Hookdeck ⭐ inbound/outbound ops

| | |
|--|--|
| **Pros** | Great for collecting, inspecting, throttling, routing webhooks; local/dev workflows; multi-source fan-in |
| **Cons** | Platform in the path — design failure modes |
| **Choose when** | Many inbound providers, need visibility/debug without rewriting app |
| **Pair with** | Your verify logic still on final consumer when required |

---

### 4. Inbound: Stripe pattern ⭐

| Step | Practice |
|------|----------|
| **Raw body** | Verify against exact bytes |
| **Signature header** | Provider-specific (`Stripe-Signature`) |
| **Tolerance** | Reject old timestamps |
| **Idempotency** | Store `event.id`; skip duplicates |
| **Handler** | 2xx quickly; heavy work on queue |
| **Secrets** | Per-env webhook secret in secrets manager |

Same spirit for Resend, Clerk, Shopify, etc. — always use **official SDK verify** when available.

---

### 5. Inbound: GitHub pattern ⭐

| | |
|--|--|
| **Header** | `X-Hub-Signature-256` (HMAC SHA-256) |
| **Secret** | App webhook secret |
| **Delivery ID** | Use for idempotency / logs |
| **Use when** | Devtools, CI integrations, marketplace apps |

---

### 6. Queue-backed delivery ⭐

| Tooling | Role |
|---------|------|
| **BullMQ / Redis** | App-level retry workers |
| **SQS + DLQ** | AWS-native durability |
| **Inngest / Trigger** | Durable functions, delayed retries |
| **Kafka/NATS** | High-volume internal bus — usually overkill for customer HTTPS fanout alone |

**Outbox pattern:** Write business row + outbox row in **one DB transaction**; publisher drains outbox → webhook queue. Prevents “DB committed, webhook never scheduled.”

---

### 7. Dead letter + replay

| Capability | Why |
|------------|-----|
| **DLQ after N failures** | Stop infinite retry noise |
| **Replay button** | Support + customer self-serve |
| **Disable endpoint** | After repeated 4xx/410 |
| **Alerting** | Spike in failures → owner notified |

UI: delivery table with status badges — **icon + label + color** (UDS status rules).

---

### 8. Customer webhook UI (UDS)

| Screen piece | Requirement |
|--------------|-------------|
| **Endpoint list** | Empty state + add |
| **Create/edit** | URL, event subscriptions, active toggle |
| **Secret** | Show once; rotate; never store client-side |
| **Delivery log** | Time, event type, HTTP status, latency; redact secrets |
| **Test ping** | Send `ping` / `test` event |
| **Errors** | Clear human copy for invalid URL / SSL failures |

Don’t ship webhooks without **at least** logs + rotate secret.

---

### 9. Event catalog & versioning

| Practice | Detail |
|----------|--------|
| **Stable event names** | `invoice.paid`, not `InvoicePaidEventV2Final` weekly |
| **Version payloads** | `v1` schema; additive fields preferred |
| **Document** | Example payloads + signature algorithm |
| **Idempotency** | Globally unique `event_id` per emission |
| **Ordering** | Don’t promise total order across types unless you implement it |

---

### 10. Standard Webhooks / open specs

Prefer documenting a **single** verification algorithm (timestamp + body HMAC, hex/base64 clearly stated). Aligning with emerging “Standard Webhooks” style headers reduces customer integration bugs.

---

## Outbound signing recipe (canonical)

```text
signed_content = `${timestamp}.${rawBody}`
signature = HMAC_SHA256(secret, signed_content)
header = `t=${timestamp},v1=${signature}`
```

Customer side:

1. Parse `t` and `v1`  
2. Reject if `|now - t| > tolerance`  
3. Recompute HMAC; constant-time compare  
4. Process with idempotency on event id  

---

## Inbound handler recipe

```text
receive request
  → read raw body
  → verify signature + timestamp
  → if duplicate event id: 200 OK (no rework)
  → persist event (received)
  → enqueue domain job
  → 200 OK quickly
worker
  → domain mutation (idempotent)
  → mark processed
```

**Never** return 500 for “business validation” that will never succeed — use 2xx + log after signature OK when appropriate, or 400 only when provider should stop retrying (per provider rules).

---

## Decision tree

```text
Only receiving Stripe/GitHub/etc.?
  → Official verify SDK + raw body + idempotent store
  → Process on queue
  → Next route handler or Hono endpoint is fine

Sending webhooks to customers, early stage?
  → DIY thin: outbox + queue + HMAC + retries ⭐
  → Minimal delivery log UI

Customers’ businesses depend on your webhooks?
  → Svix-class platform ⭐
  → Keep clean event catalog in your app

Many inbound sources, need inspect/throttle/debug?
  → Hookdeck ⭐ (or similar) in front of app

Tempted to HTTP POST inside the DB transaction request path with no retry?
  → No — outbox + queue

Tempted to skip signatures “we're on private network”?
  → Still sign; networks lie
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | DIY outbound (outbox + BullMQ + HMAC) until 10+ integration customers; Stripe SDK verify inbound |
| **Domain** | Stack |
| **Why** | Early product; full control; low vendor surface |
| **Rejected** | Sync HTTP from request path — no retry/DLQ |
| **Debt risk** | Med — schedule Svix-class evaluation when support load rises |
| **Source** | docs/research/top-webhooks-integrations-2026.md |
```

---

## Recommended stacks with UDS

| Stage | Pick |
|-------|------|
| **MVP inbound payments** | Stripe verify + Next/Hono route + queue |
| **MVP outbound** | DIY queue + HMAC + simple logs UI |
| **B2B public API product** | Svix-class + event catalog docs |
| **High inbound chaos** | Hookdeck + app verify |
| **UI** | UDS forms, status badges, empty delivery logs |
| **Secrets** | Per-endpoint secrets; Doppler/SSM — never commit |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Unsigned outbound POSTs | HMAC + timestamp |
| Processing before signature verify | Verify first |
| Re-parsing JSON for signature | Raw body |
| Infinite retries no DLQ | Cap + DLQ + alert |
| Sync delivery in user request | Outbox + worker |
| Logging full payload with PII/secrets | Redaction policy |
| One shared secret for all tenants | Per-endpoint secrets |
| Query-string secret only | Header signatures |
| No idempotency on `event.id` | Dedupe table |
| DIY + Svix double-emitting | One delivery path |

```text
“We’ll just fetch() their URL in the controller”
  → lost retries, timeouts, no DLQ, angry customers
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| DIY thin early | Platform fee before first customer webhook |
| Svix-class when reliability is product | Ignore delivery UX forever |
| Verify inbound always | Trust IP allowlists alone |
| Queue + outbox | Fire-and-forget in HTTP handler |
| Delivery logs + rotate secrets | Secret-only “settings” with no audit |
| Idempotent handlers | Assume exactly-once |
| SSRF protections on customer URLs | Call arbitrary IPs including metadata endpoints |

---

## Related research

| Doc | Why |
|-----|-----|
| [`top-api-2026.md`](./top-api-2026.md) | API layer & vendor APIs |
| [`top-backend-http-frameworks-2026.md`](./top-backend-http-frameworks-2026.md) | Where handlers live |
| [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) | Retry workers, Inngest, BullMQ |
| [`top-message-brokers-2026.md`](./top-message-brokers-2026.md) | When bus ≠ customer HTTPS |
| [`top-payments-2026.md`](./top-payments-2026.md) | Stripe webhook specifics |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | SSRF, secrets hygiene |
| [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) | Webhook signing secrets |
| [`top-observability-2026.md`](./top-observability-2026.md) | Metrics on delivery failure rates |
| [`top-realtime-2026.md`](./top-realtime-2026.md) | When push-to-browser beats webhooks |

---

## References

- Stripe webhook signatures & best practices  
- GitHub webhook HMAC documentation  
- Svix / Hookdeck product documentation  
- Outbox pattern (microservices) literature  
- OWASP SSRF prevention cheat sheet (customer URL delivery)  
- Idempotency key practices for APIs and webhooks  

**Last research pass:** 2026-07-17
