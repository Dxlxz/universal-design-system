# Greenfield app playbook

How to start a **new product** on Universal Design System without inventing a second design system.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Entry:** this whole UDS folder · [`docs/start/GREENFIELD.md`](../start/GREENFIELD.md) · [`docs/start/INSTALL.md`](../start/INSTALL.md) · [`AGENTS.md`](../../AGENTS.md)  
**Stack decisions:** [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md) · playbook: [`docs/research/agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md)  
**Phases · modules · consume:** [`consistency-phases-modules-playbook.md`](./consistency-phases-modules-playbook.md)  
**Naming · files · SemVer · docs:** [`naming-standardization-versioning-playbook.md`](./naming-standardization-versioning-playbook.md)  
**Peers:** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md)  
**Index:** [`docs/guides/README.md`](./README.md)

---

## Outcome

By the end of this playbook you will have:

1. A **chosen consumer row** (React+TW4, or CSS-only).
2. A **scaffolded app** with correct peers and CSS import order.
3. **Theme** wired (light/dark; optional brand/persona).
4. **First screens** using the facade or `.uds-*` kit — with empty/loading/error.
5. A green **verify / smoke** pass.

---

## 1. Choose stack (be decisive)

Open [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md) and pick the **Default (⭐)**. Do not ship equal-weight option lists to the user.

### Consumer matrix

| App type | Install | Do **not** use |
|----------|---------|----------------|
| **React + Tailwind v4** ⭐ product default | `@uds/css` + `@uds/tailwind` + `@uds/react` | Raw `@radix-ui/*`, MUI, Ant, Chakra, HeroUI in features |
| **No Tailwind** (HTML, Vue SFC, CSS Modules) | `@uds/css` only + `.uds-*` | `@uds/react` |
| **CSS-in-JS** | `@uds/css` for CSS variables | `@uds/react` facade in v1 |

### Host pick (React path)

| Host | When | Guide | Reference app |
|------|------|-------|---------------|
| **Vite + React** ⭐ SPA / admin tools | Fast DX, no SSR need | [`vite-react-uds.md`](./vite-react-uds.md) | `apps/playground-vite` |
| **Next App Router** ⭐ product web | SSR, routes, SEO, RSC shells | [`nextjs-uds.md`](./nextjs-uds.md) | `apps/playground-next` |
| **Storybook** | Component gallery | — | `apps/storybook` |
| **Plain HTML** | Marketing / static kit proof | [`plain-html-css.md`](./plain-html-css.md) | `apps/playground-html` |
| **Vue / Svelte** | Existing non-React | [`vue-tokens.md`](./vue-tokens.md) · [`svelte-tokens.md`](./svelte-tokens.md) | CSS contract only |

### Hard stack bans

| Ban | Why |
|-----|-----|
| Tailwind **v3** + `@uds/react` | Peers require `^4`; no TW3 bridge |
| Dual UI kits | Two languages, a11y models, token fights |
| React **17** | Peers `>=18` |
| Node **18** for this monorepo | `engines.node: >=20` |
| Second theme SSOT in JS | CSS variables own color |

### Decision block template

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | e.g. Vite + React 19 + TW4 + @uds/css + @uds/tailwind + @uds/react |
| **Domain** | Tech stack |
| **Why** | Matches peers + playground SSOT; single facade |
| **Rejected** | TW3, dual kit, Vue facade package |
| **Debt risk** | Low if import order + one React enforced |
| **Source** | agents/decisions/tech-stack.md · greenfield-app.md |
```

---

## 2. Prerequisites

| Tool | Requirement |
|------|-------------|
| Node | **≥ 20** (prefer 22 LTS) |
| Package manager | **pnpm 9** in UDS monorepo (`packageManager: pnpm@9.15.0`) |
| TypeScript | **5.8+** recommended |
| React (if React path) | **≥ 18** (prefer **19.1** as playground) |
| Tailwind (if React facade) | **^4** + `@tailwindcss/vite` **or** `@tailwindcss/postcss` |

```bash
node -v   # v20+
corepack enable
corepack prepare pnpm@9.15.0 --activate
```

---

## 3. Scaffold

### Option A — inside UDS monorepo (⭐ while packages are private)

1. Create `apps/my-product` (copy playground structure).
2. Depend on workspace packages:

```json
{
  "dependencies": {
    "@uds/css": "workspace:*",
    "@uds/tailwind": "workspace:*",
    "@uds/react": "workspace:*",
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "tailwindcss": "^4.1.11",
    "typescript": "^5.8.3"
  }
}
```

3. From repo root:

```bash
pnpm install
pnpm --filter @uds/react build
```

Full workspace notes: [`consume-monorepo.md`](./consume-monorepo.md).

### Option B — external app

1. Scaffold host (`pnpm create vite` / `pnpm create next-app`).
2. Consume UDS via **link**, **git**, or **GitHub Packages** when available.
3. See [`consume-npm.md`](./consume-npm.md) — until publish CI, **prefer monorepo**.

### Option C — CSS only

```bash
pnpm add @uds/css
# use .uds-* classes + semantic CSS variables
```

See [`non-tailwind.md`](./non-tailwind.md) · [`plain-html-css.md`](./plain-html-css.md).

---

## 4. Consume path — CSS order (non-negotiable)

### React + Tailwind v4 (canonical)

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";

/* Must scan facade package or utilities never generate */
@source "../path/to/@uds/react/dist/**/*.js";
@source "./**/*.{ts,tsx}";
```

Monorepo playground truth:

- Vite: [`apps/playground-vite/src/index.css`](../../apps/playground-vite/src/index.css)
- Next: [`apps/playground-next/app/globals.css`](../../apps/playground-next/app/globals.css)
- Storybook: [`apps/storybook/src/index.css`](../../apps/storybook/src/index.css)

| Order | Import | Role |
|-------|--------|------|
| 1 | `tailwindcss` | TW4 engine |
| 2 | `@uds/css` | Tokens → foundation → motion → components → default theme |
| 3 | theme-inline | Maps utilities → semantic vars |
| 4 | `@source` | Content for app + facade |

SSOT: [`frontend-decisions.md`](../design/frontend-decisions.md) · [`uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md).

### JS entry

```tsx
import { ThemeProvider, Button } from "@uds/react";
// CSS once in global entry — not per component
```

---

## 5. Theme

| Dimension | Mechanism | Notes |
|-----------|-----------|-------|
| **Light / dark** | `.dark` on `<html>` | Use `ThemeProvider` from `@uds/react` |
| **Brand** | Import pack + optional `data-brand` | teal / emerald / amber; default blue hue 264 |
| **Persona** | Import only | `@uds/css/themes/soft-saas.css` → radius 6/12/16 |
| **Status** | Fixed | Never restyle `--status-*` for brand fashion |

```tsx
// React root
<ThemeProvider defaultTheme="system" storageKey="uds-theme">
  <App />
</ThemeProvider>
```

Full guide: [`theming-brands.md`](./theming-brands.md).  
Research: [`top-theming-multi-brand-2026.md`](../research/top-theming-multi-brand-2026.md).

---

## 6. First screens (AI recipe)

Follow the screen build order from [`AGENTS.md`](../../AGENTS.md):

```
1. Wireframe / layout intent (structure first)
2. Tokens & surfaces (background, card, primary, status)
3. Facade components / .uds-* classes (not raw HTML chrome)
4. Typography roles (Heading / Text)
5. Empty + loading + error states (required, not optional)
6. Focus, keyboard, reduced-motion check
7. Self-check against BANNED-PATTERNS.md + PR checklist
```

### Minimum first screen

- Shell: `bg-background text-foreground`, header on `bg-card` / border
- One primary CTA (`Button variant="primary"`)
- One form on **card** surface (not transparent wash on canvas)
- Status example: **icon + label + color** (`Badge` + `StatusSuccess` etc.)
- Empty state: `EmptyState` with action
- Loading: `Skeleton` or pending Button (`isPending`)
- Error: `Alert variant="danger"` with icon

Recipes: [`agents/SCREEN-RECIPES.md`](../../agents/SCREEN-RECIPES.md)  
Inventory: [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md)  
Empty/loading/error research: [`top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md)

### Semantic tokens only

```tsx
// ✅
<div className="bg-card text-foreground border-border" />

// ❌
<div style={{ background: "#1e293b", borderRadius: 16 }} />
```

Use semantic `--radius-sm/md/lg` tokens from the current base **2 / 6 / 8** or a documented persona. No `rounded-2xl` ad-hoc. Concentric: `inner ≈ outer − gap`.

Motion tiers: 0ms safety · ≤150ms chrome · 200ms popover · 300ms overlay · honor `prefers-reduced-motion`.

---

## 7. Verify

### Monorepo

```bash
pnpm run verify
# expands: test:tokens → lint → typecheck → test → build
```

### App-level

```bash
# Vite playground
pnpm run dev:vite
pnpm --filter @uds/playground-vite build

# Next playground
pnpm run dev:next
pnpm --filter @uds/playground-next build

# Storybook
pnpm run dev:storybook
```

### Manual smoke checklist (abbreviated)

- [ ] Node ≥ 20, single package manager lockfile  
- [ ] React + types same major; one physical React  
- [ ] `tailwindcss@^4` present for facade path  
- [ ] CSS order: tailwindcss → `@uds/css` → theme-inline  
- [ ] `@source` includes `@uds/react`  
- [ ] ThemeProvider at root  
- [ ] Button primary looks branded  
- [ ] `.dark` toggles surfaces  
- [ ] Empty + error + loading exist on first real screen  

Full matrix: [`consume-smoke-tests.md`](./consume-smoke-tests.md).

### PR self-check

- [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)
- [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md)
- [`docs/design/wcag-checklist.md`](../design/wcag-checklist.md)

---

## 8. Anti-patterns (do not invent)

| Don’t | Why | Do instead |
|-------|-----|------------|
| Feature-local radius scale or an undeclared persona | Breaks one coherent product scale | Use the current base tokens or explicitly select/import a documented persona |
| Second UI kit beside facade | Dual a11y + tokens | `@uds/react` only |
| Generic unbranded gradient chrome as “premium” | Template slop and contrast risk | Semantic brand surface; document intentional marketing art |
| Inter-only brand face | Token fonts | `--font-sans` / brand faces via tokens |
| Emoji as status | Color-only meaning fails a11y | Icon + label + color |
| Happy-path-only screens | Ops debt | Empty + loading + error |
| Domain map/aviation chrome in core packages | Scope leak | Product or `extensions/` |
| Hardcoded hex/OKLCH in features | Breaks themes | Semantic tokens / utilities |
| Restyle `--status-*` for brand | Status is global meaning | Brand packs only touch brand surface |
| Raw Radix in feature folders | Diverges from facade | Import from `@uds/react` |
| Skip `@uds/css` because peer is optional | Optional ≠ unnecessary | Always install for real UIs |

---

## 9. Suggested first week plan

| Day | Focus |
|-----|--------|
| 1 | Stack Decision block; scaffold; CSS order; Button smoke |
| 2 | ThemeProvider + dark; optional brand pack |
| 3 | Settings form screen (Card, Input, Label, Alert) |
| 4 | Dashboard glance (KPI cards, badges, EmptyState, Dialog) |
| 5 | Lint (`@uds/eslint-config` if available), a11y pass, smoke checklist |

Clone behavior from `apps/playground-vite/src/App.tsx` for a proven composition sample.

---

## 10. Related guides

| Guide | When |
|-------|------|
| [`vite-react-uds.md`](./vite-react-uds.md) | Full Vite walkthrough |
| [`nextjs-uds.md`](./nextjs-uds.md) | Full Next walkthrough |
| [`consume-monorepo.md`](./consume-monorepo.md) | Workspace linking |
| [`consume-npm.md`](./consume-npm.md) | Registry / `.npmrc` |
| [`theming-brands.md`](./theming-brands.md) | Brands & persona |
| [`troubleshooting.md`](./troubleshooting.md) | Failures → fix |
| [`migrate-to-uds.md`](./migrate-to-uds.md) | Not greenfield — existing kit |

Ship with intentional empty/loading/error states — happy path only is a reject.
