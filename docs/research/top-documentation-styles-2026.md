# Top documentation styles & frameworks (2026) — AI-readable + human-readable

**Purpose:** Choose how UDS (and product) docs are **structured, named, and indexed** so **coding agents** and **humans** both find truth fast — without marketing fluff or 500-page walls.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass:** 2026-07-17  
**Critical for:** Full-Stack UDS as **one pullable folder** with everything inside.

**Also see:** naming · files · standardize/normalize · SemVer — [`top-naming-standardization-versioning-docs-2026.md`](./top-naming-standardization-versioning-docs-2026.md) · playbook [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md).

Sources: [AGENTS.md](https://agents.md/) open format; [llms.txt](https://llmstxt.org/) conventions (Mintlify/Fern/Stripe-class); GitHub analysis of 2,500+ agent configs; Diátaxis; OpenAPI; ADR/RFC practice; agent-spec guidance 2026.

---

## Dual audience (always design for both)

| Reader | Needs | Hates |
|--------|--------|--------|
| **Human** | Skim, progressive disclosure, examples, why | Walls of text, no TOC, buried defaults |
| **AI agent** | Stable paths, tables, ⭐ defaults, commands, bans, short context | Marketing, ambiguity, “see elsewhere” without links, stale llms.txt |

**Rule:** One SSOT. Two *views* (README for humans, AGENTS/llms for agents) — not two truths.

---

## Hard rules (UDS docs)

| Rule | Why |
|------|-----|
| **One folder = whole UDS** | No second kit to copy; map in `docs/STRUCTURE.md` |
| **Stable entry files** | `README.md`, `AGENTS.md`, `docs/start/*`, `llms.txt` |
| **Tables + ⭐ defaults** | Agents pick; humans scan |
| **Decision blocks for choices** | Auditable, not option spam |
| **Commands copy-pasteable** | Setup must work |
| **Bans explicit** | Three-tier: always / ask / never |
| **Link depth, don’t dump** | Index → topic file; don’t paste 100 research files into AGENTS |
| **Stale docs = broken agents** | Treat AGENTS/llms like API — update on break |

---

## Top 10 documentation *styles / frameworks* (2026)

| # | Style / framework | Best for | AI score | Human score | UDS stance |
|---|-------------------|----------|----------|-------------|------------|
| **1** | **[AGENTS.md](https://agents.md/)** (repo root) | Coding agents: setup, style, bans, commands | ⭐⭐⭐ | ⭐⭐ | ⭐ **Required** |
| **2** | **[llms.txt](https://llmstxt.org/) + llms-full.txt** | Site/repo map for LLMs; curated links + summaries | ⭐⭐⭐ | ⭐ | ⭐ **Required at root** |
| **3** | **Cheatsheet + Decision tables** | Fast picks (UDS CHEATSHEET, ⭐ rows) | ⭐⭐⭐ | ⭐⭐⭐ | ⭐ **Required** |
| **4** | **Diátaxis** (Tutorials / How-to / Reference / Explanation) | Split “learn” vs “do” vs “lookup” vs “why” | ⭐⭐ | ⭐⭐⭐ | ⭐ Organize `docs/` |
| **5** | **OpenAPI / typed contracts** | Public APIs; machine + human | ⭐⭐⭐ | ⭐⭐ | ⭐ Public APIs |
| **6** | **ADR / RFC** (Architecture Decision Records) | Long-lived choices with context | ⭐⭐ | ⭐⭐⭐ | ⭐ Architecture |
| **7** | **Playbook / runbook** (must / avoid / tips) | Ops + API playbooks | ⭐⭐⭐ | ⭐⭐⭐ | ⭐ Backend guides |
| **8** | **SKILL.md skills** (agent capabilities) | Focused agent procedures | ⭐⭐⭐ | ⭐⭐ | ⭐ `.grok/skills` |
| **9** | **Storybook / live examples** | Component truth for humans + some agents | ⭐⭐ | ⭐⭐⭐ | ⭐ `@uds/react` |
| **10** | **Narrative wiki / long Notion** | Soft knowledge | ⭐ | ⭐⭐ | ⚠️ Not SSOT for code |

**Honorable:** Mintlify/Docusaurus sites, READMEs (human), CONTRIBUTING.md, CODEOWNERS, mermaid/C4 diagrams, “spec.md” feature specs, prompt libraries (team-only).

---

## What each entry file should contain

### README.md (humans first)

| Include | Skip |
|---------|------|
| What this folder is | Full research catalog |
| 60s map + commands | Marketing slogans |
| Link to start / AGENTS / STRUCTURE | Duplicate entire AGENTS |

### AGENTS.md (agents first)

From 2,500+ repo analysis patterns:

1. Setup commands  
2. Code/style rules  
3. Boundaries (always / ask / never)  
4. Project map (where truth lives)  
5. Test / verify commands  
6. PR expectations  

### llms.txt

```markdown
# Universal Design System
> One folder: packages, agents, docs, apps. Full-stack design system.

## Start
- [docs/start/README.md](docs/start/README.md): greenfield / brownfield / install
- [AGENTS.md](AGENTS.md): coding agent contract
- [docs/STRUCTURE.md](docs/STRUCTURE.md): full map

## Runtime
- [packages/](packages/): @uds/tokens css tailwind react

## Decisions
- [agents/decisions/CHEATSHEET.md](agents/decisions/CHEATSHEET.md)
```

### SKILL.md (per skill)

| Section | Content |
|---------|---------|
| Frontmatter | `name`, `description` (when to trigger) |
| Body | Steps, commands, Do/Don’t, links to SSOT |
| Exit | How to know done |

---

## Diátaxis mapping for UDS `docs/`

| Diátaxis type | UDS location |
|---------------|--------------|
| **Tutorials** (learn by doing) | `docs/start/*`, playgrounds |
| **How-to** (goals) | `docs/guides/*`, `docs/backend/guides/*` |
| **Reference** | package APIs, COMPONENT-INVENTORY, OpenAPI |
| **Explanation** | DESIGN.md, research top-*, architecture |

---

## Ranking: best combo for UDS (⭐)

```text
1. README (human door)
2. AGENTS.md (agent door)
3. llms.txt (agent index)
4. docs/STRUCTURE.md (map)
5. docs/start/* (install / green / brown)
6. agents/decisions/CHEATSHEET (defaults)
7. BANNED-PATTERNS + RULES (rails)
8. guides + backend guides (how-to)
9. research/* (evidence, on demand)
10. Storybook + apps (living truth)
```

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| 40 equal “top 10” links in AGENTS | Cheatsheet + link to research index |
| Docs only in Notion/Obsidian | Repo SSOT |
| Marketing homepage as agent context | llms.txt technical map |
| Duplicate rules in 12 files with drift | One SSOT + sync |
| No “never do X” | Explicit bans |
| HTML-only docs for agents | Markdown + stable paths |

---

## Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | AGENTS.md + llms.txt + Diátaxis docs/ + CHEATSHEET + playbooks |
| **Domain** | DX · Content |
| **Why** | Best 2026 AI+human readability; matches open standards |
| **Rejected** | Notion-only SSOT; dumping full research into AGENTS |
| **Source** | docs/research/top-documentation-styles-2026.md |
```

**Related:** [`top-ai-tools-2026.md`](./top-ai-tools-2026.md) · [`top-agent-skills-hooks-loops-2026.md`](./top-agent-skills-hooks-loops-2026.md) · [`docs/STRUCTURE.md`](../STRUCTURE.md)

**Last research pass:** 2026-07-17
