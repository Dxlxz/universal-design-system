# Top layout & responsive patterns (2026 research)

**Purpose:** Choose **breakpoints, containers, density, and app-shell layout** for UDS product UI — SaaS dashboards, settings, multi-section tools — without inventing ad-hoc grids, soft radii, or dual layout systems.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Tokens first; semantic radius aliases with a current **2 / 6 / 8** base; documented persona choice; motion tiers; semantic surfaces; WCAG 2.2 AA; sticky chrome must not obscure focus; empty / skeleton / error on async regions; no generic unbranded gradient shell “premium.”
**Default:** **Mobile-first media queries** + **container queries for components**; product SaaS density **comfortable** (compact remains a documented policy until a system runtime contract ships); app shell = **sidebar + solid header** (not glass blur).

Sources: CSS Container Queries (Baseline), MDN media/container queries 2025–2026, Material/HIG density notes, Linear/Vercel/Stripe app-shell patterns, open-ui / design-system responsive audits, safe-area env() guidance, fluid type (`clamp`) best practices.

**Companions:** [`agents/decisions/ui.md`](../../agents/decisions/ui.md) · [`agents/decisions/ux.md`](../../agents/decisions/ux.md) · [`docs/design/design-system.md`](../design/design-system.md) · [`docs/design/token-rules.md`](../design/token-rules.md) · [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md) · [`top-css-libraries-2026.md`](./top-css-libraries-2026.md)

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Viewport breakpoints** | Nav collapse, multi-column page | Mobile-first `@media (min-width)` |
| **Component responsiveness** | Card that lives in sidebar *or* main | `@container` / size queries |
| **App shell structure** | Sidebar, header, content, aside | One shell pattern per product |
| **Density** | Table-heavy ops vs marketing admin | Tokenized comfortable / compact |
| **Fluid type & space** | Headings that scale | `clamp` on **roles**, not every `<p>` |
| **Safe areas** | Notch, home indicator, foldables | `env(safe-area-inset-*)` on shell edges |
| **Sticky chrome** | Persistent header / table head | Sticky + focus-not-obscured (WCAG 2.4.11) |

**Hard rule:** **One shell + one breakpoint scale** per product. Parallel “mobile kit” and “desktop kit” layouts are dual design systems.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Mobile-first media** | Add complexity as space grows; fewer overrides |
| **Container queries for components** | Same card must reflow in rail vs main without viewport lies |
| **Semantic tokens only** | Gaps, surfaces, borders via UDS — no magic `#f5f5f5` shells |
| **Radius contract** | Shell cards and nested rows use semantic `--radius-*` tokens from the base or selected persona; maintain deliberate nesting |
| **Density via tokens** | Compact = space/control height — not a second component library |
| **Solid header ⭐** | Borders over glass blur (perf + contrast) |
| **Focus not obscured** | Sticky header/footer must leave focus visible |
| **Safe areas** | Pad shell, not every child randomly |
| **Touch ≥ 44px** | Compact density still meets touch where primary is finger |
| **Async regions** | Skeleton / empty / error inside content pane, not blank chrome |
| **No dual DS** | Don’t ship MUI Grid + custom flex + Tailwind grid soup for the same IA |

---

## Top patterns & tools (2026)

| # | Pattern / tool | Role | Best for | UDS stance |
|---|----------------|------|----------|------------|
| **1** | **Mobile-first `@media (min-width)`** | Viewport layout | Page columns, nav collapse | ⭐ **Default page scale** |
| **2** | **CSS Container Queries (`@container`)** | Component reflow | Cards, toolbars, split panes | ⭐ **Default for components** |
| **3** | **CSS Grid** | 2D page structure | Shell + main + aside; dashboards | ⭐ **Page/shell** |
| **4** | **Flexbox** | 1D alignment | Toolbars, stacks, nav items | ⭐ **Chrome rows/cols** |
| **5** | **App shell (sidebar + header)** | Product IA | Multi-section B2B SaaS | ⭐ **Default shell** |
| **6** | **Density tokens (comfortable / compact)** | Space + control height | Tables, ops consoles | ⭐ Comfortable default |
| **7** | **`clamp()` fluid type** | Type scale roles | Headings across viewports | ⭐ On type **roles** only |
| **8** | **Sticky regions** | Persistent context | Header, table thead, filters | ⭐ With a11y guardrails |
| **9** | **Safe-area insets** | Device chrome | PWA, mobile web, notch | ⭐ On shell padding |
| **10** | **Desktop-first / max-width-only** | Legacy / print-ish | Rare marketing only | ❌ Product apps |

**Honorable:** Subgrid (nested alignment), `dvh`/`svh` height units, scroll-driven sticky sidebars, CSS anchor positioning for popovers (not layout grids), Tailwind `@container` + `@uds/tailwind`, open props / named containers, foldable `screen-spanning` (opt-in research).

---

## UDS default breakpoint scale (product SaaS)

Names are **intent labels**; implement as mobile-first min-widths. Align Tailwind screens when using `@uds/tailwind`.

| Token / name | Min width | Typical use |
|--------------|-----------|-------------|
| **base** | 0 | Single column; bottom or hamburger nav |
| **sm** | 640px | Slightly wider forms; optional 2-col cards |
| **md** | 768px | Side nav may appear (collapsed icons or rail) |
| **lg** | 1024px | Full sidebar + content; optional aside |
| **xl** | 1280px | Comfortable multi-pane; max content width stabilizes |
| **2xl** | 1536px | Wide dashboards; avoid endless stretch without max-width |

**Content max-width (product):** `--page-max` is the shipped 0.1 contract at **72rem** for main reading/work areas. Tables may use the full content pane inside a local horizontal scroll region when their two-dimensional structure is necessary. Marketing heroes are **out of scope** of product shell defaults.

**Rule:** Do **not** invent product-specific `bp-sidebar` media in five features — extend the shared scale once.

---

## Density (comfortable vs compact)

| Dimension | Comfortable ⭐ (default) | Compact (opt-in) |
|-----------|-------------------------|------------------|
| **Feel** | Product SaaS, forms, settings | Ops tables, trading, dense admin |
| **Control height** | 40px default (`--control-*` mid) | 32px where allowed |
| **Row / stack gap** | Space scale default (4px grid) | One step tighter |
| **Type** | Standard UI roles | Same roles; slightly tighter line-height if tokenized |
| **Touch** | Full ≥44px hit targets | Desktop-primary; keep touch on primary mobile actions |
| **How to ship** | Default tokens | **Not shipped in 0.1.** Propose a system-level density contract before any product relies on `data-density` or `.uds-density-compact` |

| Rule | Detail |
|------|--------|
| **One density per major surface** | Don’t mix comfortable forms with compact forms in the same view without reason |
| **Tokenized only** | No per-page `py-[3px]` soup |
| **Tables** | Compact is legitimate; still skeleton/empty/error |
| **Soft-SaaS persona** | Larger radius (6/12/16) ≠ density; don’t conflate |

---

## Comparison matrix — layout techniques

| Technique | Viewport-aware | Component-aware | 2D | Debt if misused | UDS role |
|-----------|----------------|-----------------|----|-----------------|----------|
| **Media queries** | **Yes** | No | N/A | Breakpoint soup | Page / shell |
| **Container queries** | Indirect | **Yes** | N/A | Too many named containers | Cards / widgets |
| **Grid** | Via MQ/CQ | Via CQ | **Yes** | Over-nested grids | Shell + dashboards |
| **Flex** | Via MQ/CQ | Via CQ | No | Flex-only “fake grid” | Toolbars, stacks |
| **Float / table layout** | Weak | Weak | Partial | **Legacy debt** | ❌ |
| **JS measure + setState** | DIY | DIY | DIY | Layout thrash | Last resort |

---

## Comparison matrix — app shells

| Shell | Nav model | Mobile | Feel | Debt | Choose when |
|-------|-----------|--------|------|------|-------------|
| **Sidebar + solid header ⭐** | Multi-section | Collapse to drawer / bottom | B2B tool | **Low** | Most UDS product apps |
| **Top nav only** | ≤5 peers | Natural | Light | Low | Small products |
| **Rail icons + flyout** | Many sections, space-tight | Rail → drawer | Dense pro | Med | Large IA, expert users |
| **Glass sticky blur** | Any | Fancy | Fashion | **High** | Avoid default |
| **Map full-bleed + floating** | Domain tools | Complex | Instrument | Med | Map products only |
| **Marketing mega-nav** | Funnel | Hamburger | Promo | Med | Marketing site, not app |

**UI decision companion:** solid header + `border-b` is the UI default ([`ui.md`](../../agents/decisions/ui.md) layout chrome).

---

## Deep dives

### 1. Mobile-first media queries ⭐ page scale

| | |
|--|--|
| **What** | Base styles for smallest; `@media (min-width: …)` enhance |
| **Pros** | Progressive layout; matches “phone then grow”; simpler cascade than desktop-first undoing |
| **Cons** | Teams used to Bootstrap desktop-first need retrain |
| **Debt** | **Low** when scale is shared |
| **UDS** | Page columns, sidebar visibility, header height |

```css
/* Pattern — not a second token SSOT */
.main {
  display: grid;
  gap: var(--space-4);
  grid-template-columns: 1fr;
}
@media (min-width: 1024px) {
  .main {
    grid-template-columns: var(--shell-sidebar-width) 1fr;
  }
}
```

**Avoid:** desktop-first `max-width` cascades that fight each other (`max-width: 1024` then `max-width: 768` override wars).

---

### 2. Container queries ⭐ components

| | |
|--|--|
| **What** | Style based on parent container size, not viewport |
| **Pros** | Same component in sidebar vs main vs modal; true modular UI |
| **Cons** | Need `container-type` / named containers; mental model shift |
| **Debt** | Low; **Med** if every div is a container |
| **UDS** | Cards, filter bars, stat strips, responsive button groups |

```css
.card-wrap {
  container-type: inline-size;
  container-name: card;
}
@container card (min-width: 28rem) {
  .card-inner {
    grid-template-columns: 1fr 1fr;
  }
}
```

**Rule:** Viewport MQ for **where the shell lives**; CQ for **how a component behaves in its slot**.

---

### 3. CSS Grid ⭐ shells & dashboards

| | |
|--|--|
| **Use** | App shell regions; dashboard bento; form two-column at `lg` |
| **Pros** | Explicit rows/columns; `minmax`; alignment without hacky margins |
| **Cons** | Deep nesting becomes unreadable — compose regions, don’t grid-all-the-way-down |
| **UDS** | `grid-template-areas` for shell (`sidebar`, `header`, `main`, `aside`) is clear and documentable |

---

### 4. Flexbox ⭐ chrome

| | |
|--|--|
| **Use** | Header clusters, nav lists, button groups, empty-state stacks |
| **Pros** | Alignment, wrapping, gap |
| **Cons** | Forcing 2D dashboard with flex alone → brittle |
| **UDS** | Pair flex chrome **inside** grid regions |

---

### 5. App shell — sidebar + solid header ⭐

```text
┌──────────────────────────────────────────┐
│ Header (logo · search · user)  [sticky]  │
├────────────┬─────────────────────────────┤
│ Sidebar    │ Main (scroll)               │
│ nav        │  page header + breadcrumbs  │
│            │  content / table / form     │
│            │  [empty|skeleton|error]     │
└────────────┴─────────────────────────────┘
```

| Concern | Guidance |
|---------|----------|
| **Sidebar** | Full labels at `lg+`; collapse to icons or drawer below |
| **Header** | Solid `bg-background` or elevated surface + `border-b` — **not** glass blur default |
| **Main scroll** | Prefer one primary scroll region; nested scroll for tables only when needed |
| **Radius** | Shell panels `rounded-md` (6); inset lists `rounded-sm` (2) concentric |
| **Motion** | Drawer open ≤ overlay tier (300ms); rail collapse chrome ≤ 150ms; honor reduced motion |
| **A11y** | Skip link to main; `aria-current` nav; focus trap in mobile drawer |

---

### 6. Sticky headers & regions

| Pattern | Use | Risk |
|---------|-----|------|
| **App header sticky** | Global actions | Obscures focus — pad / smaller sticky bar |
| **Page subheader sticky** | Title + primary action | Stack height vs content |
| **Table `thead` sticky** | Long data | z-index wars; border/background must be opaque |
| **Filter bar sticky** | Faceted search | Combine with skeleton of results below |

**WCAG 2.2:** Focus not obscured (2.4.11) — sticky chrome must not fully hide focused controls. Prefer opaque sticky backgrounds using **semantic** surfaces (not translucent fashion).

---

### 7. Safe areas

```css
.shell {
  padding-top: env(safe-area-inset-top);
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
  padding-bottom: env(safe-area-inset-bottom);
}
```

| Do | Don’t |
|----|-------|
| Apply on shell / fixed footers | Scatter `env()` on every card |
| Combine with bottom nav height | Ignore home indicator under fixed CTAs |
| Test real iOS Safari | Trust desktop DevTools only |

---

### 8. Fluid type with `clamp`

| | |
|--|--|
| **Good** | Heading roles: `font-size: clamp(1.25rem, 1rem + 1vw, 1.75rem)` via tokens / type roles |
| **Bad** | Every utility class invents its own clamp; body text that scales chaotically |
| **UDS** | Prefer **stepped** type roles bound to breakpoints or modest clamp on display/heading only |
| **Pair** | Same for space only when needed — most product UI uses **fixed space scale** (4px grid) |

**Rule:** Fluid type is for **marketing/display and large titles**, not for dense table cells.

---

### 9. Sidebar patterns

| Pattern | Pros | Cons | Choose when |
|---------|------|------|-------------|
| **Persistent sidebar `lg+` ⭐** | Orientation; multi-section | Width cost | Default SaaS |
| **Collapsible rail** | More canvas | Icon-only ambiguity | Large IA |
| **Overlay drawer `<lg` ⭐** | Mobile standard | Extra open action | Default mobile |
| **Bottom nav mobile** | Thumb reach | ≤5 items | Field / consumer hybrid |
| **Command palette add-on** | Power users | Hidden IA | After primary nav exists |

**UX companion:** Sidebar + page header is the navigation default ([`ux.md`](../../agents/decisions/ux.md)).

---

### 10. Desktop-first — reject for product

| | |
|--|--|
| **Why people use it** | “We only care about desktop” |
| **Why it fails** | Phone/tablet still hit product; cascade undoes desktop rules; dual mental model |
| **UDS** | ❌ Product apps. Marketing full-bleed artboards may art-direct differently but still prefer mobile-first when shared components exist |

---

## Shell + content recipe (AI screen order)

```text
1. Shell regions (grid): header / sidebar / main
2. Surfaces: background canvas, card elevated for forms
3. Nav + sticky rules + skip link
4. Page header (title, breadcrumbs, primary action)
5. Content layout (grid/flex + container queries on widgets)
6. Density token if compact tables
7. Empty + skeleton + error for async main
8. Focus / keyboard / reduced-motion check
9. Banned-pattern self-check (glass blur, dual grid kits, purple chrome)
```

---

## Decision tree

```text
Building product app chrome?
  → Sidebar + solid header shell ⭐
  → Mobile: drawer or bottom nav (≤5)
  → Density: comfortable ⭐ (compact only for ops tables)

Page vs component reflow?
  → Page columns / nav visibility → mobile-first media ⭐
  → Card/toolbar in multiple slots → container queries ⭐

Layout primitive?
  → 2D regions / dashboard → Grid ⭐
  → Toolbar / stack / nav → Flex ⭐

Type scaling?
  → Product UI roles mostly fixed scale
  → Large headings may clamp — not every text node

Sticky?
  → Opaque semantic surface + test focus not obscured

Safe areas?
  → Shell + fixed footers only

Marketing site only?
  → Still share tokens; shell patterns may differ; no dual component kits
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Mobile-first breakpoints + container queries; sidebar shell; comfortable density |
| **Domain** | UI / UX layout |
| **Why** | One shell, modular components, SaaS-default density; low cascade debt |
| **Rejected** | Desktop-first max-width soup; glass sticky blur; per-feature breakpoint names |
| **Debt risk** | Low |
| **Source** | docs/research/top-layout-responsive-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Viewport-only card layouts in sidebars | Card “thinks” it’s full-width phone when parent is narrow |
| Glass blur sticky header default | Contrast + perf + fashion debt |
| `rounded-2xl` shell cards | Breaks the documented semantic radius scale |
| Compact density + 28px hit targets on mobile | Touch / WCAG fail |
| Three layout libraries (MUI Grid + CSS Grid + custom) | Dual DS |
| Infinite stretch at 2xl with no max-width | Unreadable line lengths / sparse dashboards |
| Spinner-only full shell on route change | Prefer content-region skeleton |
| Purple gradient sidebar “branding” | AI slop chrome |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One shared breakpoint scale | Feature-local magic numbers only |
| Grid shell + flex chrome | Flex-only fake dashboards |
| Container queries on reusable widgets | Media queries that assume card width = viewport |
| Solid header + border | Default glassmorphism |
| Comfortable density default | Compact everything “to look pro” |
| Safe-area on shell | Ignore notch under fixed CTA |
| Skeleton in main pane | Blank white content during fetch |
| Concentric radius 2/6/8 | Ad-hoc `rounded-xl` per panel |

---

## Accessibility checklist (layout)

| Concern | Practice |
|---------|----------|
| **Skip link** | First focusable → `#main` |
| **Landmarks** | `header`, `nav`, `main`, optional `aside` |
| **Order** | DOM order matches visual reading order |
| **Sticky** | Focus not fully obscured; opaque backgrounds |
| **Motion** | Drawer/collapse honors `prefers-reduced-motion` |
| **Zoom / Reflow** | Ordinary content works at 320 CSS px (equivalent to 400% zoom from a 1280px viewport); use local horizontal scroll only for genuinely two-dimensional regions |
| **Target size** | Adequate spacing in compact mode |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) | Tailwind v4 + `@uds/tailwind` utilities for layout |
| [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md) | Container queries Baseline; OKLCH |
| [`top-animation-2026.md`](./top-animation-2026.md) | Motion tiers for drawers/overlays |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | States inside layout regions |
| [`top-mobile-2026.md`](./top-mobile-2026.md) | PWA/safe-area when mobile-primary |
| [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) | Offline banners in shell |
| [`agents/decisions/ui.md`](../../agents/decisions/ui.md) | Layout chrome defaults |
| [`agents/decisions/ux.md`](../../agents/decisions/ux.md) | Sidebar IA, async states |

---

## References

- MDN: Using media queries · CSS containment & container queries  
- WCAG 2.2 — Reflow, Focus Not Obscured, Target Size  
- CSS `env(safe-area-inset-*)` / `dvh` guidance  
- Open UI / modern app shell patterns (sidebar + content)  
- UDS visual SSOT: [`docs/design/design-system.md`](../design/design-system.md)  
- UDS tokens: space, control heights, radius, motion  

**Last research pass:** 2026-07-30
