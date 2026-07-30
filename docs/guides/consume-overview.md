# How to consume UDS (overview)

**Primary use:** **Reference SSOT** for your product — not host your company app inside this repo.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-30
**GitHub:** https://github.com/Dxlxz/universal-design-system

> **Choose the application profile before the consumption mode.** Custom, specialized, COTS/vendor, and hybrid surfaces have different ownership boundaries; this page only chooses how a product consumes UDS. See [consumer-profiles.md](./consumer-profiles.md).

---

## Three consumption / distribution modes (pick one intent)

| Mode | What you do | Your product lives… | Run `pnpm day1`? |
|------|-------------|---------------------|------------------|
| **1. Reference ⭐** | Clone this repo · point agents at `AGENTS.md` · follow CHEATSHEET/docs · install `@uds/*` into product | **Separate repo** (or later `apps/my-app`) | Optional (learn only) |
| **2. Packages** | `workspace:*` or `pnpm add @uds/*` · CSS import order | Product app | Optional |
| **3. Demos / factory** | Develop UDS itself · playgrounds · Storybook · reference API | This monorepo | **Yes** to prove stack |

```mermaid
flowchart TB
  subgraph UDS["This repo = UDS SSOT"]
    PKG["packages/ @uds/*"]
    AGT["AGENTS.md + agents/"]
    DOC["docs/"]
    DEM["apps/ demos only"]
  end

  subgraph Product["Your product"]
    APP["Your app repo<br/>or apps/my-app"]
    AGENTS_P["Agents read UDS AGENTS.md"]
  end

  PKG -->|"workspace:* or npm"| APP
  AGT -.->|policy| AGENTS_P
  DOC -.->|guides| APP
  DEM -.->|optional day1| Human[Human learning]
```

---

## Reference + packages (default product path)

```mermaid
flowchart LR
  Clone[Clone UDS folder] --> Agents[Point agents at AGENTS.md]
  Clone --> Install[Install @uds/* into product]
  Install --> CSS["@import css + tailwind"]
  CSS --> UI["@uds/react or .uds-*"]
  UI --> Ship[Ship product]
  Agents --> Ship
```

| Step | Action |
|------|--------|
| 1 | Clone https://github.com/Dxlxz/universal-design-system |
| 2 | Keep path available to coding agents |
| 3 | In product: add `@uds/css` + peers (see INSTALL) |
| 4 | One facade only — no dual kits |
| 5 | Backend: use `docs/backend` patterns — **no `@uds/server`** |

---

## Day-one demo (optional proof)

```mermaid
sequenceDiagram
  participant H as Human
  participant V as Vite :5173
  participant P as Proxy /api
  participant A as API :8787

  H->>H: pnpm install && pnpm day1
  H->>V: Open Full-stack slice
  V->>P: GET /api/v1/items
  P->>A: GET /v1/items
  A-->>P: JSON data
  P-->>V: JSON data
  V->>V: empty / loading / error / list UI
```

| Command | Role |
|---------|------|
| `pnpm day1` | API + Vite together |
| `pnpm smoke:api:ci` | Automated API smoke |
| `pnpm run verify` | Monorepo gate |

---

## Consume matrix (detail)

| Situation | Pick ⭐ | Avoid |
|-----------|--------|--------|
| Product outside UDS | npm or path link `@uds/*` + agents → this clone | Submodule + npm dual |
| Product inside monorepo | `workspace:*` under `apps/` | Nested second UDS copy |
| CSS-only / Vue / Svelte | `@uds/css` + `.uds-*` | `@uds/react` without TW v4 |
| Learn / CI / contribute UDS | Demos + day1 | Treating playground as production |

Deep: [`consume-monorepo.md`](./consume-monorepo.md) · [`consume-npm.md`](./consume-npm.md) · [`../start/INSTALL.md`](../start/INSTALL.md) · research [`../research/top-consistency-phases-modules-2026.md`](../research/top-consistency-phases-modules-2026.md)

---

## Related

| Doc | Role |
|-----|------|
| [DAY1.md](./DAY1.md) | Pull → run demos |
| [golden-path-fullstack.md](./golden-path-fullstack.md) | Full-stack proof checklist |
| [../architecture/c4-default-saas.md](../architecture/c4-default-saas.md) | Product deploy shape |
| [../design/how-it-works.md](../design/how-it-works.md) | Package pipeline |
