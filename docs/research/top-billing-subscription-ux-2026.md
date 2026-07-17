# Top billing & subscription UX (2026 research)

**Purpose:** A **product UX pattern library** for trials, plans, seats, upgrades/downgrades, dunning, invoices, and self-serve billing — *beyond* which payment processor you pick.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Billing screens are product UI — `@uds/react` / `.uds-*`, semantic tokens, form fills on **card** surfaces; status = **icon + label + color** (paid / past due / trial); loading + empty + error on invoice lists; radius 2/6/8; no emoji-as-status; no dual billing chrome (portal skin + second kit).  
**Default:** **Stripe Billing + Customer Portal** for self-serve MVP; **custom billing settings** only when seat matrices, enterprise quotes, or brand-critical checkout demand it. One billing SSOT; never invent a second payment rail for the same SKU.

Sources: Stripe Billing / Customer Portal / Invoicing docs, Paddle/Polar MoR UX, SaaS pricing page studies, dunning & failed-payment recovery research, seat-based licensing patterns, Chargebee/Recurly entitlement models, WCAG payment forms, Baymard checkout trust patterns 2025–2026.

**Companions:** [`top-payments-2026.md`](./top-payments-2026.md) · [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) · [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) · [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) · [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) · [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md)

---

## Core problems (don’t mix them)

| Problem | User thinks | Prefer |
|---------|-------------|--------|
| **Which plan** | “What do I get?” | Clear plan matrix + one primary CTA |
| **Trial** | “When does it end? What happens?” | Explicit end date + conversion path |
| **Seats / usage** | “Who pays for who?” | Live seat count + invite-aware limits |
| **Upgrade** | “Will I be charged now?” | Proration preview before confirm |
| **Downgrade** | “Do I lose data?” | Schedule at period end; warn features lost |
| **Failed payment** | “Why is app limited?” | Dunning banner + update payment CTA |
| **Invoice / tax** | “Can I expense this?” | Downloadable invoice + tax IDs |
| **Cancel** | “Is this permanent?” | Confirm dialog + retention optional, not dark |
| **Enterprise** | “We need a quote” | Sales path separate from self-serve SKUs |

**Hard rule:** **Payment provider pick ≠ billing UX.** Stripe/Paddle/Polar solve money movement; product still owns plan clarity, entitlement gates, dunning copy, and empty/error states.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One billing SSOT** | Dual Stripe Billing + Chargebee without a plan is reconciliation hell |
| **Server is entitlement truth** | Client “hide pro button” is not licensing |
| **Status = icon + label + color** | Paid / past due / trial / canceled — never color alone |
| **Proration before charge** | Surprise mid-cycle charges destroy trust |
| **Dunning is product UX** | Email alone is insufficient when app is locked |
| **Portal vs custom is deliberate** | Don’t half-build both for same flows |
| **Semantic tokens** | No raw Stripe purple chrome as brand |
| **Forms on card surfaces** | Payment method forms use elevated card on canvas |
| **Empty/loading/error on lists** | Invoices, payment methods, seats |
| **No dark cancel traps** | Confirm is fine; hidden cancel is banned |
| **No emoji status** | Banned pattern |
| **Webhooks drive state** | UI reflects provider events, not optimistic-only |

---

## Pattern index (ranked defaults)

| # | Pattern | When | UDS stance |
|---|---------|------|------------|
| **1** | **Stripe Customer Portal for self-serve** | MVP invoices, payment method, cancel, plan change | ⭐ **Default self-serve** |
| **2** | **In-app plan matrix + checkout** | Acquisition / pricing page → paid | ⭐ **Default acquisition** |
| **3** | **Trial with explicit end + upgrade CTA** | Free trial products | ⭐ **Default trial** |
| **4** | **Seat manager (invite + quantity)** | Per-seat B2B | ⭐ When seats are SKU |
| **5** | **Dunning banner + update payment** | Past due / soft fail | ⭐ **Required if paid product** |
| **6** | **Proration / period-end preview dialog** | Upgrade/downgrade | ⭐ Before any plan mutation |
| **7** | **Invoice list (download PDF)** | Finance / expense users | ⭐ Or deep-link Portal |
| **8** | **Usage meter + soft/hard limit** | Metered / hybrid pricing | When usage is billed |
| **9** | **Custom billing settings shell** | Complex seats, multi-sub, brand | When Portal is insufficient |
| **10** | **Enterprise quote / sales-assist** | High ACV | Parallel path — not DIY tax for 40 countries |

**Honorable:** Annual vs monthly toggle (default annual if intentional), coupon/redeem field, tax ID collection (Stripe Tax), multi-currency display, family/org transfer of seats, grace period copy, “reactivate” from canceled, MoR hosted checkout (Paddle/Polar) instead of Elements.

---

## Comparison matrix — Customer Portal vs custom

| Dimension | **Stripe Customer Portal ⭐** | **Custom billing UI** | **Hosted MoR checkout** (Paddle/Polar/LS) |
|-----------|------------------------------|----------------------|-------------------------------------------|
| **Time to ship** | Hours | Weeks–months | Hours–days |
| **Invoices / payment method** | Built-in | You build | MoR portal/email |
| **Plan change / cancel** | Configurable | Full control | MoR flows |
| **Seat matrices / complex catalog** | Limited | **Best** | Limited–mid |
| **Brand control** | Theme-limited | **Full UDS** | Hosted skin |
| **PCI surface** | Minimal (hosted) | Elements / Payment Element | MoR hosted |
| **Debt if misused** | Fighting Portal for edge cases | Dual UI + incomplete dunning | Fighting MoR policies |
| **Choose when** | Self-serve SaaS MVP ⭐ | Differentiation / complex entitlements | Digital goods + tax simplicity |

**Rule:** Start **Portal + thin “Billing” nav item**. Graduate to custom screens for **settings that Portal cannot express** — not for aesthetic restyling alone.

```text
Need only: update card, invoices, cancel, simple plan swap?
  → Stripe Customer Portal ⭐ (or MoR customer area)

Need: live seat grid, multi-product subscriptions, branded plan compare, usage charts?
  → Custom billing settings + Stripe Billing / MoR APIs
  → Still use Payment Element / hosted checkout for PCI
```

---

## Comparison matrix — pricing models (UX impact)

| Model | UI must show | Hard edge | Empty / limit UX |
|-------|--------------|-----------|------------------|
| **Flat subscription** | Plan name, period, renew date | Feature gates by plan | Upgrade CTA on locked feature |
| **Per seat** | Seats used / purchased, invite impact | Block invite when full | “Add seats” primary |
| **Metered / usage** | Usage vs included, overage rate | Soft warn → hard stop | Meter + upgrade / buy pack |
| **Hybrid** (base + seats + usage) | Three meters, one invoice story | Confusion if one blob “bill” | Separate sections |
| **Freemium** | What’s free forever vs paid | Feature comparison honesty | Upgrade on value moment |
| **Trial → paid** | Days left, plan after trial | Auto-convert vs brick | Banner countdown + CTA |
| **Enterprise custom** | “Contact sales” not fake price | Separate contract entitlement | Sales + CSM, not self-serve cancel |

---

## Comparison matrix — lifecycle states

| State | User-visible status | Primary UI | Recovery |
|-------|---------------------|------------|----------|
| **Trialing** | `info` — Trial · N days left | Banner or settings badge | Upgrade / add payment |
| **Active** | `success` — Active | Quiet; plan summary | Manage plan |
| **Past due** | `warning` or `danger` — Past due | **Persistent banner** | Update payment ⭐ |
| **Unpaid / locked** | `danger` — Payment required | Full-page or hard gate | Update payment / contact |
| **Canceled (period end)** | `neutral` — Cancels on DATE | Settings callout | Reactivate |
| **Canceled (ended)** | `neutral` — Canceled | Read-only + resubscribe | Checkout again |
| **Paused** (if offered) | `warning` — Paused | Resume CTA | Resume |

**Copy:** Never “Something wrong with billing.” Prefer “Payment failed for Acme · Pro — update your card to avoid interruption.”

---

## Deep dives

### 1. Trials ⭐

| | |
|--|--|
| **What** | Time-boxed full or limited access before paid |
| **Must show** | End date/time (user TZ), what happens next (auto-charge vs stop), current plan after trial |
| **UX** | Soft banner in shell; stronger at T-3 days; never hide trial in a buried settings tab only |
| **Conversion** | One primary “Upgrade” / “Add payment method” — not five upgrade buttons of equal weight |
| **Debt** | Trial without entitlement enforcement (users keep Pro forever) |

| Do | Don’t |
|----|-------|
| Explicit auto-renew disclosure if charging | Surprise charge with no in-app notice |
| Clock in user-visible timezone | UTC-only “ends 2026-07-17T00:00:00Z” as sole UI |
| Graceful feature map after trial | Silent feature disappearance |

---

### 2. Plan matrix & upgrade / downgrade ⭐

| | |
|--|--|
| **Acquisition** | Marketing/pricing page can be bespoke; **post-login** plan change should match product chrome |
| **Upgrade** | Show **proration or next invoice impact** before confirm |
| **Downgrade** | Prefer **effective at period end**; list features/seats lost |
| **Annual ↔ monthly** | Treat as plan change with clear price math |
| **UDS** | Cards for plans; current plan = status chip; primary button only on recommended action |

```text
Upgrade flow:
  Plan cards → Select → Preview charge / proration → Confirm → Success toast
  → Webhook → refresh subscription query → unlock features

Downgrade flow:
  Plan cards → Select → “Takes effect DATE” + losses list → Confirm
  → No immediate feature yank if period-end policy
```

---

### 3. Seats & invitations ⭐

| | |
|--|--|
| **Model** | Quantity on subscription *or* bill-for-active-members |
| **UI** | Used / included; list members; invite disabled with explanation when full |
| **Invite coupling** | Accepting invite may consume a seat — say so on invite + seat manager |
| **Remove member** | Free seat immediately or at period end — product policy, disclosed |
| **Pair** | [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) · multi-tenancy research |

**Empty:** Zero members beyond owner → “Invite your team” one CTA.  
**Filtered empty:** Don’t confuse with “buy more seats.”

---

### 4. Dunning & failed payments ⭐

| | |
|--|--|
| **What** | Recover revenue after card decline / expired card |
| **Channels** | Email (provider or your templates) + **in-app banner** + settings alert |
| **Phases** | Soft fail (retrying) → past due → restricted → canceled |
| **UI priority** | Banner: icon + “Payment failed” + primary “Update payment method” |
| **Don’t** | Full product lock on first soft decline if provider still retrying — match Stripe Smart Retries stage |

| Severity | UI | Action |
|----------|-----|--------|
| Retry scheduled | `warning` banner | Update card optional but visible |
| Past due | Stronger banner; optional feature soft-limit | Update card required path |
| Restricted | Gate write actions or whole app | Update card / contact billing |
| Canceled for nonpay | Ended state | Resubscribe |

**Status:** Always **icon + label + color** — not red border alone.

---

### 5. Invoices & tax

| | |
|--|--|
| **List** | Date, number, amount, status chip, download |
| **States** | Loading skeleton rows; empty “No invoices yet”; error retry |
| **Tax** | Collect business tax IDs before/with checkout when required; show on invoice |
| **Portal** | Acceptable to deep-link “View invoices” → Customer Portal for MVP ⭐ |
| **Custom** | When finance needs multi-entity filters, CSV export, PO numbers |

---

### 6. Checkout surfaces

| Surface | Use | Notes |
|---------|-----|-------|
| **Stripe Checkout (hosted)** | Fast, PCI-light, good for simple SKUs | Leave app → return URL; brand limited |
| **Payment Element / Elements** | In-app branded checkout | UDS form on card surface ⭐ custom |
| **MoR checkout** | Paddle/Polar/LS | Tax simplicity; less control |
| **Customer Portal** | Post-purchase management | Not primary acquisition checkout |

**Trust UX:** Show plan name, price, period, tax estimate when known; avoid last-second fees without disclosure.

---

### 7. Cancellation & retention

| | |
|--|--|
| **Path** | Settings → Plan → Cancel → confirm dialog |
| **Confirm** | What ends when; data retention; resubscribe path |
| **Retention offers** | Optional discount / pause — never block cancel behind “call us” for self-serve |
| **Dark patterns** | ❌ Hidden cancel, forced survey walls, misleading “pause” that still charges |

---

### 8. Entitlements & feature gates

| | |
|--|--|
| **Server** | Plan → features/limits evaluated API-side |
| **UI** | Locked control: disable + tooltip *or* paywall empty with one upgrade CTA |
| **Consistency** | Same gate language in nav, settings, and empty states |
| **Pair** | Feature flags for rollout ≠ billing entitlements (don’t dual-SSOT) — see [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) |

---

## Mapping to UDS components & tokens

| Need | UDS approach |
|------|----------------|
| Plan cards | Card + Heading + Text + Button; current = status chip |
| Status chips | `success` / `warning` / `danger` / `info` / `neutral` + icon + label |
| Dunning banner | Alert / banner — warning or danger; one primary CTA |
| Seat table | Table + empty/filtered/error trio |
| Checkout form | Card surface on background; RHF + Zod patterns |
| Portal exit | External link affordance; return deep-link documented |
| Radius | sm/md/lg only — no `rounded-2xl` pricing cards |
| Motion | Dialog confirm ≤300ms; chrome ≤150ms; reduced motion |

---

## Decision tree

```text
Self-serve paid product?
  → Yes: pick provider (see top-payments-2026) then this UX tree

Management of card / invoices / simple cancel?
  → Stripe Customer Portal or MoR portal ⭐ until proven short

Complex seats, multi-sub, usage charts, brand-critical settings?
  → Custom billing shell + provider APIs
  → Keep Payment Element / hosted checkout for PCI

Trial?
  → Explicit end + conversion CTA + entitlement enforcement ⭐

Plan change?
  → Preview proration / period-end effects → confirm ⭐

Payment failed?
  → In-app dunning banner + update payment ⭐ (email is not enough)

Per-seat SKU?
  → Seat manager tied to invites + hard limit messaging ⭐

Enterprise only?
  → Quote / contract path; don’t fake self-serve matrix

Dual Stripe + Chargebee?
  → Only with deliberate split of responsibility — else reject
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Stripe Billing + Customer Portal for self-serve; in-app plan matrix + dunning banner; custom seats when SKU requires |
| **Domain** | Product UX / payments |
| **Why** | Ships revenue recovery & plan clarity without dual rails or full custom PCI |
| **Rejected** | DIY tax+invoicing; portal+custom for same flows; color-only past-due |
| **Debt risk** | Low–Med (webhook entitlement sync) |
| **Source** | docs/research/top-billing-subscription-ux-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Provider pick only, no dunning UI | Silent churn / support load |
| Custom portal clone “for brand” day one | Weeks of PCI/invoice debt |
| Stripe + MoR same SKU | Reconciliation nightmare |
| Seat full → generic 403 | User doesn’t know to buy seats |
| Upgrade with no price preview | Trust break |
| Trial ends → hard lock, zero warning | Rage cancel / chargebacks |
| Emoji 💳 as paid status | Banned |
| Purple gradient “Pro” hero as system chrome | AI slop |
| Cancel buried 6 clicks | Dark pattern |
| Client-only “isPro” boolean | Piracy + bugs |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One billing source of truth | Parallel DIY ledger |
| Icon + label + color for sub status | Red text only “Overdue” |
| Portal until complexity demands custom | Restyle Portal *and* rebuild it |
| Proration / schedule preview | Silent mid-cycle charge |
| In-app dunning + email | Email-only recovery |
| Invoice list trio (load/empty/error) | Blank billing tab |
| Honest cancel | Confirm-shaming walls |
| Webhook-driven entitlements | Optimistic forever Pro |

---

## Accessibility checklist

| Concern | Practice |
|---------|----------|
| **Status** | Not color-only; announce banner updates politely |
| **Forms** | Label payment fields; errors inline ([`top-forms-validation-2026.md`](./top-forms-validation-2026.md)) |
| **Dialogs** | Focus trap on confirm cancel / plan change; restore focus |
| **External Portal** | Warn opens external; return focus path on back |
| **Timers** | Trial countdown also in text, not CSS-only |
| **Contrast** | Status chips on semantic surfaces AA |
| **Keyboard** | Plan cards selectable; primary CTA reachable |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-payments-2026.md`](./top-payments-2026.md) | Processor vs MoR; Stripe/Paddle/Polar pick |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | `invoice.paid`, `customer.subscription.*` handling |
| [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) | Receipts, dunning mail, trial end |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Invoice/seat list states |
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | Who may manage billing |
| [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) | Rollout ≠ paid entitlement SSOT |
| [`top-multi-tenancy-2026.md`](./top-multi-tenancy-2026.md) | Org-level subscription ownership |
| [`agents/decisions/ux.md`](../../agents/decisions/ux.md) | Decisive UX defaults |

---

## References

- Stripe Billing, Customer Portal, Invoicing, Tax, Smart Retries  
- Paddle / Polar / Lemon Squeezy customer & checkout UX  
- SaaS pricing & packaging research (plan matrix clarity)  
- Dunning / involuntary churn recovery patterns  
- PCI DSS scope: hosted fields vs raw card data  
- WCAG — errors, status messages, focus  
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) — emoji status, slop chrome  

**Last research pass:** 2026-07-17
