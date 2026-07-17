# How UDS layers fit together

## Pipeline

```mermaid
flowchart TB
  subgraph Core["Universal core"]
    T["@uds/tokens<br/>tokens.css SSOT"]
    V["docs/design/*"]
    A["AGENTS.md + skills"]
  end

  subgraph Web["Web foundation"]
    C["@uds/css<br/>foundation + motion + .uds-* + themes"]
    TW["@uds/tailwind<br/>@theme inline"]
  end

  subgraph Adapters["Framework adapters"]
    R["@uds/react<br/>Tailwind v4 required"]
  end

  subgraph Themes["Theme authoring"]
    TP["themes/* → packages/css/src/themes"]
  end

  subgraph Apps["Consumers"]
    HTML["playground-html / plain HTML"]
    NEXT["Next / Vite React"]
    VUE["Vue / Svelte (CSS only)"]
  end

  T --> C
  TP --> C
  V --> A
  C --> R
  TW --> R
  C --> HTML
  C --> VUE
  C --> NEXT
  R --> NEXT
  A -.->|agents read| Apps
```

## Data flow (one sentence each)

1. **Tokens** define primitives and semantic CSS variables (`--background`, `--primary`, `--status-danger`, `--uds-radius-*`, fonts, motion).
2. **CSS package** imports tokens, then foundation (body, type roles, spacing), motion, `.uds-*` components, and default theme.
3. **Tailwind bridge** exposes the same semantics as utilities (`bg-background`, `text-primary`, `rounded-md` → radius tokens) without circular `var()` loops.
4. **React facade** (when shipped) composes Radix + CVA classes that align with `.uds-*` names; features never import raw Radix.
5. **Themes** override only brand surface (`--brand-*` / `--brand-h`) or persona radius/shadows; status stays fixed.

## File map (runtime)

| Concern | Path |
|---------|------|
| Token SSOT | `packages/tokens/src/tokens.css` |
| CSS entry | `packages/css/src/index.css` |
| Token re-export | `packages/css/src/tokens.css` → `@uds/tokens/tokens.css` |
| Components | `packages/css/src/components/*.css` |
| Themes (built) | `packages/css/src/themes/**` |
| Theme authoring SSOT | `themes/**` |
| Tailwind bridge | `packages/tailwind/src/theme-inline.css` |
| Shared TS configs | `packages/tsconfig/*` |
| HTML demo | `apps/playground-html/` |

## Golden contract

`packages/tokens/test/fixtures/required-vars.json` lists locked variables. Test:

```bash
node packages/tokens/test/required-vars.test.mjs
```

## Conflict order (short)

1. `docs/design/design-system.md` — visual decisions  
2. `docs/design/frontend-decisions.md` — stack / anti-slop  
3. Runtime CSS in `@uds/tokens` / `@uds/css`  
4. `DESIGN.md` architecture  
5. Research notes — evidence only  

Full detail: [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md).
