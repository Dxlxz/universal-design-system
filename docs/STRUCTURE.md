# UDS folder map — everything is inside this one directory

When you pull **Universal Design System**, you get **this folder**.  
All of UDS lives **inside** it. There is no second “kit” to copy.

```text
Universal Design System/          ← YOU PULLED THIS ONE FOLDER
│
├── README.md                     Start
├── AGENTS.md                     AI agents (read first for UI/API work)
├── DESIGN.md                     Architecture plan
├── CONTRIBUTING.md               → docs/governance/contributing
├── SECURITY.md                   Vulnerability reporting
├── package.json                  pnpm monorepo root
├── pnpm-workspace.yaml
├── turbo.json
│
├── packages/                     Runtime @uds/* (the design system code)
│   ├── tokens/                   OKLCH CSS variables SSOT
│   ├── css/                      Foundation, .uds-*, themes
│   ├── tailwind/                 TW v4 @theme bridge
│   ├── react/                    Facade components
│   ├── cli/                      uds init / check
│   ├── validation/               Shared Zod + AppError
│   ├── eslint-config/
│   └── tsconfig/
│
├── apps/                         Runnable demos + reference backends
│   ├── playground-vite/
│   ├── playground-next/
│   ├── playground-html/
│   ├── storybook/
│   ├── api/                      Hono reference API
│   └── worker/                   Job runner demo
│
├── agents/                       Agent contract (rules, decisions, bans)
│   ├── decisions/                UI/UX/stack cheatsheets · hci.md law-tagged
│   ├── LAWS-CHEATCARD.md         ★ Fitts · Hick · Jakob · Nielsen · WCAG
│   ├── PR-CHECKLIST-UI.md
│   ├── PR-CHECKLIST-FULLSTACK.md
│   ├── RULES.md
│   ├── BANNED-PATTERNS.md
│   └── …
│
├── docs/                         All knowledge
│   ├── INDEX.md                  ★ Master index
│   ├── STRUCTURE.md              This file
│   ├── glossary.md · faq.md
│   ├── start/                    ★ INSTALL · GREENFIELD · BROWNFIELD
│   ├── design/                   Tokens, a11y, anti-slop, consistency, reusability
│   ├── guides/                   FE how-tos
│   ├── backend/                  Backend decisions + guides + research
│   ├── research/                 Top-10 landscape + docs styles + naming + agent skills
│   ├── architecture/             System architecture
│   ├── team/                     Roles, multi-POV
│   └── governance/               Contributing · versioning (SemVer)
├── llms.txt                      ★ LLM/agent doc map (2026 standard)
│
├── scripts/                      Factory tooling (sync, etc.)
├── themes/                       Authoring notes (runtime themes in packages/css)
├── extensions/                   Optional product extensions (empty/README)
├── .github/workflows/            CI
└── .grok/skills/                 Agent skills (uds-*)
```

## Where to go

| Need | Path |
|------|------|
| First steps | [`docs/start/`](./start/) |
| Packages | `packages/*` |
| Try UI | `pnpm dev:vite` / `dev:next` / `dev:storybook` |
| Try API | `pnpm dev:api` |
| Agent rules | `AGENTS.md` + `agents/` |
| Backend | `docs/backend/README.md` |
| Research | `docs/research/README.md` |
| Consistency · phases · modules | `docs/research/top-consistency-phases-modules-2026.md` · playbook `docs/guides/consistency-phases-modules-playbook.md` |
| Naming · version · docs standards | `docs/research/top-naming-standardization-versioning-docs-2026.md` · playbook `docs/guides/naming-standardization-versioning-playbook.md` · `docs/governance/versioning.md` |
| Day one | `pnpm day1` · `docs/guides/DAY1.md` |
| Golden path | `docs/guides/golden-path-fullstack.md` |
| Glossary / FAQ | `docs/glossary.md` · `docs/faq.md` |
| Default C4 | `docs/architecture/c4-default-saas.md` |

## Not a second copy

Do **not** look for a nested “pull only this subfolder.”  
**The repository directory itself is the product.**
