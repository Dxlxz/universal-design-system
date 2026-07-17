# Non-Tailwind web apps

Use **`@uds/css` only**. Do not install `@uds/react` (it requires Tailwind v4).

## Install

```bash
pnpm add @uds/css
# workspace monorepo:
# "@uds/css": "workspace:*"
```

## Wire CSS

```css
/* app.css or main stylesheet */
@import "@uds/css";
/* optional persona */
/* @import "@uds/css/themes/soft-saas.css"; */
/* optional brand */
/* @import "@uds/css/themes/brands/teal.css"; */
```

Ensure your bundler resolves package CSS (Vite, webpack `css-loader`, Parcel, etc.).

## Markup

```html
<button type="button" class="uds-btn uds-btn--primary">Save</button>
<input class="uds-input" type="text" placeholder="Name" />
<div class="uds-card">…</div>
<span class="uds-badge uds-badge--success">Success</span>
```

## Dark mode

```js
document.documentElement.classList.toggle("dark", isDark);
```

## Brand

```html
<html data-brand="teal">
```

```css
@import "@uds/css/themes/brands/teal.css";
```

## Rules

- Semantic vars only (`var(--primary)`, not raw OKLCH)
- Status: icon + label + color
- Empty / loading / error states required on data surfaces
- See [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)
