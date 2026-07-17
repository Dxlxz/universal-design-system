# Outbound webhook sender — sign, retry, DLQ

**Purpose:** Deliver **your product’s events** to customer HTTPS endpoints with **HMAC signing**, exponential retries, delivery logs, and a dead-letter path — not raw `fetch` in the request thread.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| At-least-once outbound delivery | Exactly-once without customer cooperation |
| HMAC + timestamp on every POST | Shared secret only in query string |
| Queue-backed retries + DLQ | Infinite hammering of dead endpoints |
| Customer-facing logs (redacted) | Logging full PII payloads forever |
| DIY thin **or** Svix-class — deliberate | DIY + Svix double-sending the same event |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Few endpoints, early product | **DIY queue + HMAC** ⭐ ([research](../../research/top-webhooks-integrations-2026.md)) |
| Customers depend on reliability + portal | **Svix-class** platform ⭐ |
| Internal service-to-service | mTLS / mesh may replace webhooks |
| User automation only | Zapier/Make — different product surface |

**Do not use:** synchronous webhook POST inside the user HTTP request as the only delivery path.

---

## Prerequisites

- Event catalog (`order.placed`, `invoice.paid`) with versioned payloads.
- Per-endpoint URL + secret (or platform equivalent).
- Job queue ([bullmq-workers](./bullmq-workers.md) / [inngest-workflows](./inngest-workflows.md)).
- Prefer domain events via [outbox-pattern](./outbox-pattern.md).

---

## Architecture sketch

```text
Domain commit → outbox → relay → webhook.delivery job
                                   │
                                   ├─ sign body (HMAC-SHA256)
                                   ├─ POST customer URL
                                   ├─ 2xx → log success
                                   └─ else → retry / DLQ
```

```text
Headers (illustrative):
  Content-Type: application/json
  X-Webhook-Id: evt_...
  X-Webhook-Timestamp: 1710000000
  X-Webhook-Signature: v1=hex(hmac(secret, `${timestamp}.${rawBody}`))
```

---

## Step-by-step

### 1. Event catalog

```ts
// packages/webhooks/catalog.ts — sketch
export const webhookEvents = {
  "order.placed": { version: 1 },
  "order.cancelled": { version: 1 },
  "invoice.paid": { version: 1 },
} as const;

export type WebhookEventType = keyof typeof webhookEvents;
```

Document payload schemas for customers; don’t rename fields casually.

### 2. Endpoint storage

```text
webhook_endpoints
  id, org_id, url, secret_hash_or_encrypted, status (active|disabled)
  created_at, rotated_at

webhook_deliveries
  id, endpoint_id, event_id, event_type, attempt, status
  response_status, latency_ms, error, created_at
  # payload pointer or redacted snapshot
```

Store secrets **encrypted** (KMS/app key); show secret **once** on create/rotate.

### 3. Sign payload

```ts
// sketch
import { createHmac, timingSafeEqual } from "node:crypto";

export function signBody(secret: string, timestamp: number, rawBody: string) {
  const base = `${timestamp}.${rawBody}`;
  const hex = createHmac("sha256", secret).update(base).digest("hex");
  return `v1=${hex}`;
}
```

Customers verify the same way; publish a short verify snippet in your docs.

### 4. Delivery job

```ts
// sketch
async function deliverWebhook(job: {
  deliveryId: string;
  url: string;
  secret: string;
  eventId: string;
  eventType: string;
  payload: unknown;
}) {
  const rawBody = JSON.stringify({
    id: job.eventId,
    type: job.eventType,
    created_at: new Date().toISOString(),
    data: job.payload,
  });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signBody(job.secret, timestamp, rawBody);

  const res = await fetch(job.url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-webhook-id": job.eventId,
      "x-webhook-timestamp": String(timestamp),
      "x-webhook-signature": signature,
      "user-agent": "YourApp-Webhooks/1.0",
    },
    body: rawBody,
    signal: AbortSignal.timeout(10_000),
  });

  if (res.status >= 200 && res.status < 300) {
    await markDelivery(job.deliveryId, "success", res.status);
    return;
  }
  await markDelivery(job.deliveryId, "failed_attempt", res.status);
  throw new Error(`webhook HTTP ${res.status}`); // BullMQ retry
}
```

### 5. Retry policy

| Attempt | Delay (example) |
|---------|-----------------|
| 1 | immediate |
| 2 | 30s |
| 3 | 2m |
| 4 | 10m |
| 5 | 1h |
| then | **DLQ** / disabled after N permanent failures |

- Retry **5xx** and network errors.  
- Optionally **don’t** retry clear **410/404** forever — mark endpoint unhealthy.  
- Cap total attempts; alert ops + customer.

### 6. Idempotency for customers

- Stable `event id` in body + header.  
- Document: “process at-least-once; dedupe on `id`.”

Your side: one delivery job per `(eventId, endpointId)` with stable `jobId`.

### 7. Customer settings UI (product)

| Screen need | Notes |
|-------------|-------|
| URL + create secret | HTTPS only in prod |
| Event subscription checklist | Don’t force all events |
| Delivery log table | Status icon+label+color; redact body |
| Replay button | Admin/owner only |
| Rotate secret | Dual-sign window optional |

### 8. Platform path (Svix-class)

When customer-critical: send to Svix (or similar) instead of DIY HTTP. Still keep **your** event catalog; don’t run DIY + platform for the same emission.

---

## Security notes

| Rule | Why |
|------|-----|
| HTTPS-only endpoints in production | MITM |
| Timestamp skew window (e.g. 5 min) on **customer** verify docs | Replay |
| SSRF: block private IP ranges / metadata hosts on URL save | Cloud takeover |
| Encrypt secrets at rest | DB dump |
| Redact Authorization headers in logs | Leak |
| Rate-limit per endpoint | Accidental storm |

```ts
// sketch — reject localhost / link-local / cloud metadata on register
```

---

## Verify

- [ ] Delivery never only in-request without queue.
- [ ] Signature scheme documented + test fixture.
- [ ] Retries + DLQ path exercised.
- [ ] SSRF checks on endpoint registration.
- [ ] Secrets shown once; rotate works.
- [ ] Delivery logs redacted.
- [ ] One delivery system (DIY **or** platform).

```bash
# local: point endpoint at webhook.site or httpbin, verify signature
pnpm tsx scripts/send-test-webhook.ts
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`webhook-receiver.md`](./webhook-receiver.md) | Inbound direction |
| [`outbox-pattern.md`](./outbox-pattern.md) | Emit after commit |
| [`bullmq-workers.md`](./bullmq-workers.md) | Delivery workers |
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Payments-specific inbound |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Protect sender + admin APIs |

---

## Decision block template

```text
Decision: Outbound webhooks = queue + HMAC + retries + DLQ (DIY | Svix)
Rejected: sync fetch in request; dual DIY+platform send; unsigned payloads
SSRF: block private ranges on URL save
```
