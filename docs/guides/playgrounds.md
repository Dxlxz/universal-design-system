# Playgrounds & Storybook

**Purpose:** Run the reference apps that prove `@uds/*` works — CSS kit, Vite, Next, and Storybook.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Entry:** [`AGENTS.md`](../../AGENTS.md)  
**Day-1 setup:** [`contributing-day1.md`](./contributing-day1.md)  
**Smoke checklist:** [`consume-smoke-tests.md`](./consume-smoke-tests.md)  
**Peers:** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md)

---

## Quick matrix

| App | Package name | Path | Root script(s) | Default port | Stack | What it proves |
|-----|--------------|------|----------------|--------------|-------|----------------|
| **HTML** | `@uds/playground-html` | `apps/playground-html` | `pnpm run dev:html` · `playground:html` | **4173** | Static HTML + CSS | `@uds/css` / `.uds-*` **without** React or Tailwind |
| **Vite** | `@uds/playground-vite` | `apps/playground-vite` | `pnpm run dev:vite` · `playground:vite` | **5173** | Vite 6 + React 19 + TW4 | Primary DX reference for `@uds/react` |
| **Next** | `@uds/playground-next` | `apps/playground-next` | `pnpm run dev:next` | **3001** | Next 15 App Router + React 19 + TW4 | App Router + PostCSS TW4 + `ThemeProvider` boundary |
| **Storybook** | `@uds/storybook` | `apps/storybook` | `pnpm run dev:storybook` | **6006** | Storybook 8 + React + TW4 | Component contract, controls, a11y addon |

All apps depend on workspace `@uds/*` (`workspace:*`). Install **once from monorepo root**.

---

## Prerequisites

```bash
# Node >= 20, pnpm 9
cd "Universal Design System"
npx pnpm@9.15.0 install
pnpm run verify   # optional but recommended before trusting local builds
```

---

## Commands (from repo root)

```bash
# HTML / CSS kit
pnpm run dev:html
# alias:
pnpm run playground:html

# Vite + React + Tailwind v4
pnpm run dev:vite
# alias:
pnpm run playground:vite

# Next.js App Router
pnpm run dev:next

# Storybook
pnpm run dev:storybook
```

Filter form (equivalent):

```bash
pnpm --filter @uds/playground-html dev
pnpm --filter @uds/playground-vite dev
pnpm --filter @uds/playground-next dev
pnpm --filter @uds/storybook dev
```

---

## 1. Playground HTML — port **4173**

### Run

```bash
pnpm run dev:html
# opens static server: npx serve . -p 4173  (via package script)
```

Browse: `http://localhost:4173`

### What it proves

| Check | Why it matters |
|-------|----------------|
| Tokens + foundation paint without a bundler | CSS contract is real, not React-only |
| `.uds-*` kit classes | Non-Tailwind / Vue / plain HTML consumers |
| No `@uds/react` required | Consumer matrix row “CSS only” |

### Package scripts (`apps/playground-html/package.json`)

| Script | Behavior |
|--------|----------|
| `dev` | `npx --yes serve . -p 4173` |
| `build` | No-op message (static) |

### Notes

- CSS may be linked via relative paths into packages depending on the playground files — if styles 404 after a restructure, re-check `index.html` / `styles.css` imports.  
- No React HMR; edit CSS and hard-refresh.

---

## 2. Playground Vite — port **5173**

### Run

```bash
pnpm run dev:vite
```

Browse: `http://localhost:5173`

### What it proves

| Check | Why it matters |
|-------|----------------|
| Full install row: css + tailwind + react | Happy path for product apps |
| TW4 via `@tailwindcss/vite` | Reference Vite config |
| Facade components compose on a page | Not just isolated stories |
| Dev alias to `@uds/react` **source** | HMR against facade while developing |

`apps/playground-vite/vite.config.ts` sets `server.port = 5173` and aliases `@uds/react` to `packages/react/src` for local DX. Published consumers resolve `dist` instead.

### Package scripts

| Script | Behavior |
|--------|----------|
| `dev` | `vite` |
| `build` | `tsc -b && vite build` |
| `preview` | `vite preview` |
| `typecheck` | `tsc -b` |

### Smoke while it’s open

- [ ] Background / foreground / card surfaces  
- [ ] Primary button + focus visible  
- [ ] Form field on **card** surface (not transparent wash)  
- [ ] Dark mode if the playground exposes a toggle  
- [ ] Reduced motion OS setting doesn’t break usability  

---

## 3. Playground Next — port **3001**

### Run

```bash
pnpm run dev:next
```

Browse: `http://localhost:3001`  
(`next dev -p 3001` — **not** the Next default 3000, so it can sit beside other apps.)

### What it proves

| Check | Why it matters |
|-------|----------------|
| App Router layout + `globals.css` import order | Real Next consumer path |
| `@tailwindcss/postcss` pipeline | Next-specific TW4 |
| `ThemeProvider` in a client `Providers` boundary | RSC-safe wiring |
| `transpilePackages: ['@uds/react']` | Workspace package compilation |

See `apps/playground-next/README.md`.

### Package scripts

| Script | Behavior |
|--------|----------|
| `dev` | `next dev -p 3001` |
| `build` | `next build` |
| `start` | `next start -p 3001` |
| `typecheck` | `tsc --noEmit` |

### Notes

- If `next` fails to install (network policy), **skip this app** and use Vite + Storybook.  
- Production smoke: `pnpm --filter @uds/playground-next build && pnpm --filter @uds/playground-next start`.

---

## 4. Storybook — port **6006**

### Run

```bash
pnpm run dev:storybook
```

Browse: `http://localhost:6006`  
(`storybook dev -p 6006`)

### What it proves

| Check | Why it matters |
|-------|----------------|
| Per-component API surface | Props, variants, composition |
| A11y addon | Facade merge bar |
| Visual SSOT for reviewers | PR evidence without running a full app |
| Static build | `storybook build -o storybook-static` for deployable docs |

Stories live under `apps/storybook/src/stories/` (Button, Input, Card, Dialog, Badge, Alert, …). Expand when inventory gains components.

### Package scripts

| Script | Behavior |
|--------|----------|
| `dev` | `storybook dev -p 6006` |
| `build` | `storybook build -o storybook-static` |
| `typecheck` | `tsc --noEmit` |

---

## Port summary

| Port | Service |
|------|---------|
| **4173** | playground-html (`serve`) |
| **5173** | playground-vite (Vite dev) |
| **3001** | playground-next (Next dev/start) |
| **6006** | Storybook |

Run multiple at once in separate terminals — ports do not collide by default.

---

## What each app is *not*

| App | Not for |
|-----|---------|
| HTML | Testing React peers or TW `@theme` |
| Vite | Next-specific RSC/`transpilePackages` issues |
| Next | Fastest facade HMR (prefer Vite while editing `@uds/react`) |
| Storybook | Full app routing / data fetching |

Use **Vite** for facade development speed; **Storybook** for API contract; **Next** before claiming App Router support; **HTML** before claiming CSS-only support.

---

## After package changes — recommended smoke order

```text
1. pnpm run verify
2. Storybook — touched components
3. Vite playground — composition
4. Next playground — if you touched import order, providers, or Next-sensitive exports
5. HTML playground — if you touched @uds/css kit or tokens
```

Align with [`consume-smoke-tests.md`](./consume-smoke-tests.md).

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| `@uds/css` / `@uds/react` not found | Install not from root | `pnpm install` at monorepo root |
| Vite styles missing utilities used only in facade | `@source` globs incomplete | Match playground `index.css` `@source` paths to `packages/react` |
| Next 500 / module not transpiled | Missing `transpilePackages` | Ensure `next.config` includes `@uds/react` |
| Port already in use | Another process | Kill process or set port: Vite `server.port`, Storybook `-p`, Next `-p`, HTML `serve -p` |
| HTML unstyled | Wrong CSS path / not serving from app dir | Run via package `dev` script so cwd is `apps/playground-html` |
| Storybook stale components | Viewing old static build | Use `dev`, not only `storybook-static` |
| Dual React / hooks error | Multiple React copies | `pnpm why react`; hoist via workspace |
| TW3 habits in a new sample | Unsupported | TW **^4** only for facade playgrounds |
| `verify` green but playground ugly | Visual-only change / wrong theme import | Check import order: `tailwindcss` → `@uds/css` → `theme-inline` |
| Windows path / space in folder name | Tooling edge cases | Prefer running via pnpm filters from root; quote paths |
| Next won’t install offline | Registry blocked | Skip Next; rely on Vite + Storybook |

### Change a port temporarily

```bash
# Vite
pnpm --filter @uds/playground-vite exec vite --port 5174

# Storybook
pnpm --filter @uds/storybook exec storybook dev -p 6007

# Next
pnpm --filter @uds/playground-next exec next dev -p 3002

# HTML
pnpm --filter @uds/playground-html exec npx --yes serve . -p 4174
```

---

## Related

| Doc | Why |
|-----|-----|
| [`contributing-day1.md`](./contributing-day1.md) | First-time setup |
| [`greenfield-app.md`](./greenfield-app.md) | Copy patterns into a new product app |
| [`consume-monorepo.md`](./consume-monorepo.md) | Workspace dependency pattern |
| [`upgrade-uds.md`](./upgrade-uds.md) | After bumping packages, re-smoke here |
| [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md) | Version matrix these apps implement |
