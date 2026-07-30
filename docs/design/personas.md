# Personas

UDS ships a **neutral base configuration** plus optional, documented persona CSS. The foundation fixes token names, component APIs, status semantics, accessibility, and one coherent scale per product; it does not prescribe one visual personality.

## Foundation rules

- Product features use `--radius-sm|item|md|lg|full` (or the matching UDS utilities), never raw one-off radius values.
- A product uses the shipped base configuration or one documented persona. Do not mix scales by screen or component.
- Personas may override semantic source tokens for radius and elevation, but must not fork component APIs, status meanings, or the token/facade pipeline.
- A new persona requires a Taste Decision, an owned theme source, and accessibility verification. It is not ad-hoc product CSS.

## Base configuration (v1 starter)

The default `@uds/css` import currently maps radius tokens to **2 / 6 / 8** px. These values are stable runtime defaults for v1 compatibility, not a mandatory authority-modern identity.

```css
@import "@uds/css";
```

## Authority-modern (reference persona)

- Radius: **2 / 6 / 8** px (`--uds-radius-sm/md/lg`)
- Precise chrome; boundaries carry more hierarchy than shadows
- Useful for operational, data-dense, compliance, and admin products
- Uses the shipped base radius scale, so no additional persona import is needed; select it explicitly in the product Taste Decision when that character is intended

## Soft-SaaS (reference persona)

- Radius: **6 / 12 / 16** px (overrides `--uds-radius-*`)
- Softer named elevation on raised, menu, and modal surfaces
- **Does not** change status colors, component class names, or semantic token names

Activation is **import-based only** (no `data-persona` in v1):

```css
@import "@uds/css";
@import "@uds/css/themes/soft-saas.css";
```

Authoring SSOT: `themes/soft-saas/persona.css` (mirrored under `packages/css/src/themes/soft-saas.css`).

## Brand packs (not personas)

Brand packs recolor the **brand surface** only:

| Pack | Hue (`--brand-h`) | File |
|------|-------------------|------|
| default (blue) | 264 | built into tokens `:root` |
| teal | 185 | `themes/brands/teal.css` |
| emerald | 147 | `themes/brands/emerald.css` |
| amber | 75 | `themes/brands/amber.css` |

```html
<html data-brand="teal">
```

```css
@import "@uds/css/themes/brands/teal.css";
```

Packs must set `--brand-100/500/700/800/1000` and `--brand-h`. Packs must **never** set `--status-*`.

## Choosing a persona

| Product situation | Choice |
|-------------------|--------|
| Identity is not yet specified or the product is being scaffolded | Neutral base configuration; record that no persona is selected yet |
| Ops tools, dense admin, precision-oriented workflows | Explicitly select authority-modern |
| Marketing-adjacent app shell or softer product brief | Explicitly import soft-saas |
| Customer brand match | Brand pack + the selected base/persona |

Do not invent a third radius scale in feature CSS. Add a reviewed documented persona if a product genuinely needs one.
