# Top 10 payments & billing platforms (2026 research)

**Purpose:** Take money correctly — processor vs Merchant of Record (MoR), subscriptions, tax, and payouts — without inventing a billing system or dual payment rails.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Checkout, billing portal, invoices, and failed-payment states are product UI: UDS forms on card surfaces, status = icon + label + color, never color-only “paid/failed.”  
**Scope:** Card processors, MoRs for digital goods, enterprise gateways, subscription billing engines, brief crypto note.

Sources: Stripe vs Paddle vs Lemon Squeezy vs Polar 2026, MoR tax explanations, Adyen/Braintree enterprise notes, Chargebee/Recurly billing layer guides, PayPal/Square positioning, SaaS subscription architecture patterns.

---

## Processor vs Merchant of Record (decide this first)

| | **Payment processor** (e.g. Stripe) | **Merchant of Record (MoR)** (e.g. Paddle, Lemon Squeezy, Polar) |
|--|-------------------------------------|------------------------------------------------------------------|
| **Who is the seller of record** | **You** | **The MoR** |
| **Tax / VAT / sales tax** | You (or Stripe Tax + your filings) | MoR typically handles for covered products |
| **Chargebacks / fraud ops** | Shared; you own more | MoR absorbs more operational surface |
| **Payout control** | High | MoR fee + their policies |
| **Customization** | Highest (Stripe Customer Portal, Elements) | Good enough checkout; less deep banking control |
| **Best for** | Full SaaS control, complex billing, marketplaces | Solo/small digital products, global tax simplicity |

**Rule of thumb:**

```text
Want max control + complex subscriptions/marketplaces? → Processor (Stripe) ⭐
Want “sell globally, less tax headache,” digital goods? → MoR (Paddle / Polar / Lemon Squeezy)
```

**Hidden debt:** Running **Stripe and a MoR** for the same product SKU without a deliberate split (e.g. MoR for store, Stripe for enterprise invoices) multiplies reconciliation pain.

---

## Top 10

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[Stripe](https://stripe.com)** | Processor + billing | SaaS subscriptions, platforms | ⭐ **Default processor** |
| **2** | **[Paddle](https://www.paddle.com)** | MoR | Global SaaS tax/MoR | ⭐ MoR default (mature) |
| **3** | **[Polar](https://polar.sh)** | MoR (dev-first) | OSS/dev products, modern MoR | ⭐ Indie/dev MoR |
| **4** | **[Lemon Squeezy](https://www.lemonsqueezy.com)** | MoR | Digital products, storefront | Strong creator/SaaS MoR |
| **5** | **[PayPal](https://www.paypal.com)** | Wallet / processor | Buyer preference, some markets | Secondary method |
| **6** | **[Adyen](https://www.adyen.com)** | Enterprise gateway | Global enterprise, unified commerce | Enterprise only |
| **7** | **[Braintree](https://www.braintreepayments.com)** (PayPal) | Processor | Existing PayPal org stack | When org-standard |
| **8** | **[Square](https://squareup.com)** | Omnichannel | Retail POS + online | Physical + online mix |
| **9** | **Chargebee / Recurly** | Subscription billing layer | Complex catalog on top of gateways | When billing &gt; payments |
| **10** | **Crypto** (USDC/Stripe Crypto/on-ramps) | Alternative rail | Niche audience demand | Optional; never sole MVP rail |

**Honorable:** Checkout.com, Stripe Tax alone, FastSpring (MoR), Gumroad, Shopify Payments (store-first), Apple/Google IAP (mobile stores — different rules), Open Banking / ACH (Stripe), SEPA, dLocal/EBANX (LATAM), Razorpay (India).

---

## Comparison matrix

| Tool | MoR? | Subscriptions | Tax help | Marketplace Connect | DX | Debt if misused |
|------|------|---------------|---------|---------------------|-----|-----------------|
| **Stripe** | No | **Excellent** (Billing) | Stripe Tax (you still own filings) | **Stripe Connect** | **Best** | Building DIY tax for 40 countries |
| **Paddle** | **Yes** | Strong | **MoR tax** | Limited vs Connect | Good | Fighting MoR for edge cases |
| **Polar** | **Yes** | Good (dev SaaS) | MoR | Product-specific | Excellent for devs | Younger ecosystem tradeoffs |
| **Lemon Squeezy** | **Yes** | Good | MoR | Store-oriented | Good | Same MoR constraints |
| **PayPal** | No* | Via products | Varies | PayPal Commerce | OK | Dual-checkout chaos |
| **Adyen** | No | Via platforms | Enterprise tools | Enterprise | Med | Overkill for MVP |
| **Braintree** | No | Yes | Via integrations | Yes | Good | Overlap with Stripe |
| **Square** | No | Basic–mid | Tools | Limited SaaS | Good retail | Using POS stack for pure SaaS |
| **Chargebee/Recurly** | No | **Billing brain** | Tax integrations | Via config | Good | Dual sources of truth with Stripe Billing |
| **Crypto** | N/A | DIY | Messy | DIY | Varies | Volatility, compliance, support load |

\*PayPal can act in multiple commercial roles by product; treat as **buyer method / parallel processor**, not default MoR.

---

## Deep dives

### 1. Stripe ⭐ default processor

| | |
|--|--|
| **What** | Payments, Billing (subs), Tax, Invoicing, Connect, Elements, Customer Portal, webhooks |
| **Pros** | Best docs/DX; unmatched product surface; industry integration standard |
| **Cons** | You are merchant of record — tax/compliance ownership; fees; account risk reviews |
| **Choose when** | SaaS with subscriptions, trials, metered billing, customer portal, or marketplaces |
| **Avoid when** | Solo global digital sales and you refuse tax ops — consider MoR |
| **UDS UI** | Stripe Checkout (hosted) for speed **or** Elements styled to UDS tokens; never raw unstyled card iframes without focus/a11y pass |

**Core Stripe building blocks:**

| Block | Use |
|-------|-----|
| **Checkout** | Hosted payment page; fastest PCI-safe path |
| **Elements / Payment Element** | Custom UI in your app shell |
| **Billing** | Subscriptions, trials, proration, usage |
| **Customer Portal** | Self-serve cancel/update payment method |
| **Webhooks** | Source of truth for paid/failed (idempotent handlers) |
| **Connect** | Platforms paying out sellers |
| **Tax** | Calculation/collection help — still understand your obligations |

---

### 2. Paddle ⭐ mature MoR

| | |
|--|--|
| **Pros** | MoR for SaaS; tax/VAT handling; checkout + subscription; seller simplicity |
| **Cons** | Fees; policy constraints; less “build any marketplace” than Stripe Connect |
| **Choose when** | B2B/B2C software sales globally without building tax engine |
| **Avoid when** | You need full Connect-style multi-party money movement |
| **Debt** | Low ops; Med lock-in to MoR checkout flows |

---

### 3. Polar ⭐ dev/indie MoR

| | |
|--|--|
| **Pros** | Modern DX, OSS-friendly narratives, MoR benefits, product/order models fit indie SaaS |
| **Cons** | Newer than Paddle; feature depth depends on your edge cases |
| **Choose when** | Developer tools, OSS monetization, speed to lawful global sell |
| **Pair with** | Keep enterprise wire invoices optional later |

---

### 4. Lemon Squeezy

| | |
|--|--|
| **Pros** | MoR, storefront, digital goods + SaaS, tax handling, creator-friendly |
| **Cons** | MoR constraints; not Connect |
| **Choose when** | Productized digital store + subscriptions without tax team |
| **Note** | Evaluate current ownership/roadmap stability in your due diligence (MoR space consolidates) |

---

### 5. PayPal — secondary method

| | |
|--|--|
| **Pros** | Huge buyer base; required in some markets/buyer habits |
| **Cons** | UX fragmentation if parallel to Stripe without unified order model |
| **Choose when** | Customers demand PayPal wallet; regional conversion lift proven |
| **Pattern** | Offer via Stripe (PayPal as method where available) *or* deliberate dual with single internal `Order` aggregate |
| **Avoid** | Two unrelated subscription systems (Stripe Billing + PayPal Recurring) without reconciliation design |

---

### 6. Adyen — enterprise unified commerce

| | |
|--|--|
| **Pros** | Global acquiring, in-person + online, enterprise reporting, risk tools |
| **Cons** | Sales-led, heavier integration, overkill for early SaaS |
| **Choose when** | Large enterprise, multi-geography retail + online |
| **Avoid when** | Seed-stage web SaaS |

---

### 7. Braintree (PayPal)

| | |
|--|--|
| **Pros** | Solid processor, PayPal ecosystem, vaulting, marketplace features |
| **Cons** | Most greenfield TS SaaS picks Stripe for DX/ecosystem |
| **Choose when** | Org already standardized on Braintree/PayPal Commerce |

---

### 8. Square — omnichannel / retail

| | |
|--|--|
| **Pros** | POS hardware + online; great for real-world commerce |
| **Cons** | Not the default brain for pure multi-tenant SaaS billing |
| **Choose when** | Physical retail is core; online is companion |
| **Avoid when** | Pure software subscription product (Stripe/MoR) |

---

### 9. Chargebee / Recurly — billing engines

| | |
|--|--|
| **What** | Subscription **management** (catalog, quotes, dunning, revenue recognition helpers) often **above** Stripe/Adyen |
| **Pros** | Complex B2B catalogs, quotes, hybrid sales motions |
| **Cons** | Cost; risk of dual truth if you also use Stripe Billing deeply |
| **Choose when** | Billing logic outgrows Stripe Billing *and* finance requires the tool |
| **Avoid when** | Standard SaaS seats + metered — Stripe Billing is enough |
| **Rule** | **One** subscription source of truth |

---

### 10. Crypto note (optional rail)

| | |
|--|--|
| **Reality** | Volatility, refunds, accounting, fraud, and support differ from cards |
| **Acceptable** | Stablecoin payments for niche audiences via reputable on-ramps; treat as **method**, not core ledger |
| **Do not** | Launch MVP **only** on crypto; mix treasury and product revenue carelessly |
| **Compliance** | KYC/AML and jurisdictional rules still apply — not a tax escape hatch |
| **UDS stance** | Optional secondary; Stripe (or MoR) remains primary for most products |

---

## Subscription & webhook architecture (any vendor)

```text
Checkout success (client)
  → never trust client alone
  → Webhook: invoice.paid / subscription.updated / equivalent
  → Idempotent handler (event id store)
  → Entitlement grant in your DB
  → UI reads entitlements (TanStack Query), not “localStorage paid=true”
```

| Concern | Practice |
|---------|----------|
| **Source of truth** | Provider webhooks + your entitlements table |
| **Idempotency** | Store processed event IDs |
| **Dunning** | Failed payment → email + in-app banner (UDS warning status) |
| **Cancel** | Portal or clear in-app path; confirm state |
| **Trials** | Explicit end date in UI |
| **Proration** | Prefer vendor billing logic over hand-rolled |
| **Tests** | CLI listen / test clocks (Stripe) for upgrade/downgrade |

---

## Decision tree

```text
Physical retail / POS core?
  → Square (or Adyen enterprise retail)

Enterprise multi-acquiring / global unified commerce team?
  → Adyen

Need marketplace split pay / platforms?
  → Stripe Connect ⭐
  → (not MoR)

Want MoR (tax/VAT handled for digital software) and less finance ops?
  → Paddle ⭐ mature
  → Polar ⭐ dev/indie
  → Lemon Squeezy for storefront-heavy digital

Full control SaaS subscriptions, portals, metered, TS ecosystem?
  → Stripe Billing ⭐

Billing complexity (quotes, CPQ, heavy B2B) exceeds Stripe Billing?
  → Chargebee or Recurly **on top of** a gateway — one billing brain

Customers demand PayPal wallet?
  → Add PayPal as method (prefer via existing primary where possible)

Crypto enthusiasts only niche?
  → Optional secondary rail — never sole MVP

Tempted to integrate 3 processors “for conversion”?
  → No — one primary + optional wallet method max
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Stripe Checkout + Billing + Customer Portal; Stripe Tax when selling in many jurisdictions |
| **Domain** | Stack |
| **Why** | Best DX, subscriptions, webhooks ecosystem; full control for SaaS entitlements |
| **Rejected** | MoR day one — we need Connect-ready control and custom entitlement logic |
| **Debt risk** | Med — tax/filings ownership; mitigate with Stripe Tax + accountant |
| **Source** | docs/research/top-payments-2026.md |
```

**MoR alternative decision:**

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Paddle (or Polar for devtools) as MoR |
| **Domain** | Stack |
| **Why** | Global digital sales without building tax ops as a solo team |
| **Rejected** | Raw Stripe Tax DIY for 30 countries — ops debt |
| **Debt risk** | Low–Med — MoR policy/fee lock-in accepted |
| **Source** | docs/research/top-payments-2026.md |
```

---

## Recommended stacks with UDS

| Product shape | Payments stack |
|---------------|----------------|
| **Standard SaaS (default)** | **Stripe** Checkout/Elements + Billing + Portal |
| **Indie global digital** | **Paddle** or **Polar** or **Lemon Squeezy** |
| **Marketplace** | **Stripe Connect** |
| **Retail + online** | **Square** or Adyen |
| **Enterprise complex catalog** | Chargebee/Recurly + Stripe/Adyen |
| **Mobile IAP** | App Store / Play billing (separate rules) + web Stripe for desktop |
| **UDS UI** | Hosted Checkout when possible; else Payment Element + UDS form chrome |

**Checkout UX (UDS):**

| Do | Don’t |
|----|-------|
| Card/surface elevation for forms | Transparent washed inputs on canvas |
| Clear plan comparison table | Hidden renewals |
| Failed payment = danger status + icon + label | Red text only |
| Loading on confirm | Double-charge button spam |
| Accessible Stripe Elements theme | Ignoring focus rings inside iframes |

---

## Fees, tax, and finance (non-legal summary)

| Topic | Guidance |
|-------|----------|
| **Fees** | Compare **effective** take rate (MoR higher sticker, includes tax ops) vs processor + your accountant time |
| **Tax** | Processor ≠ free tax compliance; MoR shifts much of digital tax ops |
| **Invoices** | B2B may need custom fields, VAT IDs — test before launch |
| **Refunds** | Define policy in UI; implement via API; webhook-adjust entitlements |
| **Accounting** | Export/payout reconciliation monthly from day one |
| **Legal** | This research is **not** legal/tax advice — confirm with qualified pros |

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **One primary money rail** | Stripe *or* MoR core — not both for same SKU casually |
| **Webhooks grant access** | Not client-only success pages |
| **Idempotent handlers** | Retries are normal |
| **No dual billing brains** | Stripe Billing **or** Chargebee, not both unmanaged |
| **PCI** | Prefer Checkout/Elements; never store raw PAN |
| **Secrets** | Restricted keys server-side; webhook signing secrets verified |
| **Entitlements in your DB** | Product features read your records, not “call Stripe every render” without cache strategy |
| **Test mode discipline** | Separate keys; never test keys in prod |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Stripe for full-control SaaS | Custom card vault on day one |
| MoR when tax ops would kill the team | Assume Stripe auto-files all global taxes for you |
| Hosted Checkout for MVP speed | Build custom PCI surface without need |
| Idempotent webhook entitlements | Trust query params `?paid=1` |
| Customer Portal for self-serve billing | Only support-email cancel with no audit trail |
| One subscription source of truth | Stripe Billing + Chargebee + homegrown proration |
| Optional PayPal as method | Entirely separate recurring systems |
| Crypto as optional | Crypto-only launch for mainstream SaaS |

---

## References

- Stripe Billing, Tax, Connect, Checkout, and webhook best-practice docs  
- Paddle / Lemon Squeezy / Polar MoR positioning and fee/tax documentation  
- Chargebee vs Recurly vs Stripe Billing comparison guides 2025–2026  
- Adyen / Braintree enterprise gateway overviews  
- PayPal + Stripe dual-checkout architecture notes  
- SCA/3DS and PCI SAQ-A patterns for Elements/Checkout  
- Mobile IAP vs web payments policy primers (Apple/Google)  

**Last research pass:** 2026-07-17
