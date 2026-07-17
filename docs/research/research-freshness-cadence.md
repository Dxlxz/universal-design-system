# Research freshness cadence

**Purpose:** Keep version/peer research honest without turning the repo into a continuous news desk.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Canon:** [`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md) · [`agents/decisions/*`](../../agents/decisions/README.md)  
**Index:** [`docs/research/README.md`](./README.md)

---

## What is SSOT vs snapshot

| Kind | Doc / artifact | Role | Aging policy |
|------|----------------|------|--------------|
| **SSOT (living)** | [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) | Target majors, monorepo living pins, hard rules | Update on trigger **or** quarterly — never let “as of” lag > 90 days without a review note |
| **SSOT (living)** | [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) | `@uds/*` peers, CSS order, install traps | Same as matrix; always re-read `packages/*/package.json` when changing |
| **SSOT (product)** | `packages/*/package.json`, playgrounds, `pnpm run verify` | Runtime truth for this monorepo | CI is final; docs follow packages, not invent pins |
| **Snapshot (evidence)** | `top-*-2026.md` topic guides | Ranked options + defaults for agents | Refresh on domain triggers or quarterly batch; stale lists are **evidence**, not overrides |
| **Canon (wins on conflict)** | `docs/design/*`, `agents/decisions/*`, `agents/CONFLICT-ORDER.md` | What to ship | Research never outranks visual/stack SSOT |

**Rule:** Research **informs** decisions. Living package peers and visual SSOT **decide**. If matrix and `package.json` disagree, fix the matrix.

---

## Owners

| Area | Primary owner | Backup | Touch when |
|------|---------------|--------|------------|
| Version matrix + peers | UDS maintainer (DS/platform) | App integrators | Major bumps, peer breaks, playground green |
| Topic `top-*` guides | Whoever opens the related decision/PR | Same maintainer on quarterly pass | New default, banned dual kit, broken recommendation |
| Decision tables | UDS maintainer | Product lead for taste/content | Default row change, debt policy change |
| Playgrounds / CI | Whoever owns `apps/*` + root scripts | — | After any peer or CSS import-order change |

Until roles are named people, treat **“whoever changes the package peers”** as matrix owner for that PR.

---

## Cadence overview

| Cadence | What | Depth |
|---------|------|--------|
| **On trigger** | Matrix + peers + affected playground | Full verify; patch versions via `pnpm view` |
| **Monthly (optional light)** | Scan React / Next / Tailwind / Vite / Storybook release notes | Note only; no doc churn for patch noise |
| **Quarterly (required)** | Full checklist below | Update “As of” / Last updated; open issues for debt |
| **Annually** | Rename year suffix on research filenames if needed (`-2026` → `-2027`) | Bulk link fix + README index |

Patch lines move weekly — **do not** rewrite the matrix for every patch. Record **supported lines**, re-verify patches at install/CI time.

---

## Triggers (do not wait for quarter)

Re-verify **matrix + peers** immediately when any of these land:

| Trigger | Minimum actions |
|---------|-----------------|
| **React** major (or 18→19 peer story changes) | Matrix React section · `@uds/react` peers · playgrounds · Storybook · RTL versions |
| **Next.js** major | `playground-next` · meta-frameworks doc · CSS/App Router notes |
| **Tailwind** major (esp. v3↔v4) | Hard rule: **TW3 unsupported** for facade · `@uds/tailwind` · theme-inline · content `@source` |
| **Vite / Storybook** major | Vite playground · Storybook addon majors must match |
| **Node LTS** flip / engines change | Root `engines` · CI images · runtimes doc |
| **Radix / CVA** breaking peers inside `@uds/react` | Peer matrix · changelog · consumer smoke |
| **UDS package** public API / CSS class rename | Versioning + impact roll-out ([`token-change-impact.md`](../design/token-change-impact.md)) |
| **CI red** on `pnpm run verify` after dependency bump | Treat as living-pin failure; fix packages first, then docs |

---

## Quarterly review checklist

Run once per calendar quarter (or after a large monorepo upgrade wave).

### A. Living SSOTs

- [ ] Open [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) — “As of” date ≤ 90 days or annotated “reviewed YYYY-MM-DD, no line change”
- [ ] Diff matrix **UDS monorepo living pins** vs root + `apps/*/package.json` + `packages/*/package.json`
- [ ] Open [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) — peers match `@uds/react` / `@uds/tailwind` `package.json`
- [ ] Confirm CSS import order still matches [`frontend-decisions.md`](../design/frontend-decisions.md) and playgrounds
- [ ] Run `pnpm run verify` green on current lockfile
- [ ] Spot-check: `pnpm view react version`, `next`, `tailwindcss`, `vite` — note drift in PR description if target lines need bump

### B. Decision ↔ research links

- [ ] Skim [`decision-research-link-audit.md`](./decision-research-link-audit.md) — fix missing or dead links
- [ ] Confirm [`agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md) still points at matrix + peers
- [ ] Confirm [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md) defaults match matrix

### C. Topic guides (batch, not all 80 every time)

Prioritize by **debt risk** and traffic:

| Priority | Guides (examples) | Why |
|----------|-------------------|-----|
| P0 | meta-frameworks, css-libraries, ui-libraries, testing, monorepo, bundlers | Touch consumer installs |
| P1 | forms, state, routing, a11y-tools, theming, empty-loading-error | Common agent picks |
| P2 | Everything else in [`README.md`](./README.md) | Refresh on use or annually |

For each touched guide:

- [ ] Default ⭐ still valid  
- [ ] No dual-kit / dual-React recommendations  
- [ ] Cross-link to matrix/peers where versions matter  
- [ ] Last updated line set  

### D. Governance

- [ ] Any new **major** dependency default → Decision block in PR ([`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md))
- [ ] Breaking token/class/API → changelog + semver note ([`docs/governance/versioning.md`](../governance/versioning.md))
- [ ] Update this cadence doc only if process itself changes

---

## What not to do

| Don't | Why |
|-------|-----|
| Mirror every npm patch into docs | Noise; CI + `pnpm view` handle patches |
| Let `top-*` override `agents/decisions/*` | Conflict order: decisions + design SSOT win |
| Keep year-stale “living pins” that disagree with lockfile | Hidden debt for agents |
| Expand scope to “research the whole internet” each quarter | Optimal = P0/P1 + triggers |

---

## Agent quick path

```text
Need a version?  → frontend-version-matrix-2026.md (SSOT)
Need install peers? → uds-peer-compatibility-2026.md
Need a product default? → agents/decisions/CHEATSHEET.md + domain file
Need ranked options? → docs/research/README.md → one top-* guide
Conflict? → agents/CONFLICT-ORDER.md
```

See also: [`agent-stack-pick-playbook.md`](./agent-stack-pick-playbook.md).

---

## Related

| Doc | Why |
|-----|-----|
| [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) | Version SSOT |
| [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) | Peer / CSS order SSOT |
| [`decision-research-link-audit.md`](./decision-research-link-audit.md) | Link health |
| [`docs/governance/versioning.md`](../governance/versioning.md) | Semver for packages |
| [`docs/design/token-change-impact.md`](../design/token-change-impact.md) | Token roll-out |
| [`AGENTS.md`](../../AGENTS.md) | Agent entry |
