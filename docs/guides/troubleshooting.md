# Troubleshooting UDS

Failures → fix for Universal Design System installs, CSS, peers, and playgrounds.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Peer matrix (canonical):** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md)  
**Version pins:** [`docs/research/frontend-version-matrix-2026.md`](../research/frontend-version-matrix-2026.md)  
**Smoke:** [`consume-smoke-tests.md`](./consume-smoke-tests.md)  
**Index:** [`docs/guides/README.md`](./README.md)

---

## Quick triage

```text
Unstyled Button / missing utilities?
  → CSS import order + @source globs (content)

Wrong colors / transparent vars?
  → @uds/css not loaded or order wrong (tokens before theme-inline)

Invalid hook call / useState of null?
  → Dual React

peer tailwindcss@^4 / broken theme bridge?
  → Tailwind 3 installed — upgrade to ^4

Cannot find @uds/*?
  → Workspace / registry / link (publish may not exist yet)

Flash of light theme (FOUC)?
  → .dark applied after paint — script or suppressHydrationWarning

Node / pnpm errors in monorepo?
  → Node >=20, pnpm 9.15.x
```

---

## Dual React (invalid hook call)

### Symptoms

- `Invalid hook call. Hooks can only be called inside of the body of a function component`
- `Cannot read properties of null (reading 'useState')`
- ThemeProvider / Dialog crash only when linked from monorepo

### Cause

Two physical copies of `react` / `react-dom` resolve at runtime (app + linked package).

### Fix

```bash
pnpm why react
pnpm why react-dom
```

1. Align versions: same major for app and workspace peers (`>=18`; prefer one exact).
2. Ensure `@uds/react` treats React as **peer** (do not bundle React into the app’s dependency tree twice).
3. Vite monorepo: avoid prebundling mismatched copies:

```ts
// vite.config.ts (playground pattern)
optimizeDeps: {
  exclude: ["@uds/react", "@uds/css", "@uds/tailwind"],
},
// optional: resolve.dedupe: ["react", "react-dom"]
```

4. Next: `transpilePackages: ["@uds/react"]` and single React in app `dependencies`.
5. pnpm: check `public-hoist-pattern` / peer settings if a nested copy appears under `.pnpm`.

### Verify

- One `react` instance in the browser dependency graph  
- Theme toggle and Dialog open without hook errors  

---

## Tailwind v3 peer / bridge breakage

### Symptoms

- Peer dependency warnings: `tailwindcss@^4`  
- `@theme inline` ignored or unknown at-rule noise  
- Utilities never match UDS semantic theme keys  
- Old `@tailwind base; @tailwind components; @tailwind utilities;` stack mixed with TW4

### Cause

`@uds/react` and `@uds/tailwind` require **`tailwindcss@^4`**. There is **no** supported TW3 bridge.

### Fix

```bash
pnpm remove tailwindcss
pnpm add -D tailwindcss@^4
# Vite:
pnpm add -D @tailwindcss/vite
# Next:
pnpm add -D @tailwindcss/postcss
```

Use CSS-first entry:

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
```

Remove TW3-only config assumptions (`content` arrays in `tailwind.config.js` as the only scanner — prefer `@source` in CSS).

**No dual kit:** if you cannot upgrade TW yet, use **`@uds/css` + `.uds-*` only** — do not install `@uds/react`.

---

## Missing tokens / empty CSS variables

### Symptoms

- `background: var(--background)` computes empty  
- Buttons invisible (fg/bg both wrong)  
- Theme-inline maps to missing vars  

### Cause

Tokens not loaded, wrong import order, or forked incomplete CSS.

### Fix

1. Install and import `@uds/css` (pulls `@uds/tokens` transitively).
2. Order:

```css
@import "tailwindcss";           /* if TW */
@import "@uds/css";              /* tokens → foundation → motion → components → default theme */
@import "@uds/tailwind/theme-inline.css";  /* after tokens exist */
```

3. Do **not** import theme-inline alone.
4. Do **not** long-term copy a partial `tokens.css` into the app.
5. Monorepo: run token golden test:

```bash
pnpm run test:tokens
# or
node packages/tokens/test/required-vars.test.mjs
```

### Verify in DevTools

Computed style on `body` shows real OKLCH/color values for `--background`, `--foreground`, `--primary`.

---

## FOUC (flash of unstyled / wrong theme)

### Symptoms

- First paint light, then dark  
- Hydration warning on `<html>` className  
- Brief unstyled HTML before CSS loads  

### Causes & fixes

| Cause | Fix |
|-------|-----|
| Theme class set only after React hydration | Inline blocking script reading `localStorage` + `prefers-color-scheme` before paint; or next-themes with class strategy |
| CSS chunk late | Ensure global CSS imported from root layout/entry (`layout.tsx` / `main.tsx`) |
| Next hydration mismatch | `suppressHydrationWarning` on `<html>` (playground-next) |
| Missing CSS entirely | Fix resolve errors first — FOUC after CSS loads is theme-only |

Optional next-themes: **applicator only**, `attribute="class"`, dark class `dark`. See [`theming-brands.md`](./theming-brands.md).

---

## Content globs empty → styles missing

### Symptoms

- Raw-looking buttons (no `bg-primary`, padding, radius from CVA)  
- CSS variables **work** (page background OK) but utilities from `@uds/react` absent  
- Storybook/Vite: kit unstyled while app classes work  

### Cause

Tailwind v4 only generates classes it **sees**. Facade classes live inside `@uds/react` (`dist` or `src`), often **outside** the app directory.

### Fix

In global CSS, add `@source` for **both** app and facade:

**Monorepo (playground truth):**

```css
@source "../../../packages/react/src/**/*.{ts,tsx}";
@source "../../../packages/react/dist/**/*.js";
@source "./**/*.{ts,tsx}";
```

**Published / node_modules consumer:**

```css
@source "../node_modules/@uds/react/dist/**/*.js";
@source "./src/**/*.{ts,tsx}";
```

pnpm may nest packages — if the glob misses, resolve the real path:

```bash
# Windows PowerShell example
pnpm why @uds/react
# point @source at the package’s dist under .pnpm if needed
```

### Verify

Built CSS contains strings like `bg-primary`, `uds-btn`, `rounded-md` from facade class lists. Or DevTools: Button has utility classes with matching rules.

References: `apps/playground-vite/src/index.css`, `apps/playground-next/app/globals.css`, `apps/storybook/src/index.css`.

---

## `workspace:*` protocol failures

### Symptoms

- `ERR_PNPM_WORKSPACE_PKG_NOT_FOUND`  
- npm/yarn cannot parse `workspace:*`  
- CI install fails outside monorepo  

### Cause

`workspace:*` is a **pnpm/yarn workspace** protocol. It is correct **inside** this monorepo, wrong for published consumers.

### Fix

| Context | Use |
|---------|-----|
| App in UDS `apps/*` | `"@uds/css": "workspace:*"` |
| External published install | `"@uds/css": "^0.1.0"` + registry |
| External pre-publish | `link:` / `file:` / git / pack tarballs |

See [`consume-monorepo.md`](./consume-monorepo.md) · [`consume-npm.md`](./consume-npm.md).

If a **published** tarball still lists `@uds/css` peer as `workspace:*`, treat it as monorepo-only and install via workspace until the release rewrites peers to semver.

---

## Storybook issues

### Reference

`apps/storybook` — Storybook **8.6.x**, Vite, React 19, same CSS order as playgrounds.

### Symptoms → fix

| Symptom | Fix |
|---------|-----|
| Stories unstyled | Import CSS in preview / `src/index.css` with full order + `@source` for `@uds/react` |
| Tailwind not processing | Use `@tailwindcss/vite` in Storybook Vite config (as playground) |
| Dual React warnings | Align Storybook React with app; don’t hoist a second major |
| Addon peer noise after React 19 bump | Upgrade `@storybook/*` / `@storybook/test` together |
| a11y addon fails | Keep `@storybook/addon-a11y` version aligned with core 8.6.x |
| Can’t resolve `@uds/react` | Workspace install from monorepo root; build facade if using dist |
| Static build missing fonts/CSS | `storybook build`; verify `storybook-static` assets |

```bash
pnpm run dev:storybook   # :6006
pnpm --filter @uds/storybook build
```

---

## Node engine / package manager

### Symptoms

- `The engine "node" is incompatible`  
- pnpm version mismatch / frozen lockfile errors  
- Corepack refuses packageManager  

### Requirements (UDS monorepo)

| Field | Value |
|-------|--------|
| `engines.node` | **>=20** |
| `packageManager` | **pnpm@9.15.0** |

### Fix

```bash
node -v   # upgrade to 20+ (prefer 22 LTS)
corepack enable
corepack prepare pnpm@9.15.0 --activate
pnpm install
```

Do **not** mix npm and pnpm lockfiles in the monorepo. Consumers of published packages may use npm if peers resolve.

Turbo:

```bash
pnpm run verify   # test:tokens → lint → typecheck → test → build
```

---

## Vite-specific

| Symptom | Fix |
|---------|-----|
| `fs` deny reading monorepo packages | `server.fs.allow: [monorepoRoot]` as in playground-vite |
| Stale linked package | `optimizeDeps.exclude` for `@uds/*`; restart dev server |
| Alias to source breaks production | Alias only for local DS development; published apps use package exports |
| Port conflict | Playground uses `5173` — change `server.port` |

---

## Next-specific

| Symptom | Fix |
|---------|-----|
| Can’t compile `@uds/react` | `transpilePackages: ["@uds/react"]` |
| RSC error on hooks | Move interactive UI to `"use client"` |
| CSS package export errors | Import only documented exports (`@uds/css`, theme-inline) |
| Hydration theme warning | `suppressHydrationWarning` on `<html>` + optional FOUC script |
| PostCSS no-op | `postcss.config.mjs` with `@tailwindcss/postcss` only |

Playground: `apps/playground-next` on port **3001**.

---

## Registry / install

| Symptom | Fix |
|---------|-----|
| 401/403 GitHub Packages | `.npmrc` + `GITHUB_TOKEN` with `read:packages` + SSO |
| 404 `@uds/*` | Not published — use monorepo/link ([`consume-npm.md`](./consume-npm.md)) |
| Module not found `@uds/css` | Install it even though peerMeta marks optional |
| Types `ReactNode` clash | Align `@types/react` major with runtime |

---

## Theming / brand

| Symptom | Fix |
|---------|-----|
| Dark mode no effect | Ensure `.dark` on `<html>`; `@uds/css` loaded |
| Brand pack ignored | Import **after** `@uds/css` |
| Status colors changed with brand | Revert `--status-*` overrides — brand surface only |
| Soft radius unexpected | Remove accidental `soft-saas` import |

Full: [`theming-brands.md`](./theming-brands.md).

---

## Architecture mistakes (not “bugs”)

| Pattern | Why it hurts | Do instead |
|---------|--------------|------------|
| Dual UI kit (MUI + UDS) | Token + a11y fights | Facade only; migrate chrome |
| Raw Radix in features | Diverges from owned API | `@uds/react` exports |
| Hardcoded hex in screens | Breaks themes | Semantic tokens |
| Skip empty/error/loading | Product debt | Required states |
| Silent persona selection or a feature-local radius scale | Radius drift | Explicit base/persona decision and token overrides only |

Banned list: [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md).

---

## Verify after a fix

```bash
# monorepo
pnpm run verify

# playgrounds
pnpm run dev:vite
pnpm run dev:next
pnpm run dev:storybook
pnpm run dev:html
```

Manual smoke: [`consume-smoke-tests.md`](./consume-smoke-tests.md).

---

## Still stuck?

1. Diff your CSS against `apps/playground-vite/src/index.css` (or Next/Storybook twin).  
2. Diff peers against [`uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md).  
3. Confirm conflict order: [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) — runtime CSS + design-system docs win over old notes.  
4. Emit a Decision block only when changing stack — don’t silently add a second kit.
