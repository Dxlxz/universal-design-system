# AI slop anti-patterns (2026 research)

**Purpose:** Document **AI slop** — vibe-coded / LLM-default UI and product debt — so UDS agents and humans recognize it, refuse it, and replace it with decisive defaults.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass:** 2026-07-17  
**UDS lock:** semantic token/facade contract; current base radius **2 / 6 / 8**; documented base or persona selection; named elevation; fixed status = **icon + label + color**; empty + loading + error on every async surface.
**Not this doc:** A catalog of cool libraries. Research here is **what to reject** and **what to ship instead**.

**Hard list:** [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  
**Gallery (bad vs good):** [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md)  
**Taste defaults:** [`agents/decisions/taste-and-feel.md`](../../agents/decisions/taste-and-feel.md)  
**Stack / anti-slop summary:** [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md)  
**FE tips:** [`docs/guides/tips-and-tricks.md`](../guides/tips-and-tricks.md)  
**Entry:** [`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md)

**Industry consensus (paraphrased, 2025–2026):** Design-system and frontend discourse (Impeccable and peer “stop the purple gradient” threads, vibe-coding postmortems, Tailwind-default fingerprint essays, landing-page template audits) converges on a small set of **LLM training priors**: indigo/violet chrome, Inter-only type, three feature cards, glass nav, mesh blobs, vague hero copy, happy-path-only screens. UDS treats that prior as **hostile default**, not inspiration.

---

## 1. Definition of AI slop

**AI slop** is UI, copy, or architecture that looks “finished” because it matches the statistical average of 2023–2026 generative demos — not because it solves a product task for a real user in a real brand.

| Attribute | Slop | Crafted product UI |
|-----------|------|--------------------|
| **Origin** | Model prior + template muscle memory | Task, brand, density, constraints |
| **Look** | Interchangeable SaaS landing / dashboard | Recognizable personality with locked tokens |
| **Completeness** | Happy path only | Empty · loading · error · permission · offline |
| **Status** | Color dots, emoji, vibes | Icon + label + semantic token |
| **Stack** | Whatever the prompt pulled last week | One facade, one token SSOT, one ORM story |
| **Debt** | High — re-theme, dual kits, a11y retrofit | Low — tokens + decisions already chose |

**Related terms (use precisely):**

| Term | Meaning |
|------|---------|
| **Vibe-coded** | Shipped from prompts without design SSOT, review, or state contracts |
| **LLM-default UI** | The unprompted look of “make me a modern SaaS app” |
| **Cardocalypse** | Grid of near-identical icon cards substituting for hierarchy |
| **Template fingerprint** | Visual DNA so common it advertises “generated,” not “branded” |
| **Full-stack slop** | Same prior applied to APIs, dual frameworks, MFE, error strings |

**What slop is not:**

- Using Tailwind, Radix under a facade, or a purple **data series** in a chart  
- Soft SaaS radius when the product **explicitly** imports that persona pack  
- Marketing motion on a **marketing** route (with reduced-motion respect)  
- A brand that is actually indigo — locked via theme tokens, not `#6366f1` in components  

**Rule:** If removing brand name makes the screen indistinguishable from ten other AI demos, it is slop.

---

## 2. Why LLMs produce it (training prior)

Models optimize for **plausible average**, not product taste.

| Pressure | Effect on output |
|----------|------------------|
| **Training mass** | Tailwind marketing sites, shadcn demos, Dribbble “AI SaaS,” Bootstrap-era card grids dominate the prior |
| **Safety of the mean** | Indigo `#6366f1`, Inter, `rounded-2xl`, soft shadows never “look wrong” in isolation — they look *familiar* |
| **Prompt under-specification** | “Modern, clean, premium” → purple gradients + glass + mesh without a single product constraint |
| **Completion bias** | Models fill structure (hero → badge → H1 → 3 cards → logos → footer) before content or states |
| **Demo culture** | Tutorials show the happy path; empty/error/a11y rarely appear in snippets the model regurgitates |
| **Token economy** | Short generations prefer emoji status, one-line errors (“Something went wrong”), badge spam |
| **Framework defaults** | Tailwind indigo palette, default font stacks, and starter kits reinforce the fingerprint |
| **Architecture fashion** | Blog posts push LangChain, MFE, dual ORMs as “best practice” without team-size constraints |

**Implication for UDS agents:** Do **not** ask the model for “modern SaaS UI.” Open taste + banned list + tokens first, then compose screens. Defaults must be **externalized** (this repo) or the model will re-emit 2024 demo chrome.

```text
Prompt alone          → training prior (slop)
Prompt + UDS SSOT     → authority-modern product UI
Prompt + soft-saas import (intentional) → allowed persona, still no purple chrome spam
```

---

## 3. Ranked tell-table

Rank = how strongly the tell signals AI/template origin **and** how often UDS should reject it.  
**Severity:** Critical = reject merge · High = almost always reject · Med = context · Low = smell, not automatic ban.

### 3.1 Visual

| Rank | Tell | Severity | ⭐ UDS response |
|------|------|----------|---------------|
| 1 | Generic, unbranded **chrome** gradients on CTA, nav, or hero (default violet/pink mesh) | **Critical** | Semantic brand surface; intentional brand/persona art must be documented and meet contrast requirements |
| 2 | Default Tailwind indigo `#6366f1` / `bg-indigo-600` as brand without theme decision | **Critical** | Brand via `--brand-*` / theme pack; semantic `primary` |
| 3 | Inter or Roboto as the **only** intentional brand face | **Critical** | `--font-sans` multi-face stack (0.1); brand/Geist/Plex later via tokens |
| 4 | Permanent dark/accent skin chosen without a product theme decision | **High** | Light-capable system; selected brand/persona with accessible contrast |
| 5 | `rounded-2xl` / `rounded-3xl` / magic radii everywhere | **Critical** | Semantic `--radius-*` tokens from the current base or a documented persona |
| 6 | Heavy `shadow-lg` / `shadow-xl` on every card | **High** | Named elevation tokens appropriate to the selected base/persona |
| 7 | Glassmorphism sticky nav (`backdrop-blur` + translucent) as default chrome | **High** | A documented accessible surface treatment; no unreviewed translucent default |
| 8 | Neon glows, mesh blobs, gradient orbs behind every section | **High** | Intentional hierarchy; isolate justified brand art to the relevant route |
| 9 | Side accent borders on **every** card (left bar rainbow) | **Med–High** | Use accent sparingly; status left-bar only with **icon + label** |
| 10 | Decorative permanent `animate-pulse` on pricing/feature blocks | **High** | Skeleton only while loading; honor reduced motion |

### 3.2 Layout

| Rank | Tell | Severity | ⭐ UDS default |
|------|------|----------|---------------|
| 1 | Centered hero + vague “Build the future” + single gradient CTA | **High** | Task-first wireframe; concrete value prop; real primary action |
| 2 | Pill **badge above H1** + **3-card feature grid** as the whole design | **High** | Hierarchy from product; cards earn their place |
| 3 | Three identical icon feature cards (“Fast / Secure / Scalable”) — **cardocalypse** | **Critical** | Concrete copy; asymmetric hierarchy; real screenshots or none |
| 4 | Logo cloud + testimonial carousel + pricing triad copy-pasted structure | **Med** | Keep only if content is real and layout serves conversion |
| 5 | Dashboard = 4 equal KPI cards + chart stub + table stub, no density choice | **Med** | Density decision (default/comfortable/compact); real empty states |
| 6 | Marketing layout leaked into signed-in app shell | **High** | Editorial persona ≠ console chrome |

### 3.3 Motion

| Rank | Tell | Severity | ⭐ UDS default |
|------|------|----------|---------------|
| 1 | Staggered fade-in on every table row / list item | **High** | Tiered motion; no scroll-jacking decoration |
| 2 | Animated safety / validation / blocking verdicts | **Critical** | **0ms** for safety/validation |
| 3 | Ignoring `prefers-reduced-motion` | **Critical** | Honor user preference (CSS + MotionConfig) |
| 4 | Page-load confetti / continuous blob morph | **High** | Marketing optional; never product chrome default |
| 5 | Motion durations all 300–500ms “for polish” | **Med** | Chrome ≤150ms · popover 200ms · overlay 300ms |

### 3.4 Copy

| Rank | Tell | Severity | ⭐ UDS default |
|------|------|----------|---------------|
| 1 | “Something went wrong” with no what / why / next | **Critical** | `{what}. {why}. {Do X.}` ⭐ |
| 2 | Vague heroes: “Build the future,” “Unlock potential,” “AI-powered everything” | **High** | Specific outcome for this product |
| 3 | **Powered by AI** badge spam on every surface | **High** | One honest capability statement where it earns trust — not chrome litter |
| 4 | Japanese-style **redundant UX writing** (label restated in helper restated in placeholder restated in tooltip) | **High** | One clear label; help only when non-obvious; no triple-say |
| 5 | Emoji as icons or status (🚀 ✨ 🔴 🟢) | **Critical** | Icon slots + StatusBadge; never emoji status |
| 6 | Buttons: “OK” / “Submit” / “Click here” | **Med–High** | Verb + object (“Save settings”) ⭐ |
| 7 | Empty state: blank void or illustration with no CTA | **Critical** | Explain + **one** primary next action |

### 3.5 Accessibility

| Rank | Tell | Severity | ⭐ UDS default |
|------|------|----------|---------------|
| 1 | Color-only status (green/red dots or bars alone) | **Critical** | Icon + label + color |
| 2 | Low-contrast text on glass / gradient / mesh | **Critical** | Solid surfaces; WCAG 2.2 AA |
| 3 | Missing focus-visible; mouse-only custom controls | **Critical** | Focus rings; keyboard paths |
| 4 | Spinner-only loading with no accessible name / busy region | **High** | Skeleton + named status |
| 5 | Decorative icons without `aria-hidden`; status without text | **High** | Text is the source of truth |
| 6 | Motion that cannot be disabled | **Critical** | Reduced-motion path |

### 3.6 Architecture (product code)

| Rank | Tell | Severity | ⭐ UDS default |
|------|------|----------|---------------|
| 1 | Raw `@radix-ui/*` / MUI / Ant / Chakra / HeroUI in feature screens | **Critical** | `@uds/react` or local UDS re-exports only |
| 2 | Second UI kit beside UDS for the same primitives | **Critical** | **One facade** |
| 3 | Hardcoded hex / OKLCH / `indigo-600` in features | **Critical** | Semantic tokens / TW theme bridge |
| 4 | Restyling `--status-*` for brand fashion | **Critical** | Brand packs touch `--brand-*` only |
| 5 | Happy-path-only screens (no empty/loading/error) | **Critical** | Trio mandatory on async surfaces |
| 6 | Form fills washed into canvas (transparent inputs) | **High** | Elevated **card** surface fills |
| 7 | Domain map/aviation chrome invented inside core packages | **High** | Product app or `extensions/` |

---

## 4. Full-stack slop

Slop is not only CSS. The same average-prior shows up in backend and platform choices agents invent without constraints.

| Tell | Why it’s debt | ⭐ UDS / companion default |
|------|---------------|---------------------------|
| **API returns HTML fragments** for “server-driven UI” without a contract | XSS surface; no typed client; dual render stories | JSON/API contracts + React/CSS facade; SDUI only with explicit schema research |
| **Dual UI kits** (MUI + shadcn + UDS “just this once”) | Inconsistent a11y, tokens, bundle, focus | One facade — ban dual kits |
| **Dual ORMs** (Prisma + Drizzle “for the new service”) | Two migration stories, two query styles | One ORM per product boundary — see backend research |
| **LangChain (or heavy agent framework) as default** for a simple CRUD + one LLM call | Framework gravity, version churn, opaque graphs | Thin SDK / direct provider client until complexity is proven |
| **Micro-frontends for one team / one deployable** | Distributed build, version, and design-system hell | ⭐ **Reject MFE by default** — monorepo packages first ([`top-micro-frontends-2026.md`](./top-micro-frontends-2026.md)) |
| **“Something went wrong”** as API and UI universal error | No remediation, no correlation id, no support path | Structured errors: code + safe message + correlation; UI maps to what/why/next |
| **Five state libraries** (Redux + Zustand + Context + signals + Query misused) | Cache bugs, prop soup | URL → local → Zustand; TanStack Query for server ⭐ |
| **Feature flags + env + remote config** without ownership | Undebuggable runtime | One flag system; document defaults |
| **“AI features” bolted with no empty/fail/rate-limit UX** | Demo magic, prod anger | Same trio + degraded modes as any async feature |
| **Copy-paste auth from a tutorial** (session + JWT + third cookie jar) | Security debt | One auth approach per app class — backend auth research |
| **Observability = `console.log`** | Cannot diagnose slop in prod | Structured logs + traces; user-visible correlation when safe |

**Rule:** Full-stack slop is **premature architecture + underspecified failure**. Prefer the decision tables: [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md), [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md), stack pick playbook.

```text
IF one team AND one deployable → modular monorepo, not MFE
IF one LLM call → provider SDK, not agent platform
IF one product UI → one facade, one token SSOT
IF error path exists → name it in API + UI (never silent or generic-only)
```

---

## 5. UDS countermeasures

How this monorepo makes the non-slop path the **easy** path.

| Layer | Mechanism | What it blocks |
|-------|-----------|----------------|
| **Tokens** (`@uds/tokens`) | OKLCH primitive → semantic SSOT; semantic radius aliases with a current 2/6/8 base; font stacks; status fixed | Hex soup, ad-hoc radius, Inter-only as “the system” |
| **CSS kit** (`@uds/css`) | Foundation, motion tiers, themes, `.uds-*` | Untracked chrome, motion free-for-all |
| **Tailwind bridge** (`@uds/tailwind`) | `@theme inline` → CSS variables | Utility colors as brand without semantics |
| **React facade** (`@uds/react`) | Radix + CVA behind one import surface | Raw kit sprawl in features |
| **Banned list** | [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) | Named rejects for PR bots and humans |
| **Anti-slop gallery** | [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md) | Bad/good judgment aid before merge |
| **Decisions** | [`agents/decisions/*`](../../agents/decisions/README.md) — ⭐ defaults, not option dumps | “Both are fine” paralysis → slop by average |
| **Taste** | Neutral foundation ⭐; documented personas when product context warrants | Persona mixing and undeclared template chrome |
| **Content** | Plain language; what/why/next | Vague hero + useless errors |
| **Conflict order** | Visual SSOT → frontend-decisions → runtime CSS → DESIGN.md | Research fashion cannot override tokens |
| **PR checklist** | [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) | Mechanical self-check |
| **ESLint import bans** | `@uds/eslint-config` (path bans) | Raw Radix/MUI in features (not full gradient AST — combine with human/gallery) |
| **Skills / AGENTS.md** | Screen build order + anti-slop recipe | Model freestyle |

### ⭐ Defaults to emit (do not re-litigate)

| Domain | Default |
|--------|---------|
| Persona | **Neutral foundation** until product context selects a documented persona |
| Radius | Semantic `--radius-*` tokens; current base **2 / 6 / 8** |
| Elevation | Named surface hierarchy; persona determines borders-first or softer elevation |
| Brand accent | Semantic primary from the documented brand |
| Status | **icon + label + color**; `danger \| warning \| success \| neutral \| info` |
| Fonts (0.1) | **`--font-sans` / `--font-mono`** token stacks |
| Motion | **0 / ≤150 / 200 / 300** ms tiers + reduced motion |
| Async UI | **Skeleton + empty + error** |
| Imports | **`@uds/react` or `.uds-*` only** in features |
| Errors (copy) | **What + why + next action** |

### Persona guardrail (not a loophole)

| Intent | Allowed | Still banned |
|--------|---------|--------------|
| Softer product or marketing feel | Import soft-saas persona CSS when selected | Untracked raw radius, emoji status, happy-path-only |
| Real brand indigo or violet | Theme pack sets `--brand-*` | Hardcoded `#6366f1` in components |
| Marketing hero art | Documented brand/persona route treatment | Same art as unreviewed app-shell default |

---

## 6. Agent build rules (before coding)

**Do not open the editor on UI until the following are decided.** Emit a Decision block when the protocol requires it.

### 6.1 Pre-flight (order is load-bearing)

```text
1. Taste / persona     → neutral foundation ⭐ until the brief selects a documented persona
2. Brand               → primary from theme pack or existing tokens — not indigo-by-default
3. Density             → default ⭐ | comfortable | compact (admin)
4. Surface contract    → background / card / primary / status roles
5. Screen job          → primary user task + one primary CTA
6. State matrix        → loading · empty · error · (permission/offline if relevant)
7. Facade inventory    → which @uds/react / .uds-* pieces; no raw kits
8. Banned scan         → BANNED-PATTERNS + gallery smells
9. Then wireframe → tokens → components → type → states → a11y → self-check
```

Matches [`AGENTS.md`](../../AGENTS.md) screen build order; this section adds the **taste/brand/density gate** agents skip when vibe-coding.

### 6.2 Hard agent rules

| # | Rule |
|---|------|
| A1 | **Never** start from “modern SaaS landing” scaffold in product apps |
| A2 | **Never** use emoji for status or as icon system |
| A3 | **Never** ship a list/table/query UI without empty + loading + error |
| A4 | **Never** import raw Radix/MUI/Ant/Chakra/HeroUI in features |
| A5 | **Never** hardcode paint or ad-hoc radius in feature components |
| A6 | **Never** animate safety/validation outcomes |
| A7 | **Never** dual-kit or dual-token systems “temporarily” |
| A8 | **Always** prefer Decision ⭐ over equal-weight option lists |
| A9 | **Always** write error/empty copy as product UI (specific verbs) |
| A10 | **Ask the user** only when protocol / agent-vs-human requires (legal, dual kits, breaking publish, new visual persona) |

### 6.3 Prompt hygiene (for agents generating UI)

| Avoid in prompts | Prefer |
|------------------|--------|
| “Make it look premium / AI-native / glassmorphic” | “Use semantic UDS tokens, named surfaces, and the selected base/persona scale” |
| “Use a modern purple gradient” | “Use the documented brand/persona treatment; no untracked chrome gradients” |
| “Add feature cards for Fast Secure Scalable” | “One hierarchy; concrete product capabilities” |
| “Add a Powered by AI badge” | “State the capability once in product language if true” |
| “Handle errors later” | “Skeleton, empty, error in the same change” |

---

## 7. Audit checklist for PRs

Reviewer or agent self-check. **Any Critical fail → request changes.**

### Visual

- [ ] No generic, unbranded chrome gradients on CTAs, nav, or heroes
- [ ] No Tailwind indigo / raw hex as undeclared brand  
- [ ] No Inter/Roboto-only brand claim; fonts via `--font-sans` / `--font-mono`  
- [ ] No glassmorphism as default sticky chrome  
- [ ] No `rounded-2xl` / magic radii unless a documented persona owns the token override
- [ ] No heavy shadow stack on static cards  
- [ ] No mesh/neon/glow blobs as product chrome  
- [ ] No side-accent-on-every-card decoration  
- [ ] Status never emoji-only or color-only  

### Layout & content

- [ ] Not badge-above-H1 + generic 3-card grid as the whole design  
- [ ] Feature content is specific, not “Fast / Secure / Scalable” lorem  
- [ ] No “Powered by AI” badge spam  
- [ ] No redundant triple-say labels (label = helper = placeholder)  
- [ ] Buttons: verb + object; errors: what + why + next  
- [ ] Hero/marketing copy is concrete if present  

### UX completeness

- [ ] Loading: layout-matching skeleton preferred  
- [ ] Empty: what happened + one next action  
- [ ] Error: what failed + remediation (not only “Something went wrong”)  
- [ ] Permission/filtered-empty distinguished when relevant  

### Motion & a11y

- [ ] Safety/validation not animated (0ms)  
- [ ] Motion tiers respected; no stagger-everything  
- [ ] `prefers-reduced-motion` honored  
- [ ] Focus-visible present; keyboard paths work  
- [ ] Contrast holds on real surfaces (not on blur/gradient)  

### Architecture

- [ ] Features import `@uds/react` or `.uds-*` only  
- [ ] No second UI kit / raw primitives  
- [ ] No hardcoded hex/OKLCH in product components  
- [ ] Status tokens not used as brand fashion  
- [ ] Form fills use card surface, not canvas wash  
- [ ] No domain chrome invented in core packages  

### Full-stack (when PR touches API/platform)

- [ ] API errors structured; UI can show remediation  
- [ ] No new dual ORM / dual kit / MFE without explicit decision + debt note  
- [ ] No LangChain-or-equivalent default without complexity justification  

**Canonical short list:** [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) · **gallery checklist:** [`anti-slop-gallery.md`](../design/anti-slop-gallery.md#pr-anti-slop-checklist) · **bans:** [`BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md).

---

## 8. Scoring idea (vibe score) — optional CI later

A future **optional** CI signal — not a 0.1 gate. Goal: fail or warn when the fingerprint of slop accumulates.

### 8.1 Principles

| Principle | Detail |
|-----------|--------|
| **Hints, not sole truth** | String scans cannot understand intentional brand indigo |
| **Weighted** | Chrome gradients > optional marketing patterns |
| **Allowlisted personas** | soft-saas import paths reduce radius penalties |
| **Human override** | Documented Decision block can waive with debt note |
| **No false precision** | Report band (A–F) + top hits, not fake 0–100 science |

### 8.2 Suggested signal inventory (v1 sketch)

| Signal | Example match | Weight |
|--------|---------------|--------|
| Chrome gradient utilities | `from-violet-`, `from-purple-`, `to-fuchsia-`, `to-indigo-` on UI paths | **Critical** |
| Magic radius | `rounded-2xl`, `rounded-3xl`, `rounded-[` | **High** (warn if soft-saas not imported) |
| Heavy shadow spam | `shadow-xl` / `shadow-2xl` count per file | **Med–High** |
| Glass nav | `backdrop-blur` + sticky header patterns | **Med** |
| Inter-only | `font-family:\s*Inter` / Google fonts Inter as sole face | **High** |
| Indigo brand raw | `#6366f1`, `bg-indigo-600` in features | **High** |
| Emoji status | 🔴🟢✅⚠️ in TSX/Vue templates | **Critical** |
| Generic error | `"Something went wrong"` without adjacent remediation | **High** |
| Powered-by-AI spam | `Powered by AI` count > 1 per route | **Med** |
| Raw kit imports | `from '@radix-ui/` / `@mui/` in `features/` | **Critical** |
| Happy-path smell | `useQuery` UI without empty/error branches (heuristic AST) | **High** (harder) |

### 8.3 Sketch formula

```text
vibe_penalty = Σ (weight_i × count_i × path_factor)

path_factor:
  features/app screens = 1.0
  marketing routes     = 0.5  (still flag chrome gradients)
  stories/docs         = 0.25
  theme packs          = 0 for brand tokens; 1.0 if status mutated

band:
  0–2   A  clean
  3–6   B  review smells
  7–12  C  likely slop — request changes
  13+   F  reject (Critical hit always floors at C or F)
```

### 8.4 Implementation notes (later)

| Approach | Role |
|----------|------|
| `rg` / CI grep job | Fast Critical string bans (already gestured in DESIGN.md) |
| ESLint custom rules | Import bans (exists); expand carefully |
| Optional `uds-vibe` CLI | Report markdown for PR comments |
| Visual regression | Catch radius/shadow drift Storybook — not vibe copy |

**Do not** block releases on vibe score until false-positive rate is measured. Until then: **banned list + PR checklist + gallery** are the gate.

---

## 9. Links (canon map)

| Doc | Role |
|-----|------|
| [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) | Hard ban table — reject criteria |
| [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md) | Bad vs good examples + PR anti-slop checklist |
| [`agents/decisions/taste-and-feel.md`](../../agents/decisions/taste-and-feel.md) | Persona, density, elevation, accent ⭐ defaults |
| [`docs/guides/tips-and-tricks.md`](../guides/tips-and-tricks.md) | Agent workflow, install order, Decision block paste |
| [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md) | Stack matrix + anti-slop summary |
| [`docs/design/design-system.md`](../design/design-system.md) | Visual SSOT (tokens, radius, motion, color semantics) |
| [`agents/decisions/content.md`](../../agents/decisions/content.md) | Copy: empty, error, tone |
| [`agents/decisions/ui.md`](../../agents/decisions/ui.md) | UI decision tables (includes Inter-only reject) |
| [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) | Short UI PR gate |
| [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) | What wins when sources disagree |
| [`docs/research/top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Async state pattern library |
| [`docs/research/top-design-inspiration-2026.md`](./top-design-inspiration-2026.md) | Inspiration sources **with** slop filters |
| [`docs/research/top-fonts-2026.md`](./top-fonts-2026.md) | Font decisions (not Inter-only brand) |
| [`docs/research/top-micro-frontends-2026.md`](./top-micro-frontends-2026.md) | MFE reject-by-default evidence |
| [`docs/research/agent-stack-pick-playbook.md`](./agent-stack-pick-playbook.md) | Decisive pick flow |
| [`AGENTS.md`](../../AGENTS.md) | Agent entry + screen recipe |
| [`DESIGN.md`](../../DESIGN.md) | Architecture plan + anti-slop product goals |

---

## Quick reject card (print this)

| If you see… | Ship instead… |
|-------------|----------------|
| Purple/indigo gradient chrome | Flat primary / brand tokens |
| Inter-only identity | `--font-sans` stack / real brand |
| `rounded-2xl` everywhere | 2 / 6 / 8 |
| Shadow-every-card + glass nav | Borders + solid chrome |
| 3 icon cards + badge + vague H1 | Real hierarchy + specific copy |
| Emoji / color-only status | Icon + label + status token |
| Happy path only | Skeleton + empty + error |
| “Something went wrong” | What + why + next |
| Dual kits / raw Radix in features | `@uds/react` facade |
| MFE / dual ORM / agent framework by default | Monorepo + one stack story |

**Motto reminder:** *Simple. Optimal. No hidden debt.*  
Slop is hidden debt with a pretty gradient.

---

## Revision

| Date | Change |
|------|--------|
| 2026-07-17 | Initial full research pass — definition, prior, ranked tells, full-stack, UDS countermeasures, agent rules, PR audit, vibe-score sketch, canon links |
