# Top Web Components approaches (2026 research)

**Purpose:** Decide when **Web Components (Custom Elements)** belong in a UDS-era product — multi-framework hosts, embeds, design-system distribution — without rewriting `@uds/react` or dual design systems.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** UDS owns the visual contract (**tokens**, semantic radius aliases with a current 2 / 6 / 8 base, empty / skeleton / error). Primary product path is **`@uds/css` + `@uds/tailwind` + `@uds/react`**. Web Components are a **distribution / host** strategy, not a second aesthetic. Bridge via **design-token CSS variables** — never fork brand into a WC-only theme.

Sources: Lit / Open WC / Stencil / FAST docs, Shoelace & third-party WC kits, Custom Elements best practices, React wrappers for WC, design-token CSS variable patterns 2025–2026.

**Companions:** [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) · [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) · [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) · [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md) · [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md)

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Product UI in React** | App screens, forms, dashboards | **`@uds/react` facade** ⭐ |
| **Shared look without React** | Vue/Svelte/HTML consumers | **`@uds/css` + `.uds-*`** ⭐ |
| **One widget in many frameworks** | Cookie banner, help chat, embeddable chart shell | Web Component **or** iframe |
| **Design tokens everywhere** | Brand color/radius/type | CSS variables from `@uds/tokens` / `@uds/css` |
| **“Rewrite DS in Lit for purity”** | Full second kit | ❌ Dual system debt |
| **Legacy Angular/Vue + new React** | Mixed org stack | Tokens + CSS first; WC only for shared islands |

**Hard rule:** Do **not** rewrite `@uds/react` as Lit by default. UDS v1 is honest: token core + web CSS contract + React/Tailwind facade. Vue/Svelte = tokens + CSS + guides (no adapter packages yet).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Primary path = React facade + CSS** | Matches UDS package matrix and agent skills |
| **Tokens as the bridge** | `--primary`, `--radius-*`, surfaces — not hex in WC or React |
| **One visual system** | WC and React must not diverge on radius, status, motion |
| **Status = icon + label + color** | Same a11y rule inside shadow DOM as outside |
| **Shadow DOM ≠ free a11y** | Focus, forms, and naming still need intentional design |
| **Don’t dual-kit** | No Shoelace *look* beside UDS chrome in product shells |
| **Wrap carefully for React** | Custom elements + React children/props have edge cases |
| **Motion tiers** | 0 / ≤150 / 200 / 300 ms; honor `prefers-reduced-motion` |
| **Radius contract** | Use `--radius-sm/md/lg` from the current base or a documented persona; never invent a WC-local scale |

---

## UDS stance (read this first)

| Layer | Package / path | Role |
|-------|----------------|------|
| Tokens | `@uds/tokens` | OKLCH / semantic CSS SSOT |
| CSS kit | `@uds/css` | Foundation, themes, `.uds-*` |
| Tailwind bridge | `@uds/tailwind` | `@theme inline` for TW v4 |
| React | `@uds/react` | Owned facade (Radix + CVA) |
| Web Components | **Not a core UDS package in 0.1** | Optional for multi-host / embeds |

| Consumer | Install | Do **not** |
|----------|---------|------------|
| React + Tailwind v4 | css + tailwind + react | Raw Radix in features; parallel MUI/Shoelace UI |
| Vue / Svelte / HTML | `@uds/css` + `.uds-*` | Assume `@uds/react` |
| Multi-framework org widget | Consider WC built **on UDS tokens** | Rewrite entire DS to Lit |
| Embed on third-party sites | WC or iframe + tokenized styles | Leak host app’s full React tree |

```text
Default product UI
  → @uds/react + @uds/css + tokens ⭐

Non-React host, same brand
  → @uds/css variables + .uds-* classes ⭐

Need framework-agnostic custom element
  → Lit (or native CE) consuming UDS CSS variables ⭐
  → Do not replace @uds/react wholesale
```

---

## Top options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **UDS tokens + CSS (no WC)** | Design contract | Most products & multi-framework *styling* | ⭐ **Default** |
| **2** | **Native Custom Elements** | Platform API | Tiny widgets, no dependency | ⭐ When element is small |
| **3** | **[Lit](https://lit.dev)** | WC library | Maintainable CE, reactive properties | ⭐ **Default WC toolkit** |
| **4** | **Open WC** | Tooling / generator / testing | Scaffold, lint, test CE projects | ⭐ Tooling around Lit/native |
| **5** | **React wrappers for WC** | Interop | Use CE inside React hosts carefully | When embedding WC in React |
| **6** | **[Stencil](https://stenciljs.com)** | Compile-to-WC | Design systems targeting many frameworks | When compile-time outputs matter |
| **7** | **[FAST](https://www.fast.design)** (Microsoft) | WC + design system | Fluent-adjacent / MS ecosystems | Only if org FAST-aligned |
| **8** | **[Shoelace](https://shoelace.style)** / third-party WC kits | Prebuilt CE UI | Fast embeds, non-UDS skins | ⚠️ **Usually avoid in UDS product chrome** |
| **9** | **CSS variables as DS bridge** | Pattern | Share brand across React, Vue, WC, HTML | ⭐ **Required pattern** |
| **10** | **iframe embeds** | Isolation | Untrusted third-party hosts | ⭐ Alt to WC for strong isolation |

**Honorable:** Lightning Web Components (Salesforce lock-in), Angular Elements, Vue `defineCustomElement`, Vitest/Open WC testing, Storybook for CE, Constructable Stylesheets, Declarative Shadow DOM (progressive).

---

## Comparison matrix

| Option | Framework-agnostic | Bundle | React DX | DS control | Debt if misused |
|--------|--------------------|--------|----------|------------|-----------------|
| **UDS tokens + CSS only** | Style yes; components React/CSS | Low | **Best** (facade) | **Best** | Low |
| **Native CE** | **Yes** | **Lowest** | Manual | Full if you build it | DIY a11y/state debt |
| **Lit** | **Yes** | Low | Good via wrappers | Full | Med if second full kit |
| **Open WC tools** | N/A (tools) | N/A | N/A | N/A | Low |
| **Stencil** | Yes (outputs) | Med | Generated wrappers | Full | Med–High pipeline |
| **FAST** | Yes | Med | OK | Fluent gravity | High dual aesthetic |
| **Shoelace et al.** | Yes | Med | Wrappers | **Their** look | **High** dual system |
| **React wrapper layer** | Host-dependent | Thin | Improves CE-in-React | Depends on CE | Med if leaky props |
| **iframe** | Isolation yes | Page weight | Simple | Full (inner app) | UX seam / resize debt |

---

## Deep dives

### 1. UDS tokens + CSS ⭐ default path

| | |
|--|--|
| **What** | Semantic CSS variables + `.uds-*` foundation; React facade for app UI |
| **Pros** | One SSOT; works in Vue SFC, HTML, CSS Modules without WC complexity |
| **Cons** | Not a drop-in custom element; behavior still framework-specific |
| **Debt** | **Low** |
| **Choose when** | Almost always for product UI |
| **UDS** | Documented consumer matrix in `AGENTS.md` / `DESIGN.md` |

**Bridge example (conceptual):**

```css
/* Host or WC :host uses UDS semantic tokens — never raw brand hex in features */
:host {
  color: var(--foreground);
  background: var(--card);
  border-radius: var(--radius-md); /* 6px authority-modern */
  font-family: var(--font-sans);
}
```

---

### 2. Native Custom Elements ⭐ small widgets

| | |
|--|--|
| **What** | `customElements.define`, optional Shadow DOM, platform-only |
| **Pros** | Zero framework; long-lived; great for one-off embeds |
| **Cons** | You build reactivity, SSR story, and a11y yourself |
| **Debt** | Low for tiny scope; **High** if you grow a full kit this way |
| **Choose when** | Badge, embed button, single interactive island |
| **Avoid** | Reimplementing full form systems without a library |

---

### 3. Lit ⭐ default when building WC

| | |
|--|--|
| **What** | Lightweight library for Custom Elements: reactive properties, templates, styles |
| **Pros** | Productive CE authoring; small; industry default for greenfield WC |
| **Cons** | Still a second component runtime if you also ship full React kit |
| **Debt** | **Low** for scoped widgets; **High** if “Lit replaces `@uds/react`” |
| **Choose when** | Multi-framework host must mount the **same** interactive widget |
| **Pair with** | UDS CSS variables inside `:host`; Open WC for test/lint |
| **Don’t** | Port every `@uds/react` primitive to Lit “for purity” |

```text
@uds/tokens / @uds/css variables
        ↓
   Lit element (behavior)
        ↓
  Hosts: React / Vue / plain HTML
```

---

### 4. Open WC ⭐ tooling

| | |
|--|--|
| **What** | Generator, ESLint, testing recommendations for Web Components |
| **Pros** | Shared conventions; less DIY project config |
| **Cons** | Not a UI kit — don’t expect components |
| **Debt** | **Low** |
| **Choose when** | Starting a CE package in monorepo |
| **UDS** | Keep package named clearly (e.g. embed widget), not `@uds/react-lit` confusion |

---

### 5. React + Web Components interop

| Topic | Practice |
|-------|----------|
| **Props** | Primitive props map cleanly; objects/functions need care |
| **Children / slots** | Prefer documented slots; React children → CE is historically awkward |
| **Events** | Listen to DOM events; don’t assume synthetic event parity |
| **SSR** | CE often client-only; plan hydration shells with UDS skeletons |
| **Wrapper components** | Thin React wrappers for DX — still one visual system |

| | |
|--|--|
| **Choose when** | Org ships a WC for all hosts; React app is one consumer |
| **Avoid** | WC for every internal React button — use `@uds/react` |

---

### 6. Stencil — compile-time multi-output

| | |
|--|--|
| **What** | Compiler producing WC (+ optional framework wrappers) |
| **Pros** | One source → many consumers; DS distribution story |
| **Cons** | Pipeline complexity; not free of framework edge cases |
| **Debt** | **Med–High** for small teams |
| **Choose when** | Dedicated DS team distributing to Angular/Vue/React at scale |
| **Usually avoid** | Solo product already on React-only UDS |
| **UDS** | If used, **style from UDS tokens** — don’t invent Stencil-only colors |

---

### 7. FAST — usually only when org-aligned

| | |
|--|--|
| **What** | Microsoft WC engineering + design-system building blocks |
| **Pros** | Strong engineering model; Fluent ecosystem fit |
| **Cons** | Aesthetic and architecture gravity away from UDS |
| **Debt** | **High** dual system if mixed with `@uds/react` chrome |
| **Choose when** | Microsoft-stack mandate |
| **UDS products** | ❌ Default reject for greenfield |

---

### 8. Shoelace & prebuilt WC kits — usually avoid in product chrome

| | |
|--|--|
| **What** | Beautiful ready-made CE component libraries |
| **Pros** | Speed for prototypes / external admin tools |
| **Cons** | **Second visual language** (radius, type, status, density) |
| **Debt** | **High** inside UDS product shells |
| **Choose when** | Isolated tool not bound to brand; or throwaway prototype |
| **Only when justified** | Embed that must look “generic browser widget” and never meets UDS screens |
| **UDS** | Prefer token-styled Lit widget over Shoelace-themed product UI |

---

### 9. Design-token CSS variables as the bridge ⭐

| Rule | Detail |
|------|--------|
| **Semantic only in UI** | `--primary`, `--background`, `--card`, `--status-*` |
| **Brand themable** | Override `--brand-*` / theme packs |
| **Status fixed** | Never restyle `--status-*` for fashion |
| **Radius** | `--radius-sm/md/lg` = 2 / 6 / 8 |
| **Shadow DOM** | Use `var(--*)` from host (inheritance) or explicitly pass theme class on host |
| **Don’t** | Hardcode OKLCH/hex inside WC “because shadow encapsulation” |

**Encapsulation tip:** Prefer **inheriting CSS variables** through the shadow boundary over copying a private palette. Variables pierce shadow DOM for inheritance of custom properties.

---

### 10. iframe isolation ⭐ alternative to WC

| | |
|--|--|
| **What** | Embed a small UDS-styled app (or page) in iframe |
| **Pros** | Strong style/JS isolation; simple security story for untrusted parents |
| **Cons** | Resize, scroll, auth cookie, and a11y focus across frames are harder |
| **Debt** | Med (UX plumbing) |
| **Choose when** | Third-party sites, untrusted host CSS, or strong sandbox needs |
| **Vs WC** | WC integrates tighter; iframe isolates harder |

See also micro-frontend isolation notes: [`top-micro-frontends-2026.md`](./top-micro-frontends-2026.md).

---

## When Web Components *are* justified

| Signal | Direction |
|--------|-----------|
| Same interactive widget must run in React **and** Vue **and** plain HTML | ✅ Lit/native CE on UDS tokens |
| Design system must ship **behavior** to non-React without npm framework peer | ✅ CE distribution |
| Embed on customer websites you don’t control | ✅ CE or iframe |
| Only React app, full product UI | ❌ `@uds/react` |
| “Web Components are the future so rewrite” | ❌ Ideology debt |
| Want multi-framework **look** only | ❌ CSS variables + `.uds-*` enough |

---

## Accessibility (WC-specific)

| Concern | Practice |
|---------|----------|
| **Shadow DOM focus** | Don’t trap focus incorrectly; follow dialog patterns |
| **Form-associated CE** | Use form-associated custom elements API when acting as inputs |
| **Name & role** | `role`, `aria-*`, or native semantics via slots — test with SR |
| **Status** | Icon + label + color inside the element too |
| **Contrast** | Tokenized colors meeting WCAG; don’t invent light-gray-on-white in shadow CSS |
| **Reduced motion** | Same motion tiers as UDS core |
| **Keyboard** | Full keyboard path; document tab order for composite widgets |

---

## UDS UI notes

| State | Pattern |
|-------|---------|
| **Loading** | Skeleton surfaces using `--background` / `--card` |
| **Error** | Danger status pattern; not color-only dots |
| **Empty** | Explicit empty slot/content |
| **Radius** | 2 / 6 / 8 via tokens — concentric rules still apply |
| **No dual systems** | Don’t mount Shoelace button next to `@uds/react` Button in one shell |
| **Fonts** | `--font-sans` / `--font-mono` — no Inter-only brand laziness |

---

## Decision tree

```text
Building normal UDS product screens (React)?
  → @uds/react + @uds/css + tokens ⭐
  → Do NOT introduce Web Components for app chrome

Non-React app needs UDS look only?
  → @uds/css + .uds-* ⭐
  → No WC required

Need one interactive widget across many frameworks / embeds?
  → Lit (or native CE) consuming UDS CSS variables ⭐
  → Optional thin React wrapper for React hosts
  → Do not rewrite entire @uds/react → Lit

Third-party / untrusted host page?
  → Prefer iframe isolation OR tightly scoped CE
  → Never assume host CSS won’t fight you

Tempted by Shoelace / FAST / full WC kit for product UI?
  → REJECT for UDS product chrome (dual design system)
  → Only justified for isolated non-brand tools

Stencil multi-output DS team?
  → Only when org scale demands compile-to-many
  → Style from UDS tokens if brand is UDS
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | No Web Components — @uds/react + token CSS for product UI |
| **Domain** | Tech stack / UI distribution |
| **Why** | Single facade; UDS default; WC adds runtime without multi-host need |
| **Rejected** | Rewrite @uds/react in Lit — dual kit debt |
| **Debt risk** | Low |
| **Source** | docs/research/top-web-components-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Lit embed widget themed via @uds/css variables for multi-host help launcher |
| **Domain** | Tech stack / embeds |
| **Why** | Must run in React + Vue + static HTML; tokens keep one brand |
| **Rejected** | Shoelace default theme in product — second visual system |
| **Debt risk** | Low–Med (scoped package) |
| **Source** | docs/research/top-web-components-2026.md |
```

---

## Explicitly non-optimal (usually avoid / only when justified)

| Combo | Why | When justified |
|-------|-----|----------------|
| Full Lit rewrite of `@uds/react` | Dual maintenance forever | Almost never |
| Shoelace + UDS in one product shell | Two radii, type, status languages | Isolated non-brand tool only |
| FAST/Fluent + UDS chrome | Aesthetic collision | MS org mandate |
| WC for every internal React control | No benefit; worse DX | Never |
| Hardcoded colors inside Shadow DOM | Breaks theming / dark mode | Never |
| Ignoring form-associated CE for inputs | Broken forms/a11y | Never for real inputs |
| Stencil for a single React app | Compiler tax | Multi-framework DS distribution team |
| CE without keyboard/SR testing | A11y debt | Never |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Tokens/CSS as universal bridge | Fork brand per framework |
| Lit for scoped multi-host widgets | Replace `@uds/react` by default |
| UDS empty/skeleton/error in CE too | Bare unstyled loading text |
| One visual system | Product chrome + random WC kit skins |
| Test CE a11y explicitly | Assume Shadow DOM “handles a11y” |
| Document slots/events/CSS parts | Undocumented CE APIs |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) | Why Radix-behind-facade, not dual full kits |
| [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) | Tailwind v4 + CSS variables |
| [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) | Host app choice (Next/Vite) |
| [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md) | CE / CSS feature baseline |
| [`top-micro-frontends-2026.md`](./top-micro-frontends-2026.md) | Isolation, dual-DS cost, shared `@uds/css` |
| [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) | Package peers and CSS order |
| [`top-mobile-2026.md`](./top-mobile-2026.md) | Capacitor/web embeds — still UDS tokens |

---

## References

- https://lit.dev — Lit Web Components  
- https://open-wc.org — Open Web Components tooling  
- https://stenciljs.com — compile-to-WC  
- https://www.fast.design — FAST  
- https://shoelace.style — third-party WC kit (dual-system caution)  
- MDN — Custom Elements, Shadow DOM, form-associated custom elements  
- W3C / WHATWG custom elements best practices  
- UDS `AGENTS.md` consumer matrix — tokens/CSS vs React facade  
- CSS custom properties inheritance across shadow boundaries  

**Last research pass:** 2026-07-17
