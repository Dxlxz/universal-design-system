# Top agent skills, hooks, goals & learning loops (2026 research)

**Purpose:** Define how **coding agents** should use **skills**, **hooks**, **goals**, **loops**, and **recursive/self-improving** patterns with Full-Stack UDS — without turning the product into an unbounded agent OS.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass:** 2026-07-17

**Companions:** [`top-documentation-styles-2026.md`](./top-documentation-styles-2026.md) · [`top-ai-tools-2026.md`](./top-ai-tools-2026.md) · [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) · [`../team/agent-vs-human.md`](../team/agent-vs-human.md) · [`.grok/skills/`](../../.grok/skills/)

Sources: AGENTS.md ecosystem; SKILL.md skill packs (Claude/Cursor/Grok-class); MCP tool hooks; goal-driven agent patterns; Hermes-style skill growth (personal agents); eval/loop practice 2026.

---

## Vocabulary (use precisely)

| Term | Meaning | UDS use |
|------|---------|---------|
| **Skill** | Named procedure file (`SKILL.md`) triggered by description | `.grok/skills/uds-*` |
| **Hook** | Trigger before/after an event (tool call, PR, save, session start) | Lint/verify gates; optional pre-commit |
| **Goal** | Explicit outcome the agent optimizes for | User task + “verify green” |
| **Loop** | Observe → act → check → repeat until goal or stop | Implement → typecheck → fix |
| **Recursive learning** | Agent writes reusable skills/notes from outcomes | **Personal** agents (Hermes); **not** silent rewrite of UDS SSOT |
| **Memory** | State across turns/sessions | Session transcript; optional skill growth |
| **Tool** | MCP / host function (read_file, shell, …) | Prefer few high-value tools |
| **Policy** | Always / ask / never | RULES + BANNED + agent-vs-human |

---

## Hard rules (UDS)

| Rule | Why |
|------|-----|
| **SSOT > agent memory** | Tokens/rules live in repo, not only chat memory |
| **Skills propose; humans merge** | Recursive skill creation must PR into `.grok/skills` or docs |
| **Goals must be verifiable** | “Make it nice” fails; “verify + empty states” works |
| **Bounded loops** | Max iterations; stop on verify green or ask user |
| **Hooks enforce, don’t invent** | Hook runs `pnpm verify` — doesn’t redesign radius |
| **Product AI ≠ coding agent** | User-facing features use AI SDK; coding uses AGENTS/skills |
| **No unbounded prod access** | Recursive agents don’t get root + prod DB by default |

---

## Top patterns (ranked for UDS)

| # | Pattern | What it is | UDS stance |
|---|---------|------------|------------|
| **1** | **Goal-driven task** | Clear done criteria + verify command | ⭐ Default every task |
| **2** | **SKILL.md pack** | Triggered playbook (bootstrap, UI screen, decide) | ⭐ Required set |
| **3** | **AGENTS.md policy** | Global always/ask/never | ⭐ Required |
| **4** | **Verify loop** | edit → typecheck/test → fix | ⭐ Default coding loop |
| **5** | **MCP tools** | Structured tool calls | ⭐ Few servers |
| **6** | **Decision block** | Explicit pick before multi-option work | ⭐ Required for stack/UI |
| **7** | **Hook: pre-merge / pre-verify** | CI or local gate | ⭐ CI verify |
| **8** | **Plan then execute** | Short plan → implement (no endless replan) | ⭐ Complex tasks |
| **9** | **Subagent / parallel workers** | Split research vs code | Optional; orchestrator owns merge |
| **10** | **Recursive skill growth** (Hermes-class) | Auto-write skills from success | ⚠️ Personal/ops only; PR to share |

---

## SKILL.md (anatomy)

```markdown
---
name: uds-example
description: >
  When to load this skill (triggers). Be specific.
---

# Title
## Steps
## Commands
## Do / Don’t
## Links to SSOT (AGENTS, decisions, packages)
## Done when
```

| Do | Don’t |
|----|--------|
| Point to CHEATSHEET / RULES | Duplicate entire design system in the skill |
| Short steps | 2,000-line skill |
| Clear triggers in `description` | Vague “helps with UI” |
| Done criteria | Open-ended “improve forever” |

### UDS skills (current)

| Skill | Trigger |
|-------|---------|
| `uds-bootstrap` | New/existing app onto UDS |
| `uds-ui-screen` | New screen / page |
| `uds-decide` | Stack/UI choice |
| `uds-design-ssot` | Token/radius/facade drift |

**Shipped:** `uds-api` (backend routes / AppError) · `uds-verify` (gate loop) under `.grok/skills/`.

---

## Hooks (types)

| Hook | When | Example |
|------|------|---------|
| **Session start** | Agent opens repo | Read AGENTS.md + STRUCTURE |
| **Pre-tool** | Before shell/write | Block `rm -rf`, force path allowlist |
| **Post-edit** | After file change | Optional format |
| **Pre-commit / CI** | Before merge | `pnpm run verify` ⭐ |
| **Post-task** | Goal claimed done | Run tests; if fail, continue loop |
| **Escalation** | Policy hit | Ask human (legal, dual kit, publish) |

**UDS default hooks:** CI verify; agent self-check PR checklist; no auto-publish.

---

## Goals (how to write them)

| Bad goal | Good goal |
|----------|-----------|
| “Improve the dashboard” | “Add empty+error states to Orders table; `pnpm --filter app test` green” |
| “Make it pretty” | “Use `@uds/react` Button/Card; no raw hex; pass banned-patterns check” |
| “Add auth” | “Session cookie auth per backend guide; login form UDS; 401 maps to UI” |

**Goal template:**

```text
Outcome: …
Constraints: UDS facade only; no dual kit
Verify: pnpm run verify  OR  specific tests
Stop: verify green OR blocked (ask user)
```

---

## Loops (coding)

### ⭐ Default implement loop

```text
1. Read AGENTS + relevant skill
2. Plan (short)
3. Implement smallest change
4. Run verify/typecheck/test
5. If fail → fix (max N iterations)
6. Emit Decision if stack choice
7. Stop when green or escalate
```

### Research loop

```text
1. Open docs/research index or topic
2. Prefer ⭐
3. Decision block
4. Implement via guide
```

### Forbidden loops

| Loop | Why ban |
|------|---------|
| Rewrite architecture every turn | Context thrash |
| “Improve” without verify | Infinite polish |
| Auto-commit recursive skill to main | No review |
| Multi-agent debate with no owner | No merge authority |

---

## Recursive learning (careful)

| Context | OK? | How |
|---------|-----|-----|
| **Hermes / personal agent** | Yes | Local skill growth, memory |
| **Coding agent in UDS product** | Only via PR | Propose skill/doc → human merges |
| **Silent rewrite of tokens/rules** | **Never** | SSOT is git |

**Pattern:** Agent finishes task → offers “Save as skill?” → human accepts → file under `.grok/skills/` or `docs/`.

---

## Comparison: agent OS vs UDS product

| | Coding agent (Cursor/Claude/Grok) | Hermes-class recursive agent | In-product AI (AI SDK) |
|--|-----------------------------------|------------------------------|-------------------------|
| **Goal** | Change this repo | Ongoing personal/ops | User feature |
| **Skills** | SKILL.md packs | Auto-growing skills | App prompts/tools |
| **SSOT** | AGENTS + packages | User prefs + memory | Product DB + policies |
| **Loop** | Verify-bounded | Schedule + memory | Request/stream |
| **UDS role** | Must obey facade/bans | Must not become dual DS | UI states streaming |

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| 30 skills overlapping | Few sharp skills |
| Goal without verify | Goal + command |
| Hook that auto-pushes | Hook that verifies |
| Recursive learning overwrites DESIGN.md | PR-only |
| Agent ignores CHEATSHEET | Force decision protocol |
| Loop with no max iterations | Cap + escalate |

---

## Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Goal + verify loop; uds-* SKILL.md; AGENTS policy; recursive skills only via PR |
| **Domain** | DX · Stack |
| **Why** | AI-readable, human-controlled, no SSOT drift |
| **Rejected** | Unbounded Hermes on prod; skill soup; no-verify polish loops |
| **Source** | docs/research/top-agent-skills-hooks-loops-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Write goals with verify | Vague “make better” |
| Keep skills short + linked | Embed entire research |
| Use hooks for quality gates | Hooks that invent design |
| Bounded implement loops | Infinite refactor |
| Promote learning via PR | Silent recursive SSOT edits |

**Related:** [`.grok/skills/`](../../.grok/skills/) · [`top-documentation-styles-2026.md`](./top-documentation-styles-2026.md)

**Last research pass:** 2026-07-17
