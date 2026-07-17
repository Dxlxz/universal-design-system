# Top 10 meta-frameworks / app frameworks (2026 research)

**Purpose:** Choose the **application framework** for product web (SPA, SSR, hybrid) when building on UDS — without dual routers, accidental RSC debt, or framework CSS fighting tokens.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** **UDS owns look.** Frameworks provide routing, data, and deploy shape — they must **not** override tokens, radius **2 / 6 / 8**, or motion tiers. Prefer framework defaults only for structure (layouts, loaders), not chrome styling.  
**UDS 0.1 defaults:** **Vite + React** for dashboards / internal tools / SPA; **Next.js App Router** when SEO, marketing SSR, or RSC matter. Non-React stacks → **`@uds/css` only** (no `@uds/react`).

Sources: State of JS 2025–2026 meta-framework usage, Next.js App Router / RSC guidance, React Router 7 (Remix lineage), TanStack Start docs, Astro islands model, Nuxt / SvelteKit / SolidStart / Qwik / Angular release notes.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One app framework per product surface** | Next *and* a parallel Vite SPA for the same domain without a boundary = dual deploy debt |
| **Pick by rendering needs, not hype** | SEO/RSC ≠ every dashboard; SPA is still optimal for auth’d tools |
| **UDS on top, not under** | Import `@uds/css` / `@uds/react` / `@uds/tailwind`; never restyle with framework UI kits |
| **Facade only (React)** | Screens import `@uds/react` (or local re-exports) — not raw Radix/MUI |
| **Tailwind v4 only with `@uds/react`** | TW3 + facade is unsupported — see [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) |
| **Non-React = CSS contract** | Vue / Svelte / Solid / Qwik / Angular use tokens + `.uds-*`; no fake React adapters |
| **Empty / loading / error still required** | Framework suspense does not replace UDS state patterns |

---

## Top 10

| # | Framework | Core | Best for | UDS stance |
|---|-----------|------|----------|------------|
| **1** | **[Vite](https://vite.dev) + React SPA** | Client SPA + optional SSR kits | Auth dashboards, admin, internal tools | ⭐ **Default for dashboards / SPA** |
| **2** | **[Next.js](https://nextjs.org) App Router** | React meta (SSR/RSC/hybrid) | Marketing + product hybrid, SEO, Vercel-class DX | ⭐ **Default for SEO / RSC / hybrid** |
| **3** | **[React Router 7](https://reactrouter.com)** (Remix lineage) | Nested routes, loaders, SPA or SSR | Full-stack React without Next lock-in | ⭐ Strong Next alternative |
| **4** | **[TanStack Start](https://tanstack.com/start)** | TanStack Router + SSR | Type-first routing + Start full-stack | Rising; evaluate for greenfield TS apps |
| **5** | **[Astro](https://astro.build)** | Content-first, islands | Docs, marketing, content sites | ⭐ Content/marketing shells |
| **6** | **[Nuxt](https://nuxt.com)** | Vue meta | Vue teams needing SSR/SEO | Non-React → `@uds/css` only |
| **7** | **[SvelteKit](https://kit.svelte.dev)** | Svelte meta | Svelte product apps | Non-React → `@uds/css` only |
| **8** | **[SolidStart](https://start.solidjs.com)** | Solid meta | Fine-grained reactive products | Non-React → `@uds/css` only |
| **9** | **[Qwik](https://qwik.dev)** | Resumability | Extreme TTI on content/marketing | Niche; CSS-only UDS |
| **10** | **[Angular](https://angular.dev)** (brief) | Full framework | Enterprise Angular estates | Compatible tokens only; not greenfield UDS default |

**Honorable:** Remix classic (folded into RR7 story), RedwoodJS, Blitz (Next-adjacent), Expo Router (mobile — see [`top-mobile-2026.md`](./top-mobile-2026.md)), Fresh (Deno), Hydrogen (Shopify), Vite + React Router SPA-only, Pages Router Next (legacy maintain).

---

## Comparison matrix — product fit

| Framework | SEO / SSR | RSC | SPA excellence | Learning | Deploy gravity | Debt if misused |
|-----------|-----------|-----|----------------|----------|----------------|-----------------|
| **Vite + React** | DIY / plugins | No (client) | **Best** | Low | Anywhere static/CDN | Bolting SEO later without plan |
| **Next App Router** | **Excellent** | **Yes** | Good (client islands) | Med–High | Vercel strong; Node elsewhere | Over-RSC for pure admin tools |
| **React Router 7** | Strong (SSR mode) | Limited vs Next | **Excellent** | Med | Flexible hosts | Mixing SPA + SSR configs carelessly |
| **TanStack Start** | Strong (goal) | Evolving | Strong (router DNA) | Med | Flexible | Early ecosystem edges |
| **Astro** | **Excellent** static/SSR | Via islands | Weak as pure app shell | Low–Med | Static/edge friendly | Using as heavy SPA without islands discipline |
| **Nuxt** | Excellent | N/A (Vue) | Good | Med | Nitro multi-host | Fighting Vue ecosystem + React mental model |
| **SvelteKit** | Excellent | N/A | Good | Med | Adapters multi-host | Dual design systems |
| **SolidStart** | Good | N/A | Strong reactivity | Med | Flexible | Small talent pool |
| **Qwik** | Excellent TTI story | Different model | Different model | High | Edge-friendly | Team learning cliff |
| **Angular** | Good (SSR options) | N/A | Enterprise SPA | High (framework) | Enterprise hosts | Ignoring Angular Material dual kit |

---

## SEO / RSC / SPA tradeoffs

| Mode | What you get | What you pay | Prefer when |
|------|--------------|--------------|-------------|
| **SPA (Vite + React)** | Fast local DX, simple mental model, cheap static hosting | Weak first paint SEO without prerender; auth often client-first | Logged-in dashboards, tools, maps, dense UI |
| **SSR / hybrid (Next, RR7 SSR, Nuxt, SvelteKit)** | HTML on first response, better SEO & share previews | Server complexity, caching rules, cold starts | Public marketing, multi-tenant public pages |
| **RSC (Next App Router)** | Server components reduce client JS; streaming | `"use client"` boundaries, caching literacy, debugging cost | Content + product hybrid, large trees that stay server-side |
| **Islands (Astro)** | Near-zero JS by default | App-like interactivity is opt-in per island | Docs, blogs, marketing with sparse widgets |
| **Resumability (Qwik)** | Defer execution aggressively | Different mental model / ecosystem | Marketing extremes; not UDS default |

**UDS rule of thumb:** If the product is **behind auth and tool-shaped**, start **Vite + React**. If the product is **public and search-ranked** (or marketing + app monorepo), start **Next App Router**. Don’t adopt RSC “because modern” for a private admin.

---

## Deep dives

### 1. Vite + React SPA ⭐ dashboards / SPA

| | |
|--|--|
| **What** | Vite dev server + Rollup/Rolldown-era production build; React client app |
| **Pros** | Fast HMR, simple deploy (static + API), excellent monorepo playground fit |
| **Cons** | SEO and multi-page SSR are your problem (or add a kit later) |
| **Debt** | **Low** for auth tools |
| **UDS wiring** | `@uds/css` + `@uds/tailwind` + `@uds/react` + Tailwind v4 Vite plugin |
| **Pair with** | React Router or TanStack Router; TanStack Query; separate API (Hono/tRPC) |
| **Choose when** | Dashboards, internal ops, NDOS-style tools, design-system playgrounds |
| **Avoid when** | Primary surface is public SEO content |

Playground reference in this monorepo: Vite React playground + Storybook.

---

### 2. Next.js App Router ⭐ SEO / RSC / hybrid

| | |
|--|--|
| **What** | Full-stack React framework: App Router, Server Components, Route Handlers, image/font tooling |
| **Pros** | SEO, streaming, ecosystem (auth, i18n, hosting), one repo for marketing + app |
| **Cons** | Caching / async APIs literacy; easy to over-serverize interactive chrome |
| **Debt** | Med if team skips boundaries and treats everything as client |
| **UDS wiring** | Same tokens; mark interactive facade pieces `"use client"` where required; never override radius/motion |
| **Versions** | Monorepo playground targets **Next 15.x**; Next **16.x** is stable mid-2026 — verify peers at install ([`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md)) |
| **Choose when** | Public pages + product, RSC benefit, Vercel-class DX |
| **Avoid when** | Pure SPA admin with zero SEO need and team prefers thinner stack |

---

### 3. React Router 7 (Remix lineage) ⭐ flexible React full-stack

| | |
|--|--|
| **What** | Nested routing, loaders/actions, SPA or framework SSR mode — Remix ideas unified under React Router |
| **Pros** | Progressive enhancement story, host flexibility, excellent SPA router |
| **Cons** | Less “batteries” than Next (images, fonts, deploy conventions) |
| **Debt** | Low–Med |
| **UDS** | Full `@uds/react` stack; framework doesn’t own design tokens |
| **Choose when** | Want Remix-style data APIs without Next; multi-host React apps |

---

### 4. TanStack Start

| | |
|--|--|
| **What** | Full-stack framework built on TanStack Router (+ Start server story) |
| **Pros** | Type-safe routes, fits TanStack Query/Table mental model |
| **Cons** | Younger ecosystem vs Next; fewer “copy the tutorial” paths |
| **Debt** | Med until team patterns settle |
| **UDS** | Compatible React + TW path; evaluate maturity for your ship date |
| **Choose when** | Already all-in TanStack Router and want Start’s full-stack path |

---

### 5. Astro ⭐ content / marketing

| | |
|--|--|
| **What** | Content-first framework with partial hydration (islands) |
| **Pros** | Outstanding content DX, multi-UI frameworks in islands, great Lighthouse defaults |
| **Cons** | Heavy SPA product chrome is not the sweet spot |
| **Debt** | Low for content sites |
| **UDS** | Prefer `@uds/css` + `.uds-*` on static pages; React islands may use `@uds/react` sparingly |
| **Choose when** | Docs, marketing, blogs, hybrid content with sparse widgets |
| **Pair with** | [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md), [`top-seo-2026.md`](./top-seo-2026.md) |

---

### 6. Nuxt (Vue)

| | |
|--|--|
| **What** | Vue meta-framework (Nitro server, file routes, SSR) |
| **Pros** | Best-in-class Vue DX for product + SEO |
| **Cons** | UDS React facade unavailable |
| **UDS** | **`@uds/css` only** — semantic tokens, `.uds-*` kit, no `@uds/react` |
| **Choose when** | Org is Vue-native |

---

### 7. SvelteKit

| | |
|--|--|
| **What** | Official Svelte application framework |
| **Pros** | Small client JS, strong SSR story, adapters for many hosts |
| **Cons** | Non-React → no facade package |
| **UDS** | **`@uds/css` only** |
| **Choose when** | Svelte team / greenfield Svelte product |

---

### 8. SolidStart

| | |
|--|--|
| **What** | SolidJS meta-framework |
| **Pros** | Fine-grained reactivity performance story |
| **Cons** | Smaller hiring pool |
| **UDS** | **`@uds/css` only** |
| **Choose when** | Solid expertise and performance-sensitive UI |

---

### 9. Qwik

| | |
|--|--|
| **What** | Resumable framework focused on instant interactive |
| **Pros** | Aggressive lazy execution; strong marketing performance narrative |
| **Cons** | Different model; ecosystem smaller than React/Vue |
| **UDS** | Tokens + CSS contract; don’t invent a Qwik component kit in core |
| **Choose when** | Content/marketing TTI is the primary KPI |

---

### 10. Angular (brief)

| | |
|--|--|
| **What** | Batteries-included enterprise framework |
| **Pros** | Structure, DI, mature enterprise patterns, SSR options |
| **Cons** | Parallel universe to UDS React facade; Material/CDK temptation |
| **UDS** | Consume **CSS variables / `@uds/css`** for brand alignment; avoid dual Material + UDS chrome |
| **Choose when** | Existing Angular estate — not UDS greenfield default |

---

## Decision tree

```text
Building product UI on UDS?

Is the team / surface non-React (Vue, Svelte, Solid, Qwik, Angular)?
  → @uds/css (+ tokens) only — no @uds/react
  → Nuxt / SvelteKit / SolidStart / Qwik / Angular as org dictates

React surface?

Primarily auth’d dashboard / admin / internal tool (weak SEO need)?
  → Vite + React SPA ⭐
  → Router: React Router or TanStack Router
  → Data: TanStack Query + your API

Public SEO, marketing + app, or clear RSC benefit?
  → Next.js App Router ⭐
  → Keep interactive chrome on client boundaries; UDS tokens untouched

Want Remix-style loaders without Next?
  → React Router 7 (SSR or SPA mode)

Already TanStack Router-first and Start is mature enough for you?
  → TanStack Start (evaluate)

Mostly docs / marketing / content with light interactivity?
  → Astro ⭐ (+ UDS CSS; React islands only if needed)

Need extreme resumability marketing?
  → Qwik (niche)

Enterprise Angular already?
  → Stay Angular; align tokens via @uds/css — don’t dual-kit
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vite + React SPA for the authenticated dashboard |
| **Domain** | Tech stack |
| **Why** | Tool-shaped product, no SEO requirement; fastest DX; UDS playground path |
| **Rejected** | Next App Router for this surface — RSC overhead without SEO payoff; dual Vite+Next for same app |
| **Debt risk** | Low — add prerender/Next later only if public pages appear |
| **Source** | docs/research/top-meta-frameworks-2026.md |
```

---

## Recommended UDS app stacks

| App type | Framework | UDS packages | Notes |
|----------|-----------|--------------|-------|
| **Dashboard / admin** | Vite + React | css + tailwind + react | ⭐ Default |
| **SEO product / hybrid** | Next App Router | css + tailwind + react | ⭐ Default public |
| **Flexible React full-stack** | React Router 7 | css + tailwind + react | Non-Vercel hosts |
| **Content / marketing** | Astro | css (± React island) | Prefer `.uds-*` |
| **Vue product** | Nuxt | **css only** | No facade |
| **Svelte product** | SvelteKit | **css only** | No facade |
| **Design system itself** | Vite + Storybook + Next playground | all `@uds/*` | Monorepo pattern |

**Cross-links:** [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) · [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) · [`top-js-runtimes-2026.md`](./top-js-runtimes-2026.md) · [`top-hosting-2026.md`](./top-hosting-2026.md) · [`top-seo-2026.md`](./top-seo-2026.md) · [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) · [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) · [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md)

---

## Hard rules (framework + UI)

| Rule | Detail |
|------|--------|
| **Tokens > framework themes** | No Next/MUI/Chakra theme packs overriding `--primary` / radius |
| **Radius 2 / 6 / 8** | Authority-modern; no `rounded-2xl` hero chrome |
| **Motion tiers** | 0 · ≤150 · 200 · 300 ms; honor `prefers-reduced-motion` |
| **Semantic colors** | Status via icon + label + color — not framework color-only badges |
| **One router** | Next routing *or* React Router *or* TanStack Router — not stacked |
| **Server secrets stay server** | Route handlers / loaders only; never `NEXT_PUBLIC_` DB URLs |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Vite for tools; Next for SEO/hybrid | Next everywhere “just in case” |
| `@uds/react` + TW v4 on React apps | Install facade without Tailwind 4 |
| `@uds/css` on Vue/Svelte/etc. | Expect `@uds/react` on Nuxt |
| Explicit client boundaries in RSC apps | Dump all widgets into server components blindly |
| Keep UDS empty/loading/error | Rely on blank suspense fallback forever |
| One framework per app surface | Vite SPA + Next for the same routes |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| “We’ll add SEO later” on a public product with Vite only | Next or prerender plan at start if public |
| Framework UI kit + UDS dual chrome | Facade only / CSS kit only |
| Copying shadcn *and* `@uds/react` as parallel systems | One component ownership path |
| RSC for a pure private admin | Vite SPA |
| Custom Webpack layer under Vite “for control” | Stock Vite/Next bundler unless measured need |
| Ignoring version matrix | Pin peers per [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) |

---

## References

- Next.js App Router / upgrading guides (15 → 16)  
- Vite documentation & major release blogs (6 / 7 / 8 lineage)  
- React Router 7 / Remix consolidation materials  
- TanStack Start & Router docs  
- Astro islands architecture  
- Nuxt, SvelteKit, SolidStart, Qwik, Angular official docs  
- State of JS meta-framework trends 2025–2026  
- UDS: `AGENTS.md`, `docs/design/frontend-decisions.md`, playgrounds (vite / next / html)

**Last research pass:** 2026-07-17
