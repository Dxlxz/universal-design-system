# Anti-slop gallery (Bad vs Good)

**Purpose:** Text/markdown gallery of patterns UDS rejects — so agents and reviewers recognize slop before it merges.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Hard list:** [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  
**Taste:** [`agents/decisions/taste-and-feel.md`](../../agents/decisions/taste-and-feel.md) · visual SSOT: [`design-system.md`](./design-system.md)  
**Research:**  
- AI slop: [`docs/research/ai-slop-anti-patterns-2026.md`](../research/ai-slop-anti-patterns-2026.md)  
- Full-stack DS: [`docs/research/full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md)  
- Empty/loading/error: [`top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md)  
- Inspiration: [`top-design-inspiration-2026.md`](../research/top-design-inspiration-2026.md)  
- Index: [`docs/research/README.md`](../research/README.md)  
**Entry:** [`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md) · backend: [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md)

---

## How to use

1. Spot the **Bad** smell in a PR or generated UI (or API).  
2. Apply the **Good** replacement (tokens + facade + server truth).  
3. Tick the [PR anti-slop checklist](#pr-anti-slop-checklist) and [full-stack PR checklist](#full-stack-pr-checklist) before merge.  

This is not a pixel mock — it’s a **judgment aid**. The default is a neutral foundation: semantic tokens, one coherent scale, accessible states, and fixed status semantics. The current base configuration is **2 / 6 / 8**; authority-modern is an explicit reference persona, not a universal default.

---

## 1. Generic template chrome gradients

| | |
|--|--|
| **Bad** | Hero, CTA, or nav uses a default gradient, glow blobs, or “AI premium” mesh without a product brand/persona decision. |
| **Good** | Use a semantic brand surface by default. An intentional gradient needs a documented brand/persona role, accessible contrast, and must not carry status meaning. |

```tsx
// Bad
<button className="rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-xl">
  Get started
</button>

// Good
import { Button } from "@uds/react";
<Button variant="primary">Get started</Button>
```

---

## 2. Indigo default chrome (2026 AI tell)

| | |
|--|--|
| **Bad** | Tailwind **indigo** as the product brand: `bg-indigo-600`, `ring-indigo-500`, indigo badges everywhere because the generator’s training default is indigo. |
| **Good** | Brand via `--primary` / `--brand-*` theme packs. If brand *is* indigo, lock it in tokens once — don’t sprinkle utility indigo across features. |

```tsx
// Bad
<button className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg">
  Continue
</button>

// Good
import { Button } from "@uds/react";
<Button variant="primary">Continue</Button>
// primary resolves from semantic / brand tokens — not hard-coded indigo utilities
```

---

## 3. Emoji as status

| | |
|--|--|
| **Bad** | 🔴 🟢 ✅ ⚠️ as the only status signal in tables, badges, or alerts. |
| **Good** | **Icon + label + color** via status tokens / `Badge` / `Alert` / status icons from `@uds/react`. |

```tsx
// Bad
<span>🔴 Blocking</span>

// Good
import { Badge } from "@uds/react";
// icon + text; semantic status — not color alone
<Badge variant="danger">{/* status icon */} Blocking</Badge>
```

Canonical vocabulary: `danger | warning | success | neutral | info` (aliases: blocking→danger, clear→success, pending→info).

---

## 4. Inter-only (or Roboto-only) brand face

| | |
|--|--|
| **Bad** | Product identity = Inter/Roboto everywhere; no token; “default SaaS font” as brand. |
| **Good** | `font-family: var(--font-sans)` / `font-sans`; 0.1 system stack; later Geist/Plex (or real brand) via tokens — not a one-off Google Fonts link in a random layout. |

```css
/* Bad */
body { font-family: Inter, system-ui, sans-serif; }

/* Good */
body {
  font-family: var(--font-sans);
  color: var(--foreground);
  background: var(--background);
}
```

Research: [`top-fonts-2026.md`](../research/top-fonts-2026.md).

---

## 5. Glassmorphism spam

| | |
|--|--|
| **Bad** | Sticky nav and every card: `backdrop-blur-md bg-white/30`, frosted stack noise, low contrast text on blur. |
| **Good** | Solid header / `border-b` chrome; cards = **border + card surface**; blur only for rare elevated overlays if contrast still passes. |

```tsx
// Bad
<header className="sticky top-0 bg-white/40 backdrop-blur-xl">…

// Good
<header className="sticky top-0 border-b border-border bg-background">…
```

---

## 6. Documented radius scale / ad-hoc rounding

| | |
|--|--|
| **Bad** | `rounded-2xl`, `rounded-[13px]`, pill everything without a product/persona decision. |
| **Good** | Use semantic `--radius-sm/md/lg` tokens from the current base **2 / 6 / 8** or a documented persona import. Concentric: `inner ≈ outer − gap`. |

---

## 7. Shadow-on-everything elevation

| | |
|--|--|
| **Bad** | `shadow-lg` / `shadow-xl` on every card, list row, and input. |
| **Good** | 1px **border** panels; named elevations on floating layers (menus, dialogs) only. |

---

## 8. Glow orbs / mesh “AI atmosphere”

| | |
|--|--|
| **Bad** | Fixed blur orbs (`bg-purple-500/40 blur-3xl`), radial mesh, or soft light blobs under every hero and pricing card. |
| **Good** | Flat canvas + card surfaces; optional restrained brand accent on **one** focal surface. Charts may use series color — not full-page glow. |

```tsx
// Bad
<div className="relative">
  <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-500/40 blur-3xl" />
  <div className="absolute top-40 right-10 h-64 w-64 rounded-full bg-fuchsia-400/30 blur-3xl" />
  {/* content drowning in glow */}
</div>

// Good
<main className="bg-background text-foreground">
  <section className="border-b border-border bg-card px-6 py-12">
    {/* hierarchy from type + spacing, not atmosphere orbs */}
  </section>
</main>
```

---

## 9. Hero + 3 feature cards

| | |
|--|--|
| **Bad** | Full-bleed vague hero + exactly three equal icon cards (“Fast / Secure / Scalable”) as the entire product story. Classic 2024–2026 generator layout. |
| **Good** | Real product hierarchy: primary task, concrete proof, one CTA. Features earn space with specificity — not a mandatory lucide trio. |

```tsx
// Bad — layout as design substitute
<section>Hero: “Unlock the future of work”</section>
<div className="grid grid-cols-3">
  <Card icon={Zap}>Fast</Card>
  <Card icon={Shield}>Secure</Card>
  <Card icon={Sparkles}>AI-powered</Card>
</div>

// Good — structure follows product intent
<section>
  <Heading>Invoice approval queue</Heading>
  <Text>12 invoices need review before Friday close.</Text>
  <Button>Review queue</Button>
</section>
{/* optional: one proof block or metrics — not three generic pillars */}
```

Also see section 12 (three identical icon cards as “design”).

---

## 10. Vague SaaS copy

| | |
|--|--|
| **Bad** | “Seamless collaboration”, “Powerful insights”, “Transform your business”, “Everything you need in one place”. |
| **Good** | Named objects, outcomes, constraints: who does what, by when, with what risk. |

```tsx
// Bad
<Heading>Unlock powerful insights</Heading>
<Text>Our platform helps teams collaborate seamlessly.</Text>
<Button>Get started</Button>

// Good
<Heading>Ship release notes without the scramble</Heading>
<Text>Draft from merged PRs, assign reviewers, publish to the customer portal.</Text>
<Button>Create release draft</Button>
```

Content decisions: [`agents/decisions/content.md`](../../agents/decisions/content.md).

---

## 11. Card-in-card (cardocalypse)

| | |
|--|--|
| **Bad** | Page is a card; section is a card; each field group is a card; each row is a card — nested borders and double radii everywhere. |
| **Good** | Canvas background; **one** elevated panel per major region; divide with spacing, borders, or headings — not endless nesting. Concentric radius only when a true nested surface exists. |

```tsx
// Bad
<div className="rounded-2xl border p-6 shadow-lg">
  <div className="rounded-xl border p-4 shadow-md">
    <div className="rounded-lg border p-3">
      <Input />
    </div>
  </div>
</div>

// Good
<main className="bg-background p-6">
  <section className="rounded-md border border-border bg-card p-6">
    <Heading level={2}>Account</Heading>
    <div className="mt-4 space-y-4"> {/* fields on card surface — no extra cards */}
      <Input label="Display name" />
    </div>
  </section>
</main>
```

---

## 12. Badge spam

| | |
|--|--|
| **Bad** | “New”, “Beta”, “Pro”, “AI”, and status chips on every heading, nav item, and table cell. |
| **Good** | Badges only when they change a decision (status, access, severity). Marketing chips: rare and intentional. |

---

## 13. Missing empty / loading / error states

| | |
|--|--|
| **Bad** | Happy path only — blank white main, spinner forever, or “Something went wrong” with no next step. |
| **Good** | Every async list/table/detail: **Skeleton** (prefer over spinner-only) + **EmptyState** (what + next action) + **Error** (what failed + remediation). |

```tsx
// Bad
{data.map(…)} // data undefined → crash or empty void

// Good
if (isLoading) return <Skeleton … />;
if (isError) return <Alert>…what / why / next…</Alert>;
if (!items.length) return <EmptyState title="…" action={<Button>…</Button>} />;
return <List items={items} />;
```

Research: [`top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md) · content: [`agents/decisions/content.md`](../../agents/decisions/content.md) · UX: [`agents/decisions/ux.md`](../../agents/decisions/ux.md).

---

## 14. “Something went wrong” (dead-end error)

| | |
|--|--|
| **Bad** | Generic toast or full-page: “Something went wrong.” / “Error.” No code, no request id, no retry, no support path. |
| **Good** | What failed + why (user-safe) + next action; stable `error.code` from API; optional `requestId` for support. |

```tsx
// Bad
<Alert>Something went wrong</Alert>

// Good
<Alert variant="danger">
  Couldn’t save invoice INV-204. The server rejected the tax rate.
  <Button variant="secondary">Edit tax rate</Button>
  <Button variant="ghost">Retry</Button>
  {/* requestId for support if available */}
</Alert>
```

API shape (server):

```json
{
  "error": {
    "code": "TAX_RATE_INVALID",
    "message": "Tax rate must be between 0 and 100.",
    "requestId": "req_abc123"
  }
}
```

---

## 15. Color-only status

| | |
|--|--|
| **Bad** | Green/red dots or left border alone convey state. |
| **Good** | Icon + text label + semantic color (WCAG doesn’t rely on hue alone). |

---

## 16. Decorative `animate-pulse` on whole sections

| | |
|--|--|
| **Bad** | Pricing cards or feature grids permanently pulsing “for life.” |
| **Good** | Skeleton **only while loading real content**; respect `prefers-reduced-motion`. |

---

## 17. Three identical icon feature cards as “design”

| | |
|--|--|
| **Bad** | Generic lucide trio + lorem “Fast / Secure / Scalable” as the whole marketing block with no hierarchy. |
| **Good** | Real product hierarchy, concrete copy, one clear primary action; inspiration filtered through taste defaults ([`top-design-inspiration-2026.md`](../research/top-design-inspiration-2026.md)). |

---

## 18. Dual kit / second UI kit

| | |
|--|--|
| **Bad** | MUI + UDS, or shadcn/raw Radix imports in feature screens beside `@uds/react`. Two button languages, two modal stacks. |
| **Good** | Facade only: `@uds/react` or local re-exports of UDS. One primitive source. |

```tsx
// Bad
import Button from "@mui/material/Button";
import * as Dialog from "@radix-ui/react-dialog";
import { Button as UdsButton } from "@uds/react"; // dual kit

// Good
import { Button, Dialog } from "@uds/react";
```

---

## 19. Hardcoded paint in features

| | |
|--|--|
| **Bad** | `oklch(…)` / `#0f172a` in component files; restyling `--status-danger` to brand pink. |
| **Good** | Semantic vars / TW theme tokens; brand packs touch `--brand-*` / `--brand-h` only. |

---

## 20. Form fields washed into canvas

| | |
|--|--|
| **Bad** | Transparent inputs on `background` — low affordance. |
| **Good** | Elevated **card** surface for fills (`bg-card` / kit input styles). |

---

## 21. Motion on safety / validation

| | |
|--|--|
| **Bad** | Blocking verdict or field error eases over 300ms. |
| **Good** | Safety/validation = **0ms**; chrome ≤150ms; popover 200ms; overlay 300ms. |

---

## 22. Full-stack: API returns UI / HTML chrome

| | |
|--|--|
| **Bad** | JSON includes `html`, `className`, `component: "PurpleHero"`, or CSS maps so the server becomes a second design system. |
| **Good** | Stable data + intent flags; client chooses UDS components. |

```ts
// Bad — API owns chrome
{
  "layout": "hero-3-cards",
  "classes": { "cta": "bg-indigo-600 rounded-2xl" },
  "html": "<div class='glow'>…</div>"
}

// Good — API owns facts
{
  "invoiceId": "INV-204",
  "status": "warning",
  "amountCents": 129900,
  "currency": "USD",
  "actions": ["approve", "request_changes"]
}
// UI maps status → Badge/Alert; actions → Buttons via UDS
```

Research: [`full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md) · backend: [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md).

---

## 23. Agent option-list spam

| | |
|--|--|
| **Bad** | Agent dumps five equal libraries (“you could use X, Y, Z, or W…”) with no pick, no debt, no Decision block. |
| **Good** | Open cheatsheet / decision table → pick **Default (⭐)** → emit Decision block → implement. |

```markdown
<!-- Bad -->
Options for tables:
1. TanStack Table
2. AG Grid
3. MUI DataGrid
4. Handsontable
5. Build your own
Which do you prefer?

<!-- Good -->
### Decision
| Field | Value |
|-------|--------|
| **Pick** | TanStack Table |
| **Domain** | Stack |
| **Why** | Headless, fits UDS facade, default in tech-stack table |
| **Rejected** | AG Grid — license + dual visual system risk |
| **Debt risk** | Low — wrap cells with UDS primitives |
| **Source table** | `agents/decisions/tech-stack.md` § data tables |
```

Protocol: [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) · playbook: [`docs/research/agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md).

---

## Quick reference table

| Slop | Replace with |
|------|----------------|
| Purple/pink chrome gradients | Flat primary / brand |
| Indigo default chrome | Semantic `--primary` / brand packs |
| Glow orbs / mesh atmosphere | Flat surfaces + sparse accent |
| Hero + 3 generic cards | Product hierarchy + concrete CTA |
| Vague SaaS copy | Specific outcomes and verbs |
| Cardocalypse / card-in-card | Canvas + sparse panels |
| Badge spam | Decision-critical badges only |
| Emoji status | Icon + label + color |
| Inter-only brand | `--font-sans` token stack |
| Glass nav spam | Solid + border chrome |
| `rounded-2xl` default | Semantic radius tokens from base or documented persona |
| Shadow-every-card | Borders + selective elevation |
| Happy-path-only | Skeleton + empty + error |
| “Something went wrong” alone | What + why + next (+ code/id) |
| Color-only status | Icon + label + color |
| Pulse decoration | Loading skeletons only |
| Dual kits / raw Radix in features | `@uds/react` facade |
| Hex in features | Semantic tokens |
| Canvas-wash inputs | Card surface fills |
| Animated blocking states | Instant feedback |
| HTML/CSS in JSON chrome | Stable JSON DTOs |
| Dual ORM / dual jobs | One system each |
| UI-only authz / client secrets | Server truth + server secrets |
| Agent option laundry lists | Decision block + ⭐ default |

---

## PR anti-slop checklist

Reviewer (or agent self-check) before UI merge:

### Visual

- [ ] No purple/pink/violet **chrome** gradients on CTAs, nav, heroes  
- [ ] No **indigo utility** brand spray (unless brand pack is indigo and tokens own it)  
- [ ] No glow orbs / mesh blobs as default atmosphere  
- [ ] No glassmorphism as default sticky chrome  
- [ ] No `rounded-2xl` / magic radius unless a documented persona owns the token override
- [ ] No heavy shadow stack on static cards  
- [ ] No card-in-cardocalypse (unnecessary nested cards)  
- [ ] No badge spam on every heading/row  
- [ ] No hero+3 generic icon cards as the whole design  
- [ ] Fonts go through `--font-sans` / `--font-mono` (not Inter-only brand claim)  
- [ ] Status never emoji-only or color-only  

### Architecture

- [ ] No new raw `@radix-ui/*` / MUI / Chakra / Ant / HeroUI in **features**  
- [ ] No second token system or hardcoded hex/OKLCH in product components  
- [ ] Status tokens not used as brand fashion  

### UX completeness

- [ ] Empty state: what happened + one next action  
- [ ] Loading: skeleton preferred  
- [ ] Error: what + why + next (not only “Something went wrong”)  

### Motion & a11y

- [ ] Safety/validation not animated  
- [ ] `prefers-reduced-motion` honored  
- [ ] Focus-visible rings present  

### Copy

- [ ] Buttons say the outcome (“Save changes”) not vague “OK” spam without context  
- [ ] No vague SaaS filler as shippable copy  
- [ ] Errors are actionable  

### Agent process

- [ ] Non-trivial stack/UI pick has a **Decision** block  
- [ ] No equal-weight option spam in the PR description  

If any box fails → **request changes**. Full ban table: [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md). UI PR list: [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md).

---

## Full-stack PR checklist

Use when the change includes API, auth, jobs, data, or secrets (FE+BE or BE-only). Align with [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) and [`full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md).

### Contract & presentation

- [ ] API returns **JSON data / intent**, not HTML, CSS class maps, or component trees as chrome  
- [ ] Client maps DTO → UDS components (one design system)  
- [ ] Errors use stable `{ error: { code, message, details?, requestId } }` and honest HTTP status  
- [ ] No stack traces / raw ORM messages to clients  

### Authz & tenancy

- [ ] **Server** enforces authz; UI hide/disable is UX only  
- [ ] No trust of `orgId` / role from body without membership  
- [ ] Tenant isolation verified for multi-tenant paths  

### Data & jobs

- [ ] **One ORM** for the product DB (no Drizzle + Prisma dual)  
- [ ] **One job system** for the same workload class  
- [ ] List endpoints paginated (cursor default) with hard limits  
- [ ] Money / email / webhooks: verify, idempotent, not fire-and-forget-only  

### Secrets & config

- [ ] No secrets in client bundles or `NEXT_PUBLIC_*` secret misuse  
- [ ] Secrets via platform / Doppler / Infisical / server env only  

### Agent / process

- [ ] Stack picks cite cheatsheet + Decision block  
- [ ] No dual client stacks (e.g. Apollo + tRPC) without an explicit plan  

If any box fails → **request changes**. Backend tips: [`docs/backend/tips-and-tricks.md`](../backend/tips-and-tricks.md).

---

## Related

| Doc | Why |
|-----|-----|
| [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) | Hard reject tables |
| [`agents/RULES.md`](../../agents/RULES.md) | Non-negotiable quick list |
| [`agents/decisions/taste-and-feel.md`](../../agents/decisions/taste-and-feel.md) | Persona defaults |
| [`agents/decisions/ui.md`](../../agents/decisions/ui.md) | UI decision tables |
| [`agents/decisions/content.md`](../../agents/decisions/content.md) | Copy rules |
| [`component-do-dont-template.md`](./component-do-dont-template.md) | Per-component Do/Don't |
| [`frontend-decisions.md`](./frontend-decisions.md) | Stack + anti-slop summary |
| [`docs/research/ai-slop-anti-patterns-2026.md`](../research/ai-slop-anti-patterns-2026.md) | AI slop research |
| [`docs/research/full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md) | Full-stack DS research |
| [`docs/research/top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md) | Async state patterns |
| [`docs/research/top-design-inspiration-2026.md`](../research/top-design-inspiration-2026.md) | Inspiration with filters |
| [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) | Backend defaults + rejects |
| [`docs/guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) | Naming · dual dialects · silent renames |
| [`docs/research/top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md) | Standardization / normalization research |
