# Review matrix

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

Who must approve what, which checks are required, and how severity maps to reviewers. Use this when opening or reviewing a PR in the UDS monorepo or a consumer product that depends on UDS.

**Companions**

| Doc | Role |
|-----|------|
| [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) | UI merge checklist |
| [`docs/guides/a11y-verify.md`](../guides/a11y-verify.md) | WCAG 2.2 AA walkthrough |
| [`docs/guides/storybook-uds.md`](../guides/storybook-uds.md) | Storybook as contract |
| [`docs/guides/contributing-day1.md`](../guides/contributing-day1.md) | Day-1 verify + PR shape |
| [`docs/governance/contributing.md`](../governance/contributing.md) | Contribution policy |
| [`docs/governance/versioning.md`](../governance/versioning.md) | Semver / Changesets |
| [`docs/guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) | Naming · normalize · docs placement |
| [`docs/design/token-change-impact.md`](../design/token-change-impact.md) | Token blast radius |
| [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) | Governance research |
| [`docs/backend/README.md`](../backend/README.md) | Backend guides index |
| [`docs/team/decision-ownership.md`](./decision-ownership.md) | Domain → owner roles |
| [`docs/team/agent-vs-human.md`](./agent-vs-human.md) | What agents may ship alone |

---

## Severity legend

| Severity | Meaning | Merge rule |
|----------|---------|------------|
| **Blocking** | Required approval / check | PR **cannot** merge without it |
| **Optional** | Strongly recommended | Can merge without; expect follow-up if skipped on large risk |
| **FYI** | Notify only | No approval required |

Reviewers below are **roles**, not fixed people. Map roles to GitHub teams / CODEOWNERS when you enable path ownership.

---

## 1. Who must approve (by change type)

| Change type | Paths / signals | Blocking approvers | Optional | Notes |
|-------------|-----------------|--------------------|----------|-------|
| **Tokens** | `packages/tokens/**`, semantic/primitive CSS vars, `themes/**` token overrides | **DS eng** + **Designer** (visual) | Eng lead on renames | Follow [`token-change-impact.md`](../design/token-change-impact.md). Status token meaning changes need DS eng + product/PM. |
| **CSS kit** | `packages/css/**` (foundation, motion, `.uds-*`, theme re-exports) | **DS eng** | Designer (visual chrome) | Class renames = breaking; need versioning note. |
| **Tailwind bridge** | `packages/tailwind/**` | **DS eng** | FE eng using TW v4 | Keep `@theme inline` aligned with tokens. |
| **`@uds/react` facade** | `packages/react/**`, new primitives/props, Storybook stories for components | **DS eng** + **FE eng** | A11y owner on interactive primitives | Inventory + Storybook required. No raw Radix re-export to features. |
| **Product UI PR** | Consumer app screens, feature layouts using UDS | **FE eng** (owning team) | Designer for net-new screens; DS eng if inventing chrome | Must pass UI checklist; no dual kits. |
| **Backend API** | App/API routes, handlers, DB schema/migrations, workers | **Backend eng** | DS eng only if response shapes force UI contracts | Server validates; see [`docs/backend/`](../backend/README.md). |
| **Authz / sessions / RBAC** | Auth, sessions, roles, RLS, impersonation | **Backend eng** + **Security** (or eng lead as proxy) | PM if product permission model changes | UI gates are UX only — server is source of truth. Guides: [`rbac-server.md`](../backend/guides/rbac-server.md), [`auth-server-sessions.md`](../backend/guides/auth-server-sessions.md), [`rls-postgres.md`](../backend/guides/rls-postgres.md). |
| **Billing webhooks / payments** | Stripe (or MoR) webhooks, entitlement ledger, idempotency | **Backend eng** + **Security** (secrets / verify) | PM for plan/entitlement product rules | Ledger + verify signature. Guide: [`stripe-webhooks-ledger.md`](../backend/guides/stripe-webhooks-ledger.md). UI shell: [`billing-stripe-shell.md`](../guides/billing-stripe-shell.md). |
| **Docs-only** | `docs/**`, `agents/**` markdown (no package code) | **Owning domain author** or any eng who knows the topic | DS eng for design SSOT edits | Still run link sanity; no `pnpm verify` required if no code — but do not break SSOT/conflict order. |
| **Research-only** | `docs/research/**`, `docs/backend/research/**` | **Optional** (author self-merge OK for pure evidence) | Domain owner if promoting a default | Research is **evidence**, not override. Promoting a ⭐ default into decisions requires decision owner + Decision block. |
| **CLI / eslint-config / tsconfig** | `packages/cli/**`, `packages/eslint-config/**`, `packages/tsconfig/**` | **DX / DS eng** | FE eng | Tooling breaks are high debt. |
| **Playgrounds / Storybook app** | `apps/playground-*`, `apps/storybook` | **DS eng** or **FE eng** | Designer for visual fixtures | Prefer stories for new components. |
| **CI / release / publish** | `.github/**`, Changesets, registry config | **Eng lead** or **Ops** | Security for secrets/OIDC | See [`release-publish.md`](../guides/release-publish.md). |
| **Breaking semver / public API** | Prop removes, class renames, token renames | **DS eng** + **Eng lead** | PM for consumer impact | Changelog + deprecation policy ([`versioning.md`](../governance/versioning.md)). |
| **New visual persona / dual kit** | Soft-saas as default, second UI library, status rebrand | **Designer** + **DS eng** + **PM/eng lead** | — | Usually **reject** — escalate; see banned patterns. |

### Severity shortcuts

| If the PR… | Treat as |
|------------|----------|
| Touches status semantics or authz | **Blocking** security/DS review |
| Only renames a private helper in one package | Normal package owner |
| Adds a research note without changing defaults | **FYI** / optional |
| Publishes or changes registry secrets | **Blocking** eng lead + security hygiene |

---

## 2. Required checks

| Check | When | Severity | How |
|-------|------|----------|-----|
| **`pnpm run verify`** | Any code change under packages/apps | **Blocking** | Root script: `test:tokens` → lint → typecheck → test → build ([`contributing-day1.md`](../guides/contributing-day1.md)) |
| **UI PR checklist** | Product UI or `@uds/react` / CSS chrome | **Blocking** | [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) |
| **A11y** | Interactive UI, tokens for focus/contrast, forms, overlays | **Blocking** for facade; **Blocking** for product UI that ships flows | [`a11y-verify.md`](../guides/a11y-verify.md) · [`wcag-checklist.md`](../design/wcag-checklist.md) — keyboard + focus; axe optional supplement |
| **Storybook** | New/changed `@uds/react` components | **Blocking** for facade components | Stories + inventory update ([`COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md), [`storybook-uds.md`](../guides/storybook-uds.md)) |
| **Decision block** | Stack, design, UX, or architecture choice (not pure typo/docs) | **Blocking** when a choice was made | Protocol: [`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) — in PR description or linked ADR |
| **Token required-vars / fixtures** | Token PRs | **Blocking** | Covered by `test:tokens` inside verify |
| **Migration review** | Schema / expand-contract | **Blocking** backend | Zero-downtime guide + backend eng |
| **Webhook / secret hygiene** | Billing, inbound webhooks | **Blocking** | No secrets in client; HMAC verify; idempotent handlers |
| **Changeset** | Public package API/version impact (when Changesets enabled) | **Blocking** for publish path | [`versioning.md`](../governance/versioning.md) · [`release-publish.md`](../guides/release-publish.md) |
| **Visual smoke** | Token/CSS/radius/theme | **Optional** → **Blocking** if designer flags risk | Playgrounds + Storybook; visual QA research as needed |
| **Contract tests** | Public REST/OpenAPI | **Optional** early; **Blocking** once public consumers exist | Backend testing research |

### Decision block reminder

When the PR **chooses** stack or design (not just implements a locked path), include:

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | <one option> |
| **Domain** | UI \| UX \| HCI \| A11y \| DX \| Stack \| Taste \| Content \| Backend \| … |
| **Why** | <one sentence> |
| **Rejected** | <alt> — <≤8 words> |
| **Debt risk** | Low \| Med \| High — <mitigation if needed> |
| **Source table** | `agents/decisions/<file>.md` or `docs/backend/decisions/...` § … |
```

No equal-weight option spam in the PR body.

---

## 3. PR labels (suggested)

Use labels for routing and CODEOWNERS-adjacent automation. Names are conventions — create them in GitHub when ready.

| Label | Use for |
|-------|---------|
| `area:tokens` | `@uds/tokens`, themes token surface |
| `area:css` | `@uds/css` |
| `area:tailwind` | `@uds/tailwind` |
| `area:react` | `@uds/react` |
| `area:cli` | `@uds/cli` |
| `area:docs` | Documentation only |
| `area:research` | Research-only (evidence) |
| `area:backend` | API, workers, DB |
| `area:authz` | Auth, RBAC, RLS, sessions |
| `area:billing` | Payments, webhooks, entitlements |
| `area:a11y` | Accessibility-focused changes |
| `area:dx` | ESLint, tsconfig, playgrounds, tooling |
| `type:breaking` | Breaking API / token / class |
| `type:feature` | Additive capability |
| `type:fix` | Bugfix |
| `type:chore` | Housekeeping |
| `needs:designer` | Visual review requested |
| `needs:security` | Authz / secrets / webhooks |
| `needs:decision` | Missing Decision block |
| `agent-assisted` | Substantial AI-generated diff (human still owns merge) |

---

## 4. CODEOWNERS suggestion (example only)

**Status:** No root `CODEOWNERS` is required by this doc. The following is an **example** for when the team enables path-based review. Do **not** treat this as live policy until committed under `.github/CODEOWNERS` (or org equivalent) and mapped to real teams.

```text
# Example — map @uds-ds-eng / @uds-fe / etc. to real GitHub teams before enabling.

# Design system core
/packages/tokens/          @uds-ds-eng
/packages/css/             @uds-ds-eng
/packages/tailwind/        @uds-ds-eng
/packages/react/           @uds-ds-eng @uds-fe
/packages/cli/             @uds-ds-eng @uds-dx
/packages/eslint-config/   @uds-dx
/packages/tsconfig/        @uds-dx
/themes/                   @uds-ds-eng

# Agent + visual SSOT (docs that agents follow)
/AGENTS.md                 @uds-ds-eng @uds-eng-lead
/agents/                   @uds-ds-eng
/docs/design/              @uds-ds-eng @uds-design
/docs/governance/          @uds-eng-lead @uds-ds-eng
/docs/team/                @uds-eng-lead @uds-ds-eng

# Guides & research (looser)
/docs/guides/              @uds-fe @uds-ds-eng
/docs/research/            @uds-ds-eng
/docs/backend/             @uds-backend
/docs/adr/                 @uds-eng-lead

# Apps
/apps/storybook/           @uds-ds-eng
/apps/playground-*/        @uds-ds-eng @uds-fe

# CI / release
/.github/                  @uds-ops @uds-eng-lead
```

**Product monorepos** consuming UDS should add their own CODEOWNERS for `apps/web/**` (product FE) vs shared packages — keep facade packages owned by DS eng.

---

## 5. Reviewer checklist by role

### DS eng (blocking on tokens / CSS / React)

- [ ] Semantic tokens only in product-facing examples  
- [ ] Status vocabulary unchanged (or intentional + versioned)  
- [ ] Radius / motion / conflict order respected  
- [ ] Inventory + Storybook updated for components  
- [ ] No dual kit or raw Radix in feature examples  

### FE eng (blocking on product UI)

- [ ] Imports from `@uds/react` or `.uds-*` only  
- [ ] Empty + loading + error states  
- [ ] [`PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) complete  
- [ ] Decision block if stack/pattern choice  

### Backend eng (blocking on API / authz / billing)

- [ ] Server-side authz on mutations  
- [ ] Zod (or equivalent) on boundary  
- [ ] Idempotency for money / webhooks / creates  
- [ ] No secrets in client; webhook signature verify  
- [ ] Decision block if architecture/stack choice ([`docs/backend/decisions/`](../backend/decisions/CHEATSHEET.md))  

### Designer (blocking on tokens / persona / net-new chrome)

- [ ] Matches visual SSOT [`design-system.md`](../design/design-system.md)  
- [ ] No purple/pink gradient slop; persona intentional  
- [ ] Status = icon + label + color  

### Security (blocking on authz / billing secrets)

- [ ] Authz model correct; no client-only permission truth  
- [ ] Webhook/HMAC and secret storage  
- [ ] Impersonation / break-glass reviewed if present  

---

## 6. PR description template (minimal)

```markdown
## Summary
<what and why>

## Type
tokens | css | react | product-ui | backend | authz | billing | docs | research

## Checks
- [ ] `pnpm run verify` (if code)
- [ ] UI checklist (if UI)
- [ ] A11y spot-check (if interactive UI)
- [ ] Storybook / inventory (if facade component)
- [ ] Decision block (if choice made)

## Decision
<paste protocol table or "N/A — no new choice">

## Risk
Low | Med | High — <notes>
```

---

## 7. Related backend guides (authz & billing)

| Topic | Guide |
|-------|--------|
| RBAC | [`docs/backend/guides/rbac-server.md`](../backend/guides/rbac-server.md) |
| Sessions | [`docs/backend/guides/auth-server-sessions.md`](../backend/guides/auth-server-sessions.md) |
| RLS | [`docs/backend/guides/rls-postgres.md`](../backend/guides/rls-postgres.md) |
| Impersonation | [`docs/backend/guides/impersonation.md`](../backend/guides/impersonation.md) |
| Stripe webhooks | [`docs/backend/guides/stripe-webhooks-ledger.md`](../backend/guides/stripe-webhooks-ledger.md) |
| Webhook receiver | [`docs/backend/guides/webhook-receiver.md`](../backend/guides/webhook-receiver.md) |
| Security research | [`docs/backend/research/security-server-2026.md`](../backend/research/security-server-2026.md) · [`authn-authz-2026.md`](../backend/research/authn-authz-2026.md) |

---

## 8. Governance research (why this matrix exists)

See [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md):

- Facade owns primitives; no dual DS  
- Design + eng review on facade PRs  
- CODEOWNERS / path contribution model  
- Decision blocks + ADRs for durable “why”  
- A11y as merge gate  

Conflict order remains: visual SSOT → frontend decisions → runtime CSS → `DESIGN.md` → research. Full order: [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md).
