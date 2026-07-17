# Billing entitlements state machine

**Purpose:** Model **plan · seats · status · grace** as a server-side **entitlements state machine** driven by **Stripe webhooks** (and audited admin overrides) — never by “hide the Pro button” alone.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`../../research/top-payments-2026.md`](../../research/top-payments-2026.md) · [`../../research/top-billing-subscription-ux-2026.md`](../../research/top-billing-subscription-ux-2026.md) · [`../../research/top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`../../research/top-feature-flags-2026.md`](../../research/top-feature-flags-2026.md) · [`../research/integrations-2026.md`](../research/integrations-2026.md) · [`../research/authn-authz-2026.md`](../research/authn-authz-2026.md)  
**Guides:** [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) · [`webhook-receiver.md`](./webhook-receiver.md) · [`idempotency-store.md`](./idempotency-store.md) · [`feature-flags-server.md`](./feature-flags-server.md) · [`rbac-server.md`](./rbac-server.md) · [`audit-log-write-path.md`](./audit-log-write-path.md) · [`outbox-pattern.md`](./outbox-pattern.md) · [`saga-cookbook.md`](./saga-cookbook.md)  
**UI shell:** [`../../guides/billing-stripe-shell.md`](../../guides/billing-stripe-shell.md) · async UX [`../../guides/async-states-empty-error.md`](../../guides/async-states-empty-error.md)

**Hard rules:** Server enforces entitlements. APIs return **JSON flags/limits**, not UI trees. Feature flags may gate **rollout**, not replace paid SSOT.

---

## Goal

| Goal | Non-goal |
|------|----------|
| DB fields = **entitlement truth** for the app | Stripe Dashboard as the only runtime check on every request |
| Explicit **state machine** for billing status | Ad-hoc `if (plan === 'pro')` scattered without status |
| Webhook-driven transitions + **grace** | Trusting `success_url` alone |
| Seat limits enforced server-side | Client-only seat counters |
| UDS billing UI reads the same SSOT | Dual “Stripe Customer Portal only” vs app state with no sync |

---

## When to use

| Situation | Approach |
|-----------|----------|
| Stripe Billing subscriptions | This guide + [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) ⭐ |
| One-off lifetime purchase | Simpler grant; still ledger + status |
| Manual enterprise contracts | Admin grant path + audit ⭐ |
| MoR (Paddle/Polar) | Same state ideas; different webhook map |

**Do not use:** browser-only Stripe.js state as license; feature flag “pro_features” as the sole paid check in prod.

---

## Prerequisites

- Stripe webhook pipeline with **event ledger** ([`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md)).
- Org/tenant as billing customer unit (or user — pick one).
- Price id → `planId` mapping in **server config** (not client-supplied).
- UI shell: [`../../guides/billing-stripe-shell.md`](../../guides/billing-stripe-shell.md).

---

## Entitlement model (minimal SSOT)

```text
Organization (billing account)
  stripeCustomerId?
  stripeSubscriptionId?
  planId                 # free | pro | business | …
  billingStatus          # none | trial | active | past_due | grace | canceled
  seatLimit              # int (plan default or subscription item qty)
  seatsInUse             # denormalized or counted live
  currentPeriodEnd?
  cancelAtPeriodEnd?
  gracePeriodEnd?        # when past_due still has access
  entitlementsVersion    # optional monotonic for cache bust
  updatedAt
```

Optional normalized tables:

```text
entitlement_grants   # feature flags from plan (or compute from plan catalog)
seat_assignments     # user_id ↔ org seats
billing_admin_overrides  # audited manual grants
```

---

## State machine

### Status values

| Status | User access (typical) | Meaning |
|--------|----------------------|---------|
| `none` | Free tier only | Never subscribed / cleared |
| `trial` | Paid features | Stripe `trialing` |
| `active` | Paid features | Paying |
| `past_due` | **Policy**: often still on during dunning | Payment failed |
| `grace` | Paid features until `gracePeriodEnd` | Explicit app grace (optional distinct from past_due) |
| `canceled` | Free tier (or until period end if you keep access) | Sub canceled |

Many products collapse `grace` into `past_due` + `gracePeriodEnd`. Pick **one** model and stick to it.

### Transitions (Stripe-driven)

```text
                    checkout.session.completed /
                    customer.subscription.created
                              │
                              ▼
                         trial / active
                         ┌────┴────┐
         invoice.paid    │         │  invoice.payment_failed
              ▲          │         ▼
              └──── active/trial  past_due ──(grace timer)──► grace?
                              │                    │
         subscription deleted /                    │ grace expires
         period ended after cancel                 ▼
                              └────────────► canceled / none
```

| Event | Transition |
|-------|------------|
| `checkout.session.completed` | Attach customer; seed plan/status if subscription mode |
| `customer.subscription.created` / `updated` | Set plan, status, seats, period end, cancel_at_period_end |
| `customer.subscription.deleted` | → `canceled` / free plan; clear sub id |
| `invoice.paid` | `past_due`/`grace` → `active`; extend period |
| `invoice.payment_failed` | → `past_due`; set/refresh `gracePeriodEnd` |
| Customer Portal plan change | Same as `subscription.updated` |

Always go through the **ledger** (dedupe `event.id`) before mutating org rows.

### Allowed transition table (enforce in code)

```ts
// sketch
const ALLOWED: Record<BillingStatus, BillingStatus[]> = {
  none: ["trial", "active"],
  trial: ["active", "past_due", "canceled", "none"],
  active: ["past_due", "canceled", "active", "trial"],
  past_due: ["active", "grace", "canceled", "none"],
  grace: ["active", "canceled", "none"],
  canceled: ["active", "trial", "none"],
};

function transition(from: BillingStatus, to: BillingStatus) {
  if (!ALLOWED[from].includes(to)) {
    throw Errors.conflict("billing.invalid_transition", `Cannot ${from} → ${to}`);
  }
}
```

Log illegal transitions — often mean webhook order bugs (still apply **latest Stripe snapshot** carefully).

---

## Architecture sketch

```text
Stripe Checkout / Portal / Invoices
              │ webhooks
              ▼
     /webhooks/stripe
     verify + stripe_events ledger
              │
              ▼
     applySubscriptionSnapshot(org, sub, invoice?)
              │
              ▼
     org.planId / billingStatus / seats / gracePeriodEnd
              │
              ├─► canUse(feature) on API ⭐
              ├─► outbox → email dunning / notify
              └─► GET /billing/summary → UDS shell
```

```text
success_url          = UX only
Customer Portal      = Stripe-hosted management
Your DB              = runtime entitlement SSOT
```

---

## Step-by-step

### 1. Plan catalog (server config)

```ts
// sketch
export const PLANS = {
  free: { seatLimit: 1, features: ["basic"] as const },
  pro: { seatLimit: 10, features: ["basic", "exports", "sso_optional"] as const },
  business: { seatLimit: 50, features: ["basic", "exports", "sso", "audit"] as const },
} as const;

export type PlanId = keyof typeof PLANS;

const PRICE_TO_PLAN: Record<string, PlanId> = {
  price_pro_monthly: "pro",
  price_biz_monthly: "business",
};
```

Never accept `planId` from the client as authoritative for paid upgrades.

### 2. Apply subscription snapshot

```ts
// sketch — called from webhook apply after ledger insert
export async function applySubscriptionSnapshot(orgId: string, sub: Stripe.Subscription) {
  const priceId = sub.items.data[0]?.price.id;
  const planId = PRICE_TO_PLAN[priceId ?? ""] ?? "free";
  const seatLimit =
    sub.items.data[0]?.quantity ?? PLANS[planId].seatLimit;

  const billingStatus = mapStripeStatus(sub.status, {
    graceDays: 3,
    // if past_due, compute gracePeriodEnd from first failure or now+grace
  });

  await db.organization.update({
    where: { id: orgId },
    data: {
      stripeSubscriptionId: sub.id,
      planId,
      billingStatus: billingStatus.status,
      gracePeriodEnd: billingStatus.gracePeriodEnd,
      seatLimit,
      currentPeriodEnd: new Date(sub.current_period_end * 1000),
      cancelAtPeriodEnd: sub.cancel_at_period_end,
      entitlementsVersion: { increment: 1 },
    },
  });
}

function mapStripeStatus(
  s: Stripe.Subscription.Status,
  opts: { graceDays: number; failureAt?: Date },
): { status: BillingStatus; gracePeriodEnd: Date | null } {
  switch (s) {
    case "trialing":
      return { status: "trial", gracePeriodEnd: null };
    case "active":
      return { status: "active", gracePeriodEnd: null };
    case "past_due":
    case "unpaid": {
      const end =
        opts.failureAt ??
        new Date(Date.now() + opts.graceDays * 86_400_000);
      return { status: "past_due", gracePeriodEnd: end };
    }
    case "canceled":
    case "incomplete_expired":
      return { status: "canceled", gracePeriodEnd: null };
    default:
      return { status: "none", gracePeriodEnd: null };
  }
}
```

Pair with full webhook list in [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md).

### 3. Access helper (single gate)

```ts
// sketch — server only
export function entitlementsFor(org: Org) {
  const plan = PLANS[org.planId as PlanId] ?? PLANS.free;
  const paidAlive =
    org.billingStatus === "active" ||
    org.billingStatus === "trial" ||
    (org.billingStatus === "past_due" &&
      org.gracePeriodEnd != null &&
      org.gracePeriodEnd > new Date());

  const effectivePlan: PlanId = paidAlive ? (org.planId as PlanId) : "free";
  const features = new Set(PLANS[effectivePlan].features);

  return {
    planId: effectivePlan,
    billingStatus: org.billingStatus,
    features,
    seatLimit: paidAlive ? org.seatLimit : PLANS.free.seatLimit,
    inGrace:
      org.billingStatus === "past_due" &&
      org.gracePeriodEnd != null &&
      org.gracePeriodEnd > new Date(),
    cancelAtPeriodEnd: org.cancelAtPeriodEnd,
    currentPeriodEnd: org.currentPeriodEnd,
  };
}

export function canUse(org: Org, feature: string) {
  return entitlementsFor(org).features.has(feature as never);
}

export function assertSeatAvailable(org: Org, seatsInUse: number) {
  const { seatLimit } = entitlementsFor(org);
  if (seatsInUse >= seatLimit) {
    throw Errors.forbidden(
      "billing.seat_limit",
      "Seat limit reached for this plan",
    );
  }
}
```

Use **`canUse` / `assertSeatAvailable` on the server** for mutations and sensitive reads. UI may hide buttons for UX but must not be the only check.

### 4. Grace period policy

| Policy | Behavior |
|--------|----------|
| **Hard cut** | `past_due` → free features immediately |
| **Grace N days** ⭐ common | Full access until `gracePeriodEnd`; banner UX |
| **Read-only grace** | Mutations blocked; reads allowed |
| **Cancel at period end** | Keep paid until `currentPeriodEnd` then free |

Document the policy in support runbooks and in the billing UI copy.

```ts
// sketch — cron safety net
// every hour: if past_due && gracePeriodEnd < now → force effective free
// (access helper already treats as free; optional: write billingStatus=canceled/none)
```

Cron: [`cron-jobs.md`](./cron-jobs.md).

### 5. Seats

```ts
// sketch — invite user
await db.transaction(async (tx) => {
  const org = await tx.org.findById(orgId);
  const used = await tx.membership.countActive(orgId);
  assertSeatAvailable(org, used);
  await tx.membership.create({ orgId, userId, role });
});
```

| Rule | Why |
|------|-----|
| Count **active** seats only | Pending invites policy explicit |
| Stripe quantity vs app seats | Sync from `subscription item.quantity` **or** app is SSOT with Portal constraint — pick one |
| Downgrade below usage | Block or force deactivate users — don’t orphan authz |

### 6. Feature flags vs entitlements

| Layer | Role |
|-------|------|
| **Entitlements** ⭐ | Paid rights from plan/status |
| **Feature flags** | Gradual rollout, kill switches, experiments |
| **RBAC** | Role within tenant ([`rbac-server.md`](./rbac-server.md)) |

```ts
// sketch — combine
function canExport(org: Org, user: User, flags: Flags) {
  return (
    canUse(org, "exports") &&
    can(user, "exports:run") &&
    flags.exports_rollout
  );
}
```

Flags guide: [`feature-flags-server.md`](./feature-flags-server.md).

### 7. Admin override (audited)

```ts
// sketch
await db.transaction(async (tx) => {
  await tx.org.update(orgId, {
    planId: "business",
    billingStatus: "active",
    gracePeriodEnd: null,
    seatLimit: 100,
  });
  await writeAudit(tx, {
    action: "billing.manual_grant",
    orgId,
    actorId: adminId,
    meta: { reason, until },
  });
});
```

Audit: [`audit-log-write-path.md`](./audit-log-write-path.md). Never silent “comp” grants.

### 8. API for UDS billing UI

```ts
// GET /billing/summary — JSON only
{
  "planId": "pro",
  "billingStatus": "past_due",
  "inGrace": true,
  "gracePeriodEnd": "2026-07-20T00:00:00.000Z",
  "seatLimit": 10,
  "seatsInUse": 8,
  "currentPeriodEnd": "2026-08-01T00:00:00.000Z",
  "cancelAtPeriodEnd": false,
  "features": ["basic", "exports"],
  "portalAvailable": true
}
```

Client:

- Plan + seats progress via UDS components.  
- Dunning: **icon + label + color** + CTA “Update payment.”  
- “Manage billing” → Stripe Customer Portal session **created on server**.  

Full UI: [`../../guides/billing-stripe-shell.md`](../../guides/billing-stripe-shell.md).

### 9. Side effects after transition

Use outbox after entitlement change:

| Transition | Side effect |
|------------|-------------|
| → `past_due` | Email + in-app banner event |
| → `active` from past_due | Clear banner; receipt optional |
| → `canceled` | Downgrade email; revoke long-lived tokens if needed |
| Seat limit drop | Notify admins |

[`outbox-pattern.md`](./outbox-pattern.md) · [`email-queue.md`](./email-queue.md) · [`sse-notifications-api.md`](./sse-notifications-api.md).

---

## Hard rules

1. **DB entitlements = runtime SSOT**; Stripe is processor + reconciliation stream.  
2. **Webhooks + event ledger** required; success_url is UX.  
3. **Server `canUse` / seat asserts** on every privileged action.  
4. **Grace policy explicit** and tested.  
5. **Price → plan map** server-side only.  
6. **Manual grants audited.**  
7. **JSON summary for UI** — no HTML/CSS from API.  
8. **Flags ≠ payment.**

---

## Verify

- [ ] `subscription.updated` to active unlocks features without redeploy.  
- [ ] Replay same Stripe `event.id` does not double-apply (ledger).  
- [ ] `payment_failed` sets past_due + grace; UI banner shows; API still allows or denies per policy.  
- [ ] After grace expiry, paid feature API returns **403** `billing.entitlement_required` (or free-tier behavior).  
- [ ] Seat invite blocked at limit with stable code.  
- [ ] Portal plan change reflected after webhook.  
- [ ] success_url alone without webhook does not permanently grant (or temporary `pending` is documented).  
- [ ] Admin grant writes audit row.

```bash
stripe trigger invoice.payment_failed
stripe trigger customer.subscription.updated
stripe trigger customer.subscription.deleted
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Verify + ledger + apply map |
| [`../../guides/billing-stripe-shell.md`](../../guides/billing-stripe-shell.md) | **UDS billing UI** |
| [`idempotency-store.md`](./idempotency-store.md) | Checkout session POST keys |
| [`feature-flags-server.md`](./feature-flags-server.md) | Rollout vs paid rights |
| [`rbac-server.md`](./rbac-server.md) | Role checks inside tenant |
| [`audit-log-write-path.md`](./audit-log-write-path.md) | Manual overrides |
| [`saga-cookbook.md`](./saga-cookbook.md) | Multi-step provision on upgrade |
| [`api-design-playbook.md`](./api-design-playbook.md) | Error codes for 403 billing |

---

## Decision block template

```text
Decision: Entitlements SSOT = org row (planId, billingStatus, seats, gracePeriodEnd)
Driver: Stripe webhooks + event ledger; access via entitlementsFor()/canUse()
Grace: N days on past_due (effective paid until gracePeriodEnd)
UI: GET /billing/summary JSON → UDS billing-stripe-shell
Not chosen: client-only gates, flags as paid SSOT, success_url as license
```
