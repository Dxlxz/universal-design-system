# UDS peer dependency & integration matrix (2026)

**Purpose:** Single reference for **what hosts can install `@uds/*`**, which peers are required, import order, Tailwind content globs, common install failures, and how to upgrade safely.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Facts from UDS **0.1.0** packages in this monorepo (read from `package.json` files).  
**Companions:** [`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md) · [`top-typescript-tooling-2026.md`](./top-typescript-tooling-2026.md)

Sources: `packages/*/package.json`, `apps/playground-*`, `apps/storybook`, root `package.json` (2026-07-17 tree).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Facade only** | Product code imports `@uds/react` (or local re-exports), never raw Radix/MUI/Ant dual kits |
| **Tailwind v4 for React facade** | `@uds/react` + `@uds/tailwind` assume TW **^4** |
| **Semantic tokens / CSS vars** | `@uds/css` (tokens) before utilities that reference them |
| **One React copy** | Peer `react` / `react-dom` must resolve once — dual React breaks hooks |
| **Node 20+ / pnpm 9** | Repo engines & `packageManager` field |
| **No TW3 bridge** | Unsupported — don’t polyfill v3 `@tailwind` directives |

---

## Package matrix (0.1.0)

| Package | Version | Runtime deps | Peer dependencies | Peer meta |
|---------|---------|--------------|-------------------|-----------|
| **`@uds/tokens`** | 0.1.0 | — | — | CSS-only SSOT |
| **`@uds/css`** | 0.1.0 | `@uds/tokens` (workspace) | — | Re-exports tokens + foundation/motion/components/themes |
| **`@uds/tailwind`** | 0.1.0 | — | `tailwindcss@^4` | `tailwindcss` **optional** peer (CSS-only package) |
| **`@uds/react`** | 0.1.0 | Radix primitives, CVA, clsx, tailwind-merge | `react@>=18`, `react-dom@>=18`, `tailwindcss@^4`, `@uds/css` | `@uds/css` **optional** peer (still install it in apps) |
| **`@uds/tsconfig`** | 0.1.0 | — | — | Shared TS bases |
| **`@uds/eslint-config`** | 0.1.0 | (see package) | — | Lint kit for apps |
| **`@uds/cli`** | 0.1.x | commander, etc. | — | Scaffold/tooling |

### `@uds/react` peers (authoritative)

```json
"peerDependencies": {
  "react": ">=18",
  "react-dom": ">=18",
  "tailwindcss": "^4",
  "@uds/css": "workspace:*"
},
"peerDependenciesMeta": {
  "@uds/css": { "optional": true }
}
```

**Note:** In a published registry build, `@uds/css` peer should be a semver range (e.g. `^0.1.0`), not `workspace:*`. Inside this monorepo, workspace protocol is correct.

### `@uds/react` dev toolchain (repo develops on)

| Tool | Version (devDependency) |
|------|-------------------------|
| `react` / `react-dom` | **^19.1.0** |
| `@types/react` / `@types/react-dom` | **^19.1.x** |
| `typescript` | **^5.8.3** |
| `vitest` | **^3.2.x** |
| `tsup` | **^8.5.x** |
| `tailwindcss` | pulled via peer/dev in apps (**^4.1.x** in playgrounds) |

### `@uds/tailwind` peers

```json
"peerDependencies": {
  "tailwindcss": "^4"
},
"peerDependenciesMeta": {
  "tailwindcss": { "optional": true }
}
```

Exports: `.` and `./theme-inline.css` → `src/theme-inline.css`.

### `@uds/css` exports (integration surface)

| Export | Purpose |
|--------|---------|
| `@uds/css` / `./index.css` | Full entry: tokens → foundation → motion → components → default theme |
| `./tokens.css` | Tokens re-export path |
| `./foundation.css` | Foundation |
| `./motion.css` | Motion tiers |
| `./components.css` | `.uds-*` kit |
| `./themes/default.css` | Default theme |
| `./themes/soft-saas.css` | Soft SaaS persona |
| `./themes/brands/*` | Brand packs (teal, emerald, amber, …) |

Internal order inside `@uds/css` entry: **tokens → foundation → motion → components → themes/default**.

### Root monorepo engines

| Field | Value |
|-------|--------|
| `engines.node` | **>=20** |
| `packageManager` | **pnpm@9.15.0** |
| `turbo` (dev) | **^2.5.4** |
| `typescript` (root dev) | **^5.8.3** |

---

## Supported host stacks ⭐

| Host | Install | CSS entry | Status |
|------|---------|-----------|--------|
| **Vite + React + Tailwind v4** | `@uds/css` + `@uds/tailwind` + `@uds/react` + `tailwindcss@^4` + `@tailwindcss/vite` | See [Import order](#import-order-for-css) | ⭐ Reference: `apps/playground-vite` |
| **Next.js App Router + TW4** | Same + `next@15.x` + `@tailwindcss/postcss` | `app/globals.css` | ⭐ Reference: `apps/playground-next` |
| **Storybook (React Vite)** | Same as Vite | Storybook `preview` / `src/index.css` | ⭐ Reference: `apps/storybook` |
| **HTML / no React** | `@uds/css` only (or path imports to tokens/foundation/…) | `@import "@uds/css"` or layered imports | ⭐ Reference: `apps/playground-html` |
| **Vue / Svelte / CSS Modules** | `@uds/css` (+ tokens) | `.uds-*` classes + CSS vars | ✅ CSS contract only |

### Playground versions (living examples)

| App | React | Tailwind | Notes |
|-----|-------|----------|-------|
| `playground-vite` | 19.1 | 4.1.x + `@tailwindcss/vite` | Primary DX reference |
| `playground-next` | 19.1 | 4.1.x + `@tailwindcss/postcss` | Next 15 App Router |
| `storybook` | 19.1 | 4.1.x | SB 8.6.x |
| `playground-html` | — | — | CSS-only |

---

## Unsupported / out of scope

| Setup | Why | What to do instead |
|-------|-----|--------------------|
| **Tailwind v3** | Peers require `^4`; `@theme inline` bridge is v4 | Upgrade to TW4 or use `@uds/css` classes only |
| **Dual UI kits** (MUI + UDS, Ant + UDS, Chakra + UDS, raw Radix + UDS) | Two design languages, two a11y models, token fights | **Facade only** — `@uds/react` |
| **Vue/Svelte React facade** | No `@uds/vue` / `@uds/svelte` in v1 | Tokens + `@uds/css` + guides |
| **CSS-in-JS styled UDS components** | Facade is TW/CVA/Radix | Use CSS vars from `@uds/css` if you must stay CSS-in-JS for *app* code; don’t expect `@uds/react` without TW |
| **React 17 / 16** | Peers `>=18` | Upgrade React |
| **Node 18** for this monorepo | `engines.node: >=20` | Node 20 LTS+ |
| **npm/yarn as monorepo PM for UDS repo** | Locked to pnpm 9 | Use pnpm (consumers of published packages may use npm if peers resolve) |

---

## React 18 vs 19

| Topic | Policy |
|-------|--------|
| **Peer range** | `react@>=18` and `react-dom@>=18` — **both supported** |
| **Repo development** | **React 19.1** + `@types/react@19` |
| **Types** | Match majors: React 18 app → `@types/react@18`; React 19 → `@types/react@19` |
| **APIs** | Facade avoids React 19-only requirements for basic components; still test on your target major |
| **Storybook / RTL** | Follow host React major; upgrade Storybook plugins if peer warnings appear |

```text
New app?
  → ⭐ React 19 + TW4 + @uds/react

Existing React 18 app?
  → Supported via peers; install matching types; run full visual/a11y smoke

React 17?
  → Unsupported — upgrade first
```

---

## Consumer install recipes

### React + Tailwind v4 (Vite or Next)

```bash
pnpm add @uds/react @uds/css @uds/tailwind react react-dom
pnpm add -D tailwindcss@^4 typescript@^5.8
# Vite:
pnpm add -D vite @vitejs/plugin-react @tailwindcss/vite
# Next:
pnpm add next
pnpm add -D @tailwindcss/postcss
```

Until public publish CI exists: consume via **workspace / git / monorepo path**, registry **GitHub Packages** (`@uds` scope) when configured.

### CSS only (HTML, Vue SFC, etc.)

```bash
pnpm add @uds/css
# pull tokens transitively via @uds/css dependency
```

Use `.uds-*` classes and semantic CSS variables. Do **not** install `@uds/react`.

---

## Import order for CSS

### ⭐ React + Tailwind apps (canonical)

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";

/* Monorepo: scan facade so utility classes used in @uds/react are generated */
@source "../../../packages/react/src/**/*.{ts,tsx}";
@source "../../../packages/react/dist/**/*.js";
@source "./**/*.{ts,tsx}";
```

Matches `apps/playground-vite/src/index.css`, `apps/playground-next/app/globals.css`, `apps/storybook/src/index.css`.

| Order | Why |
|-------|-----|
| 1. `tailwindcss` | TW4 engine / base |
| 2. `@uds/css` | Tokens + foundation + motion + components + default theme |
| 3. `@uds/tailwind/theme-inline.css` | `@theme inline` maps utilities → semantic vars |
| 4. `@source …` | Content detection for monorepo packages |
| 5. App overrides (rare) | Product-level tweaks only; no dual kits |

### Optional theme packs

After `@uds/css` (which already imports default theme), import a brand or persona **only if** you intend to override:

```css
@import "@uds/css";
@import "@uds/css/themes/soft-saas.css";
/* or */ @import "@uds/css/themes/brands/teal.css";
```

Prefer one persona/brand path — don’t stack conflicting themes without understanding cascade.

### HTML / CSS-only layered import (playground pattern)

When not using the single `@uds/css` entry:

```css
@import "@uds/tokens/tokens.css"; /* or path into package */
@import ".../foundation/index.css";
@import ".../motion/index.css";
@import ".../components/index.css";
@import ".../themes/default.css";
```

**Rule:** tokens before components before themes.

### JS entry

```tsx
import { ThemeProvider, Button } from "@uds/react";
// CSS imported once in app global CSS — not per component
```

---

## Tailwind content / `@source` globs (monorepo)

Tailwind v4 detects classes via **`@source`** (and project defaults). UDS components use utility classes inside `@uds/react`; if those files are outside the app directory, **utilities won’t generate** unless you source them.

| Glob | Purpose |
|------|---------|
| `packages/react/src/**/*.{ts,tsx}` | Dev against source in monorepo |
| `packages/react/dist/**/*.js` | Consuming built facade |
| App `./src/**/*` or `./**/*.{ts,tsx}` | Product screens |

**Published consumer (outside monorepo):**

```css
@source "../node_modules/@uds/react/dist/**/*.js";
@source "./src/**/*.{ts,tsx}";
```

Adjust relative path to your `node_modules` layout (pnpm may nest — point at the resolved `@uds/react` package files).

**Symptom of wrong globs:** “Classes missing,” unstyled buttons, only raw HTML look — CSS vars may work but `bg-primary` / CVA classes absent.

---

## React usage rules (compatibility)

| Do | Don’t |
|----|-------|
| `import { Button, Dialog, … } from "@uds/react"` | `import * as Dialog from "@radix-ui/react-dialog"` in features |
| Wrap app with `ThemeProvider` when using theme toggles | Fork second theme system |
| Pass `icon?: ReactNode` slots | Hard-depend on one icon pack inside the DS |
| Use semantic utilities / tokens | Hardcode hex/OKLCH in features |

---

## Common install errors and fixes

| Error / symptom | Likely cause | Fix |
|-----------------|--------------|-----|
| `peer tailwindcss@^4` warnings; broken theme | Tailwind 3 installed | `pnpm add -D tailwindcss@^4` (+ `@tailwindcss/vite` or `/postcss`) |
| `Module not found: @uds/css` | Optional peer not installed | `pnpm add @uds/css` |
| `Cannot find module '@uds/react'` | Not installed / wrong registry | Workspace link or configure GitHub Packages npmrc |
| Hooks error: “Invalid hook call” | Two copies of React | pnpm why react; dedupe; peers only; no bundle React into the lib for apps |
| Types mismatch `ReactNode` | `@types/react` 18 vs 19 clash | Align types major with React; check resolutions |
| Unstyled UDS components | Missing CSS import order or `@source` | Fix [import order](#import-order-for-css) + globs |
| `workspace:*` fail outside monorepo | Published install against workspace protocol | Use published semver range of `@uds/*` |
| Node engine errors | Node &lt; 20 in UDS repo | Upgrade Node |
| pnpm lock / frozen mismatch | Wrong PM version | Corepack enable; `packageManager: pnpm@9.15.0` |
| Next build can’t resolve CSS package exports | Wrong import path | Use `@uds/css` / documented exports only |
| `oklch` looks wrong / missing | Ancient browser outside [baseline](./browser-support-baseline-2026.md) | Stay on supported browsers; product Tier B fallbacks if mandated |

---

## Upgrade checklist (bumping peers)

When upgrading **React**, **Tailwind**, or **@uds/\***, run this list:

### 1. React 18 → 19 (or minor bumps)

- [ ] Bump `react` + `react-dom` together  
- [ ] Bump `@types/react` + `@types/react-dom` to matching major  
- [ ] Upgrade Testing Library / Storybook addons if peer warnings  
- [ ] `pnpm run typecheck` + component tests + Storybook smoke  
- [ ] Check `ThemeProvider` and client components (`"use client"`) on Next  

### 2. Tailwind 4.x minor

- [ ] Bump `tailwindcss` + `@tailwindcss/vite` or `@tailwindcss/postcss` together  
- [ ] Confirm `@import "tailwindcss"` still first  
- [ ] Re-verify `@uds/tailwind/theme-inline.css` maps (visual diff Storybook)  
- [ ] Re-check `@source` paths after dependency layout changes  

### 3. `@uds/*` 0.x → next 0.x

- [ ] Read changelog / DESIGN notes for token renames  
- [ ] Reinstall `@uds/css` + `@uds/react` + `@uds/tailwind` aligned versions  
- [ ] Grep for removed exports / component API breaks  
- [ ] Token test / visual QA on brand + status colors  
- [ ] Confirm no accidental raw Radix imports crept back  

### 4. TypeScript 5.x

- [ ] Stay on **5.8+** aligned with repo when possible  
- [ ] Extend `@uds/tsconfig/*` — don’t drop `strict` / `noUncheckedIndexedAccess`  
- [ ] `pnpm run typecheck` across apps  

### 5. Node / pnpm / turbo (monorepo maintainers)

- [ ] Node **≥20**  
- [ ] pnpm **9.15.x** (or bump `packageManager` deliberately + CI)  
- [ ] Turbo 2.5.x pipeline still caches `typecheck`/`build`  

---

## Decision tree

```text
Building React product UI with UDS?
  → Install @uds/css + @uds/tailwind + @uds/react + tailwindcss@^4
  → CSS import order: tailwindcss → @uds/css → theme-inline → @source
  → Import components only from @uds/react

No Tailwind / Vue / HTML?
  → @uds/css only + .uds-* 
  → Do not use @uds/react

Still on Tailwind 3?
  → Upgrade to 4 or CSS-only path — no hybrid support

Want MUI + UDS together?
  → Reject dual kit — migrate chrome to facade

React 18 still?
  → OK (peers); develop/test on your major; types aligned

Monorepo missing styles on Button?
  → Fix @source globs to @uds/react src/dist
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vite or Next App Router + React 18|19 + Tailwind v4 + `@uds/css` + `@uds/tailwind` + `@uds/react` |
| **Domain** | Tech stack / DX |
| **Why** | Matches package peers and playground SSOT; single facade; modern CSS tokens |
| **Rejected** | TW3, MUI dual kit, Vue facade package, React 17 |
| **Debt risk** | Low if import order + single React copy enforced |
| **Source** | docs/research/uds-peer-compatibility-2026.md |
```

---

## Anti-patterns

| Don’t | Why | Do instead |
|-------|-----|------------|
| Install `@uds/react` without Tailwind 4 | Peer contract; utilities won’t match | TW4 + theme-inline **or** CSS-only kit |
| Import Radix in feature folders | Dual a11y/style paths | Facade exports |
| Bundle a second React in the design-system dist for apps | Hook breakage | `peerDependencies` + externalize |
| Deep-import `packages/react/src` from apps | Breaks publish | Package export `@uds/react` |
| Skip `@uds/css` because peer is optional | Optional ≠ unnecessary | Always install in real UIs |
| Mix soft-saas + default + 3 brand packs | Cascade chaos | One theme story |
| Pin random Radix versions in app | Diverges from facade | Let `@uds/react` own Radix |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Align React & types majors | Mix React 19 runtime with React 18 types casually |
| Use playgrounds as integration SSOT | Invent a fourth CSS order |
| pnpm in UDS monorepo | Fight the `packageManager` field |
| Document product-specific `@source` | Assume TW scans node_modules magic without config |
| Keep status tokens fixed | Restyle `--status-*` for brand fashion |

---

## Quick reference — minimum versions

| Dependency | Minimum / range | Notes |
|------------|-----------------|-------|
| **Node** (UDS repo) | >=20 | engines |
| **pnpm** (UDS repo) | 9.15.0 | packageManager |
| **TypeScript** | 5.8.x (dev) | strict bases |
| **React** | >=18 | Dev on 19.1 |
| **react-dom** | >=18 | Match react |
| **tailwindcss** | ^4 | Required for facade path |
| **@uds/css** | 0.1.x aligned | Install with react path |
| **@uds/tailwind** | 0.1.x | theme-inline bridge |
| **@uds/react** | 0.1.x | Radix + CVA facade |
| **Next** (playground) | ^15.3 | App Router sample |
| **Vite** (playground) | ^6.3 | Sample |

---

## References

- `packages/react/package.json` — peers & devVersions  
- `packages/tailwind/package.json` — TW4 peer  
- `packages/css/package.json` — exports & `@uds/tokens` dependency  
- `package.json` (root) — node, pnpm, turbo  
- `apps/playground-vite`, `apps/playground-next`, `apps/storybook`, `apps/playground-html`  
- AGENTS.md consumer matrix  

**Last research pass:** 2026-07-17
