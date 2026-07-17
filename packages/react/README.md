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

## Docs

- [`docs/guides/vite-react-uds.md`](../../docs/guides/vite-react-uds.md)  
- [`docs/guides/nextjs-uds.md`](../../docs/guides/nextjs-uds.md)  
- [`docs/guides/add-react-component.md`](../../docs/guides/add-react-component.md)  
- Golden path: [`docs/guides/golden-path-fullstack.md`](../../docs/guides/golden-path-fullstack.md)
