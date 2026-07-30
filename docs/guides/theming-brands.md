# Theming: light/dark, brands, personas

How to theme Universal Design System apps without inventing a second palette.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Visual SSOT:** [`docs/design/design-system.md`](../design/design-system.md)  
**Token rules:** [`docs/design/token-rules.md`](../design/token-rules.md)  
**Personas:** [`docs/design/personas.md`](../design/personas.md)  
**Frontend decisions:** [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md)  
**Research:** [`docs/research/top-theming-multi-brand-2026.md`](../research/top-theming-multi-brand-2026.md)  
**Decisions:** [`agents/decisions/ui.md`](../../agents/decisions/ui.md) · [`a11y.md`](../../agents/decisions/a11y.md)  
**Index:** [`docs/guides/README.md`](./README.md)

---

## Mental model (three orthogonal axes)

| Axis | Mechanism | Touches | Must **not** touch |
|------|-----------|---------|---------------------|
| **Color mode** | `.dark` on `<html>` | Semantic rebinding (`--background`, `--foreground`, …) | Status **meanings** |
| **Brand** | Brand CSS pack + optional `data-brand` | `--brand-*`, `--brand-h`, primary that points at brand | `--status-*` |
| **Persona** | Base import plus an optional documented persona import | Radius, elevation character | Status, random new kits |

```text
Primitive tokens  →  Semantic tokens  →  Product UI (bg-primary, etc.)
        ↑                    ↑
   brand packs          only these in features
   (brand surface)
```

**Hard rule:** One token SSOT (`@uds/tokens` → `@uds/css`). JS theme objects that re-declare hex maps are a **second design system**.

---

## Prerequisites

- App already imports `@uds/css` (React path: after `tailwindcss`, before theme-inline).
- Dark mode helper: `ThemeProvider` from `@uds/react` **or** equivalent class applicator.
- React apps: single React copy; client boundary for theme hooks.

---

## Light / dark

### Default strategy ⭐

| Item | Value |
|------|--------|
| Selector | **`.dark`** on `document.documentElement` (`<html>`) |
| System preference | Supported via `theme === "system"` |
| Persistence | `localStorage` via `ThemeProvider` `storageKey` |
| Tailwind | Class-based `dark:` (default class strategy) |

Do **not** mix `.dark` *and* a separate `data-theme="dark"` without a single adapter.

### ThemeProvider (`@uds/react`)

Thin client provider — **no** `next-themes` dependency. Toggles `.dark` on `<html>`.

```tsx
import { ThemeProvider, useTheme, Button } from "@uds/react";

// root
<ThemeProvider defaultTheme="system" storageKey="uds-theme">
  <App />
</ThemeProvider>

function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {theme === "system" ? `System (${resolvedTheme})` : theme}
    </Button>
  );
}
```

| Prop | Default | Notes |
|------|---------|--------|
| `defaultTheme` | `"system"` | `"light"` \| `"dark"` \| `"system"` |
| `storageKey` | `"uds-theme"` | Pass `null` to disable persistence |
| `theme` / `onThemeChange` | — | Controlled mode |

`useTheme()` throws outside the provider.

### Manual class (no React helper)

```js
document.documentElement.classList.toggle("dark", isDark);
```

```css
/* optional native form controls */
html { color-scheme: light; }
html.dark { color-scheme: dark; }
```

Playground HTML pattern: `apps/playground-html/styles.css`.

### FOUC (flash of wrong theme)

On SSR/first paint, server HTML may lack `.dark` while the user prefers dark.

| Mitigation | When |
|------------|------|
| `suppressHydrationWarning` on `<html>` | Next playground — reduces hydration noise |
| Inline blocking script before paint | Read `localStorage` + system, set class on `<html>` |
| **next-themes** as applicator | Optional; configure class strategy only |

**next-themes pattern (optional, applicator only):**

```tsx
// only if product already standardizes on next-themes
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey="uds-theme"
      // dark class name must be "dark" — UDS CSS keys off .dark
    >
      {children}
    </NextThemesProvider>
  );
}
```

Rules when using next-themes:

1. **`attribute="class"`** — not a parallel attribute mode unless you reconfigure all CSS.
2. Dark class name **`dark`**.
3. **No** second palette in JS — CSS variables remain SSOT.
4. Prefer **one** mode helper monorepo-wide (either UDS `ThemeProvider` **or** next-themes, not both fighting).

UDS playgrounds use **`ThemeProvider` from `@uds/react`**.

---

## Brand packs

### Shipped packs (0.1)

| Pack | Import | Hue note |
|------|--------|----------|
| **Default** | Included in `@uds/css` | Blue family, `--brand-h: 264` — noop file for contract completeness |
| **Teal** | `@uds/css/themes/brands/teal.css` | `--brand-h: 185` |
| **Emerald** | `@uds/css/themes/brands/emerald.css` | Brand scale → emerald primitives |
| **Amber** | `@uds/css/themes/brands/amber.css` | Brand scale → amber primitives |

Authoring SSOT for contributors: repo `themes/brands/*` → published under `packages/css/src/themes/brands/`.

### What a pack may set

- `--brand-h`
- `--brand-100` … `--brand-1000` (and related brand surface)
- Bindings that make **primary** follow brand

### What a pack must never set

- `--status-danger|warning|success|neutral|info` for fashion
- Ad-hoc component one-offs that bypass semantic tokens

### CSS import

After `@uds/css` (which already loads default theme), import **one** brand override:

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/css/themes/brands/teal.css";
@import "@uds/tailwind/theme-inline.css";
```

### `data-brand` attribute

Packs typically target both `:root` and `[data-brand="…"]` so multi-tenant apps can switch:

```html
<html lang="en" data-brand="teal">
```

```tsx
// runtime switch (pre-shipped packs only)
document.documentElement.dataset.brand = "emerald";
```

**Security:** multi-tenant theming = set `data-brand` to a **pre-shipped** pack **or** set **allowlisted** custom properties (`--brand-*`, `--brand-h`) via JS. **Never** inject untrusted remote stylesheets / `innerHTML` CSS.

### Product UI stays semantic

```tsx
// ✅
<Button variant="primary">Save</Button>
<div className="bg-primary text-primary-foreground" />

// ❌
<button style={{ background: "oklch(0.55 0.12 185)" }}>Save</button>
```

---

## Soft-SaaS reference persona

| Item | Detail |
|------|--------|
| Activation | **Import only** — no `data-persona` in v1 |
| File | `@uds/css/themes/soft-saas.css` |
| Radius | **6 / 12 / 16**; the compatible base configuration is currently **2 / 6 / 8** |
| Shadows | Softer elevation tokens |
| Status colors | Unchanged |

```css
@import "@uds/css";
@import "@uds/css/themes/soft-saas.css";
/* brand optional */
@import "@uds/css/themes/brands/emerald.css";
@import "@uds/tailwind/theme-inline.css";
```

Select soft-saas only when the product persona calls for it; do not add it silently or create ad-hoc per-screen overrides. Persona ≠ brand.

---

## CSS variables cheatsheet (product UI)

Prefer **semantic** names in features:

| Need | Token / utility examples |
|------|---------------------------|
| Page canvas | `--background` / `bg-background` |
| Card surface | `--card` / `bg-card` |
| Text | `--foreground` / `text-foreground` |
| Primary action | `--primary` / `bg-primary` |
| Borders | `--border` / `border-border` |
| Muted text | `--muted-foreground` / `text-muted-foreground` |
| Danger action | `--destructive` / `bg-destructive` |
| Status | `--status-*` + icon + label |

Fonts: `--font-sans`, `--font-mono` only — do not assume Inter as identity.

Radius: `--radius-sm|md|lg` (via `--uds-radius-*` literals under the hood; Tailwind bridge maps cleanly).

Full visual tables: [`design-system.md`](../design/design-system.md).

---

## Stack wiring

### Vite

```tsx
// main.tsx
import { ThemeProvider } from "@uds/react";
import "./index.css";

createRoot(root).render(
  <ThemeProvider defaultTheme="system" storageKey="uds-theme">
    <App />
  </ThemeProvider>,
);
```

See [`vite-react-uds.md`](./vite-react-uds.md) · `apps/playground-vite`.

### Next App Router

```tsx
// app/layout.tsx
<html lang="en" suppressHydrationWarning data-brand="teal">
  <body><Providers>{children}</Providers></body>
</html>

// app/providers.tsx
"use client";
import { ThemeProvider } from "@uds/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="uds-theme">
      {children}
    </ThemeProvider>
  );
}
```

See [`nextjs-uds.md`](./nextjs-uds.md) · `apps/playground-next`.

### HTML / CSS only

```css
@import "@uds/css";
/* or layered relative imports as in playground-html */
@import "@uds/css/themes/brands/teal.css";
```

```html
<html class="dark" data-brand="teal">
```

Toggle with a small script on `classList` / `dataset.brand`.

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One mode mechanism (`.dark`) monorepo-wide | Mix `.dark` + unrelated `data-theme="dark"` |
| Brand packs for identity | Restyle `--status-*` for brand fashion |
| Import a documented persona when product context calls for it | Silently alter the core base or add a feature-local radius scale |
| Semantic tokens in features | Hardcode hex/OKLCH per screen |
| Status = icon + label + color | Color-only status (emoji alone) |
| Pre-shipped packs or allowlisted vars for tenants | Remote untrusted CSS injection |
| Verify AA contrast after rebinding | Assume dark mode “just works” |
| Optional next-themes as **class applicator** | JS palette objects as second SSOT |
| One brand story | Stack three brand packs “to try them all” |

---

## Verify checklist

- [ ] Light mode: canvas, card, primary readable  
- [ ] Dark mode: `.dark` on `<html>`; surfaces rebind; no washed text  
- [ ] Theme toggle persists (if `storageKey` set)  
- [ ] System mode follows OS and updates on preference change  
- [ ] Brand pack: primary follows brand; **status** colors still canonical  
- [ ] Soft-saas (if used): radius larger; status unchanged  
- [ ] Forms on **card** surface, not transparent wash  
- [ ] No dual UI kit themes (MUI `createTheme` + UDS fighting)  
- [ ] Reduced motion respected for animated chrome  

Smoke: [`consume-smoke-tests.md`](./consume-smoke-tests.md).  
A11y: [`docs/design/wcag-checklist.md`](../design/wcag-checklist.md).

---

## Common failures → fix

| Symptom | Cause | Fix |
|---------|-------|-----|
| Dark mode does nothing | Class on wrong element / no CSS dark rebinds | Put `.dark` on `<html>`; ensure `@uds/css` loaded |
| Flash of light theme | SSR without class | Blocking script or next-themes; `suppressHydrationWarning` |
| Brand import ignored | Imported **before** tokens/base | Import brand **after** `@uds/css` |
| Multiple brands fight | Several packs loaded | One brand cascade story |
| Soft radius everywhere unexpectedly | soft-saas imported globally by accident | Remove persona import or scope product decision |
| Status colors rebranded | Custom CSS overrode `--status-*` | Revert; brand only `--brand-*` |
| `useTheme` throws | Outside provider | Wrap tree with `ThemeProvider` |
| Utilities wrong color | theme-inline before tokens | Order: tailwindcss → `@uds/css` → theme-inline |

More: [`troubleshooting.md`](./troubleshooting.md).

---

## Related

| Resource | Topic |
|----------|--------|
| [`greenfield-app.md`](./greenfield-app.md) | New app playbook |
| [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) | Anti-slop |
| [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md) | Visual bad/good |
| Package themes | `packages/css/src/themes/` |
