# Billing shell — Stripe Customer Portal vs custom UDS UI

**Purpose:** Ship self-serve billing with **Stripe** without putting **secret keys** in the client, and decide deliberately between **Customer Portal** (fast) and a **custom UDS billing page** (plans, invoices list, upgrade CTA).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-billing-subscription-ux-2026.md`](../research/top-billing-subscription-ux-2026.md) · [`top-payments-2026.md`](../research/top-payments-2026.md) · [`top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md) · [`top-webhooks-integrations-2026.md`](../research/top-webhooks-integrations-2026.md) · [`top-secrets-config-2026.md`](../research/top-secrets-config-2026.md) · [`top-forms-validation-2026.md`](../research/top-forms-validation-2026.md) · [`top-permissions-rbac-ui-2026.md`](../research/top-permissions-rbac-ui-2026.md)  
**Entry:** Billing screens are **product UI** — semantic tokens, card surfaces, status = icon + label + color.

---

## Goal

| Goal | Non-goal |
|------|----------|
| One billing SSOT (Stripe Billing) | Dual Stripe + Chargebee for the same SKU without a plan |
| Entitlements from **server** / webhooks | “Hide Pro button” as licensing |
| Portal **or** custom shell — deliberate | Half-building both for every flow |
| Secret key only on server | `STRIPE_SECRET_KEY` in Vite/Next public env |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| MVP: invoices, payment method, cancel, basic plan change | **Stripe Customer Portal** ⭐ |
| Marketing pricing page → checkout | **Checkout Session** + UDS pricing matrix |
| Complex seats, multi-sub, brand-critical billing home | **Custom UDS billing shell** |
| Global tax simplicity, digital goods, less control | MoR (Paddle/Polar) — see payments research; not this Stripe-deep recipe |
| Enterprise quote-only | Sales path parallel — don’t DIY 40-country tax |

**Hard rule:** Payment provider pick ≠ billing UX. Product still owns plan clarity, dunning banners, empty/error on lists ([billing UX research](../research/top-billing-subscription-ux-2026.md)).

---

## Prerequisites

- Stripe account; Products + Prices created (test mode first).
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` server-only; optional `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` only if using Elements/Checkout.js.
- Customer id stored on your `User` / `Organization` row after first checkout.
- Auth ([`auth-ui-uds.md`](./auth-ui-uds.md)) so only owners/admins open billing.
- UDS app shell: Card, Button, Badge/Alert, Dialog, table or list patterns.
- Webhook endpoint reachable (Stripe CLI for local).

---

## Architecture sketch

```text
┌────────────────────────────────────────────────────────────┐
│  UDS app                                                    │
│  /pricing          → plan matrix + Checkout CTA             │
│  /settings/billing → summary shell OR “Manage billing” CTA  │
│  Dunning banner    → past_due status (icon+label+color)     │
└────────────┬───────────────────────────────┬────────────────┘
             │ create Checkout / Portal      │ read entitlements
             ▼ session (server)              ▼ from your DB
      ┌──────────────┐                 ┌──────────────┐
      │ Stripe API   │ ── webhooks ──► │ Your DB      │
      │ secret key   │  customer.*     │ plan, status │
      │              │  invoice.*      │ period end   │
      └──────────────┘  subscription.* └──────────────┘
```

```text
Portal path:     Button → POST /api/billing/portal → redirect to Stripe-hosted UI
Custom path:     UDS pages read DB; mutations via server → Stripe API; webhooks reconcile
Checkout path:   Plan CTA → POST /api/billing/checkout → Stripe Checkout → success_url
```

---

## Portal vs custom (decide once)

| Dimension | Customer Portal ⭐ MVP | Custom UDS shell |
|-----------|------------------------|------------------|
| Time to ship | Hours | Weeks+ |
| Invoices / PM / cancel | Built-in | You build |
| Brand | Theme-limited | Full UDS |
| Seats / complex catalog | Limited | Best |
| PCI surface | Minimal | Higher if Elements |
| Debt if misused | Fighting Portal for edges | Incomplete dunning + dual UI |

**Recommended hybrid:**

1. **Acquisition:** UDS pricing page + Stripe Checkout.  
2. **Self-serve ops:** Customer Portal for PM, invoices, cancel.  
3. **In-app shell:** thin UDS page showing **current plan + status + “Manage billing”** + upgrade CTAs.  
4. Promote to full custom lists only when Portal is insufficient.

---

## Step-by-step

### 1. Env & server client

```bash
STRIPE_SECRET_KEY=sk_test_...          # server only
STRIPE_WEBHOOK_SECRET=whsec_...        # server only
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...  # only if client Stripe.js needed
```

Initialize Stripe SDK **only** in server modules. Never import secret key into client components.

### 2. Data model (minimal)

```text
User/Org
  stripeCustomerId
  stripeSubscriptionId?
  planId          # your catalog key: free | pro | business
  billingStatus   # trial | active | past_due | canceled | none
  currentPeriodEnd?
```

**Server is entitlement truth.** Gate features from these fields (updated by webhooks), not from client-only Stripe fetches.

### 3. Checkout Session route (upgrade / subscribe)

```text
POST /api/billing/checkout
  body: { priceId } or { planId } mapped server-side
  auth required
  ensure stripeCustomerId (create Customer if missing)
  stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    line_items: [{ price, quantity }],
    success_url, cancel_url,
    // allow_promotion_codes optional
  })
  return { url } → client redirect
```

Map `planId` → Stripe `price_…` **on the server** so clients can’t invent prices easily (still verify webhooks).

### 4. Customer Portal route

```text
POST /api/billing/portal
  auth required
  require stripeCustomerId
  stripe.billingPortal.sessions.create({
    customer,
    return_url: https://app/settings/billing
  })
  return { url } → redirect
```

Configure Portal features in Stripe Dashboard (plan changes, cancel, invoice history).

### 5. Webhooks (SSOT for status)

Handle at least:

| Event | DB effect |
|-------|-----------|
| `checkout.session.completed` | Link customer/subscription; set plan |
| `customer.subscription.updated` | plan, status, period end |
| `customer.subscription.deleted` | canceled / free entitlements |
| `invoice.paid` | clear past_due if needed |
| `invoice.payment_failed` | `past_due` + dunning UX |

```text
Verify signature with STRIPE_WEBHOOK_SECRET
Respond 200 quickly; heavy work → queue
Idempotent handlers (event id log)
```

See [`top-webhooks-integrations-2026.md`](../research/top-webhooks-integrations-2026.md).

### 6. UDS pricing matrix (acquisition)

```text
Page background
  Heading + short value prop
  Optional: monthly/annual toggle
  Grid of plan Cards (.uds-card)
    plan name · price · feature list
    Badge for “Current” / “Popular” (not emoji-only)
    Button primary: Upgrade / Get started
    Button outline: Contact sales (enterprise)
  Footer trust line (not purple gradient hero)
```

Empty/loading: if plans load from CMS/API — skeleton cards; error + retry.

### 7. UDS billing settings shell (in-app)

Even when Portal does the heavy lifting, ship a **product-owned** summary:

```text
/settings/billing
  Card: Current plan
    status Badge — active | trial | past_due | canceled
      (icon + label + color; status tokens — never Stripe purple as brand)
    period end text · seats used if any
    Button: Manage billing → portal session
    Button: Upgrade → checkout or plan Dialog
  Card: Invoices (optional custom)
    loading skeleton | empty “No invoices yet” | error retry
    list: date · amount · status · Download link
  Card: Payment method (optional)
    or rely on Portal only — don’t half-duplicate
```

**Past due dunning banner** (app layout): Alert danger/warning + “Update payment” → Portal. Email alone is not enough ([billing UX research](../research/top-billing-subscription-ux-2026.md)).

### 8. Custom invoices list (when not Portal-only)

```text
Server: stripe.invoices.list({ customer }) or store denormalized rows from webhooks
Client: TanStack Query / tRPC — trio loading/empty/error
Row action: open hosted_invoice_url or PDF URL (Stripe-hosted)
```

Prefer denormalized webhook data if you need search/filter offline of Stripe.

### 9. Upgrade CTA & proration

- Before mid-cycle changes: show **what changes / when charged** (Portal does this; custom must call upcoming invoice preview).
- Downgrade: prefer period-end; warn features lost (Dialog confirm — not dark pattern cancel traps).
- Trial: show explicit end date + primary upgrade CTA.

### 10. Permissions

| Role | Billing |
|------|---------|
| Owner / billing admin | Portal + upgrade |
| Member | Read-only plan name or hide | 

Style no-access with UDS empty — not a blank crash ([RBAC research](../research/top-permissions-rbac-ui-2026.md)).

---

## UDS UI states (required)

| Surface | Loading | Empty | Error | Status semantics |
|---------|---------|-------|-------|------------------|
| Plan matrix | Skeleton cards | — | Retry load | “Current plan” badge |
| Billing summary | Skeleton | Free tier copy + upgrade CTA | Alert + retry | trial / active / past_due / canceled |
| Invoice list | Skeleton rows | “No invoices yet” | Error + retry | paid / open / void — icon+label+color |
| Checkout redirect | Button pending | — | Alert failed session | — |
| Portal redirect | Button pending | — | Alert | — |
| Dunning | — | — | Banner always clear CTA | past_due |

Forms (tax ID, etc.) on **card** surfaces. Radius 2/6/8. No emoji status. No raw Stripe brand purple as your product primary unless it **is** your brand token.

---

## Security notes

| Rule | Why |
|------|-----|
| **Secret key server-only** | Full account takeover / refund abuse |
| Webhook signature verify | Forged “paid” events |
| Authz on checkout/portal routes | Billing takeover |
| Map price IDs server-side | Client price spoofing |
| Entitlements from DB after webhook | Trusting client query to Stripe only |
| No card data on your server if Portal/Checkout | PCI scope |
| Publishable key is public — still don’t put secrets next to it | Misconfig |
| Idempotent webhooks | Double entitlement grants |
| `success_url` on your domain allowlist | Open redirect |
| Audit who opened portal / changed plan | Support & fraud |

---

## Verify

- [ ] Test mode: checkout → webhook → DB plan updates without manual admin.
- [ ] Portal return_url lands on UDS billing shell.
- [ ] Past-due simulation shows **banner** + blocked premium feature server-side.
- [ ] Invoice list trio states (or Portal-only with no broken empty page).
- [ ] Cancel / resume path documented; no dark pattern.
- [ ] `STRIPE_SECRET_KEY` absent from client bundle.
- [ ] Keyboard + focus on upgrade Dialog; status not color-only.
- [ ] Banned-pattern pass on pricing page (no purple gradient “premium” chrome).

Local:

```bash
stripe listen --forward-to localhost:3000/api/billing/webhook
stripe trigger payment_intent.succeeded   # plus subscription fixtures as needed
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`auth-ui-uds.md`](./auth-ui-uds.md) | Who can bill |
| [`email-resend-react-email.md`](./email-resend-react-email.md) | Receipt / failed payment mail |
| [`trpc-query-uds.md`](./trpc-query-uds.md) | Typed billing queries |
| [`compose-fullstack-local.md`](./compose-fullstack-local.md) | Local env files for keys |

---

## Decision block template

```text
Decision: Billing UX = Portal hybrid | Full custom UDS | MoR hosted
Processor = Stripe Billing ⭐
Why: …
Entitlements SSOT = our DB via webhooks
Rejected: secret key client-side; dual payment rails for same SKU
```
