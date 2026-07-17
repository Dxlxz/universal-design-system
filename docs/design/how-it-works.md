# How UDS layers fit together

**Motto:** *Simple. Optimal. No hidden debt.*  
**Consume model:** Your **product** depends on packages + agents/docs as **reference** — see [`../guides/consume-overview.md`](../guides/consume-overview.md).

---

## Package pipeline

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

  subgraph Product["Your product app"]
    HTML["HTML / CSS-only"]
    NEXT["Next / Vite React"]
    VUE["Vue / Svelte CSS only"]
  end

  subgraph Demos["This repo demos only"]
    PV["playground-vite"]
    API["apps/api"]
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
  A -.->|agents read SSOT| Product
  R --> PV
  C --> PV
  PV -->|/api proxy day1| API
```

---

## Reference vs product (who runs what)

```mermaid
flowchart LR
  subgraph UDSRepo["UDS GitHub repo"]
    PKG["@uds/* packages"]
    POL["agents + docs"]
    DEM["apps/* demos"]
  end

  subgraph YourApp["Your product"]
    APP["Application code"]
    UI["UI via @uds/react or .uds-*"]
    BE["Your API<br/>docs/backend patterns"]
  end

  PKG --> UI
  POL -.->|policy| APP
  DEM -.->|optional learn| Human[Human / CI]
  APP --> UI
  APP --> BE
  UI -->|"JSON only"| BE
```

| Layer | Runs in product? | In UDS demos? |
|-------|------------------|---------------|
| `@uds/tokens` / `@uds/css` | Yes | Yes |
| `@uds/react` | Yes (React+TW4) | playground-vite / next / storybook |
| Your domain API | **Your** deploy | `apps/api` is **reference only** |
| AGENTS / CHEATSHEET | Agents read from UDS clone | Same |

---

## Data flow (one sentence each)

1. **Tokens** define primitives and semantic CSS variables (`--background`, `--primary`, `--status-danger`, `--uds-radius-*`, fonts, motion).
2. **CSS package** imports tokens, then foundation (body, type roles, spacing), motion, `.uds-*` components, and default theme.
3. **Tailwind bridge** exposes the same semantics as utilities without circular `var()` loops.
4. **React facade** composes Radix + CVA; features never import raw Radix/MUI/Ant.
5. **Themes** override only brand surface (`--brand-*` / `--brand-h`) or persona radius/shadows; status stays fixed.
6. **APIs** return JSON + stable error codes (`@uds/validation`); presentation stays on the client.

---

## File map (runtime)

| Concern | Path |
|---------|------|
| Token SSOT | `packages/tokens/src/tokens.css` |
| CSS entry | `packages/css/src/index.css` |
| Token re-export | `packages/css/src/tokens.css` → `@uds/tokens` |
| Components CSS | `packages/css/src/components/*.css` |
| Themes (built) | `packages/css/src/themes/**` |
| Theme authoring | `themes/**` |
| Tailwind bridge | `packages/tailwind/src/theme-inline.css` |
| React facade | `packages/react/src/**` |
| Validation / AppError | `packages/validation` |
| Shared TS configs | `packages/tsconfig/*` |
| Day-one UI demo | `apps/playground-vite` |
| Day-one API demo | `apps/api` |

---

## Day-one demo path (optional)

```mermaid
sequenceDiagram
  participant Dev as Developer
  participant Vite as playground-vite
  participant Proxy as /api proxy
  participant API as apps/api

  Dev->>Dev: pnpm day1
  Dev->>Vite: Open :5173 Full-stack slice
  Vite->>Proxy: fetch /api/v1/items
  Proxy->>API: /v1/items
  API-->>Vite: JSON data or error code
  Vite->>Vite: Skeleton / Empty / Alert / list
```

| Command | Purpose |
|---------|---------|
| `pnpm day1` | API + Vite |
| `pnpm smoke:api:ci` | CI smoke |
| `pnpm run verify` | Full monorepo gate |

---

## Golden contract

`packages/tokens/test/fixtures/required-vars.json` lists locked variables.

```bash
node packages/tokens/test/required-vars.test.mjs
# or: pnpm run test:tokens
```

---

## Conflict order (short)

1. `docs/design/design-system.md` — visual decisions  
2. `docs/design/frontend-decisions.md` — stack / anti-slop  
3. Runtime CSS in `@uds/tokens` / `@uds/css`  
4. `DESIGN.md` architecture  
5. Research notes — evidence only  

Full: [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md)
