# Universal Design System — master index

**This repository is one folder.** Everything is inside.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

---

## 1. Start

| Doc | Purpose |
|-----|---------|
| [../README.md](../README.md) | Door for humans |
| [../AGENTS.md](../AGENTS.md) | Door for coding agents |
| [../llms.txt](../llms.txt) | Door for LLM crawlers / doc MCP |
| [STRUCTURE.md](./STRUCTURE.md) | Full tree map |
| [glossary.md](./glossary.md) | Vocabulary SSOT |
| [faq.md](./faq.md) | FAQ |
| [start/README.md](./start/README.md) | Install · greenfield · brownfield |
| [guides/consume-overview.md](./guides/consume-overview.md) | **Reference vs packages vs demos** (tables + mermaid) |
| [guides/consumer-profiles.md](./guides/consumer-profiles.md) | **Custom · specialized · COTS/vendor · hybrid** application ownership and integration boundaries |
| [guides/DAY1.md](./guides/DAY1.md) | **Optional demos** — `pnpm day1` |
| [guides/golden-path-fullstack.md](./guides/golden-path-fullstack.md) | **Prove full-stack in one sitting** |
| [design/how-it-works.md](./design/how-it-works.md) | Package pipeline mermaid |
| [architecture/system-design.md](./architecture/system-design.md) | **Product system-design dossier** — constraints, quality goals, boundaries, recovery, operations, ownership |
| [architecture/c4-default-saas.md](./architecture/c4-default-saas.md) | Product C4 (UDS as dependency) |

---

## 2. Runtime (`packages/`)

| Package | Role |
|---------|------|
| `@uds/tokens` | OKLCH variables SSOT |
| `@uds/css` | Foundation, themes, `.uds-*` |
| `@uds/tailwind` | TW v4 bridge |
| `@uds/react` | React facade |
| `@uds/cli` | init / check |
| `@uds/validation` | Zod + AppError |
| `@uds/eslint-config` / `@uds/tsconfig` | Shared tooling |

---

## 3. Apps (`apps/`)

| App | Command |
|-----|---------|
| playground-vite | `pnpm dev:vite` |
| playground-next | `pnpm dev:next` |
| playground-html | `pnpm dev:html` |
| storybook | `pnpm dev:storybook` |
| api | `pnpm dev:api` |
| worker | `pnpm dev:worker` |

---

## 4. Agent contract (`agents/`)

| Path | Role |
|------|------|
| RULES.md | Hard rules |
| BANNED-PATTERNS.md | Anti-slop |
| CONFLICT-ORDER.md | Priority |
| decisions/CHEATSHEET.md | ⭐ defaults |
| decisions/* | Domain tables |
| PR-CHECKLIST-UI.md | UI PR |
| COMPONENT-INVENTORY.md | Components |

Skills: [`.grok/skills/`](../.grok/skills/) — see research on skills/hooks/loops.

---

## 5. Documentation (`docs/`)

| Path | Role |
|------|------|
| [start/](./start/) | First steps |
| [design/](./design/) | Visual SSOT, anti-slop, a11y, **[consistency](./design/consistency.md)**, **[reusability](./design/reusability.md)** |
| [guides/](./guides/) | FE how-tos |
| [backend/](./backend/) | Backend decisions + guides |
| [research/](./research/) | Top-* landscape |
| [architecture/](./architecture/) | System architecture |
| [team/](./team/) | Multi-POV, RACI |
| [governance/](./governance/) | Contributing, versioning |

### Critical 2026 meta-research

| Doc | Topic |
|-----|--------|
| [research/top-documentation-styles-2026.md](./research/top-documentation-styles-2026.md) | **AGENTS.md, llms.txt, Diátaxis** — AI + human readable |
| [research/top-agent-skills-hooks-loops-2026.md](./research/top-agent-skills-hooks-loops-2026.md) | **SKILL.md, hooks, goals, loops, recursive learning** |
| [research/full-stack-design-system-2026.md](./research/full-stack-design-system-2026.md) | Full-stack UDS |
| [research/ai-slop-anti-patterns-2026.md](./research/ai-slop-anti-patterns-2026.md) | Anti-slop |
| [research/top-consistency-phases-modules-2026.md](./research/top-consistency-phases-modules-2026.md) | **Consistency · phases · modules · submodules** |
| [guides/consistency-phases-modules-playbook.md](./guides/consistency-phases-modules-playbook.md) | Playbook checklists for the above |
| [research/top-naming-standardization-versioning-docs-2026.md](./research/top-naming-standardization-versioning-docs-2026.md) | **Naming · standardization · normalization · versioning · docs** |
| [guides/naming-standardization-versioning-playbook.md](./guides/naming-standardization-versioning-playbook.md) | Naming/versioning/docs checklists |
| [governance/versioning.md](./governance/versioning.md) | Package SemVer SSOT |
| [design/consistency.md](./design/consistency.md) | **Pressed consistency** |
| [design/reusability.md](./design/reusability.md) | **Pressed reusability** |
| [research/top-frontend-laws-rules-books-2026.md](./research/top-frontend-laws-rules-books-2026.md) | **HCI laws · WCAG · ADA/EAA · books/PDFs** |
| [../agents/LAWS-CHEATCARD.md](../agents/LAWS-CHEATCARD.md) | **Agent one-screen** Fitts · Hick · Jakob · Nielsen · WCAG |

Full research catalog: [research/README.md](./research/README.md).

---

## 6. Backend (`docs/backend/`)

| Path | Role |
|------|------|
| README.md | Backend index |
| decisions/ | CHEATSHEET + backend.md |
| guides/ | ~55 how-tos |
| research/ | Patterns (API, data, jobs…) |
| tips-and-tricks.md | Backend tips |
| version-matrix-2026.md | Pins |

---

## 7. Governance

| Doc | Role |
|-----|------|
| [governance/contributing.md](./governance/contributing.md) | Contribute + PR shape |
| [../CONTRIBUTING.md](../CONTRIBUTING.md) | Root contribute pointer |
| [../SECURITY.md](../SECURITY.md) | Security reporting |
| [governance/versioning.md](./governance/versioning.md) | SemVer + Changesets SSOT |
| [governance/documentation-standards.md](./governance/documentation-standards.md) | **Public and product documentation quality policy** |
| [guides/release-dry-run.md](./guides/release-dry-run.md) | Changeset dry-run |
| [governance/component-roadmap-0.2.md](./governance/component-roadmap-0.2.md) | 0.2 component plan |
| [guides/naming-standardization-versioning-playbook.md](./guides/naming-standardization-versioning-playbook.md) | Naming · normalize · docs placement |
| [research/top-naming-standardization-versioning-docs-2026.md](./research/top-naming-standardization-versioning-docs-2026.md) | Research map |
| [architecture/c4-default-saas.md](./architecture/c4-default-saas.md) | Default SaaS C4 diagrams |

---

## 8. How agents should navigate

```text
AGENTS.md
  → CHEATSHEET (⭐)
  → skill if matches (uds-bootstrap / ui-screen / decide / design-ssot / verify / api)
  → golden-path-fullstack (prove slice) or docs/start
  → LAWS-CHEATCARD for UI · PR-CHECKLIST-FULLSTACK for API
  → guides / backend/guides
  → research only if choosing landscape
  → uds-verify / pnpm run verify until green
```

See: [top-agent-skills-hooks-loops-2026.md](./research/top-agent-skills-hooks-loops-2026.md) · [golden path](./guides/golden-path-fullstack.md) · [glossary](./glossary.md).
