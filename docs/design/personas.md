# Personas

UDS ships one **default visual personality** and optional **persona CSS** that override radius/elevation without forking components.

## Authority-modern (default)

- Radius: **2 / 6 / 8** px (`--uds-radius-sm/md/lg`)
- Borders preferred over heavy shadows
- Dense, precise chrome suitable for operational and SaaS admin UIs
- Status vocabulary fixed; brand hue defaults to **264** (blue family)

Activated by importing the default CSS entry (no extra persona file required):

```css
@import "@uds/css";
```

## Soft-SaaS (optional)

- Radius: **6 / 12 / 16** px (overrides `--uds-radius-*`)
- Softer multi-layer shadows on raised / menu / modal
- **Does not** change status colors or component class names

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

| Product feel | Choice |
|--------------|--------|
| Ops tools, dense admin, “precision” | Authority-modern (default) |
| Marketing-adjacent app shell, friendlier cards | Soft-SaaS import |
| Customer brand match | Brand pack + either persona |

Do not invent a third radius scale ad hoc in product CSS — add a documented persona file if needed.
