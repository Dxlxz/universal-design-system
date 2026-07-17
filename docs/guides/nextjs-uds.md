# Next.js App Router + UDS

Complete how-to for **Next.js 15 App Router** with **React 18|19**, **Tailwind CSS v4**, and Universal Design System.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Living reference:** [`apps/playground-next`](../../apps/playground-next)  
**Peers:** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md)  
**Stack:** [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md) · [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md)  
**Theming:** [`theming-brands.md`](./theming-brands.md) · research: [`top-theming-multi-brand-2026.md`](../research/top-theming-multi-brand-2026.md)  
**Index:** [`docs/guides/README.md`](./README.md)

---

## Prerequisites

| Requirement | Notes |
|-------------|--------|
| **Node ≥ 20** | Required for this monorepo; recommended for Next 15 |
| **pnpm 9** | Monorepo PM; external apps may use npm if peers resolve once |
| **Next.js 15** (App Router) | Playground pins `next@^15.3` |
| **Tailwind CSS ^4** | Via `@tailwindcss/postcss` — **not** TW3 `tailwind.config` stack |
| **React ≥ 18** | Playground uses **19.1**; peers allow 18 |
| **One React copy** | Dual React breaks hooks / RSC boundaries |

Until publish CI: prefer monorepo `workspace:*` ([`consume-monorepo.md`](./consume-monorepo.md)).

---

## Package set

```text
dependencies:
  @uds/css
  @uds/tailwind
  @uds/react
  next
  react
  react-dom

devDependencies:
  tailwindcss@^4
  @tailwindcss/postcss
  typescript
  @types/react
  @types/node
```

Playground truth (`apps/playground-next/package.json`):

- `@uds/*`: `workspace:*`
- `next`: `^15.3.4`
- `react` / `react-dom`: `^19.1.0`
- `tailwindcss` + `@tailwindcss/postcss`: `^4.1.11`

---

## Path A — monorepo playground (⭐)

```bash
# from UDS root
pnpm install
pnpm run dev:next
# → http://localhost:3001
```

| File | Role |
|------|------|
| `app/globals.css` | CSS order + `@source` |
| `postcss.config.mjs` | `@tailwindcss/postcss` |
| `app/layout.tsx` | Root layout, `suppressHydrationWarning`, CSS import |
| `app/providers.tsx` | Client `ThemeProvider` |
| `app/page.tsx` | Client page with Button + theme toggle |
| `next.config.ts` | `transpilePackages: ["@uds/react"]` |

---

## Path B — new App Router app

### 1. Scaffold

```bash
pnpm create next-app@latest my-uds-next --typescript --eslint --app --src-dir=false --import-alias "@/*"
cd my-uds-next
```

When the wizard asks for Tailwind: you can enable it, then **replace** any TW3 leftovers with the TW4 PostCSS path below (UDS does not support TW3).

### 2. Install UDS + TW4 PostCSS

```bash
# workspace / link / registry — see consume-monorepo.md / consume-npm.md
pnpm add @uds/css @uds/tailwind @uds/react
pnpm add -D tailwindcss@^4 @tailwindcss/postcss
```

Remove classic TW3 files if present (`tailwind.config.ts`, `@tailwind base` directives) — UDS playgrounds use **CSS-first** TW4 only.

### 3. PostCSS

`postcss.config.mjs` (matches playground):

```js
/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

### 4. Next config

`next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required when consuming workspace / linked package source or CJS interop
  transpilePackages: ["@uds/react"],
};

export default nextConfig;
```

---

## Global CSS import order

`app/globals.css` (canonical — same order as Vite / Storybook):

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";

/* Monorepo playground paths (relative to app/globals.css): */
@source "../../../packages/react/src/**/*.{ts,tsx}";
@source "../../../packages/react/dist/**/*.js";
@source "./**/*.{ts,tsx}";

/* External consumer example:
@source "../node_modules/@uds/react/dist/**/*.js";
@source "./**/*.{ts,tsx}";
*/

html,
body {
  min-height: 100%;
}

body {
  margin: 0;
  font-family: var(--font-sans);
  background: var(--background);
  color: var(--foreground);
}
```

| Order | Why |
|-------|-----|
| 1. `tailwindcss` | TW4 engine |
| 2. `@uds/css` | Tokens + foundation + motion + kit + default theme |
| 3. `@uds/tailwind/theme-inline.css` | Utility → semantic var bridge |
| 4. `@source` | Generate classes used inside `@uds/react` **and** app routes |

Optional brand / persona **after** `@uds/css`:

```css
@import "@uds/css";
@import "@uds/css/themes/brands/emerald.css";
@import "@uds/css/themes/soft-saas.css";
@import "@uds/tailwind/theme-inline.css";
```

Details: [`theming-brands.md`](./theming-brands.md).

---

## Root layout

`app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "My app",
  description: "Built with UDS",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

### Why `suppressHydrationWarning` on `<html>`?

Theme class (`.dark`) may be applied on the client from `localStorage` / system preference after first paint. Suppressing hydration warnings on `<html>` avoids noisy mismatches when the class differs between server HTML and client. Prefer a small blocking script or `next-themes` if you need zero flash (see [Dark mode](#dark-mode) below).

### Fonts note

UDS 0.1 uses **`--font-sans` / `--font-mono` tokens** — do **not** ship or assume Inter as product identity.

Patterns that work:

1. **Token default** — leave body on `font-family: var(--font-sans)` (playground default).
2. **Next `next/font`** — load brand faces, then **bind** them into CSS variables:

```tsx
// layout.tsx (illustrative)
import { Geist, Geist_Mono } from "next/font/google";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans-loaded" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono-loaded" });

// on <html className={`${sans.variable} ${mono.variable}`}>
```

```css
/* globals.css — only if you override token fonts deliberately */
:root {
  --font-sans: var(--font-sans-loaded), system-ui, sans-serif;
  --font-mono: var(--font-mono-loaded), ui-monospace, monospace;
}
```

Do not hardcode font stacks in every component. Keep one override at the token/CSS layer.

---

## Providers (client ThemeProvider)

`app/providers.tsx`:

```tsx
"use client";

import type { ReactNode } from "react";

import { ThemeProvider } from "@uds/react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="uds-theme">
      {children}
    </ThemeProvider>
  );
}
```

`ThemeProvider` and `useTheme` are **client** APIs (`"use client"` in the package). Keep the provider in a thin client boundary; keep the root `layout.tsx` as a Server Component.

### Optional: next-themes as class applicator only

UDS does **not** depend on `next-themes`. If your product already uses it for FOUC control:

- Configure **`attribute="class"`** and dark class name **`dark`** (UDS default).
- Do **not** invent a second palette in JS theme objects.
- CSS variables from `@uds/css` remain the SSOT.

See [`theming-brands.md`](./theming-brands.md) for a full pattern.

---

## RSC vs client components

| Layer | Rule |
|-------|------|
| **Server Components (default)** | Layouts, static content, data fetch — **no** hooks, no `useTheme`, no interactive Radix state |
| **Client Components** | `"use client"` for anything using `@uds/react` interactive primitives (Dialog, Select, ThemeProvider, event handlers) |

Many `@uds/react` modules are marked `"use client"` (e.g. Button, ThemeProvider). You may still **import** them into Client Components only for interactive trees.

**Pattern:** keep pages that need interactivity as client, or split:

```tsx
// app/page.tsx — Server Component shell
import { HomeClient } from "./home-client";

export default function Page() {
  return <HomeClient />;
}
```

```tsx
// app/home-client.tsx
"use client";

import { Button, Heading, Text, useTheme } from "@uds/react";

function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      Theme: {theme === "system" ? `System (${resolvedTheme})` : theme}
    </Button>
  );
}

export function HomeClient() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 bg-background px-4 py-10 text-foreground">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Heading level="h1">UDS Next</Heading>
          <Text tone="muted">App Router + ThemeProvider + Button</Text>
        </div>
        <ThemeToggle />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="destructive">Destructive</Button>
      </div>
    </main>
  );
}
```

Playground simplifies to a single `"use client"` `page.tsx` — fine for demos; prefer split in production for cacheable shells.

### Facade only

```tsx
// ✅
import { Dialog, DialogContent, Button } from "@uds/react";

// ❌ in feature screens
import * as Dialog from "@radix-ui/react-dialog";
```

---

## Dark mode

| Mechanism | UDS default |
|-----------|-------------|
| Selector | **`.dark`** on `<html>` (`document.documentElement`) |
| Helper | `ThemeProvider` from `@uds/react` |
| Storage | `localStorage` via `storageKey` |
| System | `defaultTheme="system"` + `prefers-color-scheme` listener |

Brand is **orthogonal**: `data-brand="teal"` (etc.), not mixed into the dark class.

```tsx
// set brand on <html> in layout when product is single-tenant
<html lang="en" data-brand="teal" suppressHydrationWarning>
```

---

## Verify checklist

### Dev

```bash
pnpm run dev:next   # monorepo → :3001
# or
pnpm dev            # standalone app
```

- [ ] Page loads without PostCSS / CSS resolve errors  
- [ ] Primary Button styled with brand primary (not raw HTML)  
- [ ] `bg-background` / `text-foreground` resolve  
- [ ] Theme toggle flips `.dark` on `<html>`  
- [ ] No dual-kit imports in app code  

### Build

```bash
pnpm --filter @uds/playground-next build
# or in app: pnpm build
```

- [ ] `next build` green  
- [ ] Production CSS includes facade utilities (`@source` correct)  

### Monorepo gate

```bash
pnpm run verify
```

### Smoke

[`consume-smoke-tests.md`](./consume-smoke-tests.md)

---

## Common failures → fix

| Symptom | Cause | Fix |
|---------|-------|-----|
| Unstyled UDS components | Missing `@source` for `@uds/react` | Add globs to `globals.css` |
| `Module not found: @uds/css` | Peer / dep not installed | `pnpm add @uds/css` |
| Build can’t resolve CSS package exports | Wrong path | Use `@uds/css`, `@uds/tailwind/theme-inline.css` only |
| Invalid hook call | Dual React | `pnpm why react`; align versions; transpilePackages |
| Hydration mismatch on theme | Class applied only client-side | `suppressHydrationWarning` on `<html>`; optional FOUC script / next-themes |
| TW3 directives still present | Scaffold left old config | Remove `@tailwind base` stack; use `@import "tailwindcss"` |
| Server Component error using `useTheme` | Hook in RSC | Move to `"use client"` child |
| `transpilePackages` missing | Linked package not compiled by Next | Set `transpilePackages: ["@uds/react"]` |
| Node &lt; 20 | Engine | Upgrade Node |

Full catalog: [`troubleshooting.md`](./troubleshooting.md).

---

## Next steps

| Goal | Guide |
|------|-------|
| Vite SPA instead | [`vite-react-uds.md`](./vite-react-uds.md) |
| Greenfield playbook | [`greenfield-app.md`](./greenfield-app.md) |
| Brands / persona | [`theming-brands.md`](./theming-brands.md) |
| Migrate off MUI/Chakra | [`migrate-to-uds.md`](./migrate-to-uds.md) |
| Empty / loading / error | [`docs/research/top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md) |

### Decision block (example)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Next 15 App Router + React 19 + TW4 + @uds/css + @uds/tailwind + @uds/react |
| **Domain** | Tech stack |
| **Why** | Matches playground-next; RSC shells + client facade; single token SSOT |
| **Rejected** | Pages Router as default, TW3, dual UI kit |
| **Debt risk** | Low if client boundaries + CSS order enforced |
| **Source** | docs/guides/nextjs-uds.md · uds-peer-compatibility-2026.md |
```
