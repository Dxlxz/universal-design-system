# Top theming & multi-brand (2026 research)

**Purpose:** Choose **light/dark, brand packs, and semantic token theming** for UDS apps — multi-tenant SaaS, white-label, and product dark mode — without hard-coded hex in components or dual theme systems.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Semantic tokens only in product UI; **brand themable**; **status fixed** (`danger | warning | success | neutral | info` = icon + label + color); radius 2/6/8 (or documented persona); no purple/pink chrome gradients as “premium.”  
**Default:** **CSS variables** + **semantic rebinding**; light/dark via **`.dark` on `<html>`** (class strategy); brand via **`data-brand` + brand CSS packs**; React mode helper **next-themes** (or equivalent) only as a class applicator — not a second token SSOT.

Sources: CSS custom properties theming patterns 2025–2026, next-themes docs, Radix/shadcn theme discussions, multi-brand design-system case studies, DTCG token themes, OKLCH relative color notes, WCAG contrast on theme switch.

**Companions:** [`docs/design/token-rules.md`](../design/token-rules.md) · [`docs/design/personas.md`](../design/personas.md) · [`docs/design/how-it-works.md`](../design/how-it-works.md) · [`top-color-tools-2026.md`](./top-color-tools-2026.md) · [`agents/decisions/ui.md`](../../agents/decisions/ui.md) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md)

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Color mode** | Light / dark / system | Class or `data-theme` on root; semantic rebinding |
| **Brand identity** | Tenant teal vs amber | Brand packs → `--brand-*` / `--brand-h` only |
| **Persona / shape** | Soft SaaS radius | Separate persona CSS — not brand packs |
| **Component look** | Button primary paint | Always `bg-primary` / semantic — never raw brand hex in JSX |
| **Runtime theme switch** | User toggle | Small JS helper sets class/attribute; CSS owns values |
| **Contrast** | Dark mode borders | Verify AA on every rebinding |

**Hard rule:** **One token SSOT** (`@uds/tokens` → `@uds/css`). JS theme objects that re-declare the palette are a second design system.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Semantic tokens in features** | `--primary`, `bg-background` — not `--gray-700` or `#2563eb` |
| **Brand packs edit brand surface only** | `--brand-*` + **must set `--brand-h`** |
| **Never restyle `--status-*` for fashion** | Status meaning is global UX, not brand lipstick |
| **Status = icon + label + color** | Theme change must not leave color-only meaning |
| **One mode mechanism** | Don’t mix `.dark` *and* unrelated `data-theme="dark"` without a single adapter |
| **Persona ≠ brand** | Soft radius/shadow import ≠ recolor brand |
| **Contrast on switch** | Dark rebinds are **minor** only if AA still holds |
| **No dual DS themes** | MUI `createTheme` + UDS CSS vars fighting |
| **Charts may use series purples** | App **chrome** may not |

---

## Top approaches & tools (2026)

| # | Name / approach | Layer | Best for | UDS stance |
|---|-----------------|-------|----------|------------|
| **1** | **Semantic CSS variables** | Token core | All UDS apps | ⭐ **SSOT** |
| **2** | **Class `.dark` on `<html>`** | Mode | Most React/Vite/Next apps | ⭐ **Default mode** |
| **3** | **`data-brand` + brand CSS packs** | Multi-brand | White-label / multi-tenant | ⭐ **Default brand** |
| **4** | **Persona CSS imports** | Shape/elevation | Soft-SaaS alternate | ⭐ Documented only |
| **5** | **[next-themes](https://github.com/pacocoursey/next-themes)** | Mode helper | Next/SSR flash-free toggle | ⭐ Applicator only |
| **6** | **`data-theme="light|dark"`** | Mode | Attribute-first design systems | ⭐ OK if **one** strategy |
| **7** | **`prefers-color-scheme` only** | Mode | Marketing, no toggle | OK without user override |
| **8** | **CSS `@media (prefers-color-scheme)` rebinding** | Mode | No-JS mode | Pair with class for user override |
| **9** | **JS theme context with hex map** | Anti-pattern adjacent | CSS-in-JS legacy | ❌ Second SSOT |
| **10** | **Per-component `theme` props** | Anti-pattern | MUI-style deep themes | ❌ Dual DS |

**Honorable:** `color-scheme` CSS property for form controls, OKLCH relative colors for brand ramps, high-contrast `data-contrast="high"`, Style Dictionary / DTCG multi-theme export, Tailwind v4 `@theme` bridge (`@uds/tailwind`), server-injected brand packs for tenants.

---

## UDS theme dimensions (canonical)

| Dimension | Mechanism | Overrides | Must not touch |
|-----------|-----------|-----------|----------------|
| **Light / dark** | `.dark` on `<html>` | Semantic rebinding (`--background`, `--foreground`, …) | Status **meanings** |
| **Brand** | `data-brand="teal"` + pack import | `--brand-*`, `--brand-h`, primary bindings that point at brand | `--status-*` |
| **Persona** | Import soft-saas (etc.) | Radius, shadow softness | Status, random new kits |
| **Contrast** | `data-contrast="high"` | Borders/text steps | Fashion gradients |

```text
Primitive  →  Semantic  →  Product UI
   ↑               ↑
 theme packs    only these
 brand surface
```

**Runtime:** `@uds/tokens` → re-exported by `@uds/css`. Brand files live as CSS packs (see [`personas.md`](../design/personas.md)).

---

## Class vs `data-theme` vs media

| Strategy | SSR-friendly | Toggle UX | Tailwind `dark:` | Debt | UDS |
|----------|--------------|-----------|------------------|------|-----|
| **`.dark` class ⭐** | Yes (inline script) | Excellent | Native `dark` variant | **Low** | **Default** |
| **`data-theme="dark"`** | Yes | Excellent | Needs selector config | Low if sole strategy | OK |
| **Media only** | N/A | No user override | `media` strategy | Low for static | Marketing OK |
| **Both class + media fight** | Pain | Flash / drift | Confused | **High** | ❌ |
| **OS media + class override ⭐** | Yes | Best of both | Class strategy + system default | Low | ⭐ Product default with next-themes |

**Rule:** Pick **one** dark selector for the entire monorepo and document it. UDS docs lock **`.dark`**.

---

## Multi-brand CSS packs

### What a pack is allowed to set

| Allowed | Forbidden |
|---------|-----------|
| `--brand-100` … `--brand-1000` (pack scale) | `--status-danger` recolor for brand |
| `--brand-h` (**required**) | Hard-coded component hex in React |
| Rebind `--primary` → brand if pack contract says so | New radius scales “for this tenant” |
| Optional focus ring derived from brand | Purple marketing gradients on chrome |

### Pattern (UDS)

```html
<html class="dark" data-brand="teal">
```

```css
@import "@uds/css";
/* optional persona */
/* @import "@uds/css/themes/soft-saas.css"; */
@import "@uds/css/themes/brands/teal.css";
```

| Pack examples (UDS) | Hue intent |
|---------------------|------------|
| teal | ~185 |
| emerald | ~147 |
| amber | ~75 |
| base brand family | ~264 blue (current base brand; independent of persona) |

**White-label at scale:** ship pack per tenant **or** generate pack from `--brand-h` + ramp recipe — still **CSS variables**, not per-button props.

---

## Comparison matrix — theming stacks

| Approach | Multi-brand | Dark mode | Bundle | SSR flash | Debt | Fit |
|----------|-------------|-----------|--------|-----------|------|-----|
| **UDS CSS vars + packs ⭐** | **Excellent** | **Excellent** | Tiny | Solved w/ script | **Low** | Default |
| **next-themes + UDS** | Via packs | **Excellent** | Small | **Best DX** | Low | Next/React apps |
| **Tailwind only hardcoded colors** | Poor | Manual | — | — | **High** | ❌ |
| **MUI `createTheme`** | Good in MUI world | Good | Heavy | OK | **High** with UDS | ❌ dual |
| **CSS-in-JS theme object** | DIY | DIY | Runtime cost | DIY | Med–High | Avoid as SSOT |
| **Styled-components ThemeProvider hex** | DIY | DIY | Runtime | DIY | High | ❌ |
| **Token build (SD) → CSS** | Excellent | Excellent | Build-time | N/A | Low | Future DTCG export |

---

## Deep dives

### 1. Semantic CSS variables ⭐ SSOT

| | |
|--|--|
| **What** | Components consume purpose tokens (`--primary`, `--card`, `--border`) |
| **Pros** | One rename rebinds app; dark/brand become data not forks |
| **Cons** | Discipline — primitives leak if lint doesn’t catch |
| **Debt** | **Lowest** |
| **UDS** | Product screens **never** paint with primitives |

```css
/* Feature CSS / TW — good */
.panel {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md); /* 6px authority-modern */
}

/* Bad */
.panel {
  background: #0b1220;
  border-radius: 16px;
}
```

---

### 2. `.dark` class strategy ⭐ mode

| | |
|--|--|
| **What** | `<html class="dark">` rebinds semantics |
| **Pros** | Works with Tailwind `dark:`; easy next-themes; no specificity war if packs are structured |
| **Cons** | Must block FOUC with early script when defaulting to system |
| **UDS** | Documented in token-rules |

**FOUC prevention sketch:**

```html
<script>
  (function () {
    try {
      var t = localStorage.getItem("theme");
      var dark =
        t === "dark" ||
        (t !== "light" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      if (dark) document.documentElement.classList.add("dark");
    } catch (e) {}
  })();
</script>
```

---

### 3. Brand packs + `data-brand` ⭐ multi-brand

| | |
|--|--|
| **What** | Attribute selects pack; CSS sets brand surface |
| **Pros** | Tenant switch without remounting tree; SSR can emit attribute |
| **Cons** | Too many packs without a ramp generator → maintenance |
| **Debt** | Low if packs stay thin |
| **Never** | `data-brand` changing status greens/reds for “on brand” |

---

### 4. next-themes ⭐ applicator

| | |
|--|--|
| **What** | React helper for class/attribute theme + system |
| **Pros** | SSR-safe patterns; `enableSystem`; storage |
| **Cons** | Easy to treat as design system — it is not |
| **Debt** | Low when `attribute`/`class` matches UDS (`.dark`) |
| **Pair** | Brand still via `data-brand` + CSS, not next-themes “themes” array of hex |

```text
next-themes → sets class "dark" | storage | system
UDS CSS     → owns all color values
Brand pack  → owns --brand-* only
```

---

### 5. Persona CSS (soft-saas) — not brand

| | |
|--|--|
| **What** | Alternate **feel**: larger radius (6/12/16), softer elevation |
| **Pros** | Marketing-adjacent apps without forking components |
| **Cons** | Second personality to QA |
| **Rule** | Import-based; do not invent third radius ad hoc in features |
| **Doc** | [`personas.md`](../design/personas.md) |

---

### 6. High contrast mode

| | |
|--|--|
| **Mechanism** | `data-contrast="high"` (or media `prefers-contrast`) |
| **Overrides** | Stronger borders, text steps |
| **Choose when** | Field, industrial, low-vision products |
| **Debt** | Low–Med (extra QA matrix: light/dark × contrast × brand) |

---

### 7. Anti-pattern: JS hex theme maps

| | |
|--|--|
| **Smell** | `theme.colors.primary = '#7C3AED'` in React context as source of truth |
| **Why bad** | Diverges from CSS; SSR mismatch; dual updates; status “customized” casually |
| **UDS** | If CSS-in-JS exists, **read CSS variables** (`getComputedStyle` or `var()` in styles) — do not fork palette |

See also [`docs/guides/css-in-js.md`](../guides/css-in-js.md).

---

## Light / dark content rules

| Surface | Guidance |
|---------|----------|
| **Canvas / background** | Semantic `--background` |
| **Card / forms** | Elevated `--card` on canvas — not transparent wash |
| **Borders** | Semantic; verify ≥3:1 for UI boundaries that define controls |
| **Primary buttons** | Semantic primary; brand pack may rebind |
| **Status** | Fixed vocabulary; always icon + label + color |
| **Charts** | Series colors may diverge; chrome stays semantic |
| **Images / logos** | Provide dark-safe logo variant if needed |

---

## Multi-tenant decision matrix

| Scale | Strategy | Notes |
|-------|----------|-------|
| **1–3 brands** | Hand-authored CSS packs ⭐ | Simple, reviewable |
| **Many tenants** | Generate packs from hue + ramp | Still emit CSS vars |
| **Runtime admin “pick any hex”** | Constrain to OKLCH ramp + contrast check | Don’t write hex into components |
| **Full white-label fonts too** | Optional font package later | UDS 0.1 system stack OK |

---

## Decision tree

```text
Need dark mode?
  → .dark on <html> ⭐ + semantic rebinding
  → User toggle? next-themes (or minimal script) as class applicator
  → System default? enableSystem + local override

Need brand / white-label?
  → data-brand + CSS pack ⭐
  → Pack sets --brand-* and --brand-h only
  → Components stay on --primary / semantics

Need friendlier shape (not recolor)?
  → Persona import (soft-saas) — not a brand pack

Tempted to put hex in a Button?
  → Stop. Fix tokens/pack instead.

Using MUI/Chakra theme provider beside UDS?
  → ❌ Dual DS. Facade only (@uds/react / .uds-*)

Status looks “off brand”?
  → Keep status. Adjust brand primary / neutrals only.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | CSS semantic tokens; `.dark` mode; `data-brand` packs; next-themes as applicator |
| **Domain** | UI / tokens / tech stack |
| **Why** | Single SSOT; brand without component forks; status integrity; low FOUC debt |
| **Rejected** | JS hex ThemeProvider SSOT; restyling status for fashion; dual MUI theme |
| **Debt risk** | Low |
| **Source** | docs/research/top-theming-multi-brand-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Brand pack changes `--status-success` to brand green soup | Status vocabulary collapse |
| Hex in feature components + tokens | Dual SSOT |
| `createTheme` + UDS CSS | Dual DS |
| Purple/pink chrome gradients as dark-mode “delight” | AI slop |
| Inter-only + purple primary as entire identity | Training-data fingerprint |
| Three mode systems (class, data-theme, MUI mode) | Cascade chaos |
| Transparent inputs on dark canvas | Form-fill rule break |
| Dark mode untested contrast | AA debt |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Semantic tokens in UI | Primitive gray steps in screens |
| Brand via CSS packs | `style={{ color: tenant.hex }}` on every link |
| Fix `--brand-h` in every pack | Forget hue (ramps/tools break) |
| Icon + label + color for status | Color-only badges after theme switch |
| Verify light **and** dark | Ship dark as “invert and pray” |
| Persona for radius personality | Ad-hoc `rounded-2xl` per tenant |
| next-themes for class only | Store full palettes in JS |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| **Contrast AA** | Check semantic pairs on every rebinding |
| **Non-text UI** | ≥3:1 for state-bearing borders/icons |
| **Focus** | Visible rings on both modes (semantic ring tokens) |
| **Status** | Never color alone — themes alter hue perception |
| **Motion** | Theme toggle ≤ chrome motion; honor reduced motion |
| **High contrast** | Optional token set for field/outdoor |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-color-tools-2026.md`](./top-color-tools-2026.md) | OKLCH ramps, contrast checkers |
| [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) | Tailwind v4 `@theme` bridge |
| [`top-fonts-2026.md`](./top-fonts-2026.md) | Brand fonts later as packages |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | Contrast audit on theme PRs |
| [`top-design-ops-figma-2026.md`](./top-design-ops-figma-2026.md) | Figma modes ↔ tokens |
| [`docs/design/token-rules.md`](../design/token-rules.md) | Layer + change policy |
| [`docs/guides/consume-npm.md`](../guides/consume-npm.md) | Import order for CSS packs |

---

## References

- UDS token rules & personas (`docs/design/token-rules.md`, `personas.md`)  
- next-themes — class/attribute strategy  
- CSS `color-scheme` and custom properties theming guides  
- WCAG 2.2 contrast on theme switch  
- DTCG / Style Dictionary multi-theme pipelines (future interchange)  
- OKLCH for brand ramps (`top-color-tools-2026.md`)  

**Last research pass:** 2026-07-17
