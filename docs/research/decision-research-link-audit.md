# Decision ↔ research link audit

**Purpose:** Keep every `agents/decisions/*` domain tied to the right research evidence — and fix gaps without inventing second canons.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17 (re-pass: laws card, consistency/reusability pressed, naming, golden path)

**Canon wins:** [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) · [`docs/design/*`](../design/) · decisions tables  
**Evidence only:** [`docs/research/README.md`](./README.md)  
**Protocol:** [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)

---

## Why this exists

Agents and humans open **decision tables** first. Research guides are **evidence** that populate defaults and reject dual-system debt. Missing links cause:

- Equal-weight laundry lists from raw `top-*` docs  
- Version picks that ignore the matrix  
- Taste/UI choices that skip anti-slop research  

---

## How to run an audit

1. List every file under `agents/decisions/` (table below).  
2. For each domain, open the file and check outbound links to `docs/research/*` and `docs/design/*`.  
3. Fill a row in the **audit table template** (pass / gap / stale).  
4. Fix gaps with **one** primary research link + optional companions — not a wall of 15 links.  
5. Never reverse authority: research must not override Default ⭐ rows without a Decision PR.

### Fix missing links (playbook)

| Gap | Fix |
|-----|-----|
| Domain has no research pointer | Add a short “Research” section at bottom of the decision file with 1–3 links |
| Points to deleted/renamed `top-*` | Grep `docs/research/README.md`; update path |
| Version claim without matrix | Link [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) |
| Stack pick without peers | Link [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) |
| UI/taste without anti-slop | Link [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) + empty/loading research |
| Duplicate conflicting defaults | Open Conflict Order; align decision Default to design SSOT |

---

## Current decision files (inventory)

| File | Role |
|------|------|
| [`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) | Process, scoring, Decision block format |
| [`CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md) | One-screen defaults |
| [`README.md`](../../agents/decisions/README.md) | Domain index + conflict note |
| [`taste-and-feel.md`](../../agents/decisions/taste-and-feel.md) | Personas, density, elevation, accent |
| [`ui.md`](../../agents/decisions/ui.md) | Color, type, radius, chrome, components |
| [`ux.md`](../../agents/decisions/ux.md) | Flows, async states, forms, nav |
| [`hci.md`](../../agents/decisions/hci.md) | Cognitive load, Fitts, feedback timing — law-tagged; card `agents/LAWS-CHEATCARD.md` |
| [`a11y.md`](../../agents/decisions/a11y.md) | WCAG choices, contrast, motion, forms a11y |
| [`dx.md`](../../agents/decisions/dx.md) | Ownership, facades, monorepo, tooling |
| [`tech-stack.md`](../../agents/decisions/tech-stack.md) | Framework, styling, state, packages |
| [`content.md`](../../agents/decisions/content.md) | Tone, empty/error copy, i18n layout |

---

## Recommended research links (by domain)

Use these as the **canonical map**. Decision files should at least link the **Primary** column.

### Protocol / meta

| Decision file | Primary research / design | Companions |
|---------------|---------------------------|------------|
| `00-decision-protocol.md` | [`design-system-rules.md`](./design-system-rules.md) | [`references.md`](./references.md), [`AGENTS.md`](../../AGENTS.md) |
| `CHEATSHEET.md` | [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) | [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md), [`README.md`](./README.md) |
| `README.md` | [`design-system-rules.md`](./design-system-rules.md) | [`docs/design/principles.md`](../design/principles.md), token/component/wcag/nielsen |

### Taste

| Decision file | Primary | Companions |
|---------------|---------|------------|
| `taste-and-feel.md` | [`top-design-inspiration-2026.md`](./top-design-inspiration-2026.md) | [`docs/design/personas.md`](../design/personas.md), [`docs/design/design-system.md`](../design/design-system.md), [`anti-slop-gallery.md`](../design/anti-slop-gallery.md) |

### UI

| Decision file | Primary | Companions |
|---------------|---------|------------|
| `ui.md` | [`docs/design/design-system.md`](../design/design-system.md) | [`top-css-libraries-2026.md`](./top-css-libraries-2026.md), [`top-icon-libraries-2026.md`](./top-icon-libraries-2026.md), [`top-fonts-2026.md`](./top-fonts-2026.md), [`top-color-tools-2026.md`](./top-color-tools-2026.md), [`top-theming-multi-brand-2026.md`](./top-theming-multi-brand-2026.md), [`top-layout-responsive-2026.md`](./top-layout-responsive-2026.md), [`top-animation-2026.md`](./top-animation-2026.md), [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) |

### UX

| Decision file | Primary | Companions |
|---------------|---------|------------|
| `ux.md` | [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | [`top-forms-validation-2026.md`](./top-forms-validation-2026.md), [`top-onboarding-tours-2026.md`](./top-onboarding-tours-2026.md), [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md), [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md), [`docs/design/nielsen-heuristics.md`](../design/nielsen-heuristics.md) |

### HCI

| Decision file | Primary | Companions |
|---------------|---------|------------|
| `hci.md` | [`top-frontend-laws-rules-books-2026.md`](./top-frontend-laws-rules-books-2026.md) · [`../../agents/LAWS-CHEATCARD.md`](../../agents/LAWS-CHEATCARD.md) | [`docs/design/nielsen-heuristics.md`](../design/nielsen-heuristics.md), [`top-layout-responsive-2026.md`](./top-layout-responsive-2026.md), [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md), [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) |

### A11y

| Decision file | Primary | Companions |
|---------------|---------|------------|
| `a11y.md` | [`docs/design/wcag-checklist.md`](../design/wcag-checklist.md) | [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md), [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md), [`top-animation-2026.md`](./top-animation-2026.md) |

### DX

| Decision file | Primary | Companions |
|---------------|---------|------------|
| `dx.md` | [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md) | [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md), [`top-lint-format-2026.md`](./top-lint-format-2026.md), [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md), [`top-component-codegen-2026.md`](./top-component-codegen-2026.md), [`top-package-publish-registry-2026.md`](./top-package-publish-registry-2026.md) |

### Tech stack

| Decision file | Primary | Companions |
|---------------|---------|------------|
| `tech-stack.md` | [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) | [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md), [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md), [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md), [`top-js-runtimes-2026.md`](./top-js-runtimes-2026.md), [`top-typescript-tooling-2026.md`](./top-typescript-tooling-2026.md), [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md), [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md), [`top-state-management-2026.md`](./top-state-management-2026.md), [`top-forms-validation-2026.md`](./top-forms-validation-2026.md), [`top-routing-2026.md`](./top-routing-2026.md), [`top-testing-2026.md`](./top-testing-2026.md), [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md) |

### Content

| Decision file | Primary | Companions |
|---------------|---------|------------|
| `content.md` | [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | [`top-i18n-libraries-2026.md`](./top-i18n-libraries-2026.md), [`top-localization-ops-2026.md`](./top-localization-ops-2026.md) |

---

## Audit table template

Copy into a PR or quarterly note ([`research-freshness-cadence.md`](./research-freshness-cadence.md)).

| Decision file | Has Research § or outbound links? | Primary link OK? | Companions OK? | Status | Action |
|---------------|-----------------------------------|------------------|----------------|--------|--------|
| `00-decision-protocol.md` | Y/N | Y/N | Y/N | pass / gap / stale | … |
| `CHEATSHEET.md` | | | | | |
| `README.md` | | | | | |
| `taste-and-feel.md` | | | | | |
| `ui.md` | | | | | |
| `ux.md` | | | | | |
| `hci.md` | | | | | |
| `a11y.md` | | | | | |
| `dx.md` | | | | | |
| `tech-stack.md` | | | | | |
| `content.md` | | | | | |

**Status legend**

| Status | Meaning |
|--------|---------|
| **pass** | Primary + critical companions present and paths resolve |
| **gap** | Missing primary or wrong domain mapped |
| **stale** | Links work but recommendations disagree with Default ⭐ / matrix |

---

## Suggested Research footer (paste into domain files)

```markdown
## Research (evidence)

| Topic | Doc |
|-------|-----|
| Primary | [`docs/research/<primary>.md`](../../docs/research/<primary>.md) |
| Versions | [`frontend-version-matrix-2026.md`](../../docs/research/frontend-version-matrix-2026.md) |
| Full index | [`docs/research/README.md`](../../docs/research/README.md) |

Research is evidence only. Defaults in this file + design SSOT win on conflict.
```

---

## Reverse map (research → decisions)

When editing a `top-*` guide, ensure the Default still matches the decision domain:

| Research cluster | Decision domain(s) |
|------------------|--------------------|
| Version matrix, peers, meta-frameworks, bundlers, runtimes, TS | `tech-stack` |
| UI libraries, CSS, icons, fonts, color, theming, layout, animation | `ui`, `taste-and-feel` |
| Empty/loading/error, forms, onboarding, notifications, RBAC UI | `ux`, `content` |
| A11y tools, browser baseline | `a11y` |
| Nielsen, perf, overlays (Fitts/targets) | `hci` |
| Governance, monorepo, lint, docs, publish, codegen | `dx` |

---

## Agent checklist (before inventing a stack list)

- [ ] Open matching `agents/decisions/*.md`  
- [ ] Pick Default ⭐  
- [ ] If versions involved → matrix + peers  
- [ ] Emit Decision block  
- [ ] Only then open one `top-*` for edge cases  

See: [`agent-stack-pick-playbook.md`](./agent-stack-pick-playbook.md).

---

## Related

| Doc | Why |
|-----|-----|
| [`research-freshness-cadence.md`](./research-freshness-cadence.md) | When to re-audit |
| [`agents/decisions/README.md`](../../agents/decisions/README.md) | Domain index |
| [`DESIGN.md`](../../DESIGN.md) | Architecture contract |
| [`AGENTS.md`](../../AGENTS.md) | Entry + conflict summary |
