# Universal Design System (UDS) — Complete Architecture Plan

| Field | Value |
|-------|--------|
| **Document** | UDS Complete Architecture Plan |
| **Author** | TBD |
| **Date** | 2026-07-17 |
| **Status** | Accepted (rev 2.2 — OQ-1/2 resolved; PR-01 scaffolding) |
| **Audience** | Full-stack eng, FE/BE, design system owners, PMs, AI agents — **multi-POV** stakeholder map: [`docs/team/stakeholder-map.md`](./docs/team/stakeholder-map.md) · **roles/RACI:** [`docs/team/roles-and-povs.md`](./docs/team/roles-and-povs.md) · **team index:** [`docs/team/README.md`](./docs/team/README.md) |
| **Workspace** | `C:\Users\Dale\Desktop\Universal Design System` (greenfield) |
| **Reference implementation** | `C:\Users\Dale\Desktop\NDOS REVAMP` (Next.js 16 + Tailwind v4 + shadcn/Radix + OKLCH) |

> ### Implementation entrypoint
>
> 1. **Start at PR-01** (skeleton). Do **not** implement Vue/Svelte/Web Component adapters in v1.
> 2. Resolve **OQ-1 (package scope)** and **OQ-2 (registry)** **before PR-16** (publish workflow). Until then packages stay private `0.x` / workspace-only.
> 3. **MVP ship slice (0.1 required)** = PR-01, 01b, 02–11, 13, 16 (CI). **0.1 optional** = PR-15 (theme demos). **0.2** = PR-12, 14a/b, 18, 19. CLI/SD = **0.2/0.3**. No public publish if OQ-1/2 open.
> 4. Full React facade **requires Tailwind v4**. No Tailwind → use `@uds/css` + `.uds-*` only.
> 5. Soften claims: stack-agnostic **token core** + web CSS contract; framework adapters **phased**. Full-stack **docs/decisions** are first-class; **no `@uds/server` package**.

---

## Overview

Teams need a **Full-Stack Universal Design System** — a **system of records** across UI, API, and team practice — not another React-only component dump. When an engineer (or AI agent) clones this repo into a new product, they get: (1) platform-agnostic design tokens, (2) a CSS foundation contract for web (including a small `.uds-*` class kit), (3) a **React + Tailwind v4** adapter as the first full framework facade, (4) theme packs for brand overrides, (5) **backend layer** decisions/patterns/guides (API, data, auth, jobs, ops), (6) **multi-POV team** docs (roles, RACI, review), and (7) **AI-first documentation and skills** so agents build consistent **client and server** work without inventing generic “purple SaaS slop” or dual-stack debt.

This plan generalizes patterns proven in **NDOS REVAMP** — layered tokens (`tokens.css` primitive → semantic), foundation CSS, shadcn/Radix facade under `components/ui/*`, theme surface (`--brand-*` themable; status fixed), the current 2/6/8 base radius extracted from NDOS, documented persona recipes, motion tiers, SSOT docs, and agent skills (`ndos-design-ssot`, `ndos-ui-screen`) — into a **product-neutral Full-Stack Universal Design System (UDS)** with multi-package publishing, CLI bootstrap, governance, and backend contracts as documentation (not a second runtime kit).

**Honest v1 package scope:** tokens + CSS foundation + plain-HTML component classes + React/Tailwind facade + docs/skills. Vue/Svelte adapters, native token platforms, and headless React-without-Tailwind are **post-1.0**. **Honest full-stack scope:** the system includes backend patterns and team multi-POV; published packages remain **FE adapters only**.

**NDOS domain** (maps, aviation status labels, MyDigitalID, EN/BM product i18n) is **not** hard-coded into UDS core. Optional **extension packs** can reintroduce domain-specific map chrome later.

### Full-stack scope

| What | Ships as | Notes |
|------|----------|--------|
| Tokens, CSS kit, Tailwind bridge, React facade | **`@uds/*` npm packages** | FE runtime SSOT |
| FE decisions, hard rules, banned patterns | **`agents/*`** | Decisive defaults for UI/UX/stack |
| Backend architecture, API shape, data, auth, jobs | **`docs/backend/*`** | Layer of Full-Stack UDS — **not** `@uds/server` |
| System architecture index (deploy shape, FE/BE boundaries) | **`docs/architecture/*`** | [Index](./docs/architecture/README.md) · research `top-system-architectures` / `top-frontend-architectures` / `top-fullstack-reference-architectures` |
| Team roles, review matrix, agent vs human | **`docs/team/*`** | Multi-POV ownership |
| How-to + research evidence | **`docs/guides/*`**, **`docs/research/*`** | Recipes vs landscape; see [`full-stack-design-system-2026.md`](./docs/research/full-stack-design-system-2026.md) · [`ai-slop-anti-patterns-2026.md`](./docs/research/ai-slop-anti-patterns-2026.md) |

```text
Full-Stack UDS
├── packages/@uds/*          FE runtime (tokens → css → tailwind → react)
├── agents/decisions/*       FE + product UI decisions
├── docs/backend/*           Backend layer (decisions · patterns · guides)
├── docs/architecture/*      System architecture index (see README)
├── docs/team/*              Multi-POV · RACI · reviews
├── docs/design/*            Visual SSOT · anti-slop
└── docs/guides|research/*   How-to · evidence
```

**Motto:** *Simple. Optimal. No hidden debt.*  
**Gloss:** Simple = few paths. Optimal = **right-sized** (quality floor; no over-engineering unless forced or requested). No hidden debt = no dual systems or drift.  
**Pressed — consistency:** Same foundations everywhere → [`docs/design/consistency.md`](./docs/design/consistency.md).  
**Pressed — reusability:** Shared `@uds/*`, contracts, patterns — build once, consume many → [`docs/design/reusability.md`](./docs/design/reusability.md).  
**Evidence (laws/standards/books):** [`docs/research/top-frontend-laws-rules-books-2026.md`](./docs/research/top-frontend-laws-rules-books-2026.md).

### v1 support matrix

| Stack | v1 ships | Later |
|-------|----------|-------|
| CSS variables + foundation | **Yes** (`@uds/css`) | — |
| Plain HTML `.uds-*` classes | **Yes** (minimal subset: btn, input, card, badge, alert) | Expand parity |
| React + **Tailwind v4** | **Full facade** (`@uds/react`) | More components |
| Vue / Svelte | **Tokens + CSS + guide recipes only** (no `@uds/vue`) | Adapter packages |
| CSS-in-JS (Emotion, styled-components, vanilla-extract, CSS Modules) | **CSS vars via `@uds/css` import**; map into theme object; **no** `@uds/react` | Optional JS token map polish |
| CSS Modules / no Tailwind React | **Do not use `@uds/react`** — use `@uds/css` + `.uds-*` | Headless React subpath post-1.0 |
| Native iOS/Android | **No** | Style Dictionary platforms |
| Web Components kit | **No** | Optional thin wrappers |

### Technical consumer matrix (which packages to install)

**Scope clarification:** This table is a package-compatibility matrix, not an application-profile taxonomy. Choose the custom, specialized, COTS/vendor, or hybrid surface profile in [`docs/guides/consumer-profiles.md`](./docs/guides/consumer-profiles.md) before selecting the compatible runtime.

| Consumer type | Install | Do **not** use |
|---------------|---------|----------------|
| 1. React + Tailwind v4 | **`@uds/css`** (pulls `@uds/tokens` transitively) + `@uds/tailwind` + `@uds/react` | Raw `@radix-ui/*` in features; optional direct `@uds/tokens` only if you need JS maps |
| 2. No Tailwind web (HTML, Vue SFC, CSS Modules) | **`@uds/css` only** + `.uds-*` classes | `@uds/react` |
| 3. CSS-in-JS app | **`@uds/css`** for vars; optional **`@uds/tokens`** for JS token map later | `@uds/react` facade in v1 |

**Tokens → CSS wiring (KD-34):** SSOT hand CSS lives in `packages/tokens`. `@uds/css` **depends on** `@uds/tokens` and **re-exports** `tokens.css` at `@uds/css/tokens.css` (build copies or package export alias — no forked duplicate source). Web consumers install `@uds/css` alone for CSS; they need not list `@uds/tokens` unless using non-CSS exports.

---

## Background & Motivation

### Current state

- **UDS workspace is empty** — no packages, docs, or skills yet.
- **NDOS REVAMP** is a mature, opinionated implementation of a design system *inside* one product monorepo:
  - Visual SSOT: `docs/design/design-system.md`
  - Stack / anti-slop: `docs/design/frontend-decisions.md`
  - Layer explainer: `docs/design/how-it-works.md`
  - Runtime tokens: `app/src/styles/tokens.css`
  - Foundation: `app/src/styles/foundation/*`, `app/src/styles/motion/*`, `app/src/styles/themes.css`
  - Facade: `app/src/components/ui/*` (+ README map)
  - Agent entry: root `AGENTS.md`, skills under `.grok/skills/ndos-design-ssot`, `.grok/skills/ndos-ui-screen`
- NDOS pipeline (from `how-it-works.md`):

```mermaid
flowchart LR
  A["tokens.css<br/>primitive + semantic"] --> B["globals.css<br/>@theme inline"]
  B --> C["Tailwind utilities"]
  C --> D["components/ui/* facade"]
  D --> E["Screens"]
  F["foundation/*"] --> C
  G["themes.css data-brand"] --> B
```

**NDOS extract caveats (do not copy blindly):**

- `tokens.css` comments may still say `[data-theme]` while runtime / `themes.css` use **`data-brand`** — UDS and extract scripts must use `data-brand` only.
- NDOS `--sidebar-accent` references `var(--brand-h)` but brand blocks in `themes.css` never set `--brand-h` (latent gap). UDS **requires** `--brand-h` in every brand pack.
- NDOS Button CVA uses `variant="default"` for primary; UDS locks `variant="primary"` (DOM-friendly). Migration needs a codemod note.

### Pain points this solves

| Pain | Without UDS | With UDS |
|------|-------------|----------|
| Per-app redesign from scratch | Every greenfield reinvents tokens/radius/motion | Clone once; same visual language |
| AI invents Inter + purple gradients | No guardrails in empty repos | `AGENTS.md` + skills + banned patterns |
| React lock-in | shadcn-only mental model | Tokens + CSS first; adapters optional |
| Brand fork | Copy whole component tree to rebrand | Theme packs override brand surface only |
| Doc/code drift | NDOS-style SSOT only inside one product | Governance, Changesets, component status |
| Extracting from NDOS | Domain mixed with chrome | Phased extraction plan (core vs extensions) |

### Inspiration (visual language, not dependency)

Carbon, Atlassian, Spectrum 2, Material 3, Fluent 2, Pajamas, shadcn + Radix, Linear/Geist density — plus NDOS authority-modern precision (borders over heavy shadows; 2/6/8 radius).

---

## Goals & Non-Goals

### Goals

1. **Platform-agnostic token core** (hand CSS MVP + DTCG-compatible JSON schema) as the universal SSOT.
2. **Web CSS foundation contract** every web consumer imports in a fixed order, including **v1 `.uds-*` component classes**.
3. **React + Tailwind v4 adapter** (owned shadcn-style facade) as first-class MVP.
4. **Multi-stack path (honest):** Vue/Svelte/CSS-in-JS use same tokens + visual rules via docs/recipes in v1; full ports later.
5. **AI-first consumption**: agents read one entrypoint and build correct UI.
6. **Consume modes (⭐ reference first)**: clone this repo as SSOT · product installs `@uds/*` (workspace or npm) · optional demos (`pnpm day1`) · git submodule ⚠️ only if needed · avoid copy-paste drift.
7. **Phased extractability** from NDOS without product domain leakage.
8. **Governance**: semver, deprecation, contribution, PR checklist, a11y gates, **naming/standardization/normalization** SSOT.
9. **Documented base configuration** (current v1 values remain compatible) and optional product personas via CSS theme files.
10. **AI+human docs stack**: README · AGENTS · llms.txt · CHEATSHEET · Diátaxis docs tree.

### Non-Goals (MVP / v1 / 0.1–1.0)

- Full Vue / Svelte / React Native / Web Components **component** parity.
- Headless / unstyled `@uds/react` for non-Tailwind React apps (post-1.0 optional).
- Figma plugin production (document Figma variable mapping; implement later).
- Replacing product-specific kits (NDOS map chrome, aviation StatusBadge labels) inside UDS core.
- CSS-in-JS libraries, MUI/Ant/Chakra as primary kits.
- Hosted design-token CDN or multi-tenant theme SaaS that loads arbitrary remote CSS.
- Pixel-perfect Chromatic visual regression in early PRs (optional later).
- shadcn-parity registry CLI (`add` full vendoring) in 0.1 — package mode is default; vendor mode may be thin.

---

## Proposed Design

### 1. Layered architecture

```mermaid
flowchart TB
  subgraph Core["Universal core (stack-agnostic)"]
    T["@uds/tokens<br/>hand CSS + DTCG JSON"]
    V["docs/design/*<br/>Visual language SSOT"]
    A["AGENTS.md + skills<br/>AI contract"]
  end

  subgraph Web["Web foundation"]
    C["@uds/css<br/>tokens + foundation + motion + .uds-* + themes"]
    TW["@uds/tailwind<br/>@theme inline bridge"]
  end

  subgraph Adapters["Framework adapters"]
    R["@uds/react<br/>requires Tailwind v4"]
    VU["@uds/vue later"]
    SV["@uds/svelte later"]
  end

  subgraph Themes["Theme source → built into CSS"]
    TP["themes/* authoring SSOT<br/>built into @uds/css/themes"]
  end

  subgraph Consume["Consumer apps"]
    APP["Next / Vite / Vue / plain HTML"]
  end

  T --> C
  TP --> C
  V --> A
  C --> R
  TW --> R
  C --> APP
  R --> APP
  A -.->|agents read| APP
```

**Rule:** Screens and product code depend on **semantic tokens + facade APIs / `.uds-*` classes**, never on primitive OKLCH literals or raw Radix package imports in feature code.

### 2. Repository structure (full tree)

Monorepo: **pnpm workspaces + Turborepo**. Package scope: **`@uds/*`** (resolved). Registry: **GitHub Packages**.

```
universal-design-system/
├── AGENTS.md
├── CLAUDE.md                          # thin pointer → AGENTS.md
├── README.md
├── LICENSE
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── .npmrc
├── .changeset/config.json
├── .github/workflows/
│   ├── ci.yml
│   └── release.yml                    # gated on OQ-1/2
├── .cursor/rules/
│   ├── uds-core.mdc
│   ├── uds-anti-slop.mdc
│   └── uds-react.mdc
├── .grok/skills/
│   ├── uds-design-ssot/SKILL.md
│   ├── uds-ui-screen/SKILL.md
│   └── uds-bootstrap/SKILL.md         # CLI sections optional until PR-14
├── agents/
│   ├── CONFLICT-ORDER.md
│   ├── BANNED-PATTERNS.md
│   ├── SCREEN-RECIPES.md
│   ├── PR-CHECKLIST-UI.md
│   └── COMPONENT-INVENTORY.md         # SSOT for component status + PR ownership
├── docs/
│   ├── design/
│   │   ├── design-system.md
│   │   ├── frontend-decisions.md
│   │   ├── how-it-works.md
│   │   └── personas.md
│   ├── guides/
│   │   ├── consume-monorepo.md
│   │   ├── consume-npm.md
│   │   ├── consume-copy-paste.md
│   │   ├── plain-html-css.md
│   │   ├── non-tailwind.md
│   │   ├── css-in-js.md
│   │   ├── vue-tokens.md
│   │   ├── svelte-tokens.md
│   │   ├── migrate-from-ndos.md
│   │   └── greenfield-app.md
│   ├── adr/0001-uds-foundations.md
│   └── governance/
│       ├── versioning.md
│       ├── deprecation.md
│       └── contributing.md
├── packages/
│   ├── tsconfig/                      # @uds/tsconfig — shared TS bases
│   ├── tokens/                        # @uds/tokens
│   ├── css/                           # @uds/css
│   ├── tailwind/                      # @uds/tailwind
│   ├── react/                         # @uds/react (tsup build)
│   ├── cli/                           # @uds/cli
│   └── eslint-config/                 # @uds/eslint-config
├── themes/                            # AUTHORING SSOT for theme CSS (built into @uds/css)
│   ├── default/
│   │   └── brand.css                  # empty/default brand (or no-op)
│   ├── soft-saas/
│   │   └── persona.css                # radius/shadow persona overrides
│   └── brands/
│       ├── teal.css
│       ├── emerald.css
│       └── amber.css
├── apps/
│   ├── storybook/
│   ├── playground-next/
│   ├── playground-vite/
│   └── playground-html/
├── extensions/README.md
└── scripts/
    ├── extract-from-ndos.mjs
    └── generate-inventory.mjs
```

**Theme packaging SSOT (KD-28):** Author under top-level `themes/*`. Build step copies/bundles into `packages/css/dist/themes/*` (and source mirror `packages/css/src/themes/` may be generated or thin re-exports). **Do not** maintain three divergent copies. Publishable `@uds/theme-*` packages are **optional** wrappers that re-export those CSS files — not a second source.

**Persona activation (v1):** **Import-based only** (e.g. `@import "@uds/css/themes/soft-saas.css"`). No `data-persona` attribute in v1 (avoids dual mechanisms). Brand remains `data-brand` on `<html>`.

### 3. Token schema

#### 3.1 Layers (mandatory)

| Layer | Purpose | Example | Who may edit |
|-------|---------|---------|--------------|
| **Primitive** | Raw scales, no product meaning | `color.gray.700`, `radius.sm = 2px` | System owners |
| **Semantic** | Purpose across products | `color.primary`, `color.border`, `color.status.*` | System + theme authors |
| **Component** (optional) | Component-specific slots | `button.height.md` | Component maintainers |
| **Brand surface** | Single rebrand point | `brand.100`…`brand.1000`, `brand.h` | Theme packs only |

#### 3.2 Locked CSS variable checklist (must exist after `@uds/css` import)

**Product UI must use semantic tokens only.** Primitives are public for theme authors; ESLint (consumer) may ban direct `--gray-*` / `--blue-*` in feature components.

##### Semantic — color & surface

| Variable | Role |
|----------|------|
| `--background` | Page canvas |
| `--foreground` | Primary text |
| `--card` / `--card-foreground` | Elevated surface / form control fill |
| `--fill-muted` | Hover wash (not field fill) |
| `--muted-foreground` | Secondary text |
| `--border` | Hairlines |
| `--ring` | Focus ring color |
| `--primary` / `--primary-hover` / `--primary-foreground` | Brand actions |
| `--destructive` / `--destructive-foreground` | Destructive actions |
| `--canvas` / `--canvas-foreground` | Opaque UI over media (alias background often) |
| `--overlay-surface` / `--overlay-foreground` | Popovers, dialogs |
| `--header` | App header surface |
| `--sidebar` / `--sidebar-foreground` / `--sidebar-accent` / `--sidebar-accent-foreground` | App chrome |
| `--highlight` / `--highlight-border` | KPI / callout |
| `--status-danger` (+ `-foreground`) | Error / blocking |
| `--status-warning` (+ `-foreground`) | Warning |
| `--status-success` (+ `-foreground`) | Success / clear |
| `--status-neutral` (+ `-foreground`) | Neutral |
| `--status-info` (+ `-foreground`) | Info / pending |
| `--status-blocking` … (aliases) | → danger (compat) |
| `--status-clear` | → success (compat) |
| `--status-pending` | → info (compat) |
| `--badge-primary-bg` / `--badge-danger-bg` / … | Solid badge fills (`color-mix` into card) |

##### Radius, control, motion

| Variable | Value / role |
|----------|----------------|
| `--radius-sm` | **2px** controls |
| `--radius-item` | **2px** nested rows |
| `--radius-md` | **6px** cards/menus |
| `--radius-lg` | **8px** large |
| `--radius-full` | pills/avatars |
| `--radius` | default → `var(--radius-sm)` |
| `--control-sm/md/lg` | 32 / 40 / 48px |
| `--duration-instant` | 0ms |
| `--duration-fast` | 100ms |
| `--duration-state` | 150ms |
| `--duration-popover` | 200ms |
| `--duration-overlay` | 300ms |
| `--ease-standard` / `--ease-emphasis` | easings |

##### Elevation & focus

| Variable | Role |
|----------|------|
| `--shadow-raised` / `--shadow-tooltip` / `--shadow-menu` / `--shadow-modal` | Named elevations |
| `--shadow-sm` / `--shadow-card` | Legacy aliases → raised |
| `--focus-ring` | Two-layer focus ring |

##### Typography (0.1 interim — KD-24 / KD-35)

| Variable | 0.1 locked value | Notes |
|----------|------------------|-------|
| `--font-sans` | `"Segoe UI", "Helvetica Neue", "Noto Sans", Arial, sans-serif` | **No `@font-face` in 0.1.** Not Inter-only; not bare `system-ui` as the sole branded face. Platform-honest multi-face stack. |
| `--font-mono` | `ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, monospace` | Same policy: no shipped mono files in 0.1. |

**Rules:**

1. Foundation applies `font-family: var(--font-sans)` on body / type roles; mono roles use `var(--font-mono)`.
2. Consumers **override** `--font-sans` / `--font-mono` to load Geist (or brand fonts) via their own `@font-face` / `next/font` — recommended in docs, not bundled.
3. **Anti-slop (clarified):** ban setting **Inter / Roboto as the only intentional brand face** without a theme decision; the multi-face system stack above is the **allowed 0.1 default**, not “Inter SaaS slop.” Bare `font-family: system-ui` alone is discouraged; use the locked stack (or a branded override).
4. Both vars are in golden `required-vars.json`.
5. OQ-3 remains: whether to **ship** Geist (or other) font files in a later package — independent of this interim stack.

##### Brand surface (set by packs; derived consumers)

| Variable | Required in pack? | Role |
|----------|-------------------|------|
| `--brand-100` | **Yes** | Tint wash |
| `--brand-500` | **Yes** | Mid accent / highlight border |
| `--brand-700` | **Yes** | Primary action |
| `--brand-800` | **Yes** | Primary hover |
| `--brand-1000` | **Yes** | High-contrast brand text |
| `--brand-h` | **Yes** | Hue number for `oklch(... var(--brand-h))` tints |

**Default `:root` (no `data-brand`) — locked for PR-03:**

```css
:root {
  /* Default brand = blue scale; hue matches NDOS aviation-blue family (~264) */
  --brand-100: var(--blue-100);
  --brand-500: var(--blue-500);
  --brand-700: var(--blue-700);
  --brand-800: var(--blue-800);
  --brand-1000: var(--blue-1000);
  --brand-h: 264;
}
```

Brand packs **must** re-set all six (including a pack-specific `--brand-h`, e.g. teal `185`).

**Derived in base tokens (packs must NOT re-set unless documented exception):**  
`--primary`, `--primary-hover`, `--ring`, `--highlight`, `--highlight-border`, `--sidebar-accent` (uses `--brand-h`), `--sidebar-accent-foreground`.

**Packs must never set:** `--status-*` (lint/CLI check).

##### Primitives (public for authors; not for product UI)

Gray 100–1000, gray-alpha, blue/red/amber/green/teal/purple/pink scales, chart-1..6, background-100/200 — same shape as NDOS `tokens.css`.

**Surface ladder:**

| Surface | Token / utility | Use |
|---------|-----------------|-----|
| Page | `bg-background` | Canvas wash |
| Elevated / fields | `bg-card` + `border-input` | Inputs, tables, panels |
| Subtle wash | `bg-muted` ← `--fill-muted` | Hover, chip idle |
| Floating | popover / overlay tokens | Menus, dialogs |

#### 3.3 File formats & generation

```mermaid
flowchart LR
  HAND["src/css hand tokens.css<br/>git SSOT for MVP"] --> PUB["publish dist/"]
  JSON["src/**/*.json DTCG<br/>schema draft dual-write"] -.-> SD["Style Dictionary later"]
  SD --> PUB
  HAND --> GOLD["test/fixtures/required-vars.json<br/>golden checklist"]
```

| Input | Output v1 (0.1) | Output later (0.3+) |
|-------|-----------------|---------------------|
| Hand-authored `tokens.css` (+ dark/contrast) | **Published** CSS | Golden expected file |
| DTCG JSON | **Non-blocking schema draft** + dual-write samples | SD source of truth |
| SD platforms iOS/Android | — | Optional |

**Canonical DTCG sample** (`packages/tokens/src/semantic/color.light.json` shape):

```json
{
  "color": {
    "primary": {
      "$type": "color",
      "$value": "{color.brand.700}",
      "$description": "Brand action color; maps to --primary"
    },
    "border": {
      "$type": "color",
      "$value": "{color.gray.400}"
    },
    "status": {
      "danger": {
        "$type": "color",
        "$value": "{color.red.700}"
      }
    }
  }
}
```

**v1 SD transform list (when PR-17 lands):** resolve aliases → CSS custom properties (kebab), OKLCH passthrough, dark mode multi-file, no px→rem forced on radii already in rem.

**Authoring / dist policy (resolves OQ-11 — KD-29):**

- **Source of truth in git:** hand CSS under `packages/tokens/src` (and dual-write JSON drafts).
- **`dist/` is gitignored** in the monorepo; built in CI and on `pnpm build`.
- **Published npm packages include built `dist/`** artifacts only.
- Local dev: `pnpm build --filter=@uds/tokens` (turbo dependsOn).

**`@uds/tokens` → `@uds/css` packaging (KD-34 — pick re-export, not dual SSOT):**

| Layer | Rule |
|-------|------|
| SSOT | `packages/tokens/src/**/*.css` (hand-authored) |
| Build | `@uds/tokens` emits `dist/tokens.css` (+ optional JS maps later) |
| `@uds/css` package.json | `"dependencies": { "@uds/tokens": "workspace:*" }` (or published range) |
| `@uds/css` exports | `"./tokens.css"` → re-exports / copies from `@uds/tokens/css` in turbo `dependsOn: ["^build"]` — **one pipeline, zero hand-duplicated token files under css/src** |
| Consumer web | Import `@uds/css/tokens.css` (or `index.css`); **do not** require a second install of `@uds/tokens` for CSS-only use |
| Consumer JS maps | Optional direct `@uds/tokens` when/if JS exports exist |

```mermaid
flowchart LR
  SRC["packages/tokens/src hand CSS"] --> TOK["@uds/tokens dist"]
  TOK --> CSS["@uds/css depends + re-export"]
  CSS --> APP["Consumer @import @uds/css"]
```

#### 3.4 Status vocabulary (locked)

**Canonical names (universal):** `danger`, `warning`, `success`, `neutral`, `info`.

**NDOS migration aliases** (same CSS values, dual custom properties):

| Alias (compat) | Canonical |
|----------------|-----------|
| `--status-blocking` | `--status-danger` |
| `--status-clear` | `--status-success` |
| `--status-pending` | `--status-info` |
| `--status-warning` | `--status-warning` |
| `--status-neutral` | `--status-neutral` |

Badge variants and React `Badge`/`Alert` use **canonical** names. Aliases exist only as CSS variables for NDOS extract. **Not** two equal SSOTs in component APIs.

#### 3.5 Radius and motion contracts

**Current base configuration:** semantic radius aliases resolve to the v1-compatible **2 / 6 / 8** values. These values are not a mandatory persona; a product adopts this base or selects a documented persona that overrides the source tokens without forking components.

| Token | Current base value | Use |
|-------|--------------------|-----|
| `--radius-sm` / `--radius-item` | **2px** | Controls / nested rows |
| `--radius-md` | **6px** | Cards, menus, modals |
| `--radius-lg` | **8px** | Large surfaces |
| `--radius-full` | 9999px | Pills, avatars only |

**Concentric nesting:** when rounded surfaces nest, use a deliberate relationship such as `inner = outer − gap`. Under the current base, shell `rounded-md` (6px) + `p-1` (4px) → rows **2px**.

**Motion tiers:**

| Tier | Interaction | Duration |
|------|-------------|----------|
| 0 Instant | Safety / validation | **0ms** |
| 1 Chrome | Hover, focus, chevron | **100–150ms** |
| 2 Popover | Dropdown, tooltip, select | **200ms** |
| 3 Overlay | Sheet, modal, drawer | **300ms** |

`prefers-reduced-motion` mandatory.

**Persona override:** soft-saas is one separate CSS file that overrides radius (for example 6/12/16) and softer shadows. A product may add another reviewed persona, but must not fork components or add a local feature scale.

**Other foundation rules:** role-based type (`--font-sans` / `--font-mono` interim stack); 4px spacing grid; status via **label + color + optional SVG slot** (no emoji; see §5.5 icon policy); named elevation appropriate to the base/persona.

### 4. CSS / foundation contract

Every **web** consumer must establish this import order:

```css
/* app entry — e.g. globals.css or main.css */
@import "tailwindcss"; /* only if using Tailwind v4 */
@import "@uds/css/tokens.css";
@import "@uds/css/foundation/index.css";
@import "@uds/css/components/index.css"; /* .uds-* classes */
@import "@uds/css/motion/index.css";
@import "@uds/css/themes/default.css";
/* optional persona: @import "@uds/css/themes/soft-saas.css"; */
/* optional brand file OR set data-brand with brands shipped in themes */
@import "@uds/tailwind/theme-inline.css"; /* Tailwind consumers only */
```

**Contract guarantees:**

1. Semantic CSS variables exist before components.
2. Themes load **after** base tokens so `[data-brand]` wins.
3. No circular `var()` aliases.
4. Foundation: 4px spacing, page padding clamps, type roles (`.uds-type-*`), layout composites.
5. **Components layer:** v1 `.uds-*` class kit (see §4.1).

#### 4.1 `.uds-*` CSS component class API (v1 subset)

**Naming:** block `uds-{component}`, modifier `uds-{component}--{variant}`, size `uds-{component}--{size}`. States via native + ARIA: `:disabled`, `:focus-visible`, `[aria-invalid="true"]`, `[data-pending="true"]`.

**Location:** `packages/css/src/components/` → export `@uds/css/components/index.css`.

**Parity with React MVP (visual):** Button, Input, Card, Badge, Alert. React CVA **must reuse the same class name strings** where practical (`buttonVariants` returns `uds-btn uds-btn--primary …` plus layout utilities).

| Class | Variants / sizes | States |
|-------|------------------|--------|
| `.uds-btn` | `--primary`, `--secondary`, `--outline`, `--ghost`, `--destructive`; `--sm`, `--md`, `--lg` | `:disabled`, `[data-pending]` |
| `.uds-input` | (single) | `:disabled`, `[aria-invalid]`, `:focus-visible` |
| `.uds-textarea` | (single) | same as input |
| `.uds-card` | optional `--interactive` | — |
| `.uds-badge` | `--danger`, `--warning`, `--success`, `--neutral`, `--info`, `--primary` | — |
| `.uds-alert` | same status set | role=alert when error |

**Focus:** components use `box-shadow: var(--focus-ring)` (or outline stack) on `:focus-visible`.

**Not in v1 CSS kit:** Dialog/Sheet/Select (require JS behavior) — plain HTML guide uses native `<dialog>` + token surfaces or documents React-only.

#### 4.2 `@theme inline` bridge (non-circular) — KD-30

Ship full bridge in `@uds/tailwind/theme-inline.css`. Pattern matches NDOS `globals.css`: map **Tailwind theme keys** (`--color-*`, radius keys) to **token layer variables** without self-assignment loops.

**Tokens (`:root`) — single source of radius literals:**

```css
:root {
  --uds-radius-sm: 0.125rem;   /* 2px */
  --uds-radius-md: 0.375rem;   /* 6px */
  --uds-radius-lg: 0.5rem;     /* 8px */
  --uds-radius-item: 0.125rem;
  --uds-radius-full: 9999px;
  /* semantic names used by CSS components and product CSS */
  --radius-sm: var(--uds-radius-sm);
  --radius-md: var(--uds-radius-md);
  --radius-lg: var(--uds-radius-lg);
  --radius-item: var(--uds-radius-item);
  --radius-full: var(--uds-radius-full);
}
```

**Bridge excerpt (`@uds/tailwind/theme-inline.css`):**

```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-hover: var(--primary-hover);
  --color-muted: var(--fill-muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
  --color-ring: var(--ring);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-canvas: var(--canvas);
  --color-canvas-foreground: var(--canvas-foreground);
  --color-overlay-surface: var(--overlay-surface);
  --color-overlay-foreground: var(--overlay-foreground);
  /* shadcn: accent = hover wash NOT brand */
  --color-accent: var(--fill-muted);
  --color-accent-foreground: var(--foreground);
  /* shadcn: input = border color only */
  --color-input: var(--border);
  --color-popover: var(--overlay-surface);
  --color-popover-foreground: var(--overlay-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-status-danger: var(--status-danger);
  --color-status-warning: var(--status-warning);
  --color-status-success: var(--status-success);
  --color-status-neutral: var(--status-neutral);
  --color-status-info: var(--status-info);
  --color-status-blocking: var(--status-blocking);
  --color-status-clear: var(--status-clear);
  --color-status-pending: var(--status-pending);
  --color-highlight: var(--highlight);
  --color-header: var(--header);
  /* radius: theme keys → token literals layer (NOT var(--radius-sm)) */
  --radius-sm: var(--uds-radius-sm);
  --radius-md: var(--uds-radius-md);
  --radius-lg: var(--uds-radius-lg);
}
```

Full file in-repo must list every locked `--color-*` from the checklist (shadow theme keys optional if using arbitrary `shadow-[var(--shadow-menu)]`).

### 5. React adapter (`@uds/react`)

#### 5.1 Facade principle

Screens import **only** `@uds/react` (or CLI-vendored `@/components/ui`). Never `@radix-ui/*` or registry packages in features.

**Hard requirement:** `@uds/react` is **Tailwind v4-coupled**. Peer `tailwindcss@^4`. Without Tailwind, do not install `@uds/react` (use § Consumer matrix row 2–3).

#### 5.2 Full peer / dependency matrix

| Package | Relation | Range | Notes |
|---------|----------|-------|-------|
| `react` | **peer** | `>=18` (target 19) | |
| `react-dom` | **peer** | `>=18` | |
| `tailwindcss` | **peer** | `^4` | Consumer configures content globs |
| `@uds/css` | **peer** | workspace / published range | **Single CSS instance** — peer avoids duplicates |
| `@uds/tokens` | **not a peer of react** | — | Web CSS via `@uds/css` dependency on tokens (KD-34); optional direct install for JS maps only |
| `@radix-ui/react-slot` | **dependency** | pin major | Button asChild |
| `@radix-ui/react-dialog` | **dependency** | pin major | Dialog, Sheet base |
| `@radix-ui/react-popover` | **dependency** | pin major | |
| `@radix-ui/react-select` | **dependency** | pin major | |
| `@radix-ui/react-checkbox` | **dependency** | pin major | |
| `@radix-ui/react-switch` | **dependency** | pin major | |
| `@radix-ui/react-radio-group` | **dependency** | pin major | |
| `@radix-ui/react-tabs` | **dependency** | pin major | |
| `@radix-ui/react-tooltip` | **dependency** | pin major | |
| `@radix-ui/react-dropdown-menu` | **dependency** | pin major | |
| `@radix-ui/react-separator` | **dependency** | pin major | |
| `@radix-ui/react-avatar` | **dependency** | pin major | |
| `@radix-ui/react-label` | **dependency** | pin major | optional fields |
| `@radix-ui/react-accordion` | **dependency** | pin major | if Disclosure ships |
| `class-variance-authority` | **dependency** | pin | |
| `clsx` | **dependency** | pin | |
| `tailwind-merge` | **dependency** | pin | |
| `motion` / `motion/react` | **optional peer** | `^12` | Only if consumer enables animated overlays; core Dialog works with CSS transitions |

**Tree-shaking:** `package.json` `exports` **per component** preferred:

```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    },
    "./button": {
      "types": "./dist/ui/button.d.ts",
      "import": "./dist/ui/button.js"
    },
    "./typography": {
      "types": "./dist/typography/index.d.ts",
      "import": "./dist/typography/index.js"
    },
    "./package.json": "./package.json"
  },
  "sideEffects": false
}
```

Barrel `@uds/react` is convenience; production apps may import `@uds/react/button`. CSS is **not** injected by JS — consumer imports `@uds/css` (sideEffects on css package: `true` for `*.css`).

#### 5.3 Variant & class utilities

```ts
// packages/react/src/lib/cn.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

CVA variants include shared `.uds-*` class strings for visual parity with CSS kit.

**Styling dual-path (locked one-liner — KD-36):**

| Component class | Appearance source (0.1) |
|-----------------|-------------------------|
| **CSS-kit set** (Button, Input, Textarea, Card, Badge, Alert — PR-07/09) | Classes from `@uds/css/components` (`.uds-*`); CVA = those strings + minimal layout utilities (`inline-flex`, `gap-*`) |
| **JS-behavior / overlays** (Dialog, Sheet, Popover, Select, DropdownMenu, Tooltip, Checkbox, Switch, RadioGroup, Separator — PR-08) | **Tailwind semantic utilities only** (`bg-popover`, `bg-card`, `text-foreground`, `rounded-md`, `shadow-menu`, `duration-[var(--duration-overlay)]`, etc.); **no** parallel `.uds-dialog` / `.uds-sheet` in 0.1 |

Overlays must still honor locked radius, motion tiers, and surface ladder. Structural reference for extract: NDOS `app/src/components/ui/dialog.tsx` (and siblings) — retokenize, do not invent a second CSS kit.

#### 5.4 Public API shape

```tsx
import { Button } from "@uds/react";
import { Heading, Text } from "@uds/react/typography";

export function Example() {
  return (
    <div className="bg-background p-6">
      <Heading level="h1">Dashboard</Heading>
      <Text tone="muted">Act-now items</Text>
      <Button variant="primary" size="md">
        Continue
      </Button>
    </div>
  );
}
```

**Prop dialect (KD-25):** Modern DOM defaults (`onClick`, `disabled`, `variant="primary"`). **No** NDOS react-aria compat (`onPress`, `isDisabled`) on default entry. Optional future `@uds/react/compat` is **out of 0.1** unless extract demands it — document codemod instead.

#### 5.5 MVP component inventory + one-line API notes + PR ownership

SSOT also lives in `agents/COMPONENT-INVENTORY.md`.

| Component | Status | PR | API note (variants / a11y) |
|-----------|--------|-----|----------------------------|
| **Button** | stable 0.1 | PR-07 | `variant: primary\|secondary\|outline\|ghost\|destructive`; `size: sm\|md\|lg`; `isPending`; `asChild`; focus-visible |
| **Input** | stable 0.1 | PR-07 | native input; `aria-invalid`; `bg-card`+border; `disabled` |
| **Textarea** | stable 0.1 | PR-07 | same surface as Input |
| **Card** | stable 0.1 | PR-07 | compound optional `CardHeader/Title/Content`; elevated surface |
| **Label** | stable 0.1 | PR-07 | radix label; associates via `htmlFor` |
| **Dialog** | stable 0.1 | PR-08 | compound `Dialog.Root/Trigger/Content/Title/Description/Close`; controlled `open`/`onOpenChange`; focus trap; Esc |
| **Sheet** | stable 0.1 | PR-08 | same as Dialog pattern; `side: left\|right\|top\|bottom` |
| **Popover** | stable 0.1 | PR-08 | compound; positioning; focus |
| **Select** | stable 0.1 | PR-08 | controlled `value`/`onValueChange` (string); keyboard nav |
| **Checkbox** | stable 0.1 | PR-08 | `checked`/`onCheckedChange`; indeterminate optional |
| **Switch** | stable 0.1 | PR-08 | `checked`/`onCheckedChange`; role=switch |
| **RadioGroup** | stable 0.1 | PR-08 | `value`/`onValueChange`; roving tabindex |
| **Tooltip** | stable 0.1 | PR-08 | provider + trigger; delay; not sole label for icon buttons |
| **DropdownMenu** | stable 0.1 | PR-08 | compound menu; keyboard typeahead |
| **Separator** | stable 0.1 | PR-08 | decorative vs semantic `orientation` |
| **Heading** | stable 0.1 | PR-09 | `level: h1–h6`; role styles from type scale; `font-family: var(--font-sans)` |
| **Text** | stable 0.1 | PR-09 | `tone: default\|muted\|danger`; body/caption sizes |
| **Badge** | stable 0.1 | PR-09 | `variant: primary\|danger\|warning\|success\|neutral\|info`; **`icon?: ReactNode`** optional; **text label required** (never color-only); no default glyph; no lucide peer |
| **Alert** | stable 0.1 | PR-09 | status variants; `role="alert"` for danger; **`icon?: ReactNode`**; title/description required for meaning |
| **Skeleton** | stable 0.1 | PR-09 | layout placeholders; `aria-hidden` |
| **EmptyState** | stable 0.1 | PR-09 | slots: `title`, `description`, `action`, **`icon?: ReactNode`** (recommended for product screens) |

#### 5.5.1 Icon policy for 0.1 (KD-37 — approach A)

| Rule | Detail |
|------|--------|
| **No mandatory icon package** | 0.1 does **not** depend on Lucide, AnimateIcons, or any icon npm peer |
| **Slots** | `Badge`, `Alert`, `EmptyState` accept optional `icon?: ReactNode` (product passes SVG / own icon component) |
| **Meaning** | Status meaning = **visible text label** (and color token). Icon is recommended reinforcement, not the only channel. Screen build order “icon + label + color” means products should pass an icon when available — components do not hard-fail without one |
| **Emoji** | Still banned in shipped UI |
| **Optional helpers** | Ship **5 small inline status SVGs** under `@uds/react/icons` (`StatusDanger`, `StatusWarning`, `StatusSuccess`, `StatusNeutral`, `StatusInfo`) as **opt-in** imports — not auto-injected by Badge/Alert |
| **OQ-4** | Remains: which **brand-default** app icon set (AnimateIcons vs Lucide vs custom) products standardize on — **does not block** 0.1 primitives |
| **Recommendation** | Docs may recommend `lucide-react` as a **consumer-chosen** optional dependency for app chrome; never a peer of `@uds/react` in 0.1 |
| **Avatar** | stable 0.2 | PR-19 | image + initials fallback |
| **Tabs** | stable 0.2 | PR-19 | `value`/`onValueChange`; panels labelled |
| **Breadcrumbs** | stable 0.2 | PR-19 | nav landmark + list |
| **IconButton** | stable 0.2 | PR-19 | requires `aria-label` |
| **PasswordField** | stable 0.2 | PR-19 | show/hide; autocomplete |
| **Sidebar** | experimental | later | app-shell heavy |
| **DataTable** | experimental | later | TanStack peer optional |
| **Stepper** | experimental | later | |

#### 5.6 Tailwind integration

Consumer content globs must include package:

```css
/* or tailwind @source */
@source "../../node_modules/@uds/react/dist/**/*.{js,mjs}";
```

Prefer complete class strings in components. Ship `@uds/tailwind/theme-inline.css`.

#### 5.7 Packaging contract (Next / bundlers)

| Topic | Decision |
|-------|----------|
| Build tool | **tsup** (ESM + DTS), shared config from `packages/tsconfig` |
| Module | ESM-only for 0.x (`"type": "module"`) |
| `"use client"` | **Required** at top of every interactive module that uses hooks/event handlers/Radix (Button with asChild Slot, Dialog, Select, …). tsup must **preserve** the directive (banner or `esbuild` `banner` only if not present — prefer source-level directive kept via tsup `esbuildOptions` / known `use client` plugin pattern). |
| RSC-safe | Barrel may re-export client components; Next treats `"use client"` boundary at package entry. Document: all `@uds/react` interactive primitives are **client components**. No pretence of RSC-only Button. |
| Types | `dts: true` → `*.d.ts` next to JS |
| Source maps | `sourcemap: true` in 0.x |
| CSS | Not bundled into JS |
| Next consumer | `transpilePackages: ['@uds/react', '@uds/css']` (if needed for CSS/package) in `next.config` |
| Verify | playground-next builds App Router page importing Dialog + Button |

**Precondition PR:** shared tsconfig + tsup before first React component PR (PR-01b).

### 6. Multi-framework strategy

| Stack | v1 support | How agents build UI |
|-------|------------|---------------------|
| React + TW v4 | Full facade | `@uds/react` + skills |
| Plain HTML/CSS | Tokens + `.uds-*` | guides/plain-html-css.md |
| Vue | Tokens + CSS + **recipes** | guides/vue-tokens.md — native controls + CSS vars / `.uds-*` |
| Svelte | Same | guides/svelte-tokens.md |
| CSS-in-JS | Vars only | guides/css-in-js.md — import CSS, `getComputedStyle` or JS token map |
| No Tailwind React | **Forbidden for facade** | guides/non-tailwind.md |

Visual language is **doc-enforced for all stacks**. Incorrect aesthetics are never “OK because Vue isn’t ported.”

### 7. Theme system

```mermaid
flowchart TB
  subgraph Axes["Orthogonal axes"]
    M["Mode: .dark class"]
    B["Brand: data-brand + brand CSS"]
    P["Persona: import soft-saas.css"]
  end
  M --> App["html root"]
  B --> App
  P --> CSS["@import order"]
```

**Brand pack required tokens:**

```css
/* Default :root already sets --brand-h: 264 with blue aliases (PR-03). */
[data-brand="teal"] {
  --brand-100: var(--teal-100);
  --brand-500: var(--teal-500);
  --brand-700: var(--teal-700);
  --brand-800: var(--teal-800);
  --brand-1000: var(--teal-1000);
  --brand-h: 185; /* required on every pack — fixes NDOS latent gap */
}
```

**Rules:**

1. Prefer re-pointing to primitive scales.
2. Status never overridden (theme lint).
3. Multi-brand runtime: `data-brand` to **pre-shipped** packs only (see Security).
4. Persona = CSS import, not `data-persona`.

### 8. AI agent contract

#### 8.1 Conflict order

| Priority | Source | Wins for |
|----------|--------|----------|
| 1 | `docs/design/design-system.md` | Visual tokens, radius, motion, type, color semantics |
| 2 | `docs/design/frontend-decisions.md` | Stack defaults, anti-slop |
| 3 | `docs/design/how-it-works.md` | Pipeline |
| 4 | Runtime | `@uds/css` / tokens |
| 5 | Facade map | `packages/react` README + inventory |
| 6 | Research / ADRs | Evidence only |

#### 8.2 Skills

| Skill | Purpose | Notes |
|-------|---------|-------|
| `uds-design-ssot` | Audit drift | From ndos-design-ssot |
| `uds-ui-screen` | Screen playbook | From ndos-ui-screen |
| `uds-bootstrap` | Init app | **CLI portions optional until PR-14**; until then document manual steps |

#### 8.3 Screen build order

```
1. Wireframe / layout contract
2. CSS pipeline + theme
3. Compose @uds/react OR .uds-* (match consumer matrix)
4. Semantic tokens only
5. empty · skeleton · actionable error
6. Status = label + color (+ optional SVG via `icon` slot; never emoji; never color-only)
7. Motion tiers; safety instant
8. A11y basics
9. PR checklist
```

#### 8.4 Banned patterns

Same hard bans as NDOS §8.2 generalized, with **font wording clarified for 0.1**:

| Never | Use instead |
|-------|-------------|
| **Inter / Roboto as the sole intentional brand face** without a theme decision | Branded `@font-face` / `next/font` override of `--font-sans`, **or** the locked multi-face interim stack (`Segoe UI`, `Helvetica Neue`, `Noto Sans`, …) |
| Bare `font-family: system-ui` alone as “the brand” | `var(--font-sans)` interim stack (includes platform faces honestly) |
| Purple/violet/indigo gradient chrome | Solid `--primary`; muted washes |
| `rounded-2xl` / `rounded-3xl` everywhere | Authority-modern 2/6/8 |
| Glassmorphism | 1px border panels |
| Unicode emoji status | SVG via `icon` slot + text label |
| Hardcoded hex | Semantic tokens |
| Spinner-only loading for layout views | Skeleton |
| Raw kit imports in features | Facade / `.uds-*` only |
| Over-animation | Motion tiers |

Also: no spinner-only layout loading, no raw kit imports, motion tiers — full list in `agents/BANNED-PATTERNS.md`.

#### 8.5 Enforcement scope (v1 honesty)

| Mechanism | v1 scope |
|-----------|----------|
| ESLint `@uds/eslint-config` | **Import restrictions**: ban `@radix-ui/*`, `@heroui/*`, MUI/Ant/Chakra in app `src/`. Optional `no-restricted-syntax` for a few class substrings if reliable — **not** full gradient AST ban |
| Skills + PR checklist | Gradient / rounded-2xl / emoji / empty states |
| `uds check` (CLI 0.2) | Import order regex, required CSS vars present, banned substrings in scanned files |
| Agent fixture | playground task: “build settings form from recipe” — human or agent run; PR-12 criterion documents expected structure |

#### 8.6 Screen recipes

App shell, dashboard, data table + empty, settings form, auth split pattern, modal/sheet flows — in `agents/SCREEN-RECIPES.md`.

### 9. Documentation system

| Surface | Role |
|---------|------|
| Markdown SSOT | Human + agent authority |
| Storybook | Interactive + a11y addon + status |
| COMPONENT-INVENTORY.md | stable / experimental + PR owner |
| Playgrounds | Integration truth |
| Multi-stack guides | Vue/Svelte/CSS-in-JS/non-Tailwind |

### 10. Governance

**Living SSOT (prefer these over restating policy here):**  
[`docs/governance/versioning.md`](./docs/governance/versioning.md) · [`docs/governance/contributing.md`](./docs/governance/contributing.md) · [`docs/guides/naming-standardization-versioning-playbook.md`](./docs/guides/naming-standardization-versioning-playbook.md) · research [`docs/research/top-naming-standardization-versioning-docs-2026.md`](./docs/research/top-naming-standardization-versioning-docs-2026.md) · docs styles [`docs/research/top-documentation-styles-2026.md`](./docs/research/top-documentation-styles-2026.md).

#### 10.1 Versioning (Changesets)

| Package | Semver |
|---------|--------|
| `@uds/tokens` | MAJOR remove/rename semantic; MINOR add; PATCH values |
| `@uds/css` | Follow tokens; breaking class renames MAJOR |
| `@uds/react` | MAJOR prop/remove; MINOR add; PATCH fixes |
| Themes | Compatible tokens range |

**0.x policy (KD-26):** All packages `0.x` until 1.0 inventory freeze; breaking changes allowed in minor with changelog. Public publish optional until OQ-1/2 resolved.

#### 10.2 Naming · standardization · normalization

| Layer | Dialect |
|-------|---------|
| TS/JS | camelCase · PascalCase components/types |
| CSS / tokens / packages | kebab · `--*` · `.uds-*` · `@uds/kebab` |
| JSON wire | camelCase ⭐ |
| DB | snake_case |
| Status | danger / warning / success / neutral / info only |

**Standardize** = one policy (facade, lint, status). **Normalize** = canonical data at API/Zod boundary (UTC, money, enums).

#### 10.3–10.4 Deprecation & contribution

Deprecate one minor → remove next major. PR template uses UI checklist. Token PRs need light+dark contrast notes.

### 11. Bootstrap / CLI

**Default mode for v1/0.2:** **package** (`--mode package`). Vendor mode is secondary.

#### Flags

```
uds init --template next|vite-react|html
         --mode package|vendor
         --pm pnpm|npm|yarn
         --typescript          # default true for next/vite
         --brand teal|none
         --persona default|soft-saas
         --force               # overwrite managed snippets
uds add <component>            # 0.2: ensure dep + optional vendor copy from package templates (not remote registry)
uds check                      # validate project
```

**Windows:** Node CLI only (cross-platform paths via `node:path`). PowerShell helpers optional later (OQ-12).

**Failure modes:** If `tailwindcss` major is 3 → exit with message to upgrade or use `--template html` / non-React path. If no `package.json` → abort.

#### File mutation table

| Template | Files written / modified |
|----------|---------------------------|
| **next** | `app/globals.css` (or `src/app/globals.css`) import block; `next.config.*` `transpilePackages`; Tailwind content/`@source` for `@uds/react`; `uds.config.json`; optional `AGENTS.md` snippet; install deps via chosen PM |
| **vite-react** | `src/index.css` imports; `vite.config` if needed; Tailwind v4 setup; `uds.config.json`; AGENTS snippet; deps |
| **html** | `styles/uds.css` imports only `@uds/css` (no React); `index.html` sample; `package.json` if missing; **no** `@uds/react` |
| **vendor mode** | Additionally copy selected components into `src/components/ui/` from `packages/cli/templates/react-ui/*` and rewrite imports to local |

#### `uds.config.json` schema (minimal)

```json
{
  "$schema": "https://uds.local/uds.config.schema.json",
  "mode": "package",
  "template": "next",
  "persona": "default",
  "brand": "none",
  "paths": {
    "cssEntry": "app/globals.css",
    "components": "src/components/ui"
  }
}
```

#### `check` rules

1. CSS entry contains ordered imports (tokens → foundation → components → motion → theme).
2. Required CSS variables resolvable (optional runtime in browser; static: package installed).
3. Scan `src/**/*.{tsx,jsx,vue,css}` for banned substrings: `from-violet-`, `from-purple-`, `to-indigo-`, `rounded-3xl` (warn).
4. Fail if app imports `@radix-ui/*` outside allowed paths (vendor ui folder).
5. If `mode=package` and React template: `tailwindcss` peer satisfied (^4).

**Idempotency:** re-run `init` updates managed regions marked with `/* uds:begin */` … `/* uds:end */` unless `--force` full write.

**`add` (deferred detail for 0.2):** copies from **local package templates** shipped inside `@uds/cli` (mirrors `@uds/react` source), not shadcn HTTP registry. Upgrade path: bump `@uds/*` versions in package mode; re-vendor in vendor mode with diff warning.

### 12. Migration paths

#### 12.1 From NDOS → UDS

| Phase | Extract | Leave in NDOS |
|-------|---------|---------------|
| E0 | Doc/skill shapes | Product ADRs |
| E1 | Token architecture; scrub navy into default brand | `--brand-navy`, map tokens |
| E2 | Foundation CSS; `ndos-*` → `uds-*` | map-chrome, premium landing |
| E3 | Core facades | DataTable product columns, aviation StatusBadge copy |
| E4 | Themes; Storybook | Icon set if different |
| E5 | NDOS consumes `@uds/*` or vendors | Domain extensions |

**migrate-from-ndos notes (required):**

1. Rename attribute docs/comments **`data-theme` → `data-brand`** (runtime already `data-brand`).
2. Add **`--brand-h`** to every brand block (NDOS gap).
3. Button variant codemod: `default` → `primary` (UDS); map `onPress` → `onClick`, `isDisabled` → `disabled` if dropping compat.
4. Status: prefer canonical `danger/success/info` in new code; keep CSS aliases for old class names during transition.
5. Do not port `heroui-theme.css` or `@heroui/*`.
6. Map tokens and `--map-status-*` → `extensions/` only.

**Key NDOS sources (verified paths):**

- `app/src/styles/tokens.css`, `foundation/*`, `motion/*`, `themes.css`
- `app/src/app/globals.css` (`@theme inline`)
- `app/src/components/ui/*`, `README.md`
- `docs/design/design-system.md`, `frontend-decisions.md`, `how-it-works.md`
- `.grok/skills/ndos-design-ssot/SKILL.md`, `ndos-ui-screen/SKILL.md`
- Root `AGENTS.md`

#### 12.2 Greenfield

`uds init` (0.2+) or manual package install per consumer matrix → read `AGENTS.md` → shell → dashboard recipe → brand pack → states mandatory.

### 13. Testing & a11y gates

| Gate | Tool | Scope |
|------|------|-------|
| Unit | Vitest | `cn`, CVA, token build |
| Component | Vitest + RTL | React primitives |
| Token golden | Vitest | `packages/tokens/test/fixtures/required-vars.json` — every locked var present in built CSS |
| A11y component | axe + Storybook addon | stable set; **fail CI on serious + critical** |
| Contrast (token PRs) | script | primary/background, danger/background light+dark minimum ratios documented |
| E2E smoke | Playwright | playground-next |
| Lint | ESLint + `@uds/eslint-config` | import bans |
| Bundle (optional 0.2) | size-limit | `@uds/react` button entry budget TBD after first build |

**Fixture format example** (`required-vars.json`):

```json
{
  "required": [
    "--background",
    "--foreground",
    "--primary",
    "--radius-sm",
    "--status-danger",
    "--status-blocking",
    "--brand-h",
    "--focus-ring",
    "--shadow-menu",
    "--font-sans",
    "--font-mono"
  ]
}
```

### 14. Observability (design system health)

| Signal | Mechanism |
|--------|-----------|
| Doc/code drift | skill + golden CSS vars |
| Adoption | `uds check` in consumer CI (0.2) |
| Breaking changes | Changesets |
| A11y | axe serious/critical fail |
| Bundle | size-limit optional |

### 15. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Token pipeline thrash | Medium | Hand CSS first; golden tests |
| React facade becomes “the system” | High | HTML playground + multi-stack guides in PR plan |
| NDOS domain leak | High | Extraction checklist; extensions/ |
| Tailwind content misses classes | Medium | Document globs; full strings; CI playground |
| Multi-brand contrast break | High | Theme lint; status immutable |
| AI ignores AGENTS.md | High | skills + eslint imports + checklist + fixture |
| Semver confusion | Medium | Governance + 0.x policy |
| Scope creep | Medium | Inventory status; 0.1 cut line |
| Arbitrary remote theme CSS XSS | High | Static packs only; allowlisted vars via JS |

---

## API / Interface Changes

Greenfield. Public packages: `@uds/tokens`, `@uds/css`, `@uds/tailwind`, `@uds/react`, `@uds/cli`, `@uds/eslint-config`, `@uds/tsconfig`.

### Button API

```tsx
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "destructive" | "outline";
  size?: "sm" | "md" | "lg";
  isPending?: boolean;
  asChild?: boolean;
};
```

### CSS data attributes / classes

| Mechanism | Meaning |
|-----------|---------|
| `.dark` | Dark mode |
| `[data-brand]` | Brand pack |
| `[data-contrast="high"]` | Optional high contrast |
| Persona | **CSS import only** (no `data-persona` in v1) |

---

## Data Model Changes

Token schema is the data model. Source hand CSS + DTCG draft JSON in git; `dist/` built; publish artifacts. Golden `required-vars.json` is the contract test.

---

## Alternatives Considered

### Alt 1 — React-only shadcn monorepo (no token package)

- **Pros:** Fastest. **Cons:** Fails multi-stack. **Reject.**

### Alt 2 — CSS-only system (no React facade)

- **Pros:** Max portability. **Cons:** Weak DX/a11y packaging. **Reject as sole approach**; CSS-first core + React adapter.

### Alt 3 — Adopt Carbon / Spectrum / Material wholesale

- **Pros:** Mature a11y. **Cons:** Heavy; hard rebrand; not OKLCH/TW native to NDOS learnings. **Reject.**

### Alt 4 — Style Dictionary from day 0 only

- **Pros:** Pure multi-platform. **Cons:** Blocks extraction. **Defer to PR-17.**

### Alt 5 — Publish only via copy-paste (no npm)

- **Pros:** shadcn-like. **Cons:** Version drift. **Hybrid:** npm default + vendor CLI.

### Alt 6 — shadcn registry distribution only (git pull components, no npm packages)

- **Pros:** Simple mental model; easy forks. **Cons:** Weak token upgrades; multi-app drift; hard for non-React. **Reject as sole distribution**; optional vendor path only.

### Alt 7 — Token platforms (Tokens Studio / Specify / Supernova) as SSOT

- **Pros:** Designer tooling. **Cons:** Vendor lock-in; overkill for extract-from-NDOS MVP. **Defer**; keep DTCG files compatible for future import.

### Alt 8 — Web Components-first core

- **Pros:** True multi-framework components. **Cons:** Shadow DOM + Tailwind friction; a11y complexity; slower MVP. **Defer** post-1.0 research.

### Alt 9 — Panda CSS / vanilla-extract as primary pipeline

- **Pros:** Type-safe tokens for CSS-in-JS world. **Cons:** Splits ecosystem from Tailwind NDOS proven path; abandons `.uds-*` HTML story. **Reject for core**; CSS-in-JS consumers use var mapping guide.

### Alt 10 — Single versioned monorepo package (`uds` one package)

- **Pros:** Simple semver. **Cons:** Forces React+Tailwind on CSS-only consumers; fat installs. **Reject**; multi-package `@uds/*` with peer CSS.

---

## Security & Privacy Considerations

| Topic | Approach |
|-------|----------|
| Supply chain | Lockfiles; pin Radix majors; CI provenance when available |
| XSS | React defaults; no `dangerouslySetInnerHTML` in primitives |
| **Multi-tenant themes** | **v1 brand packs are static CSS in the app bundle.** Runtime tenant theming = set `data-brand` to a **pre-shipped** pack **or** set **allowlisted** custom properties (`--brand-100`…`--brand-h`) via JS on a root element. **Never** inject untrusted remote stylesheets via `innerHTML` / `<link>` without strict CSP and sanitization (CSS cannot be safely sanitized in general). |
| Secrets | None in packages |
| PII | Fake data in examples only |
| License | MIT recommended (OQ) |

---

## Observability

See §14. Consumer CI: axe serious/critical fail; optional `uds check`.

---

## Rollout Plan

| Stage | Ships | Notes |
|-------|-------|-------|
| **0.1 MVP (required)** | PR-01, 01b, 02–11, 13, 16 (CI; publish private/0.x if OQ-1/2 allow) | Tokens, CSS+`.uds-*`, React 0.1 set, Storybook, playgrounds, multi-stack guides (06b), eslint imports |
| **0.1 optional** | PR-15 theme demos | Nice-to-have brand switcher UX; themes already ship in PR-04 |
| **0.2** | PR-12 skills/fixture, 14a/b CLI, 18 NDOS migrate, 19 more components | AI skills hardening + CLI |
| **0.3** | PR-17 Style Dictionary | |
| **1.0** | PR-20 + OQ-1/2/3/4 resolved | Inventory freeze, public publish |

**MVP cut line if capacity shrinks:** stop after **0.1 required** PRs; skip optional PR-15; defer CLI, SD, NDOS script.

**Rollback:** pin versions; theme imports isolated.

---

## Key Decisions

| ID | Decision | Rationale |
|----|----------|-----------|
| KD-1 | Tokens + CSS universal core; React is an adapter | Multi-stack; NDOS paint factory |
| KD-2 | OKLCH CSS variables web runtime SSOT | Proven in NDOS; TW v4 friendly |
| KD-3 | Hand CSS first; DTCG JSON dual-write; SD later | Avoid tooling theater |
| KD-4 | Owned facade over raw kit imports | Kit-swap proof |
| KD-5 | Radix as **dependencies** of `@uds/react` | DX; pin majors |
| KD-6 | Semantic radius token contract; current base 2/6/8; personas documented | Stable runtime compatibility without forcing an aesthetic or permitting feature-local scales |
| KD-7 | Brand surface themable; status fixed | Safety vocabulary |
| KD-8 | Mode `.dark` vs brand `data-brand` orthogonal | NDOS themes.css |
| KD-9 | AI contract first-class | Equal to packages |
| KD-10 | pnpm + Turborepo | Standard DS monorepo |
| KD-11 | Changesets versioning | Token vs component semver |
| KD-12 | Four consume modes | Different team constraints |
| KD-13 | No NDOS domain in core | Universality |
| KD-14 | CVA + tailwind-merge + `cn()` | NDOS proven |
| KD-15 | Storybook + markdown dual docs | Humans + agents |
| KD-16 | MVP hand-extract from NDOS paths | Accuracy |
| KD-17 | Plain HTML playground early | Anti React-only drift |
| KD-18 | ESLint import bans first; gradient bans in checklist | Feasible enforcement |
| KD-19 | Package scope **`@uds/*`** (resolved); registry **GitHub Packages** | User lock 2026-07-17 |
| KD-20 | Borders over shadows; motion tiers locked | Trustworthy UI |
| **KD-21** | **`tailwindcss@^4` required peer of `@uds/react`**; non-TW uses `@uds/css` only | Honest coupling |
| **KD-22** | **tsup ESM + DTS; `"use client"` on interactive modules; Next `transpilePackages`** | App Router packaging |
| **KD-23** | **Status canonical `danger/warning/success/neutral/info` + CSS aliases blocking/clear/pending** | Universal naming without stranding NDOS |
| **KD-24** | **0.1 ships no `@font-face` files**; interim `--font-sans` / `--font-mono` multi-face stacks locked (not Inter-only); consumers override for Geist/brand; OQ-3 = whether to ship font files later | License + anti-slop honesty |
| **KD-25** | **DOM props; `variant="primary"`; no react-aria compat on default entry** | Clean UDS API; codemod NDOS |
| **KD-26** | **0.x private/workspace until 1.0; OQ-1/2 gate publish workflow (PR-16)** | Avoid rename churn |
| **KD-27** | **v1 CSS component subset ships in `@uds/css/components` with BEM-like modifiers** | Multi-stack proof |
| **KD-28** | **Theme authoring SSOT = `themes/*` → build into `@uds/css`; persona = import not `data-persona`** | Single source |
| **KD-29** | **Source in git; `dist/` gitignored; publish built artifacts** | Resolves OQ-11 |
| **KD-30** | **Radius via `--uds-radius-*` then semantic + `@theme` map — no circular self-vars** | Fix sample pitfall |
| **KD-31** | **Brand packs must set `--brand-h`; default `:root --brand-h: 264`** | Fix NDOS latent gap; PR-03 pin |
| **KD-32** | **0.1 required = PR-01, 01b, 02–11, 13, 16; 0.1 optional = PR-15; 0.2 = 12, 14a/b, 18, 19** | Single checklist |
| **KD-33** | **Multi-package `@uds/*` over single fat package** | Alt 10 |
| **KD-34** | **`@uds/css` depends on `@uds/tokens` and re-exports `tokens.css` — no duplicated token SSOT** | One wiring path |
| **KD-35** | **Interim font stacks on `--font-sans` / `--font-mono` (Segoe UI / Helvetica Neue / Noto Sans… + mono stack)** | PR-04 contract without font package |
| **KD-36** | **CSS-kit components use `.uds-*`; overlays use Tailwind semantic utilities only (no `.uds-dialog` in 0.1)** | Clear dual-path |
| **KD-37** | **Icons: optional `ReactNode` slots + optional `@uds/react/icons` helpers; no icon peer in 0.1** | Unblock PR-09; OQ-4 for brand set |

---

## Open Questions

1. ~~**Package scope**~~ → **Resolved: `@uds/*`.**
2. ~~**Registry**~~ → **Resolved: GitHub Packages** (`@uds:registry=https://npm.pkg.github.com`).
3. **Ship font files later?** 0.1 interim stack locked (KD-24/35). OQ = whether to add a `@uds/font-geist` (or similar) package later.
4. **Default app icon set for products?** 0.1 primitives use slots + optional status SVGs (KD-37). OQ = product-standard set (AnimateIcons vs Lucide vs custom).
5. **Second framework priority:** Vue vs Svelte vs Web Components?
6. **NDOS adoption:** depend on `@uds/*` vs vendor sync?
7. **License:** MIT vs Apache-2.0?
8. **Figma:** variables ownership / sync cadence?
9. ~~Status naming~~ → **Resolved KD-23.**
10. ~~Compat subpath~~ → **Deferred; codemod preferred (KD-25).**
11. ~~Commit dist?~~ → **Resolved KD-29.**
12. **CLI PowerShell helpers?** Node-only sufficient for v1.
13. **size-limit budgets** after first real bundle measurement.

---

## References

### NDOS (authoritative local patterns)

- `docs/design/design-system.md`, `frontend-decisions.md`, `how-it-works.md`
- `app/src/styles/tokens.css`, `foundation/*`, `motion/*`, `themes.css`
- `app/src/app/globals.css`
- `app/src/components/ui/*`, `README.md`
- `AGENTS.md`
- `.grok/skills/ndos-design-ssot/SKILL.md`, `ndos-ui-screen/SKILL.md`

### External

- W3C DTCG, shadcn/ui, Radix, Tailwind v4 `@theme`, Style Dictionary, Changesets

---

## PR Plan

Effort note: ~20 PRs assumes sequential reviewable slices for **one** engineer over multiple weeks; **0.1 MVP** stops before CLI/SD. Sizing: S &lt;1d, M 1–2d, L 3–5d.

### PR-01 — Monorepo skeleton & agent entrypoint (S)

- **Title:** `chore: scaffold pnpm/turborepo monorepo and AGENTS.md`
- **Files:** root workspace files, `AGENTS.md`, `CLAUDE.md`, `agents/CONFLICT-ORDER.md`, `BANNED-PATTERNS.md`, `COMPONENT-INVENTORY.md` (stub table), ADR-0001
- **Deps:** none
- **Description:** Workspace tooling; AI conflict order; inventory SSOT stub.

### PR-01b — Shared package build toolchain (S) **[NEW]**

- **Title:** `chore: add @uds/tsconfig and tsup base for packages`
- **Files:** `packages/tsconfig/**`, root turbo `build` pipeline, example tsup config fragment, docs snippet for `"use client"` preservation
- **Deps:** PR-01
- **Description:** Unblocks publishable packages; no UI yet.

### PR-02 — Design documentation SSOT (M)

- **Title:** `docs: design-system, how-it-works, frontend-decisions, personas`
- **Files:** `docs/design/*`, governance stubs, **Implementation entrypoint** mirrored in README
- **Deps:** PR-01
- **Description:** Locks radius/motion/surface/brand vs status; consumer matrix; v1 support matrix.

### PR-03 — `@uds/tokens` hand CSS + golden fixture (M)

- **Title:** `feat(tokens): OKLCH tokens, brand-h:264, fonts, status aliases, golden vars`
- **Files:** `packages/tokens/**`, `test/fixtures/required-vars.json`, optional DTCG **schema draft** (non-blocking)
- **Deps:** PR-01b
- **Description:** Extract structure from NDOS `tokens.css`; default `--brand-h: 264` + brand aliases; `--font-sans` / `--font-mono` interim stacks; canonical status + aliases; golden test includes fonts + brand-h. JSON skeleton not required to publish CSS.

### PR-04 — `@uds/css` foundation, motion, **components**, themes build (L)

- **Title:** `feat(css): foundation, .uds-* components, motion, themes; re-export tokens`
- **Files:** `packages/css/**`, `themes/**` authoring SSOT, build re-export of `@uds/tokens`
- **Deps:** PR-03
- **Acceptance:** `dependencies["@uds/tokens"]`; export `@uds/css/tokens.css` from tokens package (no forked SSOT); ships `.uds-btn`, `.uds-input`, `.uds-textarea`, `.uds-card`, `.uds-badge`, `.uds-alert`; body uses `var(--font-sans)`; default theme; soft-saas persona; brand examples with `--brand-h`
- **Description:** Full CSS contract + KD-34 wiring. PR-15 is **0.1 optional** demos only.

### PR-05 — `@uds/tailwind` theme-inline bridge (S)

- **Title:** `feat(tailwind): non-circular @theme inline bridge`
- **Files:** `packages/tailwind/**` using `--uds-radius-*` / `--color-*` mappings
- **Deps:** PR-04

### PR-06 — Plain HTML playground (S)

- **Title:** `feat(playground-html): .uds-* without React`
- **Files:** `apps/playground-html/**`
- **Deps:** PR-04
- **Acceptance:** real buttons/inputs/cards using CSS kit classes (not empty placeholders)

### PR-06b — Multi-stack guides (S) **[NEW]**

- **Title:** `docs(guides): non-tailwind, css-in-js, vue-tokens, svelte-tokens`
- **Files:** `docs/guides/non-tailwind.md`, `css-in-js.md`, `vue-tokens.md`, `svelte-tokens.md`, `plain-html-css.md`
- **Deps:** PR-04
- **Description:** Copy-paste `var(--primary)` / `@uds/css` snippets; label adapters post-1.0. v1 multi-stack acceptance criterion.

### PR-07 — `@uds/react` core (M)

- **Title:** `feat(react): cn, Button, Input, Textarea, Card, Label`
- **Files:** `packages/react/**` (tsup, `"use client"`, exports map), Vitest
- **Deps:** PR-01b, PR-05
- **Description:** Tailwind peer; Radix slot dep; class parity with `.uds-btn` etc.

### PR-08 — Overlays & form controls (L)

- **Title:** `feat(react): Dialog, Sheet, Popover, Select, Checkbox, Switch, Radio, Tooltip, DropdownMenu, Separator`
- **Files:** listed components
- **Deps:** PR-07
- **Description:** **Tailwind semantic utilities only** (KD-36) — no `.uds-dialog`. Motion tier durations; a11y tests. NDOS dialog.tsx structural reference.

### PR-09 — Typography & feedback (M)

- **Title:** `feat(react): Heading, Text, Badge, Alert, Skeleton, EmptyState + optional status icons`
- **Files:** typography + feedback components; optional `@uds/react/icons` status SVGs
- **Deps:** PR-07
- **Description:** `icon?: ReactNode` on Badge/Alert/EmptyState; no lucide peer; optional five status helper SVGs (KD-37).

### PR-10 — Storybook + inventory sync (M)

- **Title:** `docs(storybook): a11y addon, stories for 0.1 stable set`
- **Files:** `apps/storybook/**`, update `COMPONENT-INVENTORY.md`
- **Deps:** PR-08, PR-09
- **Acceptance:** axe addon; fail docs on serious in CI config prep

### PR-11 — Next + Vite playgrounds (M)

- **Title:** `feat(playgrounds): Next App Router + Vite React references`
- **Files:** `apps/playground-next/**`, `apps/playground-vite/**`
- **Deps:** PR-05, PR-08, PR-09
- **Description:** `transpilePackages`; content globs; dashboard mini-recipe **may use Dialog**; verify client components.

### PR-12 — Agent skills, recipes, fixture (M)

- **Title:** `feat(agents): skills, screen recipes, settings-form fixture criterion`
- **Files:** `.grok/skills/**`, `.cursor/rules/**`, `SCREEN-RECIPES.md`, `PR-CHECKLIST-UI.md`, playground fixture doc
- **Deps:** PR-02, PR-06b, PR-10
- **Description:** `uds-bootstrap` marks CLI optional until PR-14. Agent acceptance: settings form recipe structure documented.

### PR-13 — ESLint import bans (S)

- **Title:** `feat(eslint-config): ban raw kit imports in apps`
- **Files:** `packages/eslint-config/**`, wire playgrounds
- **Deps:** PR-07 (iterative rules after real import paths exist)
- **Description:** Not full gradient AST ban.

### PR-14a — CLI `init` + `check` only (L)

- **Title:** `feat(cli): uds init and check for next, vite-react, html`
- **Files:** `packages/cli/**` templates, mutation regions, `uds.config.json` schema
- **Deps:** PR-06, PR-11, PR-13
- **Description:** Package mode default; file mutation table implemented; Tailwind v3 hard fail.

### PR-14b — CLI `add` vendor path (M) **[split]**

- **Title:** `feat(cli): uds add from local templates`
- **Files:** cli templates mirroring react components
- **Deps:** PR-14a, PR-09
- **Description:** Not remote shadcn registry.

### PR-15 — Theme demos & docs only (S) — **0.1 optional**

- **Title:** `docs(themes): brand switcher demos and packaging docs`
- **Files:** playground brand switcher, docs — **no second theme SSOT**
- **Deps:** PR-04, PR-11
- **Description:** **Not required for 0.1 done.** Themes already in PR-04; this is UX demo only.

### PR-16 — Changesets + CI (M)

- **Title:** `ci: verify pipeline, Changesets; release workflow gated on OQ-1/2`
- **Files:** `.github/workflows/*`, `.changeset/**`, `verify` script
- **Deps:** PR-10, PR-11
- **Gate:** If OQ-1/2 unresolved, ship CI verify only; **do not** publish public `@uds/*` names that may rename.
- **Pipeline:** lint → typecheck → test (incl. golden vars) → build packages → storybook → playgrounds; axe serious/critical fail when configured.

### PR-17 — Style Dictionary (L) — **0.3**

- **Title:** `feat(tokens): SD generation from DTCG with golden diff`
- **Files:** `packages/tokens/build/**`
- **Deps:** PR-03, PR-16
- **Description:** Dual-write → generate; CI drift fail; no consumer break before 1.0 (0.x).

### PR-18 — NDOS migration guide + extract script (M) — **0.2/0.3**

- **Title:** `docs(migration): extract script and migrate-from-ndos`
- **Files:** `scripts/extract-from-ndos.mjs`, `docs/guides/migrate-from-ndos.md` (data-brand, brand-h, variant codemod, status aliases)
- **Deps:** PR-04, PR-09

### PR-19 — Stable 0.2 components (M)

- **Title:** `feat(react): Avatar, Tabs, Breadcrumbs, IconButton, PasswordField`
- **Files:** those components only (overlays already in PR-08)
- **Deps:** PR-08
- **Description:** Reconciled inventory — **not** redoing Dropdown/Select.

### PR-20 — 1.0 readiness (M)

- **Title:** `release: 1.0 candidate — inventory freeze, a11y hard gates, changelog`
- **Files:** inventory freeze, Playwright smoke, VERSION docs
- **Deps:** PR-16, PR-19, PR-12; **OQ-1/2/3/4 closed**
- **Description:** Public 1.0.0 when gates pass.

### PR dependency graph

```mermaid
flowchart TB
  P01[PR-01 skeleton] --> P01b[PR-01b tsup/tsconfig]
  P01 --> P02[PR-02 docs]
  P01b --> P03[PR-03 tokens]
  P03 --> P04[PR-04 css+.uds]
  P04 --> P05[PR-05 tailwind]
  P04 --> P06[PR-06 html]
  P04 --> P06b[PR-06b multi-stack guides]
  P01b --> P07[PR-07 react core]
  P05 --> P07
  P07 --> P08[PR-08 overlays]
  P07 --> P09[PR-09 type/feedback]
  P07 --> P13[PR-13 eslint]
  P08 --> P10[PR-10 storybook]
  P09 --> P10
  P08 --> P11[PR-11 next/vite]
  P09 --> P11
  P05 --> P11
  P02 --> P12[PR-12 skills]
  P06b --> P12
  P10 --> P12
  P06 --> P14a[PR-14a cli init/check]
  P11 --> P14a
  P13 --> P14a
  P14a --> P14b[PR-14b cli add]
  P04 --> P15[PR-15 theme demos]
  P11 --> P15
  P10 --> P16[PR-16 ci]
  P11 --> P16
  P03 --> P17[PR-17 SD]
  P16 --> P17
  P04 --> P18[PR-18 ndos migrate]
  P09 --> P18
  P08 --> P19[PR-19 0.2 components]
  P16 --> P20[PR-20 1.0]
  P19 --> P20
  P12 --> P20
```

### Version milestones vs PRs

| Milestone | PRs included | Excludes |
|-----------|--------------|----------|
| **0.1 required** | 01, 01b, 02–11, 13, 16 (CI) | 14a/b, 15, 17, 18 |
| **0.1 optional** | 15 | — |
| **0.2** | 12, 14a, 14b, 18, 19 | 17 optional |
| **0.3** | 17 | — |
| **1.0** | 20 | — |

---

*End of UDS Complete Architecture Plan — Draft rev 2.1 (2026-07-17)*
