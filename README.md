# Universal Design System (UDS)

**Full-stack product system of records** — design tokens, CSS, React facade, agent rules, backend patterns, and docs — in **one folder**.

**Motto:** *Simple. Optimal. No hidden debt.*

| | |
|--|--|
| **Primary use** | **Reference** for your product: clone this repo, point agents at it, install `@uds/*` into *your* app |
| **Not** | A host app you deploy as the company product (playgrounds are demos only) |
| **Also not** | A mini “copy these three files” kit — pull **this whole repository** |

---

## What this is

UDS is the **SSOT** (single source of truth) for how you ship UI and full-stack product work:

| Layer | Location | Role |
|-------|----------|------|
| Runtime UI | `packages/` (`@uds/tokens`, `@uds/css`, `@uds/tailwind`, `@uds/react`, …) | Install into product apps |
| Agent policy | `AGENTS.md` + `agents/` | Stop dual kits, AI slop, option spam |
| How-tos + research | `docs/` | Start, guides, backend, architecture |
| Demos only | `apps/` | Playgrounds, Storybook, reference API/worker |

There is **no `@uds/server` package**. Backend is patterns + decisions in `docs/backend/` plus a small reference API under `apps/api`.

```mermaid
flowchart LR
  subgraph UDS["This repo — SSOT"]
    PKG["packages @uds/*"]
    POL["AGENTS + docs"]
    DEM["apps demos"]
  end
  subgraph Product["Your product"]
    APP["Application"]
  end
  PKG --> APP
  POL -.->|reference| APP
  DEM -.->|optional| Learn[Learn / day1]
```

Diagrams + modes: [`docs/guides/consume-overview.md`](./docs/guides/consume-overview.md) · pipeline: [`docs/design/how-it-works.md`](./docs/design/how-it-works.md)

---

## How you use it (read this)

### 1) Reference (default for product teams)

```text
your-product-repo/          ← your real app lives here
  └── depends on @uds/*     ← packages from this monorepo or a registry

this-repo (UDS)/            ← keep cloned beside product (or open as reference)
  ├── AGENTS.md             ← point coding agents here
  ├── agents/               ← decisions, bans, checklists
  ├── docs/                 ← install, migrate, backend, research
  └── packages/             ← source of @uds/*
```

| Do | Don’t |
|----|--------|
| Clone whole repo as SSOT | Copy three CSS files and drift |
| Point agents at this `AGENTS.md` | Re-prompt “use Material” every chat |
| Install `@uds/*` into **your** app | Deploy playground as production |
| Follow CHEATSHEET ⭐ | Dual UI kits “temporarily” |

- Point AI agents at **this repo’s** [`AGENTS.md`](./AGENTS.md).
- Follow ⭐ defaults in [`agents/decisions/CHEATSHEET.md`](./agents/decisions/CHEATSHEET.md).
- Use guides under [`docs/start/`](./docs/start/) and [`docs/guides/`](./docs/guides/).

You do **not** need to run demos daily to use UDS as reference.

### 2) Packages in your app

**Inside this monorepo** (optional app under `apps/`):

```json
{
  "dependencies": {
    "@uds/css": "workspace:*",
    "@uds/tailwind": "workspace:*",
    "@uds/react": "workspace:*"
  }
}
```

**Separate product repo** (when packages are published or linked):

```bash
pnpm add @uds/css @uds/tailwind @uds/react
pnpm add -D tailwindcss@^4
```

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
```

Details: [`docs/start/INSTALL.md`](./docs/start/INSTALL.md) · peers: [`docs/research/uds-peer-compatibility-2026.md`](./docs/research/uds-peer-compatibility-2026.md)

| Stack | Use |
|-------|-----|
| React + Tailwind v4 | `@uds/css` + `@uds/tailwind` + `@uds/react` |
| HTML / Vue / Svelte / no TW | `@uds/css` + `.uds-*` classes only — **not** `@uds/react` |

### 3) Optional: run the demos (prove the factory)

Only if you want to **see** UI + reference API working — **not** required for reference use:

```bash
pnpm install
pnpm day1
```

```mermaid
sequenceDiagram
  participant Dev
  participant UI as Vite :5173
  participant API as API :8787
  Dev->>Dev: pnpm day1
  Dev->>UI: Full-stack slice
  UI->>API: /api proxy → /v1/items
  API-->>UI: JSON
  UI->>UI: empty loading error list
```

| Service | URL |
|---------|-----|
| UI playground | http://127.0.0.1:5173 |
| API | http://127.0.0.1:8787 |

Guide: [`docs/guides/DAY1.md`](./docs/guides/DAY1.md)

```bash
pnpm run verify       # monorepo gate
pnpm smoke:api:ci     # API smoke (CI / one-shot)
```

---

## Quick links

| Goal | Doc |
|------|-----|
| **Consume overview (diagrams)** | [`docs/guides/consume-overview.md`](./docs/guides/consume-overview.md) |
| **New product on UDS** | [`docs/start/GREENFIELD.md`](./docs/start/GREENFIELD.md) |
| **Migrate existing UI** | [`docs/start/BROWNFIELD.md`](./docs/start/BROWNFIELD.md) |
| **Install packages** | [`docs/start/INSTALL.md`](./docs/start/INSTALL.md) |
| **Coding agents** | [`AGENTS.md`](./AGENTS.md) |
| **Glossary / FAQ** | [`docs/glossary.md`](./docs/glossary.md) · [`docs/faq.md`](./docs/faq.md) |
| **Folder map** | [`docs/STRUCTURE.md`](./docs/STRUCTURE.md) |
| **Master index** | [`docs/INDEX.md`](./docs/INDEX.md) |
| **Backend layer** | [`docs/backend/README.md`](./docs/backend/README.md) |
| **Contribute** | [`CONTRIBUTING.md`](./CONTRIBUTING.md) |
| **Security** | [`SECURITY.md`](./SECURITY.md) |
| **LLM map** | [`llms.txt`](./llms.txt) |

---

## Principles (short)

| Word | Meaning |
|------|---------|
| **Simple** | Few paths; one UI facade; modular monolith default |
| **Optimal** | Right-sized — quality floor met; no over-engineering unless forced or requested |
| **No hidden debt** | No dual kits, dual dialects, silent breaks, copy-paste drift |

**Pressed (not in the motto, still mandatory):**

- [Consistency](./docs/design/consistency.md) — same tokens, status, errors, naming  
- [Reusability](./docs/design/reusability.md) — build once in `@uds/*` / contracts  

**Agent UI floor:** [Laws cheat card](./agents/LAWS-CHEATCARD.md) (Fitts · Hick · Jakob · Nielsen · WCAG)

---

## Repo layout

```text
.
├── packages/          # @uds/* runtime (what product apps depend on)
├── apps/              # demos only — playgrounds, Storybook, api, worker
├── agents/            # rules, decisions, PR checklists, laws card
├── docs/              # start, design, guides, backend, research, team
├── AGENTS.md          # agents read this first
├── DESIGN.md          # architecture plan
├── llms.txt           # LLM-oriented map
└── package.json       # pnpm monorepo root
```

---

## Requirements

- **Node** ≥ 20  
- **pnpm** 9 (see `packageManager` in `package.json`)  

---

## Status (honest)

| Area | Status |
|------|--------|
| Tokens / CSS / React facade (0.1) | Usable in monorepo / as reference |
| Agent docs + decisions | First-class |
| Backend | Docs + reference `apps/api` — not a production backend product |
| npm publish | Prefer monorepo `workspace:*` until publish CI is fully enabled |

---

## License

[MIT](./LICENSE)
