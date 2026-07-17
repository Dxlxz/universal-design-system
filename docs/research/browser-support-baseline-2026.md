# Browser support & Baseline strategy (2026 research)

**Purpose:** Set a **Browserslist / Baseline** policy for UDS products and the design system itself — which CSS/JS features are safe, what we polyfill, and how OKLCH tokens behave on the real web.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Tokens are **OKLCH** CSS variables (intentional). Target **modern evergreen** browsers; prefer **progressive enhancement** over polyfilling the entire platform. TypeScript `target` **ES2022** aligns with this.  
**Companions:** [`top-color-tools-2026.md`](./top-color-tools-2026.md) · [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) · [`docs/design/token-rules.md`](../design/token-rules.md) · [`docs/design/design-system.md`](../design/design-system.md)

Sources: web.dev Baseline / “Newly available” vs “Widely available”; Browserslist defaults; Can I Use (OKLCH, container queries, `:focus-visible`, relative color, `@layer`); iOS Safari release lag notes 2025–2026; MDN CSS Color Module Level 4.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One support policy per product** | Marketing site ≠ internal tool can differ — document it |
| **Baseline over “IE11 nostalgia”** | UDS is a 2020s system; no ES5 + prefix soup as default |
| **Progressive enhancement > universal polyfills** | Polyfill tax grows forever; PE keeps core usable |
| **iOS Safari is the real floor** | Evergreen desktop is easy; WebKit mobile lags — test there |
| **OKLCH is intentional** | Don’t abandon perceptual tokens for hex-only fear |
| **A11y features are not optional** | `:focus-visible`, reduced motion — required behavior |
| **Match JS target to CSS ambition** | ES2022 + modern CSS; don’t mix IE mental model with OKLCH |

---

## What “Baseline” means (short)

| Term | Meaning | Product implication |
|------|---------|---------------------|
| **Baseline Newly available** | Feature just landed in the last of the core browsers | OK for progressive enhancement; caution as sole path for critical color |
| **Baseline Widely available** | Feature has been interoperable long enough for broad use | ⭐ Prefer for **critical path** UI chrome |
| **Browserslist** | Query → concrete browser versions for tooling (Lightning CSS, Babel, Autoprefixer, eslint) | Encode the policy in config |

**UDS products** should think in Baseline terms, then encode with Browserslist for tools.

---

## ⭐ UDS default target

| Layer | Recommendation |
|-------|----------------|
| **Policy name** | **Evergreen last 2 + Baseline widely available for critical UI** |
| **Browserslist (apps)** | `last 2 Chrome versions`, `last 2 Firefox versions`, `last 2 Edge versions`, `last 2 Safari versions`, `last 2 iOS versions` |
| **Alternate short query** | `defaults and supports css-cascade-layers` or org-tuned `baseline widely available` when tooling supports it cleanly |
| **JS** | ES2022 (matches `@uds/tsconfig`) — native `Object.hasOwn`, top-level await (modules), `at()`, etc. |
| **CSS** | Variables, `@layer`, `:focus-visible`, container queries OK; OKLCH required for token fidelity |
| **Not supported** | IE 11, legacy EdgeHTML, ancient Android WebViews without updates |
| **Internal design-system CI** | Same floor as product playgrounds; Storybook smoke on desktop Chromium + manual Safari check for releases |

```text
# Example product .browserslistrc (recommended default)
last 2 Chrome versions
last 2 Firefox versions
last 2 Edge versions
last 2 Safari versions
last 2 iOS versions
not dead
```

**Tighten** (more support, more cost): add `last 3 iOS versions` if analytics show slow device upgrade.  
**Loosen** (internal tools only): `last 1 version` evergreen — still test Safari.

### Newly available vs widely available — what UDS picks

| Feature class | Policy |
|---------------|--------|
| **Critical layout / text / focus** | Widely available only |
| **Color tokens (OKLCH)** | Use natively; see [OKLCH fallback strategy](#oklch--uds-tokens) |
| **Enhancement (scroll timeline, view transitions)** | Newly available OK with non-essential PE |
| **JS syntax in shipped bundles** | Let the bundler respect Browserslist only if you must; prefer native ES2022 for UDS-class apps |

---

## Feature matrix (UDS-relevant)

| Feature | Role in UDS | Support posture 2026 | Guidance |
|---------|-------------|----------------------|----------|
| **CSS custom properties** | Token runtime SSOT | **Widely available** | ⭐ Required; no build-time-only tokens for product UI |
| **OKLCH colors** | Primitive + semantic color | Strong evergreen; verify older iOS | ⭐ SSOT; optional hex bridge for ancient WebViews only if product requires |
| **`@layer`** | Cascade control (TW v4 + kit) | Evergreen modern | ⭐ Allowed; core to TW v4 world |
| **`:focus-visible`** | Focus rings without mouse noise | **Widely available** | ⭐ Required; do not use `:focus` only |
| **Container queries** | Component-level responsive | Strong modern | ⭐ Preferred over endless viewport breakpoints for components |
| **Relative color** (`oklch(from …)`) | Derive hovers/states | Newer than base OKLCH | Use when Baseline OK for audience; else precompute tokens |
| **`color-mix()`** | Mix surfaces/borders | Modern evergreen | Good for themes; test Safari |
| **Nesting** | Authoring ergonomics | Modern | Fine via tooling or native |
| **`prefers-reduced-motion`** | Motion tiers | **Widely available** | ⭐ Mandatory honor |
| **Popover / anchor APIs** | Future chrome | Mixed / emerging | Prefer Radix facade until Baseline widely available |
| **View Transitions** | Page/route polish | Enhancing only | Never block task completion |
| **ES2022+ JS** | App logic | Modern evergreen | ⭐ Match tsconfig |

---

## Polyfill policy

**Principle:** Prefer **progressive enhancement** and **native platform** over shipping polyfill kilos.

| Category | Policy | Examples |
|----------|--------|----------|
| **Never polyfill “everything”** | No blanket `core-js` full preset by default | Keeps bundles honest |
| **JS syntax** | Rely on target ES2022; polyfill **specific** missing APIs only if analytics prove need | e.g. rare `ResizeObserver` on ancient in-app WebViews |
| **CSS** | Cannot polyfill OKLCH meaningfully for design fidelity | Use fallback *strategies*, not fake engines |
| **Focus / a11y** | Don’t polyfill away `:focus-visible` — browsers support it | Correct selectors > polyfills |
| **Layout** | No Flexibility-era polyfills | Flex/Grid are table stakes |
| **Smooth APIs** | Feature-detect | `if ('IntersectionObserver' in window)` |
| **Design-system chrome** | Components must work without optional enhancement APIs | Dialog via Radix, not unpolyfilled experimental popover only |

```text
Is the feature critical to complete a task (submit, navigate, read)?
  YES → use widely available tech only (or real fallback UI)
  NO  → progressive enhancement; fine if missing

Is it a color token?
  → OKLCH first (UDS); document audience floor; optional static fallback if mandated

Is it missing only on one old WebView in a kiosk?
  → targeted polyfill or blocked browser banner — not a global core-js bomb
```

### Anti-polyfill debt

| Don’t | Do |
|-------|-----|
| Babel everything to ES5 “for safety” | ES2022 + known browser list |
| Prefix autoprefixer for long-dead browsers | Autoprefixer/Browserslist clipped to last 2 |
| Ship multiple full polyfill bundles | Feature-detect one API |
| Pretend IE needs UDS | Explicitly unsupported |

---

## iOS Safari lag considerations

| Reality | Action |
|---------|--------|
| Desktop Chrome ≠ iPhone Safari | QA critical paths on real iOS or BrowserStack |
| Features ship behind WebKit cadence | Treat **last 2 iOS** as floor; check “Safari iOS” on Can I Use for OKLCH/relative color |
| 100vh / safe areas / input zoom | Use `dvh`, safe-area insets, ≥16px input text where relevant |
| Third-party in-app browsers | May lag further — auth/payment flows need PE |
| Motion | `prefers-reduced-motion` still applies |

**Release gate for UDS visual changes:** at least one pass on recent iOS Safari for token/theme/kit changes (color, focus rings, sheets/dialogs).

---

## OKLCH & UDS tokens

### Why OKLCH is intentional

| Benefit | UDS impact |
|---------|------------|
| Perceptual uniformity | Better ramps for light/dark |
| Hue-stable lightness | Brand themes via `--brand-h` without muddying |
| CSS-native | Runtime variables; Tailwind v4 friendly |
| Aligns with modern tooling | DevTools, Huetone/Leonardo workflows |

Product UI still consumes **semantic** vars (`--primary`, `bg-background`) — never raw primitives in features.

### Fallback strategy

UDS **does not** maintain a parallel full hex token SSOT in 0.1. Strategy by product risk:

| Tier | Audience | Strategy |
|------|----------|----------|
| **A ⭐ Default** | Modern SaaS / evergreen | **OKLCH only** in `@uds/tokens`. Unsupported browsers are out of policy. |
| **B Constrained WebView** | Known old embedded browsers | Limited **critical semantic** hex/rgb fallbacks via `@supports not (color: oklch(0 0 0))` **or** a separate theme pack — only if product mandates. Do not dual-author every primitive forever. |
| **C Print / email** | Non-CSS-variable contexts | Separate pipeline (see email research); not `@uds/tokens` runtime. |

```css
/* Optional Tier B sketch — product-specific, not core SSOT */
@supports not (color: oklch(0% 0 0)) {
  :root {
    /* Map only critical semantics to sRGB approximations */
    --background: #fafafa;
    --foreground: #171717;
    --primary: #4f46e5; /* example only — derive from brand, don’t invent in features */
  }
}
```

| Rule | Detail |
|------|--------|
| **Core packages** | Author primitives in OKLCH |
| **Fallbacks** | Product opt-in, minimal surface, tested |
| **Never** | Hardcode fallback hex in feature components |
| **Contrast** | Prove AA on the OKLCH semantics; re-check fallbacks if Tier B exists |

**Relative colors:** Prefer **precomputed token states** (hover/active) in the SSOT when relative color support is below your floor. Use `oklch(from …)` only as an enhancement or in authoring tools.

---

## How this interacts with the stack

| Piece | Implication |
|-------|-------------|
| **`@uds/tokens` / `@uds/css`** | Ship modern CSS; `@layer`, variables, OKLCH |
| **`@uds/tailwind` + TW v4** | Assumes modern cascade/engine |
| **`@uds/react`** | Radix handles a11y behavior; still need visible focus tokens |
| **Playgrounds** | Document “modern browsers” in README |
| **ESLint / build** | Don’t reintroduce legacy targets that fight CSS |

---

## Decision tree

```text
Greenfield UDS product (SaaS dashboard, internal tool)?
  → ⭐ last 2 evergreen + last 2 iOS/Safari
  → OKLCH tokens, no full hex dual SSOT
  → ES2022, progressive enhancement

Public consumer app with long-tail devices (analytics show old iOS)?
  → last 3 iOS; audit OKLCH + dialogs on real devices
  → consider Tier B semantic fallbacks only if metrics demand

Email / PDF / Office?
  → Not browser Baseline — separate stack

Need View Transitions / experimental popover?
  → Enhancement only; Radix/facade for core UX

Tempted to polyfill for one enterprise kiosk browser?
  → Support matrix exception + banner or kiosk-specific build
  → do not weaken global UDS defaults
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | last 2 versions of evergreen desktop + Safari/iOS; Baseline widely available for critical UI; OKLCH-native tokens without dual hex SSOT |
| **Domain** | Tech stack / a11y / tokens |
| **Why** | Matches UDS CSS ambition; iOS floor is realistic; PE avoids polyfill debt |
| **Rejected** | IE11 support; full core-js default; abandoning OKLCH for hex-only tokens |
| **Debt risk** | Low–Med (must still QA Safari) |
| **Source** | docs/research/browser-support-baseline-2026.md |
```

---

## Testing checklist (support)

| Check | How |
|-------|-----|
| Focus visible | Keyboard tab through Button, Input, Dialog |
| Reduced motion | OS setting + overlay/popover durations |
| Color | Light/dark + brand packs on Safari iOS |
| Forms | iOS zoom / 16px, elevated card fills |
| Container queries | Component in narrow pane, not only full viewport |
| JS | No optional chaining half-compiled mess; target consistent |

---

## Anti-patterns

| Don’t | Why | Do instead |
|-------|-----|------------|
| “Supports all browsers” with OKLCH + no matrix | Lie | Publish explicit matrix |
| Hex + OKLCH dual SSOT for every token | Drift debt | OKLCH SSOT; minimal Tier B if needed |
| Polyfill FocusEvent from 2012 | Waste | Use `:focus-visible` |
| Test only Chrome DevTools device mode | False confidence | Real iOS Safari for releases |
| Block users with no message on ancient browsers | Support nightmare | Optional clear unsupported banner for Tier B apps |
| Use color alone for status | A11y + print | Icon + label + color (UDS rule) |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Encode policy in Browserslist | Rely on tribal knowledge |
| PE for nice-to-have CSS | Require experimental APIs for checkout |
| QA last 2 iOS | Assume desktop WebKit = iOS |
| Keep ES2022 ↔ modern CSS aligned | Downlevel JS while using cutting-edge CSS inconsistently |
| Document product-specific tighten/loosen | Fork silent different floors per microfrontend |

---

## UDS implementation notes

| Area | Note |
|------|------|
| **Tokens** | OKLCH hand CSS in `@uds/tokens` |
| **CSS kit** | `.uds-*` + foundation/motion assume modern cascade |
| **Motion** | 0 / 150 / 200 / 300 ms tiers + `prefers-reduced-motion` |
| **Radius / type** | No browser issue; keep design locks |
| **Facades** | React 18+ evergreen; no legacy React 16 support |

---

## References

- web.dev — Baseline (newly vs widely available)  
- Browserslist documentation & `defaults` evolution  
- Can I Use — OKLCH, container queries, `:focus-visible`, `@layer`, `color-mix`, relative color  
- MDN — CSS Color Module Level 4, `@supports`  
- Apple Safari / iOS release notes (WebKit cadence)  
- UDS — `docs/design/token-rules.md`, `@uds/tsconfig` ES2022  

**Last research pass:** 2026-07-17
