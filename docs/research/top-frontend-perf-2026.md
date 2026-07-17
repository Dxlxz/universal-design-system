# Top frontend performance practices (2026 research)

**Purpose:** Ship **fast, stable, responsive** UDS product UI — Core Web Vitals, React cost, bundles, media, and motion — without premature micro-memoization theater.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS note:** Motion tiers and **`prefers-reduced-motion`** are mandatory. Don’t animate layout thrash; safety/validation stays **0ms**. Perf is a product feature, not a post-launch apology.  
**Companions:** [`top-animation-2026.md`](./top-animation-2026.md) · [`top-fonts-2026.md`](./top-fonts-2026.md) · [`top-media-tools-2026.md`](./top-media-tools-2026.md) · [`top-hosting-2026.md`](./top-hosting-2026.md) · `docs/design/frontend-decisions.md`

Sources: web.dev Core Web Vitals (LCP, INP, CLS); React 19 / React Compiler guidance; Next.js App Router streaming & bundle analyzer; TanStack Virtual; Scheduling long tasks / `scheduler.yield`; font and image best practices 2025–2026.

---

## Core Web Vitals (what “good” means)

| Metric | Measures | Good (typical Google threshold) | Primary levers |
|--------|----------|----------------------------------|----------------|
| **LCP** | Largest contentful paint | ≤ **2.5s** | Server TTFB, hero image/font, critical CSS, RSC/stream |
| **INP** | Interaction to next paint | ≤ **200ms** | Main-thread JS, handlers, hydration, long tasks |
| **CLS** | Layout shift stability | ≤ **0.1** | Sizes on media, font fallback metrics, reserve skeleton space |

**Field > lab:** CrUX / RUM (e.g. web-vitals library, analytics) beats Lighthouse-only green. Lab is for regression hunting.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Budget before vibe** | Agree LCP/INP/JS kB targets per surface type |
| **Measure then cut** | Bundle analyze > random memo |
| **CSS motion tiers only** | No 600ms chrome; honor reduced-motion |
| **No layout thrash animation** | Prefer `transform`/`opacity`; avoid height/top storms |
| **Images always sized** | Width/height or aspect-ratio → CLS |
| **Fonts: subset + display** | `swap`/`optional`; system stack is free (UDS 0.1) |
| **Third-party is tax** | Every tag buys INP/LCP risk |
| **Lists virtualize at scale** | DOM nodes aren’t free past ~100 complex rows |
| **Memo with cause** | Profile first; React Compiler may remove busywork |
| **Safety UI instant** | Never delay danger/success for animation |

---

## Top 10 building blocks

| # | Name | Layer | Best for | UDS stance |
|---|------|-------|----------|------------|
| **1** | **Core Web Vitals discipline** | Product KPI | LCP/INP/CLS gates in CI + RUM | ⭐ **North star metrics** |
| **2** | **Code-splitting / lazy routes** | JS load | Route-level `import()`, heavy modals | ⭐ Default for app shells |
| **3** | **RSC + streaming** (Next/similar) | TTFB/LCP | Server components, Suspense boundaries | ⭐ When on App Router stack |
| **4** | **React Compiler** | Render cost | Auto-memo where safe | ⭐ Adopt when toolchain ready |
| **5** | **Bundle analyzers** | Visibility | `rollup-plugin-visualizer`, Next bundle analyzer | ⭐ PR / release ritual |
| **6** | **Font strategy** | LCP/CLS | System stack or subset self-host | ⭐ UDS tokens; see fonts doc |
| **7** | **Image strategy** | LCP/CLS | `next/image` / sharp, modern formats | ⭐ Always dimensioned |
| **8** | **TanStack Virtual** | INP/DOM | Large tables, logs, infinite lists | ⭐ Default virtualizer |
| **9** | **Memoization discipline** | INP | `memo`/`useMemo`/`useCallback` with proof | Use sparingly; Compiler first |
| **10** | **Long task scheduling** | INP | `scheduler.yield`, chunk work, idle | ⭐ Break >50ms tasks |

**Honorable:** Partial hydration / islands (Astro, etc.), HTTP caching & CDN, Brotli, preload critical LCP image only, Speculation Rules / prerender carefully, Service Worker caching (careful with freshness), `content-visibility`, CSS `@media (prefers-reduced-motion)`, web-vitals JS library, Lighthouse CI, Partytown (third-party off main — niche), `React.lazy` + Suspense, dynamic `next/dynamic` with `ssr: false` only when required.

---

## Comparison matrix — levers

| Lever | Helps | Cost / risk | When |
|-------|-------|-------------|------|
| **Route split** | LCP, TTI-ish | Waterfalls if over-split | Every multi-route app |
| **RSC streaming** | LCP, TTFB feel | Architecture learning | Next App Router products |
| **React Compiler** | INP, less manual memo | Tooling maturity | New React 19+ apps |
| **Virtual lists** | INP, memory | Scroll complexity | Long data UIs |
| **Image CDN + sizes** | LCP, bytes | Config | Any marketing + product media |
| **System fonts** | LCP, CLS | Less brand control | UDS 0.1 / perf-first |
| **Kill third-party** | INP, privacy | Lose vendor features | Always re-justify tags |
| **Animate transform only** | INP, CLS | Less “juicy” motion | UDS chrome |
| **Over-memo everything** | Rarely | Noise, stale bugs | **Don’t** without profile |
| **Mega client bundle** | — | **INP death** | Avoid facade dual kits |

---

## Performance budgets (defaults)

Budgets are **guidelines** — lock per product with RUM. Two personas:

### Product SaaS (app shell, auth, dashboards)

| Budget | Target (p75 field aspirational) | Notes |
|--------|----------------------------------|-------|
| **LCP** | ≤ 2.5s (good); internal stretch ≤ 2.0s on broadband | Shell + primary data view |
| **INP** | ≤ 200ms good; watch table filters & opens | Heavy widgets virtualized |
| **CLS** | ≤ 0.1 | Skeletons with reserved height |
| **JS (initial route)** | **≤ 200–250 kB gz** critical path (guideline) | Exclude rarely opened admin |
| **JS (async chunks)** | Prefer per-route & per-heavy-widget | Charts, editors, maps |
| **Fonts** | 0 webfonts (system) or **1 family** subset | UDS 0.1 = system |
| **Third-party** | **≤ 1–2** critical; rest consent/idle | Analytics after idle |
| **Motion** | UDS tiers only | No layout animation on data tables |

### Marketing / landing

| Budget | Target | Notes |
|--------|--------|-------|
| **LCP** | ≤ 2.5s (hero) | Optimize hero image + font |
| **INP** | ≤ 200ms | Lighter JS — don’t ship full app kit |
| **CLS** | ≤ 0.1 | Explicit media dimensions |
| **JS** | **≤ 100–150 kB gz** initial when possible | Marketing ≠ dashboard bundle |
| **Images** | AVIF/WebP, responsive `srcset` | One LCP preload max |
| **Animation** | Allowed more (GSAP/Lottie) but **lazy** | Don’t block LCP on Lottie |

**Anti-budget:** One shared mega-bundle for marketing + authenticated app with no split.

---

## Deep dives

### 1. Core Web Vitals program ⭐

| | |
|--|--|
| **Practice** | RUM dashboards + lab budgets in CI on key templates |
| **LCP element** | Know it (hero img, H1 text, app main panel) |
| **INP** | Profile interaction paths: open menu, type search, sort table |
| **CLS** | Font swap metrics, ads, late banners — reserve space |
| **UDS** | Empty/loading skeletons must **reserve** layout, not collapse |

---

### 2. Code-splitting ⭐

| | |
|--|--|
| **What** | Dynamic `import()` for routes and heavy widgets (charts, DnD boards, editors) |
| **Pros** | Smaller initial JS → better LCP/INP |
| **Cons** | Spinners; waterfalls if every button loads a chain |
| **Pattern** | Route split first; then “open once” modals/editors |
| **UDS** | Facade kit should stay tree-shake friendly — don’t import barrel side-effects |

```tsx
// Heavy widget — not on critical path
const Chart = lazy(() => import("./charts/RevenueChart"));
```

---

### 3. RSC + streaming ⭐ (Next-class stacks)

| | |
|--|--|
| **What** | Server Components reduce client JS; Suspense streams HTML early |
| **Pros** | Better TTFB/LCP story; server data without client waterfalls |
| **Cons** | Boundaries wrong → spinner soup; secrets discipline required |
| **UDS** | Keep client components for true interactivity (Dialog, DnD); static chrome server-friendly |
| **Avoid** | `"use client"` on entire tree by default |

---

### 4. React Compiler ⭐

| | |
|--|--|
| **What** | Compile-time optimization reducing manual `useMemo`/`memo` boilerplate |
| **Pros** | Safer consistent optimization; less human error |
| **Cons** | Ecosystem/tooling must be enabled correctly |
| **Debt** | Low when official path used |
| **Rule** | Don’t remove intentional memo for referential identity APIs without checking |
| **With UDS** | Clean components (pure props) compile better than god-objects |

---

### 5. Bundle analyzers ⭐

| Tool | Use |
|------|-----|
| **rollup-plugin-visualizer** / Vite visualizer | Vite/library graphs |
| **@next/bundle-analyzer** | Next client/server chunks |
| **source-map-explorer** | Who owns kB |

| Ritual | Detail |
|--------|--------|
| Before big deps | Analyze impact of chart/PDF/editor |
| Dual UI kits | Fail PR — MUI+UDS is perf + facade debt |
| Moment.js etc. | Replace with modern date lib if seen |

---

### 6. Font strategy ⭐

| Approach | LCP | CLS | Brand |
|----------|-----|-----|-------|
| **System stack (UDS 0.1)** | Best | Best | Low |
| **Self-host variable subset** | Good | Good with metric overrides | High |
| **Multi Google families** | Worst | Risk | Chaos |

See [`top-fonts-2026.md`](./top-fonts-2026.md): `font-display: swap`, preload only critical weight, max one UI sans + mono.

---

### 7. Image strategy ⭐

| Practice | Detail |
|----------|--------|
| **next/image** or equivalent | Resize, format negotiation, lazy |
| **sharp** (pipeline) | Build/runtime optimization |
| **Dimensions** | Always width/height or CSS aspect-ratio |
| **LCP image** | Priority / preload; don’t lazy the hero |
| **Formats** | AVIF/WebP with fallback |
| **CLS** | No pop-in avatars without reserved box |

---

### 8. TanStack Virtual ⭐ long lists

| | |
|--|--|
| **What** | Headless virtualization for lists/grids/tables |
| **Pros** | Constant DOM size; big INP/memory win |
| **Cons** | Dynamic row height needs measurement; a11y/scroll restore care |
| **Choose when** | Logs, data grids, command palettes with huge lists, infinite feeds |
| **UDS** | Pair with keyboard nav; don’t virtualize 10-row settings lists |

---

### 9. Memoization discipline

| Do | Don’t |
|----|-------|
| Memo expensive pure calcs proven hot | Wrap every component in `memo` |
| Stable callbacks only when child is memoized / effect dep | `useCallback` everywhere “for perf” |
| Trust React Compiler when enabled | Fight compiler with cargo-cult memo |
| Profile with React Profiler / browser | Optimize from folklore |

**Referential identity** (context providers, deps) is a correctness concern first, perf second.

---

### 10. Long tasks & scheduling ⭐

| Technique | Use |
|-----------|-----|
| **Break work** | Chunk parsing/filter of large arrays |
| **`scheduler.yield` / `await` breaks** | Let input paint between chunks |
| **`requestIdleCallback`** | Non-critical hydration-like work (with timeout fallback) |
| **Web Worker** | CPU-heavy parse/crypto off main thread |
| **Transition** (`startTransition`) | Mark non-urgent React updates |

**INP killers:** sync JSON parse of huge payloads on click; unvirtualized markdown; layout-read/write loops in scroll handlers.

---

## UDS motion & layout thrash

| Allowed | Avoid |
|---------|-------|
| Opacity / transform enter for overlay ≤300ms | Animating `height`, `top`, `width` on large trees |
| Popover ≤200ms | Spring physics on every table sort |
| Instant status (0ms) | Delayed danger banners for “delight” |
| `prefers-reduced-motion: reduce` snap | Ignoring OS reduced-motion |

From [`top-animation-2026.md`](./top-animation-2026.md): CSS first for chrome; don’t ship marketing Lottie into every form.

---

## Third-party script tax

| Pattern | Guidance |
|---------|----------|
| **Analytics** | Load after idle/consent; prefer server-side where possible |
| **Chat widgets** | Defer; don’t on marketing LCP path unasked |
| **Tag managers** | One container max; audit quarterly |
| **A/B tools** | Avoid blocking paint; CLS from late variants |
| **Maps/video embeds** | Facade click-to-load |

**Rule:** Each third-party needs an owner and a kill criterion.

---

## Decision tree

```text
What’s slow?
  → LCP: server TTFB, hero image/font, blocking CSS/JS, streaming boundaries
  → INP: main-thread JS, heavy handlers, hydration, non-virtual lists, third-party
  → CLS: images without size, fonts, late banners, skeleton collapse

New feature bundle risk?
  → Analyze before merge; dynamic import if >~30–50kB gz and not critical

Long list/table?
  → TanStack Virtual + server pagination when data huge

React re-render thrash?
  → Profile → Compiler → targeted memo → state colocation

Marketing page?
  → Separate lighter entry; don’t ship dashboard chunk graph
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | CWV budgets by surface; route-level split; images sized + modern formats; TanStack Virtual for large lists; UDS motion tiers; React Compiler when available |
| **Domain** | Tech stack / UX performance |
| **Why** | Field metrics over folklore; matches UDS reduced-motion and kit architecture |
| **Rejected** | Dual UI kits; animate layout thrash; memo-everything; third-party free-for-all |
| **Debt risk** | Low if budgets enforced in CI/RUM |
| **Source** | docs/research/top-frontend-perf-2026.md |
```

---

## Do / Don’t (anti-patterns)

| Do | Don’t |
|----|-------|
| RUM + lab for CWV | Lighthouse theater only on localhost fiber |
| Reserve skeleton space | Spinner that collapses layout |
| Virtualize 1k-row tables | Render 1k full rows “for simplicity” |
| One LCP preload | Preload everything |
| Dynamic import charts | Static import 5 chart libs app-wide |
| Honor reduced-motion | Parallax scroll jacking |
| Kill dead third-party | Tag manager archaeology |
| Tree-shake `@uds/react` | Import entire second component library |

---

## Measurement checklist

| Tool | Role |
|------|------|
| **Chrome Performance / INP** | Interaction traces |
| **Lighthouse CI** | Regression lab budgets |
| **web-vitals** | Field metric hooks |
| **Bundle analyzer** | JS ownership |
| **React Profiler** | Commit costs |
| **Network throttling** | Realistic LCP |

---

## UDS defaults (summary)

| Area | ⭐ Default |
|------|-----------|
| Metrics | **LCP / INP / CLS** with budgets by surface |
| SaaS initial JS | **~200–250 kB gz** guideline critical path |
| Marketing JS | **Lighter** separate entry |
| Split | **Routes + heavy widgets** |
| Lists | **TanStack Virtual** at scale |
| Media | **Sized images**, modern formats, sharp/`next/image` |
| Fonts | **System (0.1)** or one subset family |
| Motion | **UDS tiers + reduced-motion**; no layout thrash |
| React | **Compiler when ready**; memo with evidence |
| Toasts/overlays | Lightweight; don’t block main with mega animation libs |

---

## References

- web.dev — Core Web Vitals, optimize LCP/INP/CLS  
- React docs — Compiler, `startTransition`, concurrent features  
- Next.js — streaming, `next/image`, bundle analyzer  
- TanStack Virtual — list virtualization  
- rollup-plugin-visualizer / source-map-explorer  
- W3C Scheduling APIs / `scheduler.yield` discussions  
- web-vitals library  
- UDS motion tiers · fonts research · banned dual kits  

**Last research pass:** 2026-07-17
