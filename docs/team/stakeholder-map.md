# Stakeholder map

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

Who reads [`DESIGN.md`](../../DESIGN.md), [`AGENTS.md`](../../AGENTS.md), and the UDS repo — and what each audience needs. Use this when writing docs, RFCs, changelogs, or status updates so the right signal hits the right person.

**Companions**

| Doc | Role |
|-----|------|
| [`DESIGN.md`](../../DESIGN.md) | Architecture plan (full) |
| [`AGENTS.md`](../../AGENTS.md) | Implementation entry for agents + humans building UI |
| [`docs/governance/contributing.md`](../governance/contributing.md) | How to contribute |
| [`docs/governance/versioning.md`](../governance/versioning.md) | Semver / release contract |
| [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) | RFC / ADR / deprecation practices |
| [`docs/team/review-matrix.md`](./review-matrix.md) | PR approval matrix |
| [`docs/team/decision-ownership.md`](./decision-ownership.md) | Domain owners |
| [`docs/team/agent-vs-human.md`](./agent-vs-human.md) | Agent boundaries |

---

## 1. Stakeholder → needs

| Stakeholder | Primary reads | What they need from the repo | Success looks like |
|-------------|---------------|------------------------------|--------------------|
| **Exec / sponsor** | `DESIGN.md` summary, README, status/changelog | Why UDS exists; risk reduction (one system, less slop); adoption and publish path; not token minutiae | Short architecture story + honest 0.x status; no dual-kit chaos in product |
| **Eng lead** | `DESIGN.md`, conflict order, versioning, CI/verify, team docs | Package boundaries; ownership; merge gates; when to break 0.x; agent policy | Clear CODEOWNERS/review matrix; green `pnpm verify`; decision protocol enforced |
| **Product designer** | `docs/design/*` (SSOT, principles, personas, anti-slop), taste decisions | Visual tokens, radius, motion, status rules, persona packs; how to theme brand without restyling status | Figma/SSOT alignment; PRs that don’t invent purple gradients or soft-saas by accident |
| **DS eng (design system engineer)** | Everything in packages + `agents/*` + design SSOT + governance | Token pipeline, CSS contract, `@uds/react` facade, inventory, Storybook, deprecation | Coherent facade; inventory current; research ≠ override |
| **App / product FE eng** | `AGENTS.md`, guides (`vite-react-uds`, `nextjs-uds`, migrate, smoke), `@uds/react` usage | Install matrix; facade rules; forms/async patterns; troubleshooting | Screens ship with empty/loading/error; no raw Radix in features |
| **Backend eng** | `docs/backend/*`, billing/authz guides, FE only as consumer of JSON | API, authz, webhooks, jobs — UI stays UDS; no “return UI from API” | Server truth for authz/billing; UDS for chrome |
| **AI agent** | `AGENTS.md` → decisions → guides; banned patterns; stack playbook | Decisive ⭐ defaults; Decision block format; what to escalate | Implements without option spam or dual kits |
| **Open-source / external consumer** *(when public)* | README, versioning, consume guides, peer matrix, changelog | How to install (`@uds/*`), peers (React, TW v4), migrate, upgrade, license | Semver honesty; Changesets changelog; smoke tests |
| **Enterprise buyer / security reviewer** | Architecture summary, a11y stance, authz/billing guides, security research, versioning | WCAG bar; private registry story; no secrets in client; RBAC server-side; supply chain (provenance later) | Documented security defaults; clear private vs public publish |
| **PM / product** | Personas, screen recipes, stakeholder status, decision ownership | What UX is “free” with UDS; when brand/persona needs a call; billing/permission product rules | Knows when to decide vs when DS default is fine |
| **Ops / platform** | CI, release-publish, hosting research, preview envs | Verify pipeline; GitHub Packages; preview DBs; secrets | Reproducible release; no laptop-only publish |

---

## 2. Doc map by job-to-be-done

| Job | Start here | Then |
|-----|------------|------|
| Understand the system | [`README.md`](../../README.md) | [`DESIGN.md`](../../DESIGN.md) · [`docs/design/how-it-works.md`](../design/how-it-works.md) |
| Build a screen (human or agent) | [`AGENTS.md`](../../AGENTS.md) | Decisions · [`PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) · guides |
| Change tokens safely | [`token-rules.md`](../design/token-rules.md) | [`token-change-impact.md`](../design/token-change-impact.md) · versioning |
| Pick stack | [`agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md) | `agents/decisions/*` · backend cheatsheet |
| Consume packages | [`consume-npm.md`](../guides/consume-npm.md) / [`consume-monorepo.md`](../guides/consume-monorepo.md) | [`consume-smoke-tests.md`](../guides/consume-smoke-tests.md) |
| Publish / version | [`versioning.md`](../governance/versioning.md) | [`release-publish.md`](../guides/release-publish.md) · [naming playbook](../guides/naming-standardization-versioning-playbook.md) |
| Naming / docs standards | [naming research](../research/top-naming-standardization-versioning-docs-2026.md) | [docs styles](../research/top-documentation-styles-2026.md) |
| Backend feature | [`docs/backend/README.md`](../backend/README.md) | decisions + matching guide |
| Governance / process | [`top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) | this folder (`docs/team/*`) |

---

## 3. Communication channels (suggested)

Keep channels few. Prefer durable artifacts over chat lore.

| Channel | Purpose | Audience | Cadence |
|---------|---------|----------|---------|
| **RFC / design proposal** | Cross-cutting API or multi-package shape (new complex component family, major token restructure) | DS eng, designer, eng lead, affected FE | As needed; before large implementation |
| **ADR** (`docs/adr/*`) | Durable architecture “why” (foundations, stack locks) | Eng lead, DS eng, future agents | When decision is long-lived |
| **Decision block** (PR or chat → PR) | Single pick for UI/UX/stack in a change | Reviewers, agents | Every non-trivial choice |
| **Changeset + changelog** | What shipped per `@uds/*` package | All consumers | Every publishable change |
| **GitHub Releases / notes** | Human-readable release story | Exec (skim), eng, consumers | Per release train |
| **Status update** (short written) | MVP progress, blockers, adoption | Exec, eng lead, PM | Weekly or per milestone |
| **PR review** | Quality gate | Per [`review-matrix.md`](./review-matrix.md) | Per PR |
| **Office hours** (optional) | Unblock product teams; “should this be a component?” | FE eng, designer, DS eng | e.g. weekly while scaling adoption |
| **Issue labels** | Route bugs vs token vs a11y vs research | Maintainers | Continuous |
| **Chat (Slack/Discord)** | Ephemeral Q&A only | Team | Continuous — **not** SSOT |

### What does *not* replace docs

| Anti-channel | Problem |
|--------------|---------|
| “We decided in standup” with no ADR/PR | Agents and new hires never see it |
| Research doc alone as policy | Research is evidence; decisions tables are picks |
| Discord “we shipped” without changelog | Consumers cannot upgrade safely |

---

## 4. Message shape by audience

### Exec (5 minutes)

- **What:** One design system for product UI; tokens + CSS + React facade.  
- **Why:** Consistency, a11y, faster delivery, less AI/UI slop.  
- **Status:** 0.x MVP packages; private registry path; verify green.  
- **Ask:** Adoption mandate (no dual kits); review capacity for DS eng.

### Eng lead (15 minutes)

- Package graph and ownership ([`review-matrix.md`](./review-matrix.md)).  
- Verify as merge gate; agent junior-implementer policy.  
- 0.x breaking policy + Changesets when publishing.  
- Backend companion exists; UI does not own authz.

### Designer (SSOT pass)

- [`docs/design/design-system.md`](../design/design-system.md) is visual truth.  
- Brand via theme packs; status fixed.  
- Persona (e.g. soft-saas) only when intentional.  
- Review tokens/CSS PRs; anti-slop gallery for rejects.

### DS eng (daily)

- Inventory, Storybook, conflict order, facade purity.  
- Token blast radius discipline.  
- Agent decision tables stay aligned with runtime CSS.

### AI agent (every session)

- Read `AGENTS.md` first; pick ⭐; Decision block; no option spam.  
- Escalate legal/security/persona/publish/breaking.  
- Details: [`agent-vs-human.md`](./agent-vs-human.md).

### Open-source consumer

- Install + peers + smoke tests.  
- Semver expectations and upgrade guide.  
- Support window honesty (0.x vs 1.x).

### Enterprise buyer

- WCAG 2.2 AA target on facade.  
- Private GitHub Packages story until public publish.  
- Server-side authz/billing patterns documented.  
- Governance: deprecation, CODEOWNERS-ready paths, ADR trail.

---

## 5. Feedback loops

```text
Product pain → issue / RFC
     ↓
Decision table or ADR update (owner)
     ↓
Implementation in packages + guides
     ↓
Storybook / playground / smoke
     ↓
Changelog → consumers
     ↓
Research refresh (evidence only; cadence doc)
```

Research freshness: [`docs/research/research-freshness-cadence.md`](../research/research-freshness-cadence.md).

---

## 6. Stakeholder anti-patterns

| Smell | Fix |
|-------|-----|
| Exec asked to pick radius values | DS + designer; exec gets outcomes |
| Every eng invents components in app | Facade + inventory + compose-first |
| Agents treated as architecture owners | Junior implementer policy |
| Enterprise security only sees marketing site | Point at authz/billing/security guides + a11y |
| Changelog is empty but packages moved | Changesets discipline |

---

## 7. Quick link card

| Audience | One URL path in-repo |
|----------|----------------------|
| Exec | `DESIGN.md` + `README.md` |
| Eng lead | `docs/team/review-matrix.md` |
| Designer | `docs/design/design-system.md` |
| DS eng | `AGENTS.md` + `packages/*` |
| FE eng | `docs/guides/README.md` |
| Backend | `docs/backend/README.md` |
| Agent | `AGENTS.md` → `agents/decisions/CHEATSHEET.md` |
| Consumer | `docs/guides/consume-npm.md` |
| Buyer | `docs/governance/versioning.md` + a11y + backend security guides |
