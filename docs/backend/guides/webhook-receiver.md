# Inbound webhook receiver — verify, ACK fast, idempotent

**Purpose:** Receive webhooks from **Stripe, GitHub, auth, email providers**, etc. with **signature verification**, raw-body handling, fast ACK, and **idempotent** processing.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`top-payments-2026.md`](../../research/top-payments-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Verify **every** inbound signature | Trusting IP allowlists alone |
| ACK quickly; heavy work async | 30s synchronous handler risking provider retries storms |
| Idempotent on provider event id | Exactly-once without a ledger |
| Raw body for HMAC | Parse JSON → re-stringify → verify (broken) |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Stripe / GitHub / Resend / Clerk webhooks | This pattern ⭐ |
| High fan-in chaos, multi-source debug | Hookdeck-class front door optional |
| Public form POST without signatures | Not a webhook — use CSRF/auth patterns |

**Do not use:** shared secret in query string as the only auth; disabling verify “temporarily” in prod.

---

## Prerequisites

- Provider signing secret(s) in server env (`STRIPE_WEBHOOK_SECRET`, etc.).
- HTTPS public URL (or tunnel for local: Stripe CLI, ngrok, CF Tunnel).
- Table or cache for **processed event ids**.
- Queue for slow work ([bullmq-workers](./bullmq-workers.md)).

---

## Architecture sketch

```text
Provider ──POST /webhooks/:provider──► API
                                         │
                         1) read raw body
                         2) verify signature + timestamp
                         3) insert event id (unique) or short-circuit
                         4) enqueue job OR handle tiny work
                         5) return 200 quickly
                                         │
                                         ▼
                                      Worker / ledger
```

```text
Timeouts:
  Provider gives ~few seconds → keep handler thin
  Retries are normal → idempotency mandatory
```

---

## Step-by-step

### 1. Route with raw body

Frameworks differ — **do not** run global JSON middleware that consumes the body before verify.

```ts
// Hono sketch
app.post("/webhooks/stripe", async (c) => {
  const rawBody = await c.req.text();
  const sig = c.req.header("stripe-signature");
  // verify...
});
```

```ts
// Next.js App Router sketch — use req.text() / buffer; disable body parser tricks as required
export const runtime = "nodejs";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const sig = req.headers.get("stripe-signature");
  // ...
}
```

### 2. Verify signature (provider-native preferred)

```ts
// Stripe sketch
import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const event = stripe.webhooks.constructEvent(
  rawBody,
  sig!,
  process.env.STRIPE_WEBHOOK_SECRET!,
);
```

For generic HMAC providers:

```ts
// sketch — compare with timingSafeEqual
function verify(sigHeader: string, secret: string, raw: string, tsHeader: string) {
  const ts = Number(tsHeader);
  if (Math.abs(Date.now() / 1000 - ts) > 300) throw new Error("stale");
  const expected = signBody(secret, ts, raw);
  // timing-safe compare expected vs provided
}
```

Reject on failure with **400/401** (don’t 500-retry forever on bad sig).

### 3. Idempotency ledger

```sql
CREATE TABLE webhook_events (
  provider    TEXT NOT NULL,
  event_id    TEXT NOT NULL,
  type        TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ,
  PRIMARY KEY (provider, event_id)
);
```

```ts
// sketch
try {
  await db.webhookEvents.create({
    data: { provider: "stripe", eventId: event.id, type: event.type },
  });
} catch (e) {
  if (isUniqueViolation(e)) {
    return new Response("ok"); // already seen
  }
  throw e;
}
```

For payments, prefer a richer ledger — [stripe-webhooks-ledger](./stripe-webhooks-ledger.md).

### 4. Enqueue then ACK

```ts
await processQueue.add(
  event.type,
  { provider: "stripe", eventId: event.id, payload: event.data },
  { jobId: `stripe:${event.id}` },
);
return new Response("ok", { status: 200 });
```

Only keep inline work if it is **milliseconds** and still idempotent.

### 5. Handler switch

```ts
// worker sketch
switch (type) {
  case "customer.subscription.updated":
    await syncSubscription(payload);
    break;
  case "invoice.paid":
    await markInvoicePaid(payload);
    break;
  default:
    // log unhandled; still success if you don't want retries
    break;
}
```

Unhandled types: either ignore (200) or track for product gaps — don’t crash-loop.

### 6. Multi-secret / rotation

Support verifying against **current + previous** secrets during rotation windows.

### 7. Local dev

```bash
stripe listen --forward-to localhost:3000/webhooks/stripe
# export whsec printed by CLI as STRIPE_WEBHOOK_SECRET for local
```

Never commit real prod secrets.

### 8. Observability

- Metrics: received, verify_fail, duplicate, processed, handler_error.  
- Log `provider`, `event_id`, `type` — not full card payloads.  
- Alert on verify_fail spikes (attacks or wrong secret).

---

## Security notes

| Rule | Why |
|------|-----|
| Signature verify always on | Spoofed “payment success” |
| Timestamp / tolerance window | Replay |
| Raw body only | Canonical bytes |
| Secrets in env/KMS | Repo leaks |
| Rate-limit webhook routes mildly | Flood |
| Separate secrets per env | Staging events mutating prod |
| Don’t trust event without verify even from “Stripe IP” | IPs change; spoofing |

---

## Verify

- [ ] Invalid signature → rejected; no side effects.
- [ ] Duplicate `event_id` → 200, no double side effects.
- [ ] Handler returns quickly under load; work queued.
- [ ] Prod secret ≠ CLI secret; env isolated.
- [ ] Rotation dual-secret tested.
- [ ] Stripe CLI (or provider tool) end-to-end in dev.

```bash
# negative test
curl -X POST localhost:3000/webhooks/stripe -d '{}'  # expect 400
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Payments ledger deep dive |
| [`webhook-sender.md`](./webhook-sender.md) | Outbound |
| [`outbox-pattern.md`](./outbox-pattern.md) | Your own emit path |
| [`bullmq-workers.md`](./bullmq-workers.md) | Async processing |
| [`email-queue.md`](./email-queue.md) | Resend/SES bounce webhooks |

---

## Decision block template

```text
Decision: Inbound webhooks = raw body + provider verify + event ledger + async work
Rejected: JSON re-stringify verify; sync heavy handlers; query-string secrets only
```
