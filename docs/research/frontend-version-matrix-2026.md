# Frontend version matrix (2026) — **CRITICAL SSOT**

**Purpose:** Single source of truth for **target major/minor lines** and known compatibility when installing UDS or building consumer apps.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**As of:** **2026-07-17**  
**UI note:** Versions don’t paint pixels — wrong majors do (dual React, TW3 + facade). UDS still owns look: tokens, radius **2 / 6 / 8**, motion tiers.  
**Verify at install time:** Patch lines move weekly. Run `pnpm view <pkg> version` / check npm before locking. This doc records **supported lines**, not eternal pins.

**Companions:** [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) (peer edge cases detail) · [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) · [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) · [`top-js-runtimes-2026.md`](./top-js-runtimes-2026.md) · [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) · [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) · [`top-testing-2026.md`](./top-testing-2026.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md)

---

## How to read this SSOT

| Column | Meaning |
|--------|---------|
| **Target line** | Major (and recommended minor band) for greenfield / UDS monorepo |
| **UDS monorepo (living)** | What this repo actually pins or ranges today |
| **Peers** | What must satisfy `@uds/*` or playground packages |
| **Notes** | Breakages, upgrade posture |

**Policy:** Prefer **one major** of each tool per app. Dual React or dual Tailwind majors = hidden debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **`@uds/react` requires Tailwind CSS v4** | Peer `tailwindcss@^4` — TW3 is unsupported |
| **React peer `>=18`, ship on 19.x** | 18 works; monorepo and playgrounds target **19.1+** |
| **Node `engines`: `>=20`** | Prefer **22 LTS** for local + CI; 18 is EOL |
| **One package manager** | `packageManager: pnpm@9.x` |
| **Verify npm before major bumps** | Matrix ages; CI `pnpm run verify` is truth for this repo |
| **Don’t dual-install React** | Hoisting bugs break hooks; use pnpm peers discipline |
| **Storybook plugin majors match Storybook** | Mismatched `@storybook/*` packages fail silently/loudly |

---

## UDS monorepo living pins (snapshot 2026-07-17)

| Package / field | Living range | Where |
|-----------------|--------------|--------|
| **Node engines** | `>=20` | Root `package.json` |
| **pnpm** | `9.15.0` (`packageManager`) | Root |
| **Turborepo** | `^2.5.4` | Root devDependency |
| **TypeScript** | `^5.8.3` | Root + packages |
| **React / React DOM** | `^19.1.0` | Playgrounds, Storybook, `@uds/react` dev |
| **`@types/react` / `react-dom`** | `^19.1.x` | Apps |
| **Next.js** | `^15.3.4` | `playground-next` |
| **Vite** | `^6.3.5` | Vite playground, Storybook |
| **Tailwind CSS** | `^4.1.11` | React apps |
| **`@tailwindcss/vite` / `postcss`** | `^4.1.11` | Matching TW4 plugins |
| **Vitest** | `^3.2.4` | `@uds/react` |
| **tsup** | `^8.5.0` | `@uds/react`, `@uds/cli` |
| **Storybook** | `^8.6.14` (+ `@storybook/react-vite`) | `apps/storybook` |
| **Testing Library React** | `^16.3.0` | `@uds/react` tests |
| **`@uds/react` peers** | `react>=18`, `react-dom>=18`, `tailwindcss@^4` | `packages/react` |

---

## Core runtime & language

| Tool | Target line (2026-07-17) | UDS monorepo | Notes |
|------|--------------------------|--------------|-------|
| **Node.js** | **20.x or 22.x LTS** (prefer **22**) | `engines: >=20` | Vite 7+ often wants 20.19+ / 22.12+ — see runtimes doc |
| **TypeScript** | **5.8+** (5.8 / 5.9 band) | `^5.8.3` | Stick to one TS version across workspace |
| **pnpm** | **9.x** | `pnpm@9.15.0` | Corepack / `packageManager` field |
| **npm / Yarn** | Not default | — | OK only if org-forced; don’t mix lockfiles |
| **Bun** | Optional runtime/PM | Not monorepo PM | See [`top-js-runtimes-2026.md`](./top-js-runtimes-2026.md) |

---

## React platform

| Tool | Target line | UDS monorepo | Peer / consumer guidance |
|------|-------------|--------------|--------------------------|
| **React** | **19.x** (e.g. 19.1+) | `^19.1.0` | `@uds/react` peer **`>=18`** — 18.x still valid; prefer 19 |
| **React DOM** | **Match React major** | `^19.1.0` | Never mix 18 DOM + 19 React |
| **`@types/react`** | **19.x** with React 19 | `^19.1.8` | Types major tracks React |
| **`@types/react-dom`** | **19.x** | `^19.1.6` | Same |
| **JSX runtime** | Automatic | — | `react-jsx` in TS config |

### React compatibility notes

| Scenario | Status |
|----------|--------|
| React 19 + `@uds/react` | ⭐ Supported (monorepo default) |
| React 18.2+ + `@uds/react` | Supported via peer `>=18` |
| Dual React copies in monorepo | ❌ Broken hooks / context — fix pnpm peers |
| React 17 | ❌ Out of support for new UDS work |

---

## Meta-frameworks & bundlers (apps)

| Tool | Target line | UDS monorepo | Notes |
|------|-------------|--------------|-------|
| **Next.js** | **15.x** App Router (⭐ monorepo); **16.x** available stable mid-2026 | `^15.3.4` playground | Prefer App Router; verify React 19 peer on upgrade to 16 |
| **Vite** | **6.x** (monorepo); **7.x / 8.x** available 2025–2026 | `^6.3.5` | Bump when plugin ecosystem (Storybook, TW) confirms |
| **Turbopack** | Via Next.js | Next-managed | App bundler inside Next — not a separate app choice |
| **Webpack 5** | Maintain only | — | Not greenfield UDS app default |
| **tsup** | **8.x** | `^8.5.0` | ⭐ UDS **library** builds (`@uds/react`, CLI) |

See [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) and [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md).

---

## CSS & design-system packages

| Tool | Target line | UDS monorepo | Critical |
|------|-------------|--------------|----------|
| **Tailwind CSS** | **4.x ONLY** with `@uds/react` | `^4.1.11` | ❌ TW **3.x** + `@uds/react` unsupported |
| **`@tailwindcss/vite`** | **4.x** matching TW | `^4.1.11` | Vite apps |
| **`@tailwindcss/postcss`** | **4.x** matching TW | `^4.1.11` | Next / PostCSS apps |
| **`@uds/tokens`** | workspace / published 0.x | workspace | CSS variable SSOT |
| **`@uds/css`** | workspace / 0.x | workspace | Foundation + `.uds-*` |
| **`@uds/tailwind`** | workspace / 0.x | workspace | `@theme inline` bridge |
| **`@uds/react`** | workspace / 0.x | workspace | Facade; needs TW4 |

**Non-Tailwind apps:** install `@uds/css` only — do not force `@uds/react`.

---

## Monorepo orchestration

| Tool | Target line | UDS monorepo | Notes |
|------|-------------|--------------|-------|
| **Turborepo** | **2.x** | `^2.5.4` | ⭐ Task graph + cache |
| **pnpm workspaces** | with pnpm 9 | `pnpm-workspace.yaml` | Strict linking |
| **Changesets** | current major when publishing | later PR | Version `@uds/*` intentionally |

---

## Testing & Storybook

| Tool | Target line | UDS monorepo | Notes |
|------|-------------|--------------|-------|
| **Vitest** | **3.x** | `^3.2.4` | ⭐ Unit/component default |
| **jsdom / happy-dom** | recent | `jsdom ^26` | Prefer one environment |
| **Testing Library React** | **16.x** (React 19 era) | `^16.3.0` | Old RTL + React 19 = pain |
| **`@testing-library/user-event`** | recent 14.x | as needed | Pair with RTL |
| **Playwright** | **1.4x–1.5x** recent stable | not always root-pinned | ⭐ E2E default — verify npm |
| **Storybook** | **8.x** (monorepo); **9.x** when ecosystem ready | `^8.6.14` | Keep `@storybook/*` majors aligned |
| **`@storybook/react-vite`** | Match Storybook major | `^8.6.14` | Vite builder path |
| **axe / `@axe-core/playwright`** | recent | as needed | CI a11y |

---

## App ecosystem libraries (consumer defaults)

Versions below are **line targets** for UDS-era apps — not all are monorepo dependencies. **Verify npm at install.**

| Library | Target line | UDS stance |
|---------|-------------|------------|
| **TanStack Query** | **5.x** | ⭐ Server/async state |
| **TanStack Router** | **1.x** (current) | SPA routing option |
| **React Hook Form** | **7.x** | ⭐ Forms |
| **Zod** | **3.x** stable path; **4.x** when team upgrades deliberately | ⭐ Validation — don’t dual 3+4 |
| **Motion** (`motion` / `motion/react`) | current major (ex–Framer Motion) | Align with UDS motion tiers |
| **Zustand** | **5.x** band | Client chrome state when needed |
| **CVA** | `class-variance-authority` **0.7.x** | Already in `@uds/react` |
| **tailwind-merge** | **3.x** | Already in `@uds/react` |
| **Radix primitives** | current 1.x / 2.x per package | **Only via `@uds/react`** in features |

Details: [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) · [`top-animation-2026.md`](./top-animation-2026.md).

---

## Known breakages & anti-pairs

| Combination | Result | Prefer |
|-------------|--------|--------|
| **Tailwind v3 + `@uds/react`** | Utilities / `@theme` bridge mismatch; unsupported | **TW 4 only** or drop facade → `@uds/css` |
| **Dual React (18 + 19) in tree** | Invalid hook call, broken context | pnpm `dedupe` / peer rules; single version |
| **Old Testing Library + React 19** | Act/warnings, missing APIs | RTL **16.x** + matching types |
| **Storybook 7 plugins + Storybook 8/9 core** | Builder/addon failures | Align all `@storybook/*` to one major |
| **Vite major jump without plugin bump** | `@tailwindcss/vite`, Storybook Vite fail | Bump plugins in same PR |
| **Next 15/16 + React types mismatch** | Type errors on `params` / async APIs | Match `@types/react` to React; follow Next upgrade guide |
| **Jest + Vitest dual runners in one package** | Config debt | One unit runner (Vitest ⭐) |
| **Node 18 + modern Vite** | Engine errors | Node **≥20** (prefer 22) |
| **CSS-in-JS theme overriding UDS vars** | Visual drift, dual radius | Tokens + TW/css only for chrome |

Full peer narrative: [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md).

---

## Compatibility matrix (quick)

| Consumer stack | React | Tailwind | UDS packages | Status |
|----------------|-------|----------|--------------|--------|
| Vite + React + TW4 | 19 (or 18) | **4** | css + tailwind + react | ⭐ Default dashboard |
| Next App Router + TW4 | 19 (or 18) | **4** | css + tailwind + react | ⭐ Default SEO/hybrid |
| HTML / Vue / Svelte + `@uds/css` | — | optional | **css** only | ⭐ Non-React |
| React + TW3 | any | 3 | react ❌ | Unsupported facade |
| React without Tailwind | any | — | react ❌ | Use `@uds/css` + `.uds-*` |

---

## How to bump (process)

```text
1. Read this matrix + uds-peer-compatibility-2026.md
2. Check npm for latest patch on the target major:
     pnpm view react version
     pnpm view next version
     pnpm view vite version
     pnpm view tailwindcss version
3. Bump in one coherent PR (React + types + framework together)
4. Align plugins (Tailwind Vite/PostCSS, Storybook addons)
5. pnpm install
6. pnpm run verify   # lint → typecheck → test → build
7. Smoke playgrounds: vite / next / storybook / html
8. Update this matrix “living pins” table if monorepo ranges change
9. Note any new breakage in uds-peer-compatibility-2026.md
```

### Bump order (safe)

| Order | What | Why |
|-------|------|-----|
| 1 | Node / pnpm (CI images) | Engines first |
| 2 | TypeScript | Types affect everything |
| 3 | React + React DOM + types | Platform |
| 4 | Vite / Next / Storybook | App shells |
| 5 | Tailwind + official plugins | CSS pipeline |
| 6 | Vitest / Playwright / RTL | Test green |
| 7 | Ecosystem (Query, RHF, Zod) | App layer last |

**Never** bump Tailwind 4 → 3. **Never** introduce a second React major “just for one package.”

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | React 19.1 + Tailwind 4.1 + Vite 6 + Vitest 3 + Node 22 for dashboard app |
| **Domain** | Tech stack / versions |
| **Why** | Matches UDS monorepo living pins; TW4 required for @uds/react; Node 22 LTS preferred |
| **Rejected** | TW3 + facade; React 17; Node 18; dual Vitest+Jest |
| **Debt risk** | Low if peers stay single-version |
| **Source** | docs/research/frontend-version-matrix-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Pin majors via this matrix | Guess versions from old blog posts |
| Verify npm at install | Trust this file’s patches forever |
| One React + one Tailwind major | Hoist accidents with two Reacts |
| TW4 for `@uds/react` | TW3 “because the tutorial used it” |
| Node ≥20 (prefer 22) | Node 18 for new work |
| `pnpm run verify` after bumps | Merge version PRs on “it starts” only |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Floating `*` on React | Caret on known good minor (`^19.1.0`) |
| Per-package different TypeScript versions | Workspace-consistent TS |
| Upgrading Next without reading breaking async APIs | Official upgrade guide + typecheck |
| Storybook canary in production kit CI | Stable 8.x (or aligned 9.x) until deliberate |
| Ignoring `engines` in CI | Match GitHub Actions Node to engines |

---

## References

- UDS root `package.json` (`engines`, `packageManager`, turbo, typescript)  
- `packages/react/package.json` peers and devDependencies  
- Playgrounds: `apps/playground-vite`, `apps/playground-next`, `apps/storybook`  
- Next.js upgrading guides (15 / 16)  
- Vite Node engine requirements (6 → 7 → 8 lineage)  
- Tailwind CSS v4 docs; `@uds/tailwind` theme bridge  
- Vitest 3, Playwright, Storybook 8 release notes  
- Companion SSOT: [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md)

**Last research pass:** 2026-07-17
