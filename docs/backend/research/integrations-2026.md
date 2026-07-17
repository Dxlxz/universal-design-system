# Integrations backend (2026 research)

**Purpose:** Harden **inbound webhooks**, design **third-party sync**, and operate **email / SMS / push / payments / tax / geo / PDF / media** integration paths without silent double-charges, replay bugs, or unbounded worker debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Server-side integration contracts — receiver hardening, idempotency, outbox, queues, ledgers, caches. UI for webhook logs and billing is product chrome (UDS); this doc is the **backend** companion.  
**Default:** **Verify signature + timestamp skew → dedupe by event id → ACK fast → process on queue → domain mutation idempotent.** Payments: **webhook is source of truth + append-only ledger.** Tax: **MoR or Stripe Tax-class engine**, not DIY VAT tables. PDF/media: **async queue + object storage**, never in the request path.

**Last research pass:** 2026-07-17

Sources: Stripe / GitHub / Svix webhook signing docs; Standard Webhooks patterns; PCI webhook + ledger notes; AWS SES/inbound email; Twilio SMS delivery reports; FCM/APNs push; Avalara/TaxJar/Stripe Tax; Mapbox/Google geocoding rate limits; Playwright/PDFKit/Gotenberg PDF jobs; ffmpeg/media pipelines 2025–2026.

**Companions (frontend/product research):**  
[`../../research/top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`../../research/top-payments-2026.md`](../../research/top-payments-2026.md) · [`../../research/top-email-notifications-2026.md`](../../research/top-email-notifications-2026.md) · [`../../research/top-email-deliverability-2026.md`](../../research/top-email-deliverability-2026.md) · [`../../research/top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`../../research/top-object-storage-2026.md`](../../research/top-object-storage-2026.md) · [`../../research/top-maps-geo-2026.md`](../../research/top-maps-geo-2026.md) · [`../../research/top-pdf-print-2026.md`](../../research/top-pdf-print-2026.md) · [`../../research/top-media-tools-2026.md`](../../research/top-media-tools-2026.md) · [`../../research/top-api-2026.md`](../../research/top-api-2026.md) · [`../../research/top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`./ops-deploy-2026.md`](./ops-deploy-2026.md) · [`./server-time-scheduling-2026.md`](./server-time-scheduling-2026.md) · [`./multi-tenancy-data-2026.md`](./multi-tenancy-data-2026.md)

---

## Integration surface map

| Path | Direction | Typical providers | Failure mode if soft |
|------|-----------|-------------------|----------------------|
| **Webhook receiver** | Inbound HTTPS | Stripe, GitHub, Clerk, Resend, Shopify | Replay, double apply, 5xx retry storms |
| **Third-party sync** | Bidirectional cron/webhook | CRM, ERP, calendar, accounting | Drift, partial write, token expiry |
| **Inbound email** | MX → provider → webhook/API | SES, Postmark Inbound, Mailgun Routes | Spoof, attachment bombs, mapping miss |
| **SMS send** | Outbound API | Twilio, MessageBird, Vonage | Silent fail, wrong number, cost spikes |
| **Push send** | Outbound API | FCM, APNs, OneSignal | Invalid tokens, platform split debt |
| **Payment webhooks** | Inbound + ledger | Stripe, Paddle, Adyen | Double credit, lost paid state |
| **Tax / VAT** | Sync calc or MoR | Stripe Tax, Avalara, MoR | Wrong rate, audit failure |
| **Geocoding** | Outbound API + cache | Mapbox, Google, Nominatim | Cost blowup, stale coords |
| **PDF generation** | Async job | Playwright, Gotenberg, PDFKit | Request timeouts, CPU thrash |
| **Media processing** | Async pipeline | ffmpeg, Cloudinary, imgproxy | OOM, unbounded fan-out |

**Hard rule:** Every external callback is **untrusted until verified**. Every side effect that can retry is **idempotent**.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Raw body for HMAC** | Re-serialized JSON breaks signatures |
| **Timestamp skew window** | Default **±5 minutes** (provider-specific); reject outside |
| **Replay protection** | Event id / delivery id store with TTL ≥ retry horizon |
| **Constant-time compare** | Timing side channels on signatures |
| **ACK ≤ few hundred ms** | Providers retry on slow handlers |
| **Work on queue after persist** | Survive process crash after 2xx |
| **Idempotent domain apply** | At-least-once is the model |
| **Outbox for outbound** | No “committed DB, never sent” |
| **Per-env secrets** | Staging webhooks never share prod secrets |
| **Tenant on integration rows** | Cross-tenant webhook routing is a breach class bug |
| **No secrets in logs** | Redact Authorization, raw card fields, full PII dumps |
| **Rate-limit inbound by IP + provider** | Abuse + misconfigured storms |
| **Money → ledger first** | Never only mutate “subscription.active” without append-only event |
| **Heavy work async** | PDF, video, bulk sync never on the request thread |

---

## 1. Webhook receiver hardening

### 1.1 Canonical inbound pipeline

```text
HTTPS POST
  → read raw body (Buffer/Uint8Array)
  → verify signature (official SDK when available)
  → check |now_utc - t| ≤ tolerance
  → optional: constant-time multi-version secret (rotation)
  → dedupe on provider event id / delivery id
      INSERT … ON CONFLICT DO NOTHING  (or Redis SETNX + TTL)
  → if duplicate: return 2xx (no rework)
  → persist webhook_events row (received, raw ref, headers meta)
  → enqueue job (event id)
  → return 2xx immediately
worker:
  → load event, claim lease
  → map to domain command (idempotent)
  → mark processed | dead_letter
```

### 1.2 Signature + timestamp skew

| Concern | Practice |
|---------|----------|
| **Signed payload** | Usually `timestamp + "." + rawBody` or provider-defined |
| **Tolerance** | Stripe-class **300s**; document if you change it |
| **Clock** | Servers **NTP/UTC**; skew bugs are ops failures |
| **Rotation** | Accept `v1` current + previous secret for overlap window |
| **Algorithm** | HMAC-SHA256; never MD5 “checksums” as auth |
| **Transport** | HTTPS only; no “private network so skip verify” |

```text
signed_content = `${t}.${rawBody}`
expected = HMAC_SHA256(secret, signed_content)
if !constantTimeEqual(expected, provided): 401/400
if abs(now - t) > TOLERANCE_SECONDS: 401/400  // replay window
```

**Replay beyond skew:** Attacker replays a valid signed body within the window → **event-id dedupe** is mandatory, not optional.

### 1.3 Replay / idempotency store

| Store | When | Notes |
|-------|------|-------|
| **Postgres unique on `provider_event_id`** ⭐ | Default | Durable; joinable to domain |
| **Redis SETNX + TTL** | Extreme volume first gate | Still persist for audit if money/auth |
| **Provider delivery id** | GitHub `X-GitHub-Delivery`, etc. | Use when event body id is weak |
| **Composite** | `(provider, event_id)` | Multi-provider table |

**TTL / retention:** Keep ids at least as long as the provider’s **max retry window** (often days). Money events: **retain years** with the ledger.

### 1.4 Status codes

| Situation | Return | Why |
|-----------|--------|-----|
| Bad signature / skew | **4xx** | Provider should not infinite-retry bad crypto |
| Duplicate event | **2xx** | Already applied |
| Accepted for async | **2xx** | Work queued |
| Transient infra down | **5xx** | Provider retries |
| Business “will never succeed” after verify | **2xx + log / poison** | Avoid retry storms (provider-dependent) |

### 1.5 SSRF & public URL policy (outbound callbacks)

When *you* call customer webhook URLs: HTTPS only; block link-local, metadata IPs (`169.254.169.254`), private RFC1918 unless explicitly enterprise-allowlisted; timeouts; size limits.

---

## 2. Third-party sync

| Pattern | Shape | Use when |
|---------|-------|----------|
| **Webhook-driven ⭐** | Provider pushes changes | Near-real-time; provider supports it |
| **Incremental poll** | Cursor / `updated_at` / sync token | No webhooks or backfill |
| **Full snapshot** | Periodic dump | Small datasets, reconciliation |
| **Two-way sync** | Local + remote both writable | Calendars, CRM — **hard** |

### 2.1 Sync hard rules

| Rule | Detail |
|------|--------|
| **Source of truth declared** | Per entity: “ours”, “theirs”, or field-level merge |
| **Cursor durability** | Persist cursor **after** successful apply |
| **Idempotent upsert** | External id → internal row unique key |
| **Token refresh** | OAuth refresh before expiry; alert on permanent revoke |
| **Partial failure** | Per-record errors; don’t advance cursor past unapplied batch blindly |
| **Reconciliation job** | Nightly count/hash vs provider for drift |
| **Rate limits** | Token bucket; respect `Retry-After` |
| **Tenant binding** | Connection row is `tenant_id` + credentials vault ref |

### 2.2 Conflict policy (two-way)

```text
Prefer:
  last-write-wins with updated_at + actor  — simple, lossy
  field-level ownership (title=ours, status=theirs)
  manual conflict queue for high-value entities
Avoid:
  silent dual-write without vector clocks or explicit rules
```

**Debt:** “We’ll sync both ways later” without conflict model is a support sink.

### 2.3 Connection lifecycle

| State | Meaning |
|-------|---------|
| `pending` | OAuth started |
| `active` | Tokens valid, sync running |
| `degraded` | Retries failing; user-visible warning |
| `revoked` | Provider 401 permanent; stop workers |
| `disconnected` | User tore down |

Always store **last_success_at**, **last_error**, **cursor**.

---

## 3. Inbound email

| Approach | Role | Stance |
|----------|------|--------|
| **Provider inbound parse ⭐** | SES Receipt → S3 + SNS, Postmark Inbound, etc. | **Default** |
| **Self-hosted MX** | Your MTA | High ops; avoid until specialized |
| **Reply-to token addresses** | `reply+{token}@…` | Threading support tickets, comments |

### Pipeline

```text
MX (provider)
  → spam/virus scan (provider)
  → store raw .eml / MIME in object storage
  → webhook/SNS to your API (signed)
  → parse headers/body (prefer provider structured payload)
  → map Message-Id / In-Reply-To → thread
  → domain command (ticket reply, etc.) idempotent on Message-Id
```

| Risk | Mitigation |
|------|------------|
| **Spoof From** | Don’t trust display From alone; use provider auth results (SPF/DKIM/DMARC) |
| **Attachment bombs** | Size caps, type allowlist, virus scan, async |
| **HTML injection** | Sanitize before render in product UI |
| **Address enumeration** | Opaque tokens, rate limits |
| **PII in logs** | Store body in object storage; log ids only |

---

## 4. SMS & push send path

### 4.1 Unified notification send (backend)

```text
domain event
  → notification_outbox (channel, template, to, payload, idempotency_key)
  → worker picks channel adapter
  → provider send
  → store provider_message_id
  → delivery webhook updates status (queued|sent|delivered|failed|bounced)
```

| Channel | Default providers (examples) | Notes |
|---------|------------------------------|-------|
| **SMS** | Twilio / MessageBird / Vonage | E.164 only; opt-in; STOP handling |
| **Push** | FCM + APNs (or OneSignal/Expo) | Per-device tokens; prune invalid |
| **Email** | Resend / SES | Separate deliverability doc |

### 4.2 SMS rules

| Rule | Why |
|------|-----|
| **E.164 normalize** | `+14155552671` not local formats |
| **Idempotency key** | OTP resend storms / double charge |
| **Template + locale** | Avoid free-text injection |
| **Opt-in / quiet hours** | Compliance (TCPA-class regions) |
| **Cost alerts** | Runaway loops |
| **OTP: short TTL, rate limit per number** | Abuse |

### 4.3 Push rules

| Rule | Why |
|------|-----|
| **Store tokens per device + user + tenant** | Multi-device, multi-tenant |
| **Delete on `NotRegistered` / invalid** | Clean fan-out |
| **Collapse keys** for noisy updates | Avoid spam |
| **Data vs notification payload** | Background vs user-visible |
| **No secrets in push body** | Notification trays are not secure storage |

**Never** send SMS/push inside the HTTP request that created the domain event except fire-and-forget **enqueue**.

---

## 5. Payment webhooks + ledger

### 5.1 Truth model

```text
Stripe/Paddle/… webhook (verified)
  → append ledger_entry / payment_event (immutable)
  → project to subscription / invoice / entitlement tables
  → never reverse by UPDATE in place — append compensating entry
```

| Concept | Practice |
|---------|----------|
| **Webhook = commercial truth** | UI “paid” is a projection |
| **Idempotent on `event.id`** | Absolute |
| **Ledger columns** | `id`, `tenant_id`, `provider`, `provider_event_id`, `type`, `amount_cents`, `currency`, `direction`, `external_ref`, `created_at` |
| **Money integers** | Minor units (`cents`); never float |
| **Currency** | Explicit ISO code per row |
| **Entitlements** | Derived; rebuildable from ledger + catalog |

### 5.2 Handler matrix (Stripe-shaped)

| Event family | Domain effect |
|--------------|---------------|
| `checkout.session.completed` / `invoice.paid` | Credit entitlement; mark invoice paid |
| `invoice.payment_failed` | Past-due state; dunning; do not silently extend |
| `customer.subscription.updated/deleted` | Sync plan/status |
| `charge.refunded` / `charge.dispute.*` | Compensating ledger + revoke/flag |

### 5.3 Anti-patterns

| Smell | Prefer |
|-------|--------|
| Only update `users.plan = pro` from webhook | Ledger + projection |
| Trust client “payment succeeded” redirect | Webhook confirm |
| Float amounts | Integer minor units |
| Shared webhook secret across tenants in Connect | Account-aware verification |
| Process refunds by deleting rows | Compensating entries |

**MoR note:** Paddle/Polar/Lemon still need verified webhooks + internal entitlement projection; tax is their problem, **your access control is not**.

---

## 6. Tax / VAT engines

| Approach | When | Stance |
|----------|------|--------|
| **Merchant of Record** (Paddle, Polar, Lemon) | Digital goods, want tax ops outsourced | ⭐ Solo/global simple |
| **Stripe Tax / TaxJar / Avalara** | You are MoR with Stripe-class stack | ⭐ SaaS control |
| **DIY rate tables** | Almost never | ❌ Hidden compliance debt |
| **Manual “add VAT later”** | Never in prod checkout | ❌ |

### Engine responsibilities

| Concern | Engine should provide |
|---------|----------------------|
| **Rate determination** | Location + product tax category + time |
| **Evidence** | Ship-to / bill-to / IP policy documented |
| **Invoice lines** | Tax amount separate from net |
| **Filings / remittance** | You or MoR — know which |
| **Exemptions** | B2B reverse charge / tax IDs validated |

**Rule:** Product catalog carries **tax category codes**, not hard-coded percentages in app logic.

```text
Checkout:
  line items + customer location evidence
  → tax engine quote
  → display tax + total
  → charge
  → persist tax breakdown on invoice snapshot (immutable)
```

---

## 7. Geocoding cache

| Layer | Practice |
|-------|----------|
| **Normalize input** | Trim, Unicode NFKC, country bias |
| **Cache key** | Hash(normalized query + provider + language) |
| **TTL** | Long for addresses (30–180d); shorter for “current place” IP geo |
| **Store** | `lat`, `lng`, `formatted`, `components`, `provider`, `cached_at` |
| **Negative cache** | Short TTL on zero-results to stop hammering |
| **PII** | Treat full street addresses as sensitive |
| **Budget** | Daily provider cap + alert |
| **Offline fallback** | Serve last good cache if provider 5xx |

```text
geocode(q):
  hit cache? return
  rate-limit → provider
  store result → return
reverse(lat,lng):
  quantize grid (e.g. ~11m) for cache key to improve hit rate
```

**Don’t** geocode on every page view; geocode on **write** or explicit user action.

---

## 8. PDF generation queue

| Engine | Best for | Notes |
|--------|----------|-------|
| **Playwright/Chromium print** ⭐ | HTML/CSS invoices matching web | Heavy; pool browsers |
| **Gotenberg** | Containerized Chromium/LibreOffice | Nice ops boundary |
| **PDFKit / pdf-lib** | Programmatic simple docs | Fast; layout limited |
| **react-pdf** | React document model | Good for structured docs |
| **LaTeX** | Scientific | Niche ops |

### Pipeline

```text
request PDF
  → create job row (queued) + return job id
  → worker renders
  → upload to object storage (S3/R2)
  → mark completed + signed URL / internal key
  → expire objects per retention policy
```

| Rule | Detail |
|------|--------|
| **Never render in API request** for user-facing large PDFs | Timeouts |
| **Template version pin** | Snapshot template id on job |
| **Tenant isolation** | Object key prefix `tenant_id/…`; signed URLs short-lived |
| **PII** | Encrypt at rest; audit downloads |
| **Concurrency limits** | Browser pool size hard-capped |
| **Idempotency** | Same `(template, source_entity, version)` → reuse artifact |

---

## 9. Media processing pipelines

```text
upload (presigned) → object storage (original)
  → queue message (object key, tenant, ops[])
  → worker:
      validate type/size/magic bytes
      transcode / thumb / scan
      write derivatives to storage
      update media row (status, variants)
  → on fail: retry with backoff → DLQ
```

| Stage | Practice |
|-------|----------|
| **Ingress** | Presigned PUT; virus scan when needed |
| **Authz** | Upload token bound to tenant + user |
| **Variants** | Immutable keys with content hash when possible |
| **CPU/GPU** | Separate worker pool from API |
| **Timeouts** | Per-job wall clock; kill runaway ffmpeg |
| **Fan-out** | Bound parallel variants (thumb, webp, hls) |
| **Status** | `uploading → processing → ready | failed` for UI |

**Debt:** Inline sharp/ffmpeg in Next route handlers under load → latency + OOM.

---

## Pattern index (ranked defaults)

| # | Pattern | Stance |
|---|---------|--------|
| **1** | Verify + skew + dedupe + fast ACK + queue | ⭐ All inbound webhooks |
| **2** | Outbox for outbound notifications/webhooks | ⭐ |
| **3** | Payment ledger append-only | ⭐ |
| **4** | Tax via MoR or tax engine | ⭐ |
| **5** | Geocode cache + budget | ⭐ |
| **6** | PDF/media async + object storage | ⭐ |
| **7** | Sync cursors + reconciliation | ⭐ Connected accounts |
| **8** | Provider inbound email, not self MX | ⭐ |
| **9** | Unified notification outbox (email/SMS/push) | ⭐ |
| **10** | Svix/Hookdeck when customer webhooks are product-critical | Graduate |

---

## Decision tree

```text
Inbound provider HTTP callback?
  → Official verify + raw body + skew ⭐
  → Dedupe event id
  → Persist + enqueue + 2xx
  → Idempotent domain apply

Money involved?
  → Append ledger first ⭐
  → Project entitlements

Sending email/SMS/push?
  → Outbox row + worker ⭐
  → Delivery webhooks update status

Customer-facing outbound webhooks?
  → Early: DIY HMAC + queue
  → Critical: Svix-class

Tax?
  → MoR if you want outsourced tax
  → Else Stripe Tax / Avalara-class — not DIY tables

PDF or video?
  → Job queue + object storage ⭐
  → Never sync in request path

Two-way CRM sync?
  → Declare SoT + conflict rules before coding
  → Cursors + nightly reconcile
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Stripe-verify inbound + event-id dedupe + queue; payment ledger append-only; Resend/Twilio via outbox; PDF via Playwright worker + R2 |
| **Domain** | Backend / integrations |
| **Why** | At-least-once safe; no double-charge; request path stays thin |
| **Rejected** | Sync PDF in route handler; DIY VAT; trust checkout redirect for paid |
| **Debt risk** | Med — ledger completeness tests; secret rotation |
| **Source** | docs/backend/research/integrations-2026.md |
```

---

## Recommended stacks (UDS product backends)

| Concern | Pick |
|---------|------|
| **HTTP receivers** | Hono / Fastify / Next route — raw body mode |
| **Queue** | BullMQ / SQS / Inngest (one primary) |
| **DB** | Postgres unique constraints for idempotency |
| **Secrets** | Doppler/SSM; per-env webhook secrets |
| **Payments** | Stripe (or MoR) + ledger tables |
| **Email** | Resend or SES |
| **SMS** | Twilio-class when required |
| **PDF** | Playwright or Gotenberg workers |
| **Media** | Presigned S3/R2 + worker + ffmpeg/sharp |
| **Geo** | Mapbox/Google + Postgres/Redis cache |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Parse JSON then re-stringify for HMAC | Raw body verify |
| No timestamp tolerance | Skew window + dedupe |
| 200 after domain work completes (slow) | 200 after enqueue |
| Float money | Integer cents |
| Geocode in render loop | Cache on write |
| PDF in serverless request without queue | Always queue for heavy docs |
| One SMS provider call, no idempotency key | Keyed send |
| Sync job advances cursor on partial batch fail | Per-item ack / safe cursor |
| Logging full webhook bodies in APM | Redacted meta + storage pointer |
| Shared prod/stage Stripe webhook secret | Isolated endpoints + secrets |

```text
“We'll mark paid in the success_url handler”
  → race + forgeable; webhook + ledger only
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Verify every inbound webhook | Trust IP allowlists alone |
| Dedupe provider event ids | Rely only on “probably once” |
| Append payment ledger | Overwrite balance fields as sole truth |
| Async heavy generation | Block HTTP on Chromium/ffmpeg |
| Cache geocodes with budgets | Uncached autocomplete hammering |
| Declare sync source of truth | Bidirectional hope-based merge |
| Tenant-scope integration rows | Global credential table without tenant |

---

## References

- Stripe Webhooks: signatures, tolerance, idempotency  
- GitHub Webhooks: `X-Hub-Signature-256`, delivery ids  
- Standard Webhooks / Svix signing patterns  
- PCI & SaaS ledger design notes (append-only financial events)  
- AWS SES inbound / Postmark inbound routing  
- Twilio Message resource + status callbacks  
- FCM/APNs invalid token handling  
- Stripe Tax / Avalara determination APIs  
- Mapbox & Google Geocoding rate limits + caching guidance  
- Playwright PDF and Gotenberg service docs  
- ffmpeg operational limits (timeouts, resource caps)

**Last research pass:** 2026-07-17
