# Top bundlers & build tools (2026 research)

**Purpose:** Choose **dev server, production bundler, transpile, and library build** tools without stacking Webpack + Vite + custom Rspack “for speed” on the same app.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Bundlers ship assets — they must not redefine design. UDS owns tokens, radius **2 / 6 / 8**, and motion tiers. CSS pipelines (Tailwind v4, PostCSS) feed the bundler; the bundler does not invent a second theme.  
**UDS fact:** **Libraries** (`@uds/react`, CLI) build with **tsup**. **Apps** use **Vite** or **Next’s bundler** (Turbopack/Webpack as Next dictates). Monorepo tasks: **Turborepo**.

Sources: Vite 6/7/8 + Rolldown roadmap, Next.js Turbopack maturity, Rspack/Webpack comparisons, esbuild/SWC/Oxc toolchain notes, tsup/unbuild library DX, Parcel status 2026.

---

## Two jobs (don’t conflate)

| Job | Question | Typical tools |
|-----|----------|---------------|
| **A — App build** | Dev HMR + production bundle for a product UI | Vite, Next (Turbopack/Webpack), Rspack, Webpack |
| **B — Library build** | Emit portable JS/types for `@uds/*` or internal packages | tsup, unbuild, tsdown, rollup, unpkg-ready ESM |

Also distinct: **transpile-only** (SWC, esbuild, Oxc) vs **full bundler** (graph + code-split + asset pipeline).

---

## Hard rules

| Rule | Why |
|------|-----|
| **One app bundler per app** | Vite *and* custom Webpack for the same entry = debt |
| **Framework owns app bundler when using meta-frameworks** | Next → Next’s compiler; don’t eject lightly |
| **Libraries: small dedicated tool** | tsup/unbuild — not full Next compiling a component library |
| **Don’t hand-roll dual CSS pipelines** | One Tailwind/PostCSS path into the bundler |
| **Prefer defaults until measured** | Premature Rspack migration without profile is fashion debt |
| **Monorepo cache ≠ bundler** | Turborepo orchestrates; Vite/tsup still build packages |
| **Preserve `"use client"` / directives** when required | Library bundlers must not strip Next/React directives incorrectly |

---

## Top tools (building blocks)

| # | Name | Role | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[Vite](https://vite.dev)** | App dev + build | SPA/dashboard, Storybook, playgrounds | ⭐ **Default app bundler (non-Next)** |
| **2** | **[Turbopack](https://turbo.build/pack)** | Next (and Turbo) bundler | Next.js dev/prod path | ⭐ **Default inside Next apps** |
| **3** | **[tsup](https://tsup.egoist.dev)** | Library bundle | ESM/CJS + DTS for packages | ⭐ **Default for `@uds/*` libs** |
| **4** | **[esbuild](https://esbuild.github.io)** | Transform / bundle primitive | Fast transpile, scripts, tsup core | ⭐ Primitive / scripts |
| **5** | **[SWC](https://swc.rs)** | Rust transpile | Next/legacy Babel replacement, custom pipelines | Via Next or explicit need |
| **6** | **[Rspack](https://rspack.dev)** | Webpack-compatible bundler | Webpack migrations needing speed | When leaving Webpack, not greenfield SPA |
| **7** | **[Rolldown](https://rolldown.rs)** | Vite’s next-gen bundler | Vite production graph (evolving default path) | Track with Vite majors |
| **8** | **[Webpack 5](https://webpack.js.org)** | Mature bundler | Legacy apps, Module Federation estates | Maintain — not greenfield default |
| **9** | **[Oxc](https://oxc.rs)** | Parser/linter/transformer family | Emerging unified toolchain | Watch; use when integrated in your stack |
| **10** | **[Parcel](https://parceljs.org)** / **unbuild** | Zero-config app / lib toolkit | Simple apps (Parcel); Nitro-style libs (unbuild) | Niche; unbuild OK for some libs |

**Honorable:** Rollup (library classic; under many tools), **tsdown**, **unbuild** (⭐ alt library bundler), Babel (legacy), **Farm**, **Turborepo** (orchestrator — see monorepo doc), **lightningcss** (CSS minify; Vite ecosystem), **postcss** (plugin host for TW), **Module Federation** (microfrontends — high debt).

---

## Comparison matrix — app bundlers

| Tool | Dev speed | Prod maturity | Config load | Ecosystem | Migration story | Debt if misused |
|------|-----------|---------------|-------------|-----------|-----------------|-----------------|
| **Vite** | **Excellent** | Excellent | Low | Huge (React plugins) | From CRA/Webpack well-documented | Custom plugin soup |
| **Turbopack** | **Excellent** (Next) | Strong in Next 15/16 era | Low (framework) | Next-first | Stay on Next upgrades | Ejecting mid-flight |
| **Webpack 5** | Med | Excellent | High | Largest legacy | Stay or migrate off | Infinite loader config |
| **Rspack** | Excellent | Strong | Med (Webpack-like) | Growing | Webpack → Rspack path | Partial plugin gaps |
| **Rolldown** | (via Vite) | Rising | Low (Vite UX) | Vite-tied | Vite major upgrades | Pinning experimental early |
| **Parcel** | Excellent | Good | **Lowest** | Smaller | Simple sites | Complex monorepo edges |

---

## Comparison matrix — library & transpile

| Tool | Emit | DTS | Speed | Best fit | UDS |
|------|------|-----|-------|----------|-----|
| **tsup** | ESM/CJS | Yes | Excellent | Component/CLI libs | ⭐ `@uds/react`, CLI |
| **unbuild** | Multi | Yes | Excellent | Versatile libs / Nitro world | Alt ⭐ |
| **Rollup** | Flexible | via plugins | Good | Custom library graphs | When tsup limits hit |
| **esbuild** | Bundle/transform | Limited alone | **Fastest class** | Scripts, minify step | Primitive |
| **SWC** | Transform | Separate | Excellent | Next, custom compilers | Framework-mediated |
| **Oxc** | Transform/lint | Evolving | Excellent | Future unified tooling | Watch |

---

## Deep dives

### 1. Vite ⭐ default app (SPA / playground / Storybook)

| | |
|--|--|
| **What** | Native ESM dev server + production bundle (Rollup historically; Rolldown path in newer majors) |
| **Pros** | HMR, plugin ecosystem, first-class React + Tailwind v4 (`@tailwindcss/vite`) |
| **Cons** | Not your Next replacement for full RSC product without extra framework |
| **Debt** | **Low** |
| **UDS** | Playground + Storybook path; consumer dashboards |
| **Versions** | Monorepo on **Vite 6.x**; 7/8 available — bump with plugin alignment ([`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md)) |

---

### 2. Turbopack ⭐ Next’s bundler

| | |
|--|--|
| **What** | Incremental bundler used by Next.js (and Turbo branding) |
| **Pros** | Fast Next dev; fewer “bring your own Webpack” knobs |
| **Cons** | Not a general multi-framework app tool outside Next |
| **Debt** | Low **if** you stay inside Next conventions |
| **UDS** | Accept Next’s bundler; invest energy in UDS tokens, not custom Webpack |

---

### 3. tsup ⭐ UDS package builds

| | |
|--|--|
| **What** | Thin esbuild-powered library bundler with DTS |
| **Pros** | Minimal config, fast CI, good ESM default for design-system packages |
| **Cons** | Exotic multi-entry / dual package hazards need care |
| **Debt** | **Lowest** for `@uds/react`-shaped libraries |
| **UDS** | `packages/react`, `packages/cli` — keep it |
| **Watch** | Preserve necessary directives; test consumer imports |

---

### 4. esbuild

| | |
|--|--|
| **What** | Extremely fast JS/TS bundler and transformer |
| **Pros** | Speed, simple API, powers tsup and many pipelines |
| **Cons** | Incomplete TS type emit alone; fewer app-framework batteries than Vite |
| **Choose when** | Scripts, one-shot bundles, tooling internals |
| **Avoid as** | Sole DX for large React apps (use Vite) |

---

### 5. SWC

| | |
|--|--|
| **What** | Rust-based compiler/transpile platform |
| **Pros** | Speed; deep Next integration historically |
| **Cons** | App teams rarely configure SWC raw |
| **UDS** | Leave to Next unless you maintain a custom compiler path |

---

### 6. Rspack

| | |
|--|--|
| **What** | Rust bundler with strong Webpack compatibility goals |
| **Pros** | Speed wins on large Webpack codebases |
| **Cons** | Not the greenfield SPA default (Vite is simpler) |
| **Choose when** | Migrating Webpack estates; Module Federation constraints |
| **UDS apps greenfield** | Prefer Vite or Next |

---

### 7. Rolldown

| | |
|--|--|
| **What** | Rust bundler intended as Vite’s production engine evolution |
| **Pros** | Vite UX + faster production graphs over time |
| **Cons** | Follow Vite release notes; don’t dual-track experimental forks casually |
| **UDS** | Adopt **through Vite upgrades**, not a side install |

---

### 8. Webpack 5

| | |
|--|--|
| **What** | Long-standing configurable bundler |
| **Pros** | Federation, infinite loaders, enterprise knowledge |
| **Cons** | Config surface; slower DX than Vite for greenfield |
| **Choose when** | Legacy must remain; federation microfrontends mandated |
| **UDS** | Maintain only — don’t start new UDS apps on bare Webpack |

---

### 9. Oxc

| | |
|--|--|
| **What** | High-performance JS/TS parser, linter, transformer family |
| **Pros** | Unified toolchain vision; speed |
| **Cons** | Still landing in wider “default stack” form |
| **UDS** | Watch for lint/transform integrations; not a reason to abandon ESLint overnight without plan |

---

### 10. Parcel & unbuild

| | |
|--|--|
| **Parcel** | Zero-config app bundler — fine for simple sites; weaker monorepo gravity than Vite |
| **unbuild** | Excellent **library** alternative to tsup (used in many UnJS packages) |
| **UDS libs** | tsup ⭐ default; unbuild acceptable if team standard |

---

## Monorepo / lib vs app

| Surface | Tooling | Why |
|---------|---------|-----|
| **`@uds/tokens`, `@uds/css`, `@uds/tailwind`** | Mostly CSS package exports; light or no JS bundle | Ship CSS SSOT |
| **`@uds/react`, `@uds/cli`** | **tsup** | Portable ESM + types |
| **Playground Vite / Storybook** | **Vite** | Fast DX |
| **Playground Next** | **Next bundler (Turbopack path)** | Framework-native |
| **Consumer dashboard** | **Vite** or meta-framework | See meta-frameworks doc |
| **Consumer SEO app** | **Next** | Don’t re-bundle with a second tool |
| **Task graph** | **Turborepo** | `dependsOn: ["^build"]` for packages |

---

## Decision tree

```text
Building a UDS / TS library package (components, CLI)?
  → tsup ⭐ (unbuild if org standard)

Building a Vite SPA / dashboard / Storybook?
  → Vite ⭐ (+ @tailwindcss/vite for TW4)

Building a Next.js app?
  → Next’s bundler / Turbopack ⭐
  → Do not add parallel Vite production build for the same app

Large legacy Webpack app must stay Webpack-shaped?
  → Webpack 5 maintain, or Rspack migration for speed

Need a one-off script transpile/minify?
  → esbuild

Want future Vite production engine features?
  → Upgrade Vite majors (Rolldown path) — don’t sideload early forks casually

Microfrontends / Module Federation mandated?
  → Webpack/Rspack federation story (accept high architectural debt)
  → Prefer not to for greenfield UDS products
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | tsup for @uds/react; Vite for dashboard app; Next bundler for SEO app |
| **Domain** | Tech stack |
| **Why** | Matches UDS monorepo; separates lib vs app concerns; no dual bundlers |
| **Rejected** | Webpack greenfield SPA; Rspack without Webpack legacy; bundling the DS with Next |
| **Debt risk** | Low |
| **Source** | docs/research/top-bundlers-build-tools-2026.md |
```

---

## Recommended UDS pipelines

| Package / app | Dev | Prod build | Notes |
|---------------|-----|------------|-------|
| **`@uds/react`** | vitest / tsc | **tsup** | Peer: React, TW4 |
| **`@uds/cli`** | tsc | **tsup** | Node-oriented ESM |
| **Vite playground** | **vite** | `vite build` | TW4 Vite plugin |
| **Next playground** | `next dev` | `next build` | Turbopack/Webpack as Next chooses |
| **Storybook** | Vite builder | Storybook build | Align addon majors |
| **Monorepo** | — | `turbo run build` | Cache package graph |

**Cross-links:** [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) · [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) · [`top-js-runtimes-2026.md`](./top-js-runtimes-2026.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-testing-2026.md`](./top-testing-2026.md)

---

## CSS pipeline note (UDS)

| App type | CSS entry | Bundler plugin |
|----------|-----------|----------------|
| Vite + `@uds/react` | `@uds/css` + `@uds/tailwind` + `@import "tailwindcss"` | `@tailwindcss/vite` |
| Next + `@uds/react` | same tokens | `@tailwindcss/postcss` |
| HTML / no TW | `@uds/css` only | Static link or light bundler |

Bundler choice never excuses **TW3 + facade** or custom radius utilities fighting **2 / 6 / 8**.

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Vite or Next per app type | Webpack + Vite dual for one entry |
| tsup for `@uds/*` JS packages | Next.js as the library compiler |
| Align Vite/TW/Storybook majors | Bump Vite alone and ignore plugins |
| Let Turborepo orchestrate | Reimplement task graph in bash only |
| Profile before Rspack/Webpack deep dives | Rewrite bundler for fashion |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Ejecting Next to “control Webpack” | Stay on Next defaults; invest in product |
| Shipping `@uds/react` as unbundled TS to consumers without a plan | tsup emit + exports map |
| Multiple PostCSS configs disagreeing on TW | One CSS pipeline SSOT |
| Babel + SWC + esbuild all transforming the same files | One transform path |
| Microfrontends for a single product team | Modular monorepo packages instead |

---

## References

- Vite documentation & release blogs (6 / 7 / 8, Rolldown)  
- Next.js bundler / Turbopack docs  
- tsup, unbuild, esbuild, SWC, Rspack, Webpack 5, Oxc, Parcel official docs  
- Tailwind v4 Vite & PostCSS plugins  
- UDS: `packages/react/tsup.config.ts`, playground Vite/Next, `turbo.json`  
- Companion: version matrix, meta-frameworks, monorepo tooling research

**Last research pass:** 2026-07-17
