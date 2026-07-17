# Top email HTML tooling (2026 research)

**Purpose:** Choose how to build transactional and marketing emails that stay on-brand with UDS tokens **without** assuming browser CSS (no Tailwind-in-gmail fantasy without a compile step).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Email is a **separate renderer** from `@uds/react` web UI. Share **brand tokens** (color, type, logo) via export; do **not** mount Radix or desktop CSS kit inside email. Status still needs **text + symbol**, not color alone.  
**Companions:** [`top-color-tools-2026.md`](./top-color-tools-2026.md) · [`top-media-tools-2026.md`](./top-media-tools-2026.md) · [`docs/design/token-rules.md`](../design/token-rules.md)

Sources: React Email docs; MJML; Maizzle; Cerberus email framework; Litmus / Email on Acid testing; Resend templates; Tailwind-to-email pipelines 2025–2026; Can I email; email client CSS support matrices.

---

## Reality check (email ≠ web)

| Web (UDS app) | Email |
|---------------|--------|
| Modern CSS, variables, Tailwind v4 | Tables, inline CSS, subset support |
| `@uds/react` + Radix | Static HTML (or React→HTML compile) |
| Client-side interactivity | Mostly links + basic forms (rare) |
| OKLCH everywhere | Often fallback hex for older clients |
| Dark mode tokens class | `@media (prefers-color-scheme)` partial |

**Rule:** Treat email as a **compiled artifact** with its own stack. Token **values** can align; **components** do not.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One email framework** | Dual MJML + React Email templates = drift |
| **Test major clients** | Gmail, Apple Mail, Outlook (Word engine) still break layouts |
| **Inline CSS for production** | Many clients strip `<style>` partially |
| **System or web-safe fonts first** | Custom fonts often fail silently |
| **Plain-text multipart** | Accessibility + deliverability |
| **No essential info in images alone** | Alt text; many clients block images |
| **Semantic brand colors as hex fallbacks** | Export from tokens; don’t freestyle per campaign |
| **Auth/security emails plain & clear** | Anti-phish patterns; no mystery gradients |

---

## Top tools & approaches

| # | Tool / approach | Type | Best for | UDS stance |
|---|-----------------|------|----------|------------|
| **1** | **[React Email](https://react.email)** | React → HTML | TS monorepos, Resend, componentized transactional | ⭐ **Default for TS/React orgs** |
| **2** | **[MJML](https://mjml.io)** | XML-like responsive framework | Teams wanting battle-tested email abstractions | ⭐ Strong non-React / marketing ops |
| **3** | **[Maizzle](https://maizzle.com)** | Tailwind → email HTML | Utility authors who accept email compile pipeline | ⭐ If Tailwind mental model required |
| **4** | **[Cerberus](https://github.com/TedGoas/Cerberus)** | Battle-tested HTML patterns | Lightweight, few dependencies, Outlook-aware | ⭐ Lean / custom HTML base |
| **5** | **Email on Acid** / **[Litmus](https://www.litmus.com)** | Client testing platforms | Previews across Outlook/Gmail/mobile | ⭐ **Required before big sends** |
| **6** | **[Resend](https://resend.com)** templates + React Email | Delivery + template DX | Transactional email API for modern apps | ⭐ Send path with React Email |
| **7** | **Tailwind email approaches** (Maizzle, Tw+inline plugins) | Utility CSS compile | Teams standardized on TW syntax | Use **one** compiler; not raw TW in send |
| **8** | **Can I email** + client CSS guides | Support matrix | Knowing what CSS is safe | ⭐ Reference always |
| **9** | **Plain HTML + tables** (hand) | Minimal | Tiny transactional set, full control | OK if ≤ few templates |
| **10** | **ESP builders** (Mailchimp, Customer.io, etc.) | Drag-drop | Marketing calendars owned by non-eng | Isolate from transactional code path |

**Honorable:** MSO conditional comments patterns, Foundation for Emails (legacy), HEML (historical), Stripo, Beefree, Postmark templates, SendGrid dynamic templates, Nodemailer, AWS SES, Parcel for email builds, `juice` (inliner), `@react-email/components`.

---

## Comparison matrix

| Tool | Language | Learning | Outlook resilience | Design-system fit | Debt |
|------|----------|----------|--------------------|-------------------|------|
| **React Email** | React/TS | Low for React teams | Good with components | Map tokens → theme | Low–Med |
| **MJML** | MJML XML | Low–Med | Strong (compiles carefully) | Partial (custom CSS) | Low |
| **Maizzle** | HTML + Tailwind | Med | Good if tested | TW scale mapping | Med |
| **Cerberus** | HTML | Med (email HTML skill) | **Excellent** heritage | Manual token paste | Low |
| **Litmus / EoA** | SaaS test | Low | N/A (tests all) | N/A | Low (cost) |
| **Resend + RE** | React + API | Low | Via RE | Good for product email | Low |
| **TW email compile** | TW | Med | Varies | Tempting dual system | Med–High if undisciplined |
| **Hand tables** | HTML | High skill | As good as author | Full control | Med (slow) |
| **ESP drag-drop** | GUI | Low | Varies | Brand drift risk | High vs code templates |

---

## Deep dives

### 1. React Email ⭐ default for modern TS apps

| | |
|--|--|
| **What** | React components that render email-safe HTML |
| **Pros** | Composable, type-checkable, preview server, pairs with Resend |
| **Cons** | Still email constraints; not full web CSS; need client tests |
| **Choose when** | App already React/TS; transactional email is product-owned |
| **UDS mapping** | Shared `emailTheme` from brand hex/OKLCH→sRGB export; **no** `@uds/react` imports |

```tsx
// Pattern: email package depends on token *values*, not @uds/react
const brand = { primary: "#…", fg: "#…", bg: "#…" }; // exported from tokens build
```

---

### 2. MJML ⭐ resilient abstraction

| | |
|--|--|
| **Pros** | Responsive abstractions; huge ecosystem; compiles to table HTML |
| **Cons** | Another DSL; React shops may prefer React Email |
| **Choose when** | Marketing ops + eng share MJML; or non-React backend |
| **Debt** | Low if MJML is the only email DSL |

---

### 3. Maizzle ⭐ Tailwind-for-email

| | |
|--|--|
| **What** | Framework to build emails with Tailwind-like utilities + transforms |
| **Pros** | Familiar utilities; build pipeline for inlining/purging |
| **Cons** | Easy to assume web-like CSS support; must test |
| **Choose when** | Team insists on TW syntax for email authors |
| **UDS** | Configure colors from exported brand tokens — don’t invent second palette |

---

### 4. Cerberus ⭐ lean HTML patterns

| | |
|--|--|
| **What** | Ted Goas’s responsive email patterns (fluid, hybrid, etc.) |
| **Pros** | Educational, Outlook-aware, minimal tooling |
| **Cons** | You own more HTML; fewer “components” out of the box |
| **Choose when** | Few templates; want maximum transparency |
| **Pair** | Litmus/EoA + careful token hex |

---

### 5. Email on Acid / Litmus ⭐ testing gates

| | |
|--|--|
| **Pros** | Screenshots across clients; spam checks (vendor-dependent); regression |
| **Cons** | Paid; still need logical content review |
| **UDS rule** | Gate **marketing blasts** and **auth email redesigns** on multi-client proof |
| **Minimum free path** | Send tests to Gmail + Outlook.com + Apple Mail devices; expand with SaaS when volume grows |

---

### 6. Resend templates ⭐ delivery + DX

| | |
|--|--|
| **Pros** | Modern API, React Email first-class, good DX, deliverability focus |
| **Cons** | Vendor for sending; templates still need client QA |
| **Choose when** | Transactional email for SaaS (magic links, invoices, invites) |
| **UDS** | Product chrome in app remains `@uds/react`; email HTML separate package |

---

### 7. Tailwind email approaches (category)

| Approach | Notes |
|----------|-------|
| **Maizzle** | Full framework path |
| **TW + postcss-inline / juice** | DIY — higher maintenance |
| **react-email with TW** | Possible via tooling; verify support |

**Rule:** Tailwind in email is a **source syntax**, not runtime in the client. Compile → inline → test.

---

### 8. Can I email + support matrices

| | |
|--|--|
| **Use** | Before using grid, gap, oklch(), variables, web fonts |
| **UDS note** | Prefer sRGB hex in email; keep OKLCH in web tokens |

---

### 9. Hand HTML tables

| | |
|--|--|
| **When** | 1–3 simple transactional templates |
| **Risk** | Copy-paste forks; no design system |
| **Mitigation** | Single `packages/email` with partials |

---

### 10. ESP visual builders

| | |
|--|--|
| **When** | Marketing team owns campaigns weekly |
| **Risk** | Brand drift, inaccessible markup, dual templates |
| **Mitigation** | Locked brand kit in ESP; transactional stays in code (React Email/MJML) |

---

## Token bridge: UDS → email

| Web token | Email practice |
|-----------|----------------|
| `--primary` | Hex/RGB primary in email theme object |
| `--background` / `--card` | Solid bg colors; avoid transparency |
| `--font-sans` | System stack in CSS `font-family` |
| `--radius-md` | Limited; many clients ignore radius — use sparingly |
| Status colors | Text labels (“Failed”, “Success”) + optional color |
| Motion | None / minimal; emails are static |

**Pipeline (recommended):**

```text
@uds/tokens (OKLCH SSOT)
  → build script exports email-safe sRGB hex JSON
  → packages/email theme imports JSON
  → React Email / MJML / Maizzle consume theme only
```

---

## Decision tree

```text
React/TS monorepo, product-owned transactional email?
  → React Email + Resend (or SES)
  → Export brand colors from UDS tokens
  → Test Gmail/Outlook/Apple before redesign ships

Non-React or marketing-heavy HTML team?
  → MJML (+ ESP or your sender)

Team lives in Tailwind utilities?
  → Maizzle (one compile pipeline)
  → Not raw Tailwind in ESP HTML

Only 2 password-reset style mails?
  → Cerberus or small React Email set
  → Avoid enterprise ESP complexity

Need proof across Outlook desktop?
  → Litmus or Email on Acid (or thorough device matrix)

Marketing calendar owned by non-eng?
  → ESP builder for campaigns
  → Keep auth/billing email in code templates

Tempted to import @uds/react into email?
  → No — separate package, shared tokens only
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | React Email + token hex export from @uds/tokens; Resend for send; Litmus/EoA for redesign QA |
| **Domain** | Stack |
| **Why** | Fits TS monorepo, keeps email decoupled from web facade, brand-aligned without dual kits |
| **Rejected** | MJML + React Email together — two template languages |
| **Debt risk** | Low–Med — mitigate with packages/email and client test checklist |
| **Source** | docs/research/top-email-html-2026.md |
```

---

## Recommended package layout

```text
packages/
  tokens/          # SSOT OKLCH
  email/           # React Email or MJML sources
    theme.json     # generated sRGB
    templates/     # Receipt, MagicLink, Invite…
  react/           # web UI only — do not import email
apps/
  web/             # sends via Resend/SES API using packages/email render
```

---

## Content & a11y checklist (every template)

| Check | Detail |
|-------|--------|
| **Subject + preheader** | Clear; not clickbait |
| **Plain-text part** | Always |
| **Hierarchy** | One H1-equivalent; real links |
| **Contrast** | AA-ish body text on bg (export tested pairs) |
| **Images** | Width fixed; alt; not sole CTA |
| **CTA** | Button + text link fallback |
| **Dark mode** | Spot-check Apple Mail / Gmail |
| **Localization** | Direction and length; don’t clip CTAs |
| **Security** | No misleading sender; code expiry clear |
| **UNsub** | Marketing only; transactional exempt rules still apply by law region |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One email stack (RE **or** MJML **or** Maizzle) | Three partial systems |
| Export brand from tokens | Eye-drop campaign-only hex forever |
| Multi-client test major templates | Ship Outlook-breaking flex layouts |
| Plain-text multipart | HTML-only important mail |
| Table/inline reality | Assume CSS variables in all clients |
| Separate `packages/email` | Import `@uds/react` into emails |
| Text status labels | Color-only “success” bar |
| ESP for marketing, code for auth | Auth templates only in drag-drop |

---

## Anti-slop (email edition)

| Pattern | Why avoid |
|---------|-----------|
| Purple gradient hero headers | Slop + client rendering pain |
| Tiny gray legal as only unsubscribe | Compliance + UX |
| “Click here” links | Ambiguous for SR and humans |
| 800px image wordmarks without alt | Image-blocked = empty mail |
| Inter webfont dependency | Falls back unpredictably |

---

## References

- React Email documentation  
- MJML documentation  
- Maizzle documentation  
- Cerberus (Ted Goas)  
- Litmus · Email on Acid  
- Resend + React Email guides  
- Can I email  
- Email client CSS support matrices 2026  
- UDS token export patterns (`docs/design/token-rules.md`)  

**Last research pass:** 2026-07-17
