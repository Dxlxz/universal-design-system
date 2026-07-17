# Top AI tools for builders (2026 research)

**Purpose:** Choose **human/agent tooling** around Full-Stack UDS — coding agents, knowledge apps (Obsidian), autonomous/self-hosted agents (Hermes, etc.) — without confusing them with **in-product AI** (Vercel AI SDK) or inventing dual sources of truth.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass:** **2026-07-17**

**Not this doc:** App runtime AI (models, RAG, AI SDK) → [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) · MCP servers → [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) · CLIs → [`top-cli-tools-2026.md`](./top-cli-tools-2026.md) · App import SDKs → [`top-sdks-libraries-2026.md`](./top-sdks-libraries-2026.md)

**UI note:** Anything that *ships* UI still follows UDS anti-slop + facade. Personal notes apps are **not** the design system.

Sources: 2026 coding-agent comparisons (Cursor, Claude Code, Copilot, Codex, Grok Build); Nous Research **Hermes Agent** (Feb 2026+); Obsidian/PKM AI plugin ecosystem; agent platform roundups.

---

## Three layers (don’t mix)

| Layer | Question | Examples | SSOT for product? |
|-------|----------|----------|-------------------|
| **A — Coding agents** | Who writes/edits the monorepo? | Cursor, Claude Code, Grok Build, Copilot, Codex | No — **repo docs** are SSOT |
| **B — Knowledge / PKM** | Where do *humans* keep notes/research? | **Obsidian**, Notion, Logseq | No — not `@uds/*` |
| **C — Autonomous agents** | Long-running personal/ops agents with memory | **Hermes Agent**, OpenClaw-class, custom MCP bots | No — not product backend |
| **D — In-product AI** | What users see in the app | AI SDK, chat, RAG | Yes — product code + UDS UI |

**Hard rule:** Hermes/Obsidian/Cursor **augment builders**. They do **not** replace `AGENTS.md`, tokens, or your API.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One primary coding agent host per human** | Cursor *and* Windsurf *and* Copilot *and* Claude all “primary” = chaos |
| **Repo SSOT wins** | Agent memory ≠ DESIGN.md / decisions |
| **Obsidian is personal**, not package source | Don’t publish design tokens from a vault only |
| **Hermes ≠ product architecture** | Self-hosted agent for *you*; users get product features via AI SDK |
| **Don’t dual agent frameworks in app** | LangChain + Hermes + custom graph for one chatbot = debt |
| **Secrets stay out of notes vaults synced publicly** | PKM leaks are real |
| **Anti-slop still applies** when agents write UI | [`ai-slop-anti-patterns-2026.md`](./ai-slop-anti-patterns-2026.md) |

---

## Top 10 AI tools (builder stack, 2026)

| # | Tool | Category | Best for | UDS stance |
|---|------|----------|----------|------------|
| **1** | **[Cursor](https://cursor.com)** | AI IDE | Daily multi-file edit, tab complete, agent mode | ⭐ **Default AI IDE** |
| **2** | **[Claude Code](https://claude.com/product/claude-code)** (Anthropic) | Terminal/agent coding | Deep multi-file refactors, codebase reasoning | ⭐ **Heavy agent pair** |
| **3** | **Grok Build** / xAI coding agents | Agent host | UDS-native sessions, tools, skills | ⭐ **Valid primary** (this environment) |
| **4** | **[GitHub Copilot](https://github.com/features/copilot)** | IDE complete + agent | Org standard, PR integration, entry value | ⭐ Enterprise default / complement |
| **5** | **OpenAI Codex** / CLI agents | Coding agent | Strong coding workflows, OpenAI shop | Strong alt |
| **6** | **[Obsidian](https://obsidian.md)** (+ AI plugins / Copilot-style addons) | Local PKM | Linked notes, second brain, offline vault | ⭐ **Personal knowledge** — not product SSOT |
| **7** | **[Hermes Agent](https://hermes-agent.nousresearch.com/)** (Nous Research, 2026) | Self-hosted autonomous agent | Persistent memory, skills growth, multi-channel (Telegram/Discord/CLI…) | ⭐ **Personal/ops agent** — not app core |
| **8** | **Cline / open VS Code agents** | Open IDE agent | OSS agent in existing VS Code | Good if IDE-locked to VS Code |
| **9** | **Windsurf / other AI IDEs** | AI IDE | Cursor-class competitors | Pick **one** IDE agent |
| **10** | **Notion AI** / **Reflect** / **Mem** | Cloud PKM + AI | Team wikis, lighter notes | Team docs OK; still not UDS tokens |

**Honorable:** Continue.dev, Aider, OpenCode, Gemini CLI, JetBrains AI / Junie, Cody, ChatGPT/Claude/Gemini apps (chat only), Perplexity (research), Mem0-class memory layers, OpenClaw-class agents (compare carefully to Hermes), n8n AI nodes (glue, see iPaaS), Promptfoo (evals — CLI doc).

---

## Deep dives: your examples

### Obsidian ⭐ personal knowledge

| | |
|--|--|
| **What** | Local-first markdown vault; graph links; huge plugin ecosystem; optional AI plugins (chat, embed, rewrite) |
| **Best for** | Research notes, decision journals, meeting notes, personal RFCs |
| **Not for** | Canonical design tokens, published packages, multi-dev SSOT |
| **UDS workflow** | Notes → promote to `docs/research/*` or `agents/decisions/*` when it becomes team law |
| **Risk** | Vault becomes shadow design system; AI plugin rewrites without PR |

**Do:** Use Obsidian for *thinking*.  
**Don’t:** “The real DESIGN.md is in my vault.”

### Hermes Agent ⭐ personal / ops autonomous agent

| | |
|--|--|
| **What** | Open-source (MIT) **self-hosted** agent by **Nous Research** (launched ~Feb 2026); persistent memory; auto skill creation; multi-surface (CLI, Telegram, Discord, Slack, etc.) |
| **Best for** | Always-on personal assistant, scheduled briefs, ops chores, research loops **on your infra** |
| **Not for** | Replacing product backend, multi-tenant SaaS agent for customers, UDS CI |
| **vs coding agents** | Cursor/Claude Code = **repo surgery**. Hermes = **long-lived operator** with memory |
| **vs in-product AI** | Hermes is for *builders/ops*. Users get features via **AI SDK** in the app |
| **Risk** | Unbounded tool access; secret sprawl; “agent owns prod” without review |

**UDS rule:** Hermes may **read** public docs and **open PRs**; it must not silently redefine tokens or ship UI slop without `AGENTS.md` + Decision blocks.

---

## Coding agents comparison

| Tool | Shape | Strength | Weakness | Pair with UDS |
|------|-------|----------|----------|---------------|
| **Cursor** | AI-native IDE | Fast daily edit | Can thrash without rules | Project rules → AGENTS.md |
| **Claude Code** | Terminal agent | Multi-file depth | Cost / oversight | Best for large refactors |
| **Grok Build** | Hosted agent env | Tools + skills | Host-specific | Follow UDS skills |
| **Copilot** | IDE + GitHub | Org rollout | Weaker multi-file than top agents | Fine as autocomplete layer |
| **Codex** | Agent | Coding focus | Ecosystem lock | OpenAI shops |
| **Cline** | VS Code OSS | Flexible models | Setup variance | When VS Code mandated |

**2026 practical combo (common):** Cursor *or* Copilot for daily flow + Claude Code / Grok for hard multi-file — **but one “merge owner” human**.

---

## Knowledge tools comparison

| Tool | Local-first | AI depth | Team | UDS role |
|------|-------------|----------|------|----------|
| **Obsidian** ⭐ | Yes | Plugins | Vault share / sync | Personal research |
| **Notion AI** | No | Strong product AI | ⭐ Teams | Product/wiki, not packages |
| **Logseq** | Yes | Growing | Smaller | Alt PKM |
| **Reflect / Mem** | Cloud | AI-native notes | Small teams | Personal/light |

---

## Autonomous agents (Hermes class)

| Tool | Host | Memory | Channels | UDS stance |
|------|------|--------|----------|------------|
| **Hermes Agent** ⭐ | Self-host / desktop | Persistent + skills | Multi (chat apps + CLI) | Personal/ops |
| **OpenClaw-class / peers** | Varies | Varies | Varies | Compare; don’t run five |
| **Custom MCP bot** | Your server | DIY | Slack/Discord | Thin ops bots |
| **LangGraph/Crew swarms** | In app process | Framework | App | ⚠️ Product only if *product is agents* |

**Don’t:** Run Hermes *as* the production checkout agent.  
**Do:** Use Hermes to draft reports; ship user-facing AI with AI SDK + evals.

---

## Decision tree

```text
What are you doing?
  → Editing UDS / app code?
       Cursor ⭐ or Grok Build ⭐ or Claude Code ⭐ (one primary)
       + always AGENTS.md + Decision blocks
  → Personal research / notes?
       Obsidian ⭐ → promote to docs/ when team-facing
  → Always-on personal automation (inbox, briefs, multi-chat)?
       Hermes Agent ⭐ self-host — least privilege tools
  → AI feature inside the product for users?
       Vercel AI SDK + top-ai-llm ⭐ — not Hermes, not Obsidian
  → Connecting SaaS without code?
       iPaaS edge only (top-ipaas) — not agent OS for core path
```

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| Five coding agents all “primary” | One host + optional specialist |
| DESIGN.md only in Obsidian | Repo `docs/` + PR |
| Hermes with prod DB write + root SSH | Read-only + PR workflow |
| LangChain + Hermes + AI SDK for one chat | One orchestration path |
| Agent-generated purple UI | UDS facade + anti-slop |
| Notion as design-token source | `@uds/tokens` |

---

## Decision block examples

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Cursor for daily edit + Claude Code for multi-package refactors; SSOT remains AGENTS.md |
| **Domain** | DX · Stack |
| **Why** | Common 2026 pair; human owns merge |
| **Rejected** | Windsurf + Copilot + Cursor all primary |
| **Source** | docs/research/top-ai-tools-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Obsidian for research notes; promote RFCs into docs/research via PR |
| **Rejected** | Vault as only design system |
| **Source** | docs/research/top-ai-tools-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Hermes Agent for personal ops on self-host; product AI via AI SDK |
| **Rejected** | Hermes as multi-tenant product runtime |
| **Source** | docs/research/top-ai-tools-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Point every coding agent at `AGENTS.md` + decisions | Let agent invent radius/status |
| Use Obsidian → export to docs | Dual SSOT |
| Hermes with scoped secrets | God-mode prod access |
| One AI SDK path in app | Hermes calling Stripe for customers |

---

## Related

| Doc | Role |
|-----|------|
| [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) | In-product models/SDK |
| [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) | Tools agents call |
| [`top-cli-tools-2026.md`](./top-cli-tools-2026.md) | Terminal toolchain |
| [`docs/team/agent-vs-human.md`](../team/agent-vs-human.md) | What agents may decide |
| [`ai-slop-anti-patterns-2026.md`](./ai-slop-anti-patterns-2026.md) | When agents write UI |

**Last research pass:** 2026-07-17 — builder AI tools (Obsidian, Hermes Agent, coding agents).
