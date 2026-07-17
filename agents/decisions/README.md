# Decision makers (for AI + humans)

**Motto:** *Simple. Optimal. No hidden debt.*  
Clarity over cleverness. One clear choice over five “it depends.”

## How to use

0. Skim **[`CHEATSHEET.md`](./CHEATSHEET.md)** for instant defaults.
1. Read **[`00-decision-protocol.md`](./00-decision-protocol.md)** — how to decide, when to ask, how to state the pick.
2. Open the domain file that matches the decision (UI / UX / DX / HCI / tech-stack / taste).
3. Use the ⭐ **DEFAULT** row unless a table says a different option is mandatory for the context.
4. Emit the **Decision** table block; then implement. No equal-weight laundry lists.

## Domain index

| Domain | File | Owns |
|--------|------|------|
| **Protocol** | [`00-decision-protocol.md`](./00-decision-protocol.md) | Decision process, debt scoring, output format |
| **Taste & feel** | [`taste-and-feel.md`](./taste-and-feel.md) | Product personality, density, premium vs consumer |
| **UI** | [`ui.md`](./ui.md) | Color, type, radius, elevation, layout chrome, components |
| **UX** | [`ux.md`](./ux.md) | Flows, states, feedback, forms, navigation patterns |
| **HCI** | [`hci.md`](./hci.md) | Fitts, Hick, Jakob, Nielsen, Gestalt — law-tagged tables · card [`../LAWS-CHEATCARD.md`](../LAWS-CHEATCARD.md) |
| **A11y** | [`a11y.md`](./a11y.md) | WCAG choices, contrast, status, reduced motion |
| **DX** | [`dx.md`](./dx.md) | Repo shape, APIs, facades, lint, docs for builders |
| **Tech stack** | [`tech-stack.md`](./tech-stack.md) | Framework, styling, state, packages — optimal minimal set |
| **Content** | [`content.md`](./content.md) | Copy tone, empty/error text, i18n layout impact |

## Conflict with UDS locks

If a decision doc conflicts with visual SSOT:

1. `docs/design/design-system.md` wins for **visual tokens**  
2. `docs/design/frontend-decisions.md` wins for **stack bans**  
3. These decision tables win for **which option to pick** when several valid options exist  

See also: `agents/CONFLICT-ORDER.md`.

## Naming · version · docs (cross-cutting)

| Concern | Default | Source |
|---------|---------|--------|
| Identifiers | Layer dialect (TS camel · CSS kebab · DB snake · JSON camel) | [`docs/guides/naming-standardization-versioning-playbook.md`](../../docs/guides/naming-standardization-versioning-playbook.md) |
| Packages | SemVer + Changesets | [`docs/governance/versioning.md`](../../docs/governance/versioning.md) |
| Docs | README + AGENTS + llms + CHEATSHEET + Diátaxis | [`docs/research/top-documentation-styles-2026.md`](../../docs/research/top-documentation-styles-2026.md) |
| Research | [`top-naming-standardization-versioning-docs-2026.md`](../../docs/research/top-naming-standardization-versioning-docs-2026.md) | Evidence only |

Also locked in [`../CONFLICT-ORDER.md`](../CONFLICT-ORDER.md) and [`CHEATSHEET.md`](./CHEATSHEET.md).

## Quick defaults (UDS)

| Topic | Default pick |
|-------|----------------|
| Visual personality | Authority-modern (precision, borders, 2/6/8 radius) |
| React styling | Tailwind v4 + `@uds/*` |
| Primitives | Radix behind `@uds/react` facade |
| Status | Icon + label + color; fixed status tokens |
| Motion | Tiered; safety = instant |
| Stack debt | Prefer owned facade + tokens over mega-kits |

## Research-backed rules (populate the system)

| Doc | What it adds |
|-----|----------------|
| [`agents/RULES.md`](../RULES.md) | 12 hard rules one-pager |
| [`docs/research/design-system-rules.md`](../../docs/research/design-system-rules.md) | R0–R11 industry-distilled rules |
| [`docs/design/principles.md`](../../docs/design/principles.md) | USWDS-inspired principles |
| [`docs/design/token-rules.md`](../../docs/design/token-rules.md) | 3-layer token law |
| [`docs/design/component-rules.md`](../../docs/design/component-rules.md) | States, do/don’t, docs depth |
| [`docs/design/wcag-checklist.md`](../../docs/design/wcag-checklist.md) | WCAG 2.2 AA bake-in |
| [`docs/design/nielsen-heuristics.md`](../../docs/design/nielsen-heuristics.md) | 10 heuristics → UDS |
| [`docs/research/references.md`](../../docs/research/references.md) | Source links |
