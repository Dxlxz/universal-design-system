# Frontend decisions (stack + anti-slop)

Stack matrix, package boundaries, and anti-slop rules for Universal Design System consumers and agents.

---

## 1. Honest v1 scope

| Layer | Package | Ships in v1 |
|-------|---------|-------------|
| Tokens | `@uds/tokens` | Yes — hand CSS SSOT |
| Web CSS contract + `.uds-*` | `@uds/css` | Yes |
| Tailwind v4 bridge | `@uds/tailwind` | Yes |
| React facade | `@uds/react` | Yes (later PR; requires Tailwind v4) |
| Vue / Svelte adapters | — | **No** — tokens + CSS + guides only |
| Web Components kit | — | No |
| Native iOS/Android | — | Later (Style Dictionary) |

**Claim carefully:** stack-agnostic **token core** + web CSS contract; framework adapters are phased.

---

## 2. Consumer matrix

| App type | Install | Do **not** use |
|----------|---------|----------------|
| React + Tailwind v4 | `@uds/css` + `@uds/tailwind` + `@uds/react` | Raw `@radix-ui/*` in features |
| No Tailwind (HTML, Vue SFC, CSS Modules) | `@uds/css` only + `.uds-*` | `@uds/react` |
| CSS-in-JS | `@uds/css` for CSS variables | `@uds/react` facade in v1 |

**Profile first:** this technical matrix selects the compatible UDS runtime; it is not a taxonomy for vendor-owned UI. Choose the custom, specialized, COTS/vendor, or hybrid surface profile first in [`consumer-profiles.md`](../guides/consumer-profiles.md).

Package scope: **`@uds/*`**. Registry: GitHub Packages (private) until publish CI. Workspace protocol: `workspace:*`.

---

## 3. Import order (web)

```css
@import "tailwindcss"; /* only if Tailwind v4 */
@import "@uds/css/tokens.css";
/* or single entry: @import "@uds/css"; which includes foundation/motion/components/themes */
@import "@uds/css/foundation/index.css";
@import "@uds/css/components/index.css";
@import "@uds/css/motion/index.css";
@import "@uds/css/themes/default.css";
/* optional documented persona: @import "@uds/css/themes/soft-saas.css"; */
/* optional brand: @import "@uds/css/themes/brands/teal.css"; + data-brand */
@import "@uds/tailwind/theme-inline.css"; /* Tailwind only */
```

`@uds/css` **depends on** `@uds/tokens` and re-exports `tokens.css` (KD-34) — no forked token SSOT.

---

## 4. Architecture rules

1. **Facade only** — features import `@uds/react` or local `components/ui/*` re-exports, never raw Radix/MUI/Ant/Chakra/HeroUI.
2. **Semantic tokens only** in product UI.
3. **Brand themable; status fixed.**
4. **Radius contract** — components use semantic `--radius-*` tokens; v1 base is 2/6/8, while the visual persona is selected and documented per product.
5. **Motion tiers** + `prefers-reduced-motion`.
6. **Form fills** = card surface, not canvas wash.
7. **Status** = icon + label + color.
8. **Fonts** via `--font-sans` / `--font-mono` tokens.
9. **Icons** as slots (`icon?: ReactNode`) — no mandatory icon peer in 0.1.

---

## 5. Anti-slop (summary)

Full table: [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md).  
Research: [`ai-slop-anti-patterns-2026.md`](../research/ai-slop-anti-patterns-2026.md) · gallery: [`anti-slop-gallery.md`](./anti-slop-gallery.md).  
Full-stack framing: [`full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md).

| Banned | Prefer |
|--------|--------|
| Inter-only brand face | Multi-face token stack or brand fonts |
| Generic, unbranded gradient chrome | Semantic branded surface; document intentional brand/persona art and verify contrast |
| Default-kit palette used as brand (`bg-indigo-*`, etc.) | Product `--brand-*` / semantic primary |
| Decorative glow orbs / mesh “AI premium” chrome | Intentional product hierarchy and named token surfaces |
| Hero + 3 identical feature cards as “design” | Real hierarchy + specific copy |
| Badge spam / cardocalypse | Sparse elevation + decision-critical badges |
| Vague SaaS copy (“Unlock potential”) | What + why + next action |
| `rounded-2xl` / ad-hoc radii | Semantic radius tokens from the base or selected persona |
| Heavy shadows on every card | Named elevation tokens appropriate to the selected persona |
| Emoji as status | Icon + label + color |
| Happy-path-only screens | Empty + loading + error states |
| Second UI kit beside UDS | One facade |
| HTML/CSS from API as chrome | JSON contracts; UI owns presentation |
| Agent option-spam without Decision block | Cheatsheet ⭐ + Decision block |
| Domain map/aviation chrome in core | Product or `extensions/` |

---

## 6. Tailwind coupling

- `@uds/react` **requires** Tailwind v4.
- Without Tailwind: use `@uds/css` + `.uds-*` only.
- Bridge is non-circular: theme keys map to token variables (`--color-primary: var(--primary)`; radius → `--uds-radius-*`).

---

## 7. Theming

| Mechanism | How |
|-----------|-----|
| Dark mode | `.dark` class on root |
| Brand | `[data-brand="…"]` + brand CSS file, or import brand file onto `:root` |
| Persona | Base configuration or documented persona CSS import; no `data-persona` in v1 |

---

## 8. Versioning & publish

- Versions `0.x` private/workspace until 1.0.
- Changesets land in a later PR.
- Do not invent alternate package scopes.
