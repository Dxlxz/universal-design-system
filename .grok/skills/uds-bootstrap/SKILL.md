---
name: uds-bootstrap
description: >
  Bootstraps a new or existing app onto Universal Design System.
  The UDS repo is ONE folder with everything inside. Use for greenfield,
  brownfield, "add UDS", or install packages.
---

# UDS bootstrap

## Mental model

**Universal Design System = one folder** (the repo directory).  
Everything is inside: `packages/`, `agents/`, `docs/`, `apps/`.  
Do **not** invent a second nested kit to copy.

| Mode | Doc |
|------|-----|
| Map | `docs/STRUCTURE.md` |
| Install | `docs/start/INSTALL.md` |
| New app | `docs/start/GREENFIELD.md` |
| Existing app | `docs/start/BROWNFIELD.md` |
| Agents | Root `AGENTS.md` |
| Naming · files · version | `docs/guides/naming-standardization-versioning-playbook.md` |
| Phases · modules · consume | `docs/guides/consistency-phases-modules-playbook.md` |
| Reusability (pressed) | `docs/design/reusability.md` |

## Package install

### Inside this monorepo

```json
{ "dependencies": { "@uds/css": "workspace:*", "@uds/tailwind": "workspace:*", "@uds/react": "workspace:*" } }
```

### External app (published packages)

```bash
pnpm add @uds/css @uds/tailwind @uds/react
pnpm add -D tailwindcss@^4
```

### CSS (React + TW4)

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
@source "../node_modules/@uds/react/dist/**/*.js";
```

### ThemeProvider

```tsx
import { ThemeProvider } from "@uds/react";
export function App({ children }) {
  return <ThemeProvider defaultTheme="system">{children}</ThemeProvider>;
}
```

### Next.js

```js
transpilePackages: ["@uds/react"]
```

## Naming when scaffolding

| Surface | Style |
|---------|-------|
| App folder | `kebab-case` under `apps/` |
| Packages | `@uds/kebab` |
| Components | Pascal export; package file dialect |
| CSS | `.uds-kebab` · `--kebab` tokens |
| JSON / API | camelCase fields · kebab REST paths |
| DB (if any) | snake_case |

Do **not** use git submodule + npm dual for UDS; prefer `workspace:*` or published `@uds/*`.

## Agents

Always point agents at **this folder’s** root:

- `AGENTS.md`
- `agents/BANNED-PATTERNS.md`
- `agents/decisions/CHEATSHEET.md`
- `docs/guides/naming-standardization-versioning-playbook.md` when creating many files

## CLI

```bash
npx @uds/cli init
npx @uds/cli check
```
