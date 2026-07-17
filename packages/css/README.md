# `@uds/css`

Foundation CSS, motion, themes, and **`.uds-*` component kit** for Universal Design System.

**Motto:** *Simple. Optimal. No hidden debt.*

## Install

```bash
pnpm add @uds/css
```

Re-exports / depends on `@uds/tokens`.

## Usage

### With Tailwind v4 + React

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
```

### CSS-only / HTML

```css
@import "@uds/css";
```

```html
<button class="uds-btn uds-btn--primary">Save</button>
```

## Kit (stable)

| Class family | Role |
|--------------|------|
| `.uds-btn` | Button |
| `.uds-input` / `.uds-textarea` | Fields |
| `.uds-card` | Surface |
| `.uds-badge` / `.uds-alert` | Feedback |

Inventory: [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md)

## Themes

- Light/dark via `.dark` on root  
- Brand: `data-brand` + brand CSS  
- Soft SaaS persona: optional import (not default)

## Docs

- [`docs/start/INSTALL.md`](../../docs/start/INSTALL.md)  
- [`docs/guides/plain-html-css.md`](../../docs/guides/plain-html-css.md)  
- [`docs/guides/theming-brands.md`](../../docs/guides/theming-brands.md)
