# UDS folder map — everything is inside this one directory

When you pull **Universal Design System**, you get **this folder**.  
All of UDS lives **inside** it. There is no second “kit” to copy.

**GitHub:** https://github.com/Dxlxz/universal-design-system  
**Primary use:** **Reference SSOT** + `@uds/*` in *your* product — not host production inside demos.  
**Consume overview:** [`guides/consume-overview.md`](./guides/consume-overview.md)

```mermaid
flowchart TB
  subgraph Repo["This repository"]
    PKG["packages/ → @uds/*"]
    AGT["agents/ + AGENTS.md"]
    DOC["docs/"]
    DEM["apps/ demos only"]
  end
  Product[Your product app]
  PKG --> Product
  AGT -.->|policy| Product
  DOC -.->|guides| Product
  DEM -.->|optional pnpm day1| Learn[Learn / CI]
```

```text
Universal Design System/          ← clone THIS whole repo
│
├── README.md                     GitHub door — reference-first
├── AGENTS.md                     AI agents (read first for UI/API work)
├── DESIGN.md                     Architecture plan
├── CONTRIBUTING.md · SECURITY.md
├── package.json                  pnpm monorepo root
├── pnpm-workspace.yaml · turbo.json
│
├── packages/                     Runtime @uds/* (product dependencies)
│   ├── tokens/ · css/ · tailwind/ · react/
│   ├── validation/ · cli/ · eslint-config/ · tsconfig/
│
├── apps/                         Demos only — not your production host
│   ├── playground-vite/          ★ day1 UI + /api proxy
│   ├── playground-next/ · playground-html/ · storybook/
│   ├── api/                      Reference Hono API
│   └── worker/                   Job demo
│
├── agents/                       Rules, decisions, checklists, LAWS-CHEATCARD
├── docs/                         start · design · guides · backend · research · team
├── llms.txt
├── scripts/                      day1 · smoke-api · …
├── themes/                       Authoring → packages/css themes
├── .github/                      CI · PR template · CODEOWNERS
└── .grok/skills/                 uds-* agent skills
```

## Where to go

| Need | Path |
|------|------|
| **How to consume (reference vs packages)** | [`guides/consume-overview.md`](./guides/consume-overview.md) |
| **Choose custom, specialized, COTS/vendor, or hybrid profile** | [`guides/consumer-profiles.md`](./guides/consumer-profiles.md) |
| First steps | [`start/`](./start/) |
| Packages | `packages/*` |
| Day one demos | `pnpm day1` · [`guides/DAY1.md`](./guides/DAY1.md) |
| Try UI only | `pnpm dev:vite` / `dev:next` / `dev:storybook` |
| Try API only | `pnpm dev:api` |
| Agent rules | `AGENTS.md` + `agents/` |
| Backend patterns | [`backend/README.md`](./backend/README.md) |
| Research | [`research/README.md`](./research/README.md) |
| Consistency · phases · modules | research + [`guides/consistency-phases-modules-playbook.md`](./guides/consistency-phases-modules-playbook.md) |
| Naming · version | playbook + [`governance/versioning.md`](./governance/versioning.md) |
| System-design dossier | [`architecture/system-design.md`](./architecture/system-design.md) |
| Product C4 | [`architecture/c4-default-saas.md`](./architecture/c4-default-saas.md) |
| Package pipeline | [`design/how-it-works.md`](./design/how-it-works.md) |
| Glossary / FAQ | [`glossary.md`](./glossary.md) · [`faq.md`](./faq.md) |

## Roles of top-level areas

| Area | Product dependency? | Role |
|------|---------------------|------|
| `packages/` | **Yes** | Install `@uds/*` |
| `agents/` + `AGENTS.md` | **Yes (read)** | Agent / human policy |
| `docs/` | **Yes (read)** | How-to + research |
| `apps/` | **No** | Demos / reference only |
| `scripts/` | Factory | day1, smoke, tooling |

## Not a second copy

Do **not** look for a nested “pull only this subfolder.”  
**The repository directory itself is the SSOT.** Your **product** still lives in your app repo (or optional `apps/my-app`).
