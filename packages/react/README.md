# `@uds/react`

React facade for Universal Design System — owned components (Radix + CVA under the hood).

**Motto:** *Simple. Optimal. No hidden debt.*  
**Requires:** React 18/19 · **Tailwind CSS v4** · `@uds/css` · `@uds/tailwind`

## Install

```bash
pnpm add @uds/css @uds/tailwind @uds/react
pnpm add -D tailwindcss@^4
```

Monorepo: `workspace:*` on each.

## Setup

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
@source "../node_modules/@uds/react/dist/**/*.js";
```

```tsx
import { ThemeProvider, Button } from "@uds/react";

export function App({ children }: { children: React.ReactNode }) {
  return <ThemeProvider defaultTheme="system">{children}</ThemeProvider>;
}
```

Next.js: `transpilePackages: ["@uds/react"]`.

## Import rules

```tsx
// ✅
import { Button, EmptyState, Dialog } from "@uds/react";

// ❌ raw kits in features
import { Button } from "@mui/material";
import * as Dialog from "@radix-ui/react-dialog";
```

## Stable surface (0.1)

Button, Input, Textarea, Card, Label, Dialog, Sheet, Popover, Select, Checkbox, Switch, RadioGroup, Tooltip, DropdownMenu, Separator, Heading, Text, Badge, Alert, Skeleton, EmptyState, ThemeProvider, status icons.

Full list: [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md)  
Storybook: `pnpm dev:storybook` from monorepo root.

## Stable package entry points

Product feature code should import from the canonical `@uds/react` facade. Two deliberately narrow public subpaths are also supported for package and framework boundaries:

- `@uds/react/ui` — all and only the stable 0.1 UI facade components; it excludes theme helpers, utilities, and status icons.
- `@uds/react/icons` — the five optional, decorative status SVG helpers.

Do not import individual implementation files or raw Radix packages. The `@uds/react/ui` entry is an export-stability boundary, not a second component kit.

## Status icons

Use the opt-in `@uds/react/icons` subpath for the five status SVG helpers. Icons are decorative by default, so always pair one with visible status text and the corresponding `Badge` or `Alert` variant; color is never the only signal.

```tsx
import { Alert } from "@uds/react";
import { StatusDanger } from "@uds/react/icons";

<Alert variant="danger" title="Could not save" icon={<StatusDanger />}>
  Check your connection and try again.
</Alert>;
```

`danger` Alerts announce with `role="alert"`; the other Alert variants use the non-interrupting `role="status"`.

## Docs

- [`docs/guides/vite-react-uds.md`](../../docs/guides/vite-react-uds.md)  
- [`docs/guides/nextjs-uds.md`](../../docs/guides/nextjs-uds.md)  
- [`docs/guides/add-react-component.md`](../../docs/guides/add-react-component.md)  
- Golden path: [`docs/guides/golden-path-fullstack.md`](../../docs/guides/golden-path-fullstack.md)
