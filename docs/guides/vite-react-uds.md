# Vite + React + TypeScript + Tailwind v4 + UDS

Complete how-to for a product SPA on **Vite 6**, **React 18|19**, **TypeScript**, **Tailwind CSS v4**, and Universal Design System.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Living reference:** [`apps/playground-vite`](../../apps/playground-vite)  
**Peers:** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md)  
**Stack decisions:** [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md) · [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md)  
**Index:** [`docs/guides/README.md`](./README.md)

---

## Prerequisites

| Requirement | Notes |
|-------------|--------|
| **Node ≥ 20** | UDS monorepo `engines.node`; prefer 22 LTS for apps |
| **pnpm 9** | Monorepo uses `packageManager: pnpm@9.15.0`. External apps may use npm/yarn if peers resolve once |
| **Tailwind CSS ^4** | Required for `@uds/react` and `@uds/tailwind` — **no TW3** |
| **React ≥ 18** | Repo playgrounds use **19.1**; peers support 18 |
| **One React copy** | Dual React → invalid hook call (see [`troubleshooting.md`](./troubleshooting.md)) |

Until GitHub Packages publish CI ships, prefer **monorepo workspace** consumption (`workspace:*`). See [`consume-monorepo.md`](./consume-monorepo.md) · [`consume-npm.md`](./consume-npm.md).

---

## What you will install

| Package | Role |
|---------|------|
| `@uds/css` | Tokens + foundation + motion + `.uds-*` + default theme |
| `@uds/tailwind` | `@theme inline` bridge (`theme-inline.css`) |
| `@uds/react` | Facade (Radix + CVA); peers: `react`, `react-dom`, `tailwindcss@^4` |
| `tailwindcss@^4` | Utility engine |
| `@tailwindcss/vite` | Vite plugin for TW4 |
| `react` + `react-dom` | Same major |
| `vite` + `@vitejs/plugin-react` | App host |

You do **not** need a direct `@uds/tokens` install for CSS — `@uds/css` depends on it and re-exports.

---

## Path A — develop inside this monorepo (⭐ fastest)

### 1. Clone / open the repo and install

```bash
# from Universal Design System root
corepack enable
corepack prepare pnpm@9.15.0 --activate
pnpm install
```

### 2. Run the reference playground

```bash
pnpm run dev:vite
# → http://localhost:5173
```

Study:

| File | Why |
|------|-----|
| `apps/playground-vite/src/index.css` | CSS import order + `@source` |
| `apps/playground-vite/vite.config.ts` | `@tailwindcss/vite`, monorepo aliases |
| `apps/playground-vite/src/main.tsx` | `ThemeProvider` |
| `apps/playground-vite/src/App.tsx` | Button, Card, status badges, empty state |

### 3. Or add `apps/my-app` as a sibling

1. Copy structure from `apps/playground-vite` (or scaffold and wire deps).
2. In `package.json`:

```json
{
  "name": "@uds/my-app",
  "private": true,
  "type": "module",
  "dependencies": {
    "@uds/css": "workspace:*",
    "@uds/react": "workspace:*",
    "@uds/tailwind": "workspace:*",
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.11",
    "@types/react": "^19.1.8",
    "@types/react-dom": "^19.1.6",
    "@vitejs/plugin-react": "^4.6.0",
    "tailwindcss": "^4.1.11",
    "typescript": "^5.8.3",
    "vite": "^6.3.5"
  }
}
```

3. From repo root: `pnpm install`

---

## Path B — greenfield outside the monorepo

### 1. Create the app

```bash
pnpm create vite@latest my-uds-app --template react-ts
cd my-uds-app
pnpm install
```

### 2. Install UDS + Tailwind v4

**Until packages publish**, link the monorepo (file path, git submodule, or pnpm workspace that includes UDS `packages/*`). Example with a sibling clone:

```bash
# adjust path to your UDS clone
pnpm add \
  link:../Universal\ Design\ System/packages/css \
  link:../Universal\ Design\ System/packages/tailwind \
  link:../Universal\ Design\ System/packages/react

# still need tokens for @uds/css dependency graph in monorepo; in published world
# @uds/tokens is a transitive dependency of @uds/css
pnpm add link:../Universal\ Design\ System/packages/tokens

pnpm add react react-dom
pnpm add -D tailwindcss@^4 @tailwindcss/vite @vitejs/plugin-react typescript
```

**When GitHub Packages is available:**

```bash
# .npmrc — see consume-npm.md
pnpm add @uds/css @uds/tailwind @uds/react react react-dom
pnpm add -D tailwindcss@^4 @tailwindcss/vite
```

Build `@uds/react` if you consume `dist` (monorepo):

```bash
# from UDS root
pnpm --filter @uds/react build
```

---

## CSS import order (required)

Create or replace `src/index.css`:

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";

/* Scan facade so CVA utility classes generate */
/* Monorepo (relative to this CSS file): */
@source "../../../packages/react/src/**/*.{ts,tsx}";
@source "../../../packages/react/dist/**/*.js";
@source "./**/*.{ts,tsx}";

/* Published / node_modules consumer example:
@source "../node_modules/@uds/react/dist/**/*.js";
@source "./src/**/*.{ts,tsx}";
Adjust paths for pnpm’s nested layout if needed.
*/

html,
body,
#root {
  min-height: 100%;
}

body {
  margin: 0;
  font-family: var(--font-sans);
  background: var(--background);
  color: var(--foreground);
}
```

| Order | Import | Why |
|-------|--------|-----|
| 1 | `tailwindcss` | TW4 engine |
| 2 | `@uds/css` | Tokens → foundation → motion → components → default theme |
| 3 | `@uds/tailwind/theme-inline.css` | Maps `bg-primary` etc. → semantic CSS vars |
| 4 | `@source …` | Content detection for app **and** facade |

**Do not** reverse this order. Optional brand/persona imports go **after** `@uds/css` (see [`theming-brands.md`](./theming-brands.md)).

### Optional brand / soft-saas

```css
@import "@uds/css";
@import "@uds/css/themes/brands/teal.css";
/* optional persona — larger radius 6/12/16 */
@import "@uds/css/themes/soft-saas.css";
@import "@uds/tailwind/theme-inline.css";
```

And on `<html>`: `data-brand="teal"` when using multi-brand attribute packs (import alone also rebinds `:root` for single-brand apps).

---

## Vite config

`vite.config.ts` (playground pattern):

```ts
import path from "node:path";
import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Monorepo only: point at facade source while developing UDS itself.
    // Published apps should omit this and use package dist.
    alias: {
      "@uds/react": path.resolve(__dirname, "../../packages/react/src/index.ts"),
    },
  },
  server: {
    port: 5173,
    fs: {
      // Allow reading monorepo packages outside app root
      allow: [path.resolve(__dirname, "../..")],
    },
  },
  optimizeDeps: {
    exclude: ["@uds/react", "@uds/css", "@uds/tailwind"],
  },
});
```

**External consumer (no monorepo alias):**

```ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

There is **no** classic `tailwind.config.js` content array for TW4 in the playground — scanning is via **`@source`** in CSS.

---

## ThemeProvider

Dark mode in UDS is **class strategy**: `.dark` on `document.documentElement` (`<html>`).

`@uds/react` ships a thin client `ThemeProvider` (no `next-themes` dependency).

`src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ThemeProvider } from "@uds/react";

import { App } from "./App";
import "./index.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element #root not found");
}

createRoot(root).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="uds-theme">
      <App />
    </ThemeProvider>
  </StrictMode>,
);
```

| Prop | Default | Meaning |
|------|---------|---------|
| `defaultTheme` | `"system"` | `"light"` \| `"dark"` \| `"system"` |
| `storageKey` | `"uds-theme"` | `localStorage` key; pass `null` to disable |
| `theme` | — | Controlled mode |
| `onThemeChange` | — | Callback when user changes theme |

`useTheme()` returns `{ theme, resolvedTheme, setTheme }` and **throws** outside the provider.

---

## First page with Button

`src/App.tsx`:

```tsx
import {
  Button,
  Heading,
  Text,
  useTheme,
} from "@uds/react";

function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const cycle = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  const label =
    theme === "system"
      ? `System (${resolvedTheme})`
      : theme === "dark"
        ? "Dark"
        : "Light";

  return (
    <Button variant="outline" size="sm" onClick={cycle} aria-label="Cycle color theme">
      Theme: {label}
    </Button>
  );
}

export function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto flex max-w-lg flex-col gap-6 px-4 py-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Heading level="h1">Hello UDS</Heading>
            <Text tone="muted">Vite + React + Tailwind v4 + @uds/react</Text>
          </div>
          <ThemeToggle />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
        </div>
      </main>
    </div>
  );
}
```

### Rules for product code

| Do | Don’t |
|----|-------|
| `import { Button } from "@uds/react"` | `import * as Dialog from "@radix-ui/react-dialog"` in features |
| Semantic utilities: `bg-background`, `text-primary` | Hardcode hex / OKLCH / raw `--gray-700` |
| `icon` slots as `ReactNode` | Assume a mandatory icon library peer |
| Empty + loading + error on real screens | Happy-path-only UI |

Button API highlights: `variant`, `size`, `asChild`, `isPending`, `pendingLabel`. Components also emit `.uds-btn` classes for CSS-kit parity when `@uds/css` is loaded.

---

## Verify checklist

### Dev

- [ ] `pnpm dev` (or `pnpm run dev:vite` in monorepo) starts without CSS resolve errors  
- [ ] Primary button shows brand/primary fill (not unstyled browser button)  
- [ ] `bg-background` / page canvas matches tokens  
- [ ] Theme toggle adds/removes `.dark` on `<html>`  
- [ ] Focus ring visible on Tab to Button  

### Build

```bash
# playground
pnpm --filter @uds/playground-vite build

# monorepo gate
pnpm run verify
```

- [ ] `tsc` / `vite build` green  
- [ ] Production CSS includes semantic utilities used by `@uds/react` (if not: fix `@source`)  

### Smoke (full matrix)

See [`consume-smoke-tests.md`](./consume-smoke-tests.md).

### Visual / a11y

- [ ] Storybook for kit samples: `pnpm run dev:storybook`  
- [ ] Self-check [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  
- [ ] [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)  

---

## Common failures → fix

| Symptom | Cause | Fix |
|---------|-------|-----|
| Unstyled buttons; utilities missing | `@source` doesn’t include `@uds/react` | Add globs for `packages/react/src` **or** `node_modules/@uds/react/dist` |
| CSS vars undefined (`var(--primary)` empty) | Missing / wrong CSS order | `@import "tailwindcss"` → `@uds/css` → theme-inline |
| `peer tailwindcss@^4` / broken theme | Tailwind 3 present | `pnpm add -D tailwindcss@^4 @tailwindcss/vite` |
| Invalid hook call | Dual React | `pnpm why react`; dedupe; don’t bundle React into linked packages for apps |
| Module not found `@uds/*` | Not linked / wrong registry | Workspace or [consume-npm](./consume-npm.md) `.npmrc` |
| `useTheme` throws | No provider | Wrap with `ThemeProvider` in `main.tsx` |
| Vite can’t read monorepo CSS | `server.fs.allow` too narrow | Allow monorepo root as in playground |
| `workspace:*` outside monorepo | Protocol only for workspaces | Use published semver, `link:`, or join workspace |
| Node engine errors in monorepo | Node &lt; 20 | Upgrade Node |

Full catalog: [`troubleshooting.md`](./troubleshooting.md).

---

## Next steps

| Goal | Guide |
|------|-------|
| Full greenfield playbook | [`greenfield-app.md`](./greenfield-app.md) |
| Brands / dark / persona | [`theming-brands.md`](./theming-brands.md) |
| Next.js instead | [`nextjs-uds.md`](./nextjs-uds.md) |
| Migrate existing kit | [`migrate-to-uds.md`](./migrate-to-uds.md) |
| Component inventory | [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) |
| Screen recipes | [`agents/SCREEN-RECIPES.md`](../../agents/SCREEN-RECIPES.md) |

### Decision block (example)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vite + React 19 + Tailwind v4 + @uds/css + @uds/tailwind + @uds/react |
| **Domain** | Tech stack |
| **Why** | Matches playground SSOT, peers, single facade |
| **Rejected** | TW3, dual UI kit, raw Radix in features |
| **Debt risk** | Low if CSS order + one React enforced |
| **Source** | docs/guides/vite-react-uds.md · uds-peer-compatibility-2026.md |
```
