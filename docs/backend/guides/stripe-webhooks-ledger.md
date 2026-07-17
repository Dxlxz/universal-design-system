# Stripe webhooks + entitlements ledger

**Purpose:** Treat Stripe as the **payment processor**, your DB as **entitlement truth**, and webhooks as the **reconciliation stream** — with a durable **event ledger**, idempotency, and no secret keys in the client.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-payments-2026.md`](../../research/top-payments-2026.md) · [`top-billing-subscription-ux-2026.md`](../../research/top-billing-subscription-ux-2026.md) · [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md)  
**UI shell:** [`billing-stripe-shell.md`](../../guides/billing-stripe-shell.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Server-side entitlement fields updated by verified webhooks | “Hide Pro button” as licensing |
| Idempotent ledger of Stripe `event.id` | Re-processing charges twice |
| Thin ACK + async apply (or fast safe apply) | Trusting only Checkout success_url |
| Test mode + live mode isolation | Shared webhook secret across modes/envs |

---

## When to use

| Situation | Approach |
|-----------|----------|
| Stripe Billing subscriptions / invoices | This guide ⭐ |
| One-off Checkout payment | Same ledger; map `checkout.session.completed` |
| MoR (Paddle/Polar) | Different provider guide; same **ledger idea** |

**Do not use:** client-only Stripe.js state as entitlement SSOT; skipping webhooks because “success_url is enough.”

---

## Prerequisites

- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` server-only.
- Products/Prices in Stripe; your `planId` mapping table.
- Customer id on User/Org after first checkout.
- Endpoint registered in Stripe Dashboard + local Stripe CLI.
- Read [webhook-receiver](./webhook-receiver.md) first.

---

## Architecture sketch

```text
Checkout / Portal / Customer actions  →  Stripe
                                          │
                                     webhooks
                                          ▼
                              /webhooks/stripe
                                verify + ledger insert
                                          │
                                          ▼
                              applyEntitlements(event)
                                          │
                                          ▼
                              org.planId, billingStatus, periodEnd
                                          │
                                          ▼
                              App gates features from DB
```

```text
success_url  = UX redirect only
webhook      = source of truth sync
```

---

## Step-by-step

### 1. Entitlement model (minimal)

```text
Organization
  stripeCustomerId
  stripeSubscriptionId?
  planId              # free | pro | business
  billingStatus       # trial | active | past_due | canceled | none
  currentPeriodEnd?
  cancelAtPeriodEnd?
```

Map Stripe Price ids → `planId` in config (not free-form from client).

### 2. Event ledger

```sql
CREATE TABLE stripe_events (
  event_id     TEXT PRIMARY KEY,
  type         TEXT NOT NULL,
  livemode     BOOLEAN NOT NULL,
  received_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ,
  error        TEXT,
  payload      JSONB  -- optional; or store minimal + fetch from Stripe if needed
);
```

Insert **before** side effects; unique on `event_id` stops doubles.

### 3. Verify + ledger + process

```ts
// sketch
const event = stripe.webhooks.constructEvent(rawBody, sig, secret);

const inserted = await insertStripeEvent(event); // false if duplicate
if (!inserted) return ok();

try {
  await applyStripeEvent(event);
  await markProcessed(event.id);
} catch (e) {
  await markError(event.id, e);
  throw e; // 500 → Stripe retries
}
return ok();
```

If apply is heavy, enqueue `stripe:${event.id}` **after** ledger insert and return 200 only once the job is durably queued (or process sync if fast).

### 4. Apply map (core types)

| Event | Action |
|-------|--------|
| `checkout.session.completed` | Attach `stripeCustomerId`; if subscription mode, seed sub fields |
| `customer.subscription.created/updated` | Set plan, status, period end, cancel flags |
| `customer.subscription.deleted` | plan → free/none; status canceled |
| `invoice.paid` | clear past_due if appropriate; record receipt metadata |
| `invoice.payment_failed` | status → past_due; trigger dunning UX flag |
| `customer.updated` | optional email sync |

```ts
// sketch — subscription updated
const sub = event.data.object;
const org = await findOrgByCustomer(sub.customer);
const planId = priceToPlan(sub.items.data[0]?.price.id);
await updateOrg(org.id, {
  stripeSubscriptionId: sub.id,
  planId,
  billingStatus: mapStatus(sub.status),
  currentPeriodEnd: new Date(sub.current_period_end * 1000),
  cancelAtPeriodEnd: sub.cancel_at_period_end,
});
```

### 5. Status mapping

```ts
function mapStatus(s: Stripe.Subscription.Status) {
  switch (s) {
    case "active":
    case "trialing":
      return s === "trialing" ? "trial" : "active";
    case "past_due":
    case "unpaid":
      return "past_due";
    case "canceled":
    case "incomplete_expired":
      return "canceled";
    default:
      return "none";
  }
}
```

### 6. Feature gates

```ts
// server-side only
export function canUsePro(org: Org) {
  return (
    org.planId !== "free" &&
    (org.billingStatus === "active" || org.billingStatus === "trial")
  );
}
```

- Feature flags may **roll out** UI; they are not a substitute for paid entitlement SSOT ([feature-flags research](../../research/top-feature-flags-2026.md)).

### 7. Reconciliation job (safety net)

Hourly/daily: list recent subscriptions for active customers **or** sample drift checks; fix rows that webhooks missed. Pair with [cron-jobs](./cron-jobs.md).

### 8. UI signals

- Dunning banner on `past_due` — icon + label + color.  
- Billing shell: plan + “Manage billing” — [billing-stripe-shell](../../guides/billing-stripe-shell.md).

### 9. Test mode discipline

| Env | Keys | Webhook secret |
|-----|------|----------------|
| Local | test | Stripe CLI whsec |
| Staging | test | staging endpoint secret |
| Prod | live | live endpoint secret |

Never point staging at live secrets.

---

## Security notes

| Rule | Why |
|------|-----|
| ConstructEvent always | Forged “paid” events |
| Secret key server-only | Full account control |
| No card data in your DB | PCI scope |
| Webhook payload retention policy | PII |
| Admin tools that “grant Pro” audited | Shadow billing |
| Idempotent ledger | Double grant / double email |

---

## Verify

- [ ] `checkout.session.completed` + subscription events update org row in test mode.
- [ ] Replaying the same event id is a no-op.
- [ ] `payment_failed` sets past_due and UI banner.
- [ ] success_url alone without webhook does **not** permanently grant (or you document temporary pending state).
- [ ] Live/test secrets isolated.
- [ ] Feature gates read DB, not Stripe from the browser.

```bash
stripe trigger customer.subscription.updated
stripe trigger invoice.payment_failed
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`webhook-receiver.md`](./webhook-receiver.md) | Generic inbound pattern |
| [`billing-stripe-shell.md`](../../guides/billing-stripe-shell.md) | UDS billing UI |
| [`outbox-pattern.md`](./outbox-pattern.md) | Your outbound side effects after grant |
| [`email-queue.md`](./email-queue.md) | Receipt / failed payment emails |
| [`audit-log-write-path.md`](./audit-log-write-path.md) | Manual entitlement overrides |

---

## Decision block template

```text
Decision: Entitlements SSOT = our DB; Stripe webhooks + event ledger reconcile
Rejected: success_url-only licensing; client Stripe state as authz
Idempotency: stripe_events.event_id primary key
```
