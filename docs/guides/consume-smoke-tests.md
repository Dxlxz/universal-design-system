# Consume smoke tests

**Purpose:** Prove a blank (or playground) Vite/Next app installs `@uds/*` correctly — CSS order, peers, ThemeProvider, build green.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Companions:** [`consume-monorepo.md`](./consume-monorepo.md) · [`consume-npm.md`](./consume-npm.md) · [`greenfield-app.md`](./greenfield-app.md)  
**Peers / versions:** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md) · [`frontend-version-matrix-2026.md`](../research/frontend-version-matrix-2026.md)  
**Entry:** [`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md)

---

## What “smoke” means

| Level | Goal | When |
|-------|------|------|
| **Manual smoke** | Human opens app; tokens, Button, focus, theme look right | Every consumer integration PR |
| **Playground smoke** | This monorepo’s reference apps still run | After peer/CSS/token changes |
| **CI smoke** | Install + typecheck + build (+ optional e2e) green | PR / main |

Smoke is **not** full visual regression. For that: Storybook + [`top-visual-qa-2026.md`](../research/top-visual-qa-2026.md).

---

## Reference apps in this monorepo

| App | Path | Stack | Smoke command (from repo root) |
|-----|------|-------|--------------------------------|
| HTML / CSS kit | `apps/playground-html` | `@uds/css` only | `pnpm run playground:html` or `pnpm run dev:html` |
| Vite React | `apps/playground-vite` | css + tailwind + react | `pnpm run playground:vite` or `pnpm run dev:vite` |
| Next App Router | `apps/playground-next` | css + tailwind + react | `pnpm run dev:next` |
| Storybook | `apps/storybook` | full facade gallery | `pnpm run dev:storybook` |

Full monorepo gate:

```bash
pnpm run verify
```

(`test:tokens` → lint → typecheck → test → build)

---

## Manual checklist (blank Vite or Next + `@uds/*`)

### A. Install & peers

- [ ] Node **≥ 20** (prefer 22 LTS)  
- [ ] Package manager **pnpm 9** (or org-forced single lockfile — don’t mix)  
- [ ] React app: `react` + `react-dom` **same major** (≥18; prefer 19.x)  
- [ ] `tailwindcss@^4` installed when using `@uds/react` / `@uds/tailwind`  
- [ ] Dependencies present:

| Stack | Packages |
|-------|----------|
| React + TW4 | `@uds/css`, `@uds/tailwind`, `@uds/react` |
| HTML / Vue / no TW | `@uds/css` only |

- [ ] **One** physical React copy (`pnpm why react` — no dual 18+19)  
- [ ] **No** Tailwind v3 alongside v4 for the same app  

Workspace example:

```json
{
  "dependencies": {
    "@uds/css": "workspace:*",
    "@uds/tailwind": "workspace:*",
    "@uds/react": "workspace:*",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "tailwindcss": "^4.1.11"
  }
}
```

### B. CSS import order

**Required order** (utilities after tokens):

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
```

Playground truth:

- Vite: [`apps/playground-vite/src/index.css`](../../apps/playground-vite/src/index.css)  
- Next: [`apps/playground-next/app/globals.css`](../../apps/playground-next/app/globals.css)  

Also:

- [ ] Content / `@source` includes **app files** and **`@uds/react` sources or dist** so semantic classes generate  
- [ ] Optional brand/persona imports after base theme (see [`frontend-decisions.md`](../design/frontend-decisions.md))  
- [ ] No second global CSS reset fighting UDS foundation  

### C. ThemeProvider (React)

- [ ] App root wrapped with `ThemeProvider` from `@uds/react`  
- [ ] Next: client `providers.tsx` pattern (see `apps/playground-next/app/providers.tsx`)  
- [ ] `defaultTheme` + `storageKey` set if dark/system required  
- [ ] `.dark` / brand attributes apply without FOUC strategy fighting SSR (Next: document known approach in app README)

```tsx
import { ThemeProvider } from "@uds/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="my-app-theme">
      {children}
    </ThemeProvider>
  );
}
```

### D. Facade usage

- [ ] Feature screen imports `Button` (etc.) from `@uds/react` or local `components/ui/*` re-export  
- [ ] **No** `import … from "@radix-ui/*"` in app feature code  
- [ ] Body uses `background: var(--background)` / `bg-background` and `text-foreground`  
- [ ] Form fields use **card** surface, not transparent wash  

### E. Runtime visual smoke

Open the app and verify:

| Check | Pass criteria |
|-------|----------------|
| Canvas | Page background is semantic canvas, not browser default white-only accident |
| Primary button | Renders; hover + **focus-visible** ring visible |
| Radius | Controls look 2/6/8 — not pill `rounded-2xl` slop |
| Typography | `var(--font-sans)` — not forced Inter-only branding |
| Theme toggle | If present: light/dark swaps surfaces |
| Reduced motion | OS reduce-motion doesn’t break usability |
| Async trio | Demo list/section has loading **or** empty **or** error path (not happy-only) |

### F. Build green

```bash
# from consumer app
pnpm run build
# Typecheck if separate
pnpm exec tsc --noEmit
```

Monorepo:

```bash
pnpm run verify
pnpm --filter @uds/playground-vite build
pnpm --filter @uds/playground-next build
```

- [ ] Production build succeeds  
- [ ] No missing CSS variable warnings for core semantics (if you log them)  
- [ ] Bundle doesn’t pull a second UI kit  

---

## CI ideas

### Minimal (recommended)

```yaml
# Conceptual — adapt to org Actions
jobs:
  uds-smoke:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install
      - run: pnpm run verify
      - run: pnpm --filter @uds/playground-vite build
      - run: pnpm --filter @uds/playground-next build
```

### Stronger

| Step | Tool |
|------|------|
| Token golden | `pnpm run test:tokens` (already in `verify`) |
| Component unit | Vitest in `@uds/react` |
| A11y | Storybook a11y addon / axe on playground route |
| E2E smoke | Playwright: open `/`, click Button, assert focus ring exists |
| Visual | Chromatic/Percy on Storybook (optional) |

### Consumer repo (published packages)

1. Clean install from GitHub Packages / npm  
2. Compile Vite + Next templates from docs  
3. Fail CI if peer dependency warnings for `tailwindcss` / `react` are unresolved  

---

## Failure → fix map

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Utilities missing (`bg-primary` no effect) | Wrong import order or missing `@source` for `@uds/react` | Match playground CSS; scan facade paths |
| Unstyled / no CSS variables | `@uds/css` not imported | Import `@uds/css` once at app root |
| Hooks error / invalid hook call | Dual React | Dedupe; peers discipline |
| TW classes purged | Content globs omit app or package | Add `@source` / content paths |
| Facade “works” but looks off | TW3 or missing theme-inline | Upgrade TW4; import theme-inline |
| Theme flash / no dark | Missing ThemeProvider or `.dark` on `html` | Wire provider; set class on documentElement |
| Build fails on Radix | App imported raw Radix incorrectly / peer hole | Use `@uds/react` only in features |

---

## Agent quick path

```text
1. Match consumer matrix (AGENTS.md)
2. Copy CSS order from playground-vite or playground-next
3. ThemeProvider at root (React)
4. One Button + one Input on a page
5. pnpm run build / pnpm run verify
6. Manual visual checklist
```

Stack pick first: [`docs/research/agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md).

---

## Related

| Doc | Why |
|-----|-----|
| [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md) | Import order + consumer matrix |
| [`migrate-to-uds.md`](./migrate-to-uds.md) | Brownfield smoke after each phase |
| [`docs/research/research-freshness-cadence.md`](../research/research-freshness-cadence.md) | When peers docs lag reality |
| [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) | UI PR gate |
