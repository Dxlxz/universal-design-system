# Top MCP servers for coding / product agents (2026 research)

**Purpose:** Choose a **small, safe set** of Model Context Protocol (MCP) servers so coding agents can read repos, docs, browsers, and ops signals — without turning the agent into a production write path.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** MCP servers used by coding/product agents (Cursor, Claude Code, Grok tools, VS Code agents, CI agents). Not product runtime APIs.  
**Companions:** [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) · [`top-cli-tools-2026.md`](./top-cli-tools-2026.md) · [`top-sdks-libraries-2026.md`](./top-sdks-libraries-2026.md) · [`ai-slop-anti-patterns-2026.md`](./ai-slop-anti-patterns-2026.md)

Sources: Anthropic MCP spec & registry patterns 2025–2026, Cursor/Claude Code MCP guides, community server catalogs (GitHub, Playwright, Postgres, Figma Dev Mode, Brave/Exa search, Firecrawl, Context7), security write-ups on agent tool over-permissioning.

---

## Core principle (read this first)

| Preference | Why |
|------------|-----|
| **Few MCPs, high signal** | Every server multiplies prompt noise, token cost, and blast radius |
| **Read-first by default** | Write/delete/deploy tools need explicit enable + human gates |
| **UDS docs stay SSOT** | MCP docs/search must not override `docs/design/*`, `agents/decisions/*`, or runtime tokens |
| **Host tools vs MCP** | Prefer the host’s built-in tools (read/edit/grep/shell) for local work; MCP for *external* systems |
| **No prod write path** | Agents do not mutate production DBs, billing, or customer data via MCP |

**Anti-pattern:** Install 20 MCP servers “for completeness,” including prod Postgres write + Slack post + K8s apply. That is hidden debt and a security incident waiting.

---

## How MCP fits vs host agent tools

| Layer | What it is | Use for | Don’t use for |
|-------|------------|---------|----------------|
| **Host agent tools** | Built into the IDE/agent (Grok, Cursor, Claude Code, etc.): `read_file`, `grep`, `run_terminal`, edits | Local repo, monorepo UDS work, tests, `pnpm` | Remote SaaS APIs that need long-lived OAuth |
| **MCP servers** | Standard protocol process that exposes *tools/resources* to any MCP-capable client | GitHub issues/PRs, browser automation, live docs, design files, issue trackers | Replacing UDS SSOT or inventing API shapes from hallucinations |
| **CLI in shell** | `gh`, `docker`, `pnpm`, `kubectl` via host terminal | Scripted ops the team already trusts | Duplicating the same capability as an MCP *and* a CLI without need |
| **App SDKs** | Product code imports (`ai`, `stripe`, `@uds/react`) | Runtime product behavior | Agent-time research |

```text
User task
  → Host tools first (repo is on disk)
  → MCP only when the host can’t reach the system (GitHub API, Figma, live site, remote docs)
  → Product code uses SDKs (not MCP) at runtime
```

| Host (examples) | Built-in strength | Typical MCP add-ons |
|-----------------|-------------------|---------------------|
| **Cursor / Claude Code / similar** | File edit, terminal, codebase index | GitHub, browser, docs, design, tracker |
| **Grok Build / chat agents** | Search, browse, shell, image tools | Same pattern when MCP is wired |
| **CI agents** | Scripted shell only | Prefer CLIs + secrets; MCP rare in CI |

**Rule:** If the agent already has filesystem + shell on the monorepo, **do not** add a Filesystem MCP that re-exposes the same tree with weaker controls.

---

## Top 10 MCP servers (2026)

| # | Server / class | Role | Best for | Stance |
|---|----------------|------|----------|--------|
| **1** | **[GitHub](https://github.com/github/github-mcp-server)** (official / community) | Issues, PRs, code search, Actions status | Repo ops from the agent | ⭐ Default remote code host |
| **2** | **Filesystem / host tools** | Read/write local files | Only when host lacks native FS tools | ⭐ Prefer **host** tools; MCP only if needed |
| **3** | **[Playwright](https://github.com/microsoft/playwright-mcp)** MCP | Browser automation, screenshots, a11y probes | Visual QA, flow repro, smoke | ⭐ Browser default |
| **4** | **Context7 / docs MCPs** | Versioned library docs into context | Stop hallucinated APIs for deps | ⭐ Docs grounding |
| **5** | **Firecrawl / scrape MCPs** | Site → markdown/structured extract | Competitive research, public docs dump | ⭐ Scrape when browse isn’t enough |
| **6** | **Brave / Exa / web search MCPs** | Fresh web search with citations | Landscape checks, CVE notes | ⭐ Search (pick **one**) |
| **7** | **Figma Dev Mode MCP** | Nodes, tokens, layout specs from design | Design → code handoff | ⭐ When Figma is SSOT for mockups |
| **8** | **Postgres / Supabase MCP** | Schema inspect, **read** queries | Debug local/dev data shapes | ⚠️ **Caution** — no prod write |
| **9** | **Sentry MCP** | Issues, stack traces, releases | Prod error triage from agent | ⭐ Observability read |
| **10** | **[E2B](https://e2b.dev) / sandbox MCP** | Isolated code execution | Untrusted generated code runs | ⭐ Safe eval sandbox |

**Honorable:**

| Server | Role | Stance |
|--------|------|--------|
| **Slack** | Channel history, post messages | Team comms; **post** only with policy |
| **Linear** (or Jira) | Issues, cycles, project status | Product tracker ⭐ if you use Linear |
| **Kubernetes** | Cluster inspect / apply | ⚠️ Ops experts only; never default write |
| **Notion / Confluence** | Internal wiki | When wiki is real SSOT for product prose |
| **Stripe** (read) | Customers, disputes (careful PII) | Billing debug; never casual write |
| **Memory / knowledge graph** MCPs | Long-term agent memory | Optional; easy to rot — prefer repo docs |
| **Docker** MCP | Container inspect | Prefer Compose CLI for most teams |

---

## Comparison matrix

| Server | Signal for coding | Blast radius | Prod risk | Token cost | UDS fit |
|--------|-------------------|--------------|-----------|------------|---------|
| **GitHub** | High (PR/issue) | Med (repo write) | Med if write enabled | Med | ⭐ Issues/PRs align with GHA |
| **Host filesystem** | Highest (local) | High if write | N/A (local) | Low | ⭐ Daily UDS work |
| **Playwright** | High (real UI) | Med (nav/forms) | Low if staging only | High | ⭐ Visual + a11y checks |
| **Context7 / docs** | High (API truth) | Low | Low | Med | ⭐ Fights hallucinated APIs |
| **Firecrawl** | Med–High | Low–Med (ToS) | Low | High | Research, not SSOT |
| **Brave/Exa search** | Med | Low | Low | Med | Landscape only |
| **Figma Dev Mode** | High (design) | Low–Med | Low | Med | Tokens still from `@uds/tokens` |
| **Postgres/Supabase** | High (schema) | **Very high** | **Critical** if prod write | Med | Dev/read replicas only |
| **Sentry** | High (bugs) | Low (read) | Low if read-only | Med | Pair with UDS error UX |
| **E2B sandbox** | High (run code) | Contained | Low | Med | Safer than host shell for untrusted code |
| **Slack** | Med | High (exfil/post) | Med | Med | Human gate for posts |
| **Linear** | High (work) | Med | Low | Med | Good product loop |
| **K8s** | High (ops) | **Critical** | **Critical** | Med | Break-glass only |

---

## Deep dives (short)

### 1. GitHub ⭐

| | |
|--|--|
| **Pros** | PR review context, issue triage, CI status without leaving the agent |
| **Cons** | Over-broad PATs; write scopes can open malicious PR edits |
| **Configure** | Least privilege: `contents:read` + `pull_requests` + `issues` as needed |
| **UDS** | Prefer PRs that run `pnpm run verify`; agent should not skip CI |

### 2. Filesystem / host tools ⭐

| | |
|--|--|
| **Pros** | Native monorepo edits; respects workspace boundaries |
| **Cons** | MCP FS can bypass IDE ignore rules if misconfigured |
| **Choose when** | Host already has tools → **don’t** add MCP FS |
| **Choose MCP when** | Remote agent with no workspace mount |

### 3. Playwright ⭐

| | |
|--|--|
| **Pros** | Real browser; screenshots; form flows; a11y snapshots |
| **Cons** | Slow/noisy; can click destructive UI on prod URLs |
| **Hard rule** | Default base URL = **local or preview**, never prod admin |
| **Pair with** | `top-testing-2026`, `top-visual-qa-2026`, UDS empty/error states |

### 4. Context7 / docs grounding ⭐

| | |
|--|--|
| **Pros** | Pulls **versioned** docs for libraries you actually use |
| **Cons** | Not a substitute for **this repo’s** UDS docs |
| **Rule** | External docs for *third-party* APIs; `docs/design/*` + `agents/*` for UDS |

### 5. Firecrawl / scrape

| | |
|--|--|
| **Pros** | Clean markdown from messy sites; good for research digests |
| **Cons** | ToS/rate limits; stale caches; not authorized private data |
| **Don’t** | Scrape paid docs you shouldn’t access; don’t treat scrape as legal SSOT |

### 6. Brave / Exa search ⭐ (one)

| | |
|--|--|
| **Pros** | Fresh results; better than frozen model knowledge for versions |
| **Cons** | SEO spam; conflicting “best of 2026” listicles |
| **Rule** | **One** search MCP — not Brave + Exa + Serp + Tavily |

### 7. Figma Dev Mode

| | |
|--|--|
| **Pros** | Inspect spacing, components, variables from design |
| **Cons** | Design file ≠ token SSOT; agents may hardcode hex from Figma |
| **UDS rule** | Map Figma → **semantic tokens** / theme packs; never raw hex in features |

### 8. Postgres / Supabase ⚠️

| | |
|--|--|
| **Pros** | Schema discovery, explain plans, fixture checks |
| **Cons** | One bad `DELETE` or migration = outage |
| **Default** | Local Docker Postgres or **read replica** / branch DB |
| **Forbidden by default** | Production write credentials in agent MCP config |

### 9. Sentry ⭐

| | |
|--|--|
| **Pros** | Real stack traces, release health, user impact |
| **Cons** | PII in events; over-broad org tokens |
| **Pair with** | Product UI: icon + label + next action (never only Sentry link) |

### 10. E2B / sandbox ⭐

| | |
|--|--|
| **Pros** | Run generated code away from the developer machine |
| **Cons** | Cost; network egress policy still required |
| **Use when** | Evaluating untrusted snippets, agent-written scripts |
| **Prefer host shell when** | Trusted monorepo `pnpm test` / `verify` |

---

## Recommended MCP kits (UDS teams)

| Persona | Enable | Disable / avoid |
|---------|--------|-----------------|
| **Day-to-day FE/UDS agent** | Host FS tools, GitHub (read+PR), Context7/docs, one search | Prod DB, K8s apply, Slack post |
| **Full-stack product agent** | Above + Sentry read, Linear, Playwright → staging | Prod Supabase service role |
| **Design handoff** | Figma Dev Mode + host tools + docs | Scraping Figma via Firecrawl instead of MCP |
| **Ops / SRE break-glass** | K8s **read**, Sentry, GitHub Actions | Always-on cluster apply in every session |
| **AI feature builder** | Docs + E2B + search; product uses **AI SDK** not MCP | LangChain “agent OS” *and* 15 MCPs |

**Baseline kit (most UDS work):**

```text
Host tools (required)
+ GitHub (read/PR)
+ Context7 or equivalent docs
+ one of: Brave | Exa search
+ Playwright (optional, staging)
```

---

## Decision tree

```text
Is the resource already in the local monorepo?
  → Host tools only (no MCP)

Is it GitHub issues/PRs/CI?
  → GitHub MCP (least privilege)

Need live library API docs (not UDS)?
  → Context7 / docs MCP
  → Still obey agents/decisions + docs/design for UDS choices

Need to verify UI?
  → Playwright MCP against local/preview
  → Never prod admin by default

Need design measurements?
  → Figma Dev Mode MCP → map to UDS tokens

Need DB schema reality?
  → Local/dev Postgres MCP read-only
  → Prod? Human DBA / read replica only

Need to run untrusted code?
  → E2B sandbox MCP

Tempted to add Slack + K8s + Stripe write + Notion + memory?
  → Stop. Pick ≤5 high-signal servers. Document why each exists.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Host tools + GitHub (PR/read) + Context7 docs + Playwright (staging) |
| **Domain** | Stack / DX |
| **Why** | Covers repo ops, anti-hallucination docs, and UI verify without prod write surface |
| **Rejected** | Prod Postgres MCP write + 12 extra servers — blast radius and token noise |
| **Debt risk** | Low if scopes stay read-first and UDS docs remain SSOT |
| **Source** | docs/research/top-mcp-servers-2026.md |
```

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **Few MCPs** | Target **3–6** enabled servers per persona; archive the rest |
| **No prod write by default** | DB, K8s apply, billing, customer Slack — off unless break-glass |
| **UDS is SSOT** | MCP search/docs never override `docs/design/design-system.md`, tokens, or decisions |
| **Least privilege tokens** | Separate read vs write credentials; rotate; never commit MCP secrets |
| **Staging URLs for browsers** | Playwright/baseURL is local or preview |
| **One search, one tracker** | Don’t dual Slack+Teams *and* Linear+Jira without org mandate |
| **Prefer host tools for local** | MCP FS is not a badge of sophistication |
| **Log tool use in sensitive envs** | Know which agent mutated what |
| **PII awareness** | Sentry/DB/Slack payloads may contain personal data — minimize paste into prompts |
| **Product runtime ≠ MCP** | Shipping features uses SDKs/CLIs in CI — not end-user MCP |

---

## Anti-patterns

| Smell | Why it hurts | Prefer |
|-------|--------------|--------|
| 15 MCP servers always on | Context pollution, cost, confused tools | Slim persona kits |
| Prod DB service role in MCP | Data loss / exfil | Local + read replica |
| Agent applies K8s on every “fix deploy” | Outages | Human-approved pipelines |
| Scraped blog as token truth | Fights UDS conflict order | `docs/design/*` |
| Figma hex → component | Breaks theming / status semantics | Semantic tokens |
| MCP *and* CLI for same GitHub op | Dual paths | One primary path |
| Write Slack without policy | Spam + secret leak | Read-only or approve |
| Untrusted code on host shell | Ransomware-grade risk | E2B / sandbox |
| Treating MCP as product architecture | Wrong layer | App SDKs + backend decisions |

---

## UDS / full-stack stance

| Layer | Authority |
|-------|-----------|
| **Visual tokens, radius, motion** | `docs/design/*` + `@uds/tokens` / `@uds/css` |
| **Stack defaults** | `agents/decisions/*` + `docs/backend/decisions/*` |
| **Evidence landscape** | This doc + other `docs/research/top-*` |
| **Agent execution** | Host tools + **small** MCP set |
| **Product code** | `@uds/*` + app SDKs — see [`top-sdks-libraries-2026.md`](./top-sdks-libraries-2026.md) |
| **CI / release** | CLIs (`pnpm`, `turbo`, `gh`) — see [`top-cli-tools-2026.md`](./top-cli-tools-2026.md) |

**Full-stack rule:** MCP may *inspect* systems; **authz, tenancy, and money** stay server-enforced. Agents must not become a second, weaker admin API.

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Start with host tools + GitHub + docs | Install every MCP in the registry |
| Read-only prod observability (Sentry) | Prod SQL write from chat |
| Playwright on preview | Click through prod billing |
| Map Figma → UDS tokens | Paste hex into features |
| Document enabled MCP list in team runbook | Silent personal MCP with org prod keys |
| Disable unused servers | Leave stale OAuth forever |

---

## Security checklist (before enabling a server)

- [ ] Purpose written in one sentence  
- [ ] Scopes are minimum  
- [ ] Prod write is off (or break-glass procedure exists)  
- [ ] Secrets in host secret store — not committed JSON  
- [ ] Owner knows how to revoke  
- [ ] Does not contradict UDS conflict order  
- [ ] Not duplicating an existing host tool or CLI without gain  

---

## References

- Model Context Protocol specification & official server patterns  
- GitHub / Playwright / Figma Dev Mode MCP documentation  
- Context7 and docs-grounding MCP ecosystem notes  
- Firecrawl, Brave Search, Exa API docs  
- E2B sandbox documentation  
- Industry guidance on agent tool permissioning 2025–2026  

**Last research pass:** 2026-07-17
