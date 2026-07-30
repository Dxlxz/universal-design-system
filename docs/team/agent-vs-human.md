# Agent vs human

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

How AI agents and humans share work in UDS and consumer apps. Agents implement; humans own taste, risk, and exceptions.

**Companions**

| Doc | Role |
|-----|------|
| [`AGENTS.md`](../../AGENTS.md) | Single agent entrypoint |
| [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) | Decide vs ask |
| [`agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md) | Instant ⭐ defaults |
| [`docs/research/agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md) | One-page stack/UI pick flow |
| [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) | Hard rejects |
| [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) | UI merge gate |
| [`docs/guides/tips-and-tricks.md`](../guides/tips-and-tricks.md) | Frontend tips |
| [`docs/backend/tips-and-tricks.md`](../backend/tips-and-tricks.md) | Backend tips |
| [`docs/team/review-matrix.md`](./review-matrix.md) | Who approves PRs |
| [`docs/team/decision-ownership.md`](./decision-ownership.md) | Domain owners |

---

## 1. Roles in one line

| Role | Mandate |
|------|---------|
| **AI agent** | **Junior implementer** — fast, consistent, protocol-bound. Not the taste architect, not the security officer, not the release manager. |
| **Human** | Owns product intent, brand, legal/security exceptions, merge, publish, and “should we?” |

**Rule:** An agent that ships a full screen using cheatsheet defaults is doing its job. An agent that invents a second design system or rebrands status colors is failing.

---

## 2. What agents MAY decide alone

If the matching decision table has a **Default (⭐)** and context matches, **pick it**, emit a **Decision block**, and implement. Do **not** ask the user for preference theater.

| Domain | Agent may pick (examples) | Source |
|--------|---------------------------|--------|
| **Taste** | Authority-modern (radius 2/6/8, borders over soft blob shadows) when brand unspecified | `taste-and-feel.md` |
| **UI** | Semantic tokens, facade components, form fills on card surface | `ui.md` · design SSOT |
| **UX** | Empty / loading / error required; status = icon + label + color | `ux.md` |
| **A11y / HCI** | WCAG 2.2 AA path, focus visible, reduced motion honored | `a11y.md` · `hci.md` |
| **DX** | Facade-only imports; one concern per PR shape | `dx.md` |
| **Stack (FE)** | React + Tailwind v4 + `@uds/react`; Vite SPA vs Next when SEO constraint clear | `tech-stack.md` · playbook |
| **Stack (BE)** | Modular monolith, Zod on boundary, Postgres, one ORM, Stripe+ledger for billing | [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) |
| **Content** | Neutral, clear empty/error copy from content defaults | `content.md` |
| **Implementation** | Wire screens, stories, tests, docs links per guides | Guides under `docs/guides/*` |

**Always still required of agents:**

1. Emit the Decision block when a choice was made.  
2. Stay inside conflict order and banned patterns.  
3. Prefer lower debt when two options score equally.  

Protocol §2: *Prefer deciding with an explicit assumption over blocking on preference.*

---

## 3. What agents MUST escalate (do not decide alone)

| Situation | Why human | What agent should do |
|-----------|-----------|----------------------|
| **Legal / compliance / safety copy** | Liability and regulated wording | Ask once with ≤2 options; mark recommended |
| **Security exceptions** | e.g. disable CSRF, skip webhook verify, client-only authz, open CORS, share webhook secrets | **Stop** — describe risk; do not implement bypass |
| **New visual persona as product default** | Brand identity (soft-saas, consumer playful, etc.) | Note assumption **or** ask; never silently replace authority-modern core |
| **Dual UI kit** (MUI + UDS, raw Radix in features, second token system) | Architectural debt ban | Refuse; propose facade-only path |
| **Public publish / registry / secrets** | Credentials, consumer trust, irreversible tags | Human release owner only ([`release-publish.md`](../guides/release-publish.md)) |
| **Breaking semver without process** | Consumer breakage | Propose Changeset + deprecation; do not “just rename” |
| **Status token rebrand for fashion** | Fixed status semantics | Refuse; brand via `--brand-*` only |
| **Authz model changes** (roles, tenancy, impersonation break-glass) | Security + product policy | Escalate to backend + security owner |
| **Billing entitlement rules** (what “Pro” means, refunds, tax) | Finance / PM | Implement ledger patterns only after rules locked |
| **Table says “needs product input”** | Protocol | Ask with recommended default marked |
| **Ambiguous multi-product brand** | Multiple themes/personas | Ask which theme pack / persona |

If escalated: **one short question**, recommended default first, max two alternatives — never a catalog of five equal options.

---

## 4. Required agent workflow

```text
1. AGENTS.md
      → hard rules, consumer matrix, screen build order
2. Conflict order + banned patterns (if UI)
      → agents/CONFLICT-ORDER.md · BANNED-PATTERNS.md
3. Decision path
      → CHEATSHEET ⭐ → domain table → Decision block
      → stack: docs/research/agent-stack-pick-playbook.md
      → backend: docs/backend/decisions/CHEATSHEET.md
4. Implement via guides
      → docs/guides/* (FE) · docs/backend/guides/* (BE)
      → facade / .uds-* / semantic tokens only
5. Self-check
      → PR-CHECKLIST-UI · empty/loading/error · a11y
6. Hand off
      → human review per docs/team/review-matrix.md
```

### Decision block (required when choosing)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | <one option name> |
| **Domain** | UI \| UX \| HCI \| A11y \| DX \| Stack \| Taste \| Content \| Backend |
| **Why** | <one sentence, concrete> |
| **Rejected** | <main alternative> — <why ≤8 words> |
| **Debt risk** | Low \| Med \| High — <mitigation if not Low> |
| **Source table** | `agents/decisions/<file>.md` § <heading> |
```

If the user locked the choice: `Decision: locked by user — <choice>`.

### Language rules

| Do | Don't |
|----|--------|
| “Use authority-modern radius 2/6/8” | “We could try rounded-2xl or soft…” |
| “Pick React + TW v4 + @uds/react” | “MUI or Chakra or shadcn all work…” |
| “Status = Badge with icon+label” | “Maybe emoji for speed” |
| One recommended path | Equal-weight laundry lists |

---

## 5. Anti-patterns (agents)

| Anti-pattern | Fix |
|--------------|-----|
| **Option spam** — five equal frameworks/kits | Pick ⭐ default; Decision block |
| **Purple / pink chrome gradients** as “premium” | Banned; authority-modern chrome |
| **Inventing components** already in inventory/facade | Compose `@uds/react` / `.uds-*` first |
| **Raw Radix / MUI / Ant in features** | Facade only |
| **Hardcoded hex/OKLCH** in product UI | Semantic tokens |
| **Inter-only brand face** | `--font-sans` / tokens |
| **Emoji as status** | Icon + label + color |
| **Missing empty / loading / error** | Required states |
| **Undeclared persona or feature-local radius scale** | Use the neutral base or a documented persona import |
| **Domain-specific chrome in core packages** | Keep NDOS/aviation/etc. out of `@uds/*` |
| **Research as override** | Research is evidence; SSOT wins |
| **“Temporary” dual systems** | Debt ≥ Med — avoid or escalate |
| **Implementing security exceptions “just this once”** | Escalate |

Full list: [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) · gallery: [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md).

---

## 6. Human responsibilities when using agents

| Responsibility | What to do |
|----------------|------------|
| **Set constraints** | Brand, persona, stack locks, SEO, compliance, timeline |
| **Review like a junior PR** | Assume competent implementation; verify taste, security, and debt |
| **Never skip verify on code** | `pnpm run verify` still required |
| **Own merges** | Agents do not merge or publish |
| **Own secrets** | Keys, webhook secrets, registry tokens stay human/CI |
| **Correct SSOT drift** | If agent and docs disagree, fix docs or reject the PR |
| **Label agent-assisted PRs** | Optional `agent-assisted` label for review attention |
| **Escalate correctly** | Security/legal/billing → right owner, not “regenerate” |
| **Keep decisions tables honest** | When product locks a new default, update cheatsheet/tables |
| **Teach with Decision blocks** | Prefer updating tables over one-off chat lore |

### Review focus for agent PRs

1. **Debt** — dual kit? hardcoded color? second state system?  
2. **A11y** — keyboard, focus, status not color-only.  
3. **Fidelity to SSOT** — radius, motion tiers, form surfaces.  
4. **Scope** — did the agent broaden past the ask?  
5. **Decision trail** — is the pick documented?

---

## 7. Tips & tricks (start here)

| Layer | Doc |
|-------|-----|
| Frontend | [`docs/guides/tips-and-tricks.md`](../guides/tips-and-tricks.md) |
| Backend | [`docs/backend/tips-and-tricks.md`](../backend/tips-and-tricks.md) |
| Stack pick | [`docs/research/agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md) |
| Screen recipe | `AGENTS.md` → Screen build order |
| Skills (when present) | `uds-decide`, `uds-ui-screen`, `uds-design-ssot`, `uds-bootstrap` |

---

## 8. Summary table

| | Agent | Human |
|---|--------|--------|
| Implement UDS defaults | ✅ | Oversees |
| Emit Decision block | ✅ | Reviews |
| Invent brand/persona | ❌ | ✅ |
| Security exception | ❌ | ✅ |
| Publish packages | ❌ | ✅ |
| Break API without process | ❌ | ✅ (with process) |
| Merge PR | ❌ | ✅ |
| Update research notes | ✅ | Optional review |
| Promote research → ⭐ default | Propose only | ✅ domain owner |

**Motto applied:** Simple defaults, optimal pick once, no hidden dual systems or silent exceptions.

---

**Related:** [top-agent-skills-hooks-loops-2026.md](../research/top-agent-skills-hooks-loops-2026.md) · [top-documentation-styles-2026.md](../research/top-documentation-styles-2026.md) · [top-naming-standardization-versioning-docs-2026.md](../research/top-naming-standardization-versioning-docs-2026.md) · [naming playbook](../guides/naming-standardization-versioning-playbook.md)

