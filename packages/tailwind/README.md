# `@uds/tailwind`

Tailwind CSS **v4** theme bridge (`@theme inline`) for Universal Design System.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Peer:** `tailwindcss` ^4 — **not** v3.

## Install

```bash
pnpm add @uds/css @uds/tailwind
pnpm add -D tailwindcss@^4
```

## Usage

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";

/* Scan facade if using @uds/react */
@source "../node_modules/@uds/react/dist/**/*.js";
```

Maps CSS variables into Tailwind theme keys so utilities stay token-backed.

## Rules

- Do not dual-run TW3 + `@uds/react`  
- Prefer semantic utilities / tokens over arbitrary hex  

## Docs

- [`docs/guides/vite-react-uds.md`](../../docs/guides/vite-react-uds.md)  
- [`docs/research/uds-peer-compatibility-2026.md`](../../docs/research/uds-peer-compatibility-2026.md)
