# Install UDS into an app

**SSOT repo:** https://github.com/Dxlxz/universal-design-system (clone whole folder).  
**Overview:** [`../guides/consume-overview.md`](../guides/consume-overview.md)

Apps live **in your product** (usual) or under this monorepo’s `apps/*` while building UDS.

| Where is the app? | Install style |
|-------------------|---------------|
| Outside this repo ⭐ | `pnpm add @uds/*` or path/workspace link + agents → this clone |
| Inside monorepo | `workspace:*` |
| CSS-only / Vue / Svelte | `@uds/css` only — no `@uds/react` without TW v4 |

```mermaid
flowchart LR
  UDS[UDS clone SSOT] --> Agents[AGENTS.md]
  UDS --> Pkg["@uds/css + react"]
  Pkg --> App[Your app]
  Agents -.-> App
```

---

## A) App inside this monorepo (while developing UDS)

```json
// apps/my-app/package.json
{
  "dependencies": {
    "@uds/css": "workspace:*",
    "@uds/tailwind": "workspace:*",
    "@uds/react": "workspace:*"
  }
}
```

```bash
# from repo root
pnpm install
pnpm --filter my-app dev
```

## B) App outside — published packages

```bash
pnpm add @uds/css @uds/tailwind @uds/react
pnpm add -D tailwindcss@^4
```

Point agents at **this UDS folder** (clone path) for `AGENTS.md` / decisions, or copy `agents/` + root `AGENTS.md` into the product.

**Consume mode ⭐:** monorepo `workspace:*` or published npm `@uds/*` — not git submodule + npm dual.  
**Naming / version when adding files:** [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) · [`../governance/versioning.md`](../governance/versioning.md).

---

## CSS (React + Tailwind v4)

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
@source "../node_modules/@uds/react/dist/**/*.js";
```

Full rules: [`../design/frontend-decisions.md`](../design/frontend-decisions.md).

## ThemeProvider

```tsx
import { ThemeProvider } from "@uds/react";

export function App({ children }: { children: React.ReactNode }) {
  return <ThemeProvider defaultTheme="system">{children}</ThemeProvider>;
}
```

## Next.js

```js
transpilePackages: ["@uds/react"]
```

## Peers

| Need | Version |
|------|---------|
| Node | ≥20 |
| Tailwind (with facade) | **v4** |
| React | ≥18 (19 preferred) |
| Package manager | **pnpm** |

## Smoke

- [ ] UDS styles load  
- [ ] `Button` from `@uds/react` works  
- [ ] Empty/loading/error on async demo  
- [ ] No dual UI kit  

Next: [`GREENFIELD.md`](./GREENFIELD.md) or [`BROWNFIELD.md`](./BROWNFIELD.md).
