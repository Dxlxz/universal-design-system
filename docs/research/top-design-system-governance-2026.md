# Top design system governance (2026 research)

**Purpose:** Govern **how UDS evolves** — versioning, deprecation, contribution, RFCs/ADRs, reviews, and when to add components vs compose — so the facade stays coherent and consumers don’t inherit hidden debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Facade owns primitives; **no dual DS**; tokens first; semantic status fixed; radius 2/6/8 (or documented persona); Changesets for package bumps; conflict order: visual SSOT → frontend decisions → runtime CSS → DESIGN.md → research.  
**Default:** **Semver per package** + **Changesets SSOT**; **ADRs for durable architecture**; **RFC for multi-package API shape**; deprecation = warn → one release cycle → remove (stricter on `1.x`; flexible on `0.x`); **compose first**, add components only when reuse + a11y + API stability justify it.

Sources: Brad Frost / Sparkbox DS governance notes, Adobe Spectrum / Material contribution models, Changesets monorepo versioning, OpenAPI-style deprecation, ADR (Nygard) practice, design system “should this be a component?” heuristics 2025–2026.

**Companions:** [`docs/governance/versioning.md`](../governance/versioning.md) · [`top-naming-standardization-versioning-docs-2026.md`](./top-naming-standardization-versioning-docs-2026.md) · [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) · [`docs/adr/0001-uds-foundations.md`](../adr/0001-uds-foundations.md) · [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) · [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) · [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) · [`top-package-publish-registry-2026.md`](./top-package-publish-registry-2026.md) · [`top-changelog-release-notes-2026.md`](./top-changelog-release-notes-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md)

---

## Core problems (don’t mix them)

| Problem | Question | Mechanism |
|---------|----------|-----------|
| **What is true** | Which doc wins? | Conflict order + SSOT |
| **What shipped** | Which version has which API? | Semver + changelog |
| **What changes** | How do we break safely? | Deprecation policy |
| **Who decides** | Design vs eng vs agent? | Decision protocol + review |
| **What exists** | Component or composition? | Inventory + “compose first” |
| **How we remember** | Why did we pick this? | ADR / RFC / Decision block |

**Hard rule:** Research docs (**this folder**) are **evidence**, not overrides. Implementers follow `docs/design/*` + `agents/decisions/*` when they conflict with research.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Facade owns primitives** | Features import `@uds/react` / `.uds-*` — never raw Radix/MUI in product |
| **No dual design systems** | Second kit = theme war + bundle + a11y drift |
| **Tokens before components** | New paint = token/persona/brand first |
| **Status vocabulary fixed** | Brand fashion must not redefine danger/success |
| **Changesets for releases** | Human memory is not a changelog |
| **Decision blocks for choices** | Agents/humans leave a trail ([`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)) |
| **Inventory updated** | New component without inventory entry is invisible debt |
| **A11y is merge gate** | WCAG 2.2 AA on facade — not “app will fix later” |
| **Empty/loading/error** | Patterns documented; components support states |
| **0.x honesty** | Breaking minors allowed until 1.0 — still communicate |

---

## Top governance practices (2026)

| # | Practice | Role | Best for | UDS stance |
|---|----------|------|----------|------------|
| **1** | **Semver per `@uds/*` package** | Contract | Consumer trust | ⭐ **Default** |
| **2** | **Changesets** | Version + changelog SSOT | Monorepo libs | ⭐ **Default** |
| **3** | **Deprecation policy** | Safe removal | Public props/classes | ⭐ Required |
| **4** | **ADR (Architecture Decision Records)** | Durable why | Foundations, stack locks | ⭐ **Default for architecture** |
| **5** | **RFC / design proposal** | Multi-stakeholder API | New complex components | ⭐ When cross-cutting |
| **6** | **Design + eng review** | Quality gate | Visual + API + a11y | ⭐ On facade PRs |
| **7** | **Compose-first component policy** | Scope control | Avoid kit bloat | ⭐ **Default** |
| **8** | **Contribution model (CODEOWNERS / paths)** | Who merges what | Tokens vs React vs docs | ⭐ |
| **9** | **Conflict order doc** | Source priority | Agents + humans | ⭐ Already UDS |
| **10** | **“Anything goes” wiki** | Anti-pattern | Chaos | ❌ |

**Honorable:** Support windows matrix, codemods for breaks, Storybook as contract tests, visual regression gates, office hours, adoption scorecards, lint rules forbidding raw Radix imports, RFC templates in-repo.

---

## Package semver map (UDS)

Align with [`docs/governance/versioning.md`](../governance/versioning.md):

| Package | Additive (minor) | Breaking (major; or 0.x minor) |
|---------|------------------|--------------------------------|
| **`@uds/tokens`** | New tokens | Rename/remove semantics; status meaning change |
| **`@uds/css`** | New classes, themes | Class renames; required import order breaks |
| **`@uds/tailwind`** | New bridges | Theme key renames |
| **`@uds/react`** | New components/props | Prop/API removes; behavior breaks a11y contract |
| **`@uds/eslint-config`** | New rules as warn | Error rules that fail CI broadly |
| **`@uds/cli`** | New generators | Command/flag removes |

| Policy | Detail |
|--------|--------|
| **0.x** | Breaking allowed between minors until 1.0 — still Changeset + notes |
| **1.x+** | Strict semver; deprecation window required for public API |
| **Peer deps** | React / Tailwind peers documented in peer compatibility research |
| **Coordinated release** | Tokens + CSS + React often bump together when contracts couple |

---

## Comparison matrix — change communication

| Tool | Granularity | Consumer signal | Automation | UDS fit |
|------|-------------|-----------------|------------|---------|
| **Changesets ⭐** | Per-package bump intent | Changelog + version | **Excellent** | **Default** |
| **Conventional commits only** | Commit-level | Needs release tool | Good | Supplement, not sole |
| **semantic-release** | Fully automated | Changelog | Excellent | Alt if not Changesets |
| **release-please** | PR-based | Changelog | Excellent | GH-native alt |
| **Manual CHANGELOG edits** | Ad hoc | Easy to forget | Poor | ❌ sole process |
| **Discord “we shipped”** | Rumor | None | None | ❌ |

---

## Comparison matrix — decision artifacts

| Artifact | Lifespan | Audience | When |
|----------|----------|----------|------|
| **Decision block** (protocol) ⭐ | PR / chat | Agents + reviewers | Everyday design/stack picks |
| **ADR ⭐** | Years | All implementers | Foundations, package boundaries, registry |
| **RFC** | Weeks–months | DS maintainers + leads | New subsystem, multi-package API |
| **Research doc** | Living evidence | Everyone | Options landscape — **not law** |
| **Storybook story** | Living | Consumers | Behavior contract |
| **Slack thread** | Days | — | ❌ sole record |

---

## Deprecation policy (recommended)

### Public API surfaces

| Surface | Examples |
|---------|----------|
| React props / component names | `Button`, `variant` |
| CSS classes | `.uds-btn` |
| CSS variables (semantic) | `--primary` |
| CLI flags | `uds add` |

### Lifecycle

```text
1. Annotate deprecated (JSDoc, story, changelog)
2. Provide replacement + codemod/docs path
3. Keep behavior for deprecation window
4. Remove in next major (1.x+) or announced 0.x minor
5. Inventory + migration note updated
```

| Line | Window (guideline) |
|------|---------------------|
| **0.x** | Prefer same minor announce + next minor remove for small APIs; batch breaks |
| **1.x+** | Minimum **one minor** with warn, remove on **next major** |
| **Tokens semantic rename** | Treat as major; provide alias period when possible |
| **Status meaning change** | Major + migration — nearly never for fashion |

### Do not

| Anti-pattern | Why |
|--------------|-----|
| Silent prop remove | Breaks consumers without signal |
| Deprecate without replacement | Abandonware API |
| Keep forever “deprecated” | Kit rot |
| Reuse prop name with new meaning | Worst class of break |

---

## Contribution model

### Suggested ownership (paths)

| Path | Owns | Review focus |
|------|------|--------------|
| `packages/tokens`, token docs | Design systems + eng | Contrast, layers, brand/status rules |
| `packages/css` | DS eng | Kit CSS, motion, themes |
| `packages/react` | DS eng | API, a11y, CVA variants |
| `packages/tailwind` | DS eng | Bridge non-circularity |
| `agents/*`, `docs/design/*` | DS leads | Conflict order, decisions |
| `docs/research/*` | Anyone | Evidence quality — not canon override |
| Playgrounds / Storybook | DS eng | Visual proof |

### PR types

| Type | Requirements |
|------|----------------|
| **Token change** | Light+dark check; brand pack still valid; tests for required vars |
| **Component API** | Story + a11y notes; inventory update; Changeset |
| **Visual only** | Screenshot / visual QA when available; radius/motion compliance |
| **Docs only** | Conflict order awareness; no fake “API changed” without code |
| **Breaking** | Migration section; deprecation history if 1.x |

### Review checklist (facade)

- [ ] No raw Radix/MUI export leakage as public recommendation  
- [ ] Semantic tokens only in stories/examples  
- [ ] Status uses icon + label + color  
- [ ] Focus / keyboard / reduced motion  
- [ ] Loading/empty/error if async pattern  
- [ ] Radius 2/6/8 (or persona import)  
- [ ] Changeset added when publishable surface changes  
- [ ] Decision block if non-default taste/stack choice  

---

## “Facade owns primitives”

| Allowed in apps | Forbidden in apps |
|-----------------|-------------------|
| `@uds/react` components | `import * as Dialog from '@radix-ui/react-dialog'` in features |
| `.uds-*` classes | Second kit (MUI Button beside UDS Button) |
| Local composition of UDS pieces | Copy-paste fork of Button “with one tweak” permanently |
| App-level layout shells | App re-implementing design tokens as hex |

**Exception:** Building **inside** `packages/react` — Radix is an implementation detail of the facade.

**Escape hatch:** Product-specific composite in `apps/.../components` composed from UDS — promote to `@uds/react` only when reuse + stability proven.

---

## When to add a component vs compose

### Compose first ⭐

| Signal | Action |
|--------|--------|
| One screen needs a special layout | Compose Card + Stack + Button |
| One-off marketing module | App-local; don’t kit it |
| Slight spacing variant | Tokens / density — not `ButtonSpecial` |

### Add to `@uds/react` when most are true

| Criterion | Why |
|-----------|-----|
| **≥2–3 products/surfaces** reuse | Avoid speculative kit bloat |
| **A11y is non-trivial** | Focus trap, roving tabindex, etc. |
| **API can stabilize** | Variants finite; not one-off props forever |
| **Token mapping clear** | No new paint system |
| **Documented in inventory** | Discoverable |
| **Storybook + tests** | Contract |

### Reject / redirect

| Request | Better answer |
|---------|----------------|
| “Airbnb-style datepicker with 40 props” | Headless + UDS chrome; or dedicated research |
| “Just export raw Radix” | Defeats facade |
| “Purple gradient hero component” | Banned chrome pattern |
| Undeclared persona or radius scale for one PM | Use the neutral base or a documented persona import, not a fork |

See inventory: [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md).

---

## RFC vs ADR vs Decision block

```text
Everyday UI/UX/stack choice in a PR?
  → Decision block (protocol) ⭐

Cross-cutting package contract or multi-week design?
  → RFC (problem, options, default ⭐, migration)

Foundational “we will not revisit weekly”?
  → ADR ⭐ (e.g. foundations, registry, facade)

Exploring industry options?
  → Research doc (this tree) — pick defaults, don’t leave equal-weight mush
```

**Agent rule:** Open `agents/decisions/*.md`, pick Default ⭐, emit Decision block — do not dump undecided option lists ([`agents/decisions/README.md`](../../agents/decisions/README.md)).

---

## Breaking change process

```text
1. Identify surface (prop, class, token, peer)
2. Classify: additive | fix | breaking
3. Prefer compat path (alias, dual prop window)
4. Changeset: major (or 0.x minor break) + migration notes
5. Codemod if high blast radius
6. Update design SSOT / inventory / peers doc
7. Publish via registry pipeline
8. Announce in release notes (not only commit title)
```

| Break type | Example | Extra care |
|------------|---------|------------|
| **Token rename** | `--accent` → `--primary` | Alias period |
| **CSS class rename** | `.uds-button` → `.uds-btn` | Grep-friendly codemod |
| **Prop rename** | `isLoading` → `pending` | TS + codemod |
| **Peer bump** | React 18 → 19 | Peer compatibility doc |
| **Behavior** | Focus no longer moves | Treat as break even if types same |

---

## Comparison matrix — contribution openness

| Model | Speed | Consistency | Fit |
|-------|-------|-------------|-----|
| **Core team only** | Med | **High** | Early UDS |
| **Core + RFC from anyone ⭐** | High | High | **Growth default** |
| **Fully open drive-by components** | High | **Low** | ❌ without gates |
| **Design-only dictates, eng rubber stamp** | Low | Visual ok / API weak | ❌ |
| **Eng-only, design ignored** | Med | API ok / slop risk | ❌ |

**UDS:** Core maintainers merge facade; proposals welcome via RFC/PR; research can be broad.

---

## Decision tree

```text
Changing tokens/CSS/React public surface?
  → Add Changeset ⭐
  → Update inventory/stories if component
  → Check conflict order + status/radius rules

Is it a foundation lock (registry, facade, stack)?
  → ADR ⭐

Is it a large new component/subsystem?
  → RFC → compose-first test → implement → inventory

Can app compose existing primitives?
  → Compose in app ⭐ — do not grow kit prematurely

Breaking consumers?
  → Deprecate + migration; major (or honest 0.x)
  → Never silent remove on 1.x

Agent choosing defaults?
  → decisions/*.md Default ⭐ + Decision block
  → Research is evidence only
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Changesets + semver per package; ADR for foundations; compose-first kit growth |
| **Domain** | DX / governance |
| **Why** | Coordinated `@uds/*` releases; durable why; prevents dual DS and kit bloat |
| **Rejected** | Wiki-only process; drive-by raw Radix exports; silent breaks |
| **Debt risk** | Low |
| **Source** | docs/research/top-design-system-governance-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Two UI kits “for now” | Permanent dual DS |
| Token rename without Changeset | Consumer mystery upgrades |
| Research doc overrides design SSOT | Canon inversion |
| Component added without inventory/story | Ghost API |
| Deprecate without replacement | Dead ends |
| Brand pack edits status tokens | Governance + UX fail |
| Agents invent equal-weight option lists | Indecision debt |
| Publish from red `verify` | Trust collapse |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One facade, one token SSOT | App-level Radix + UDS mix |
| Changesets on publishable changes | “We’ll note it later” |
| ADR for foundations | Redesign architecture in random PR description only |
| Compose first | Speculative 50-component backlog |
| Deprecation windows on 1.x | Silent removals |
| Design + eng + a11y review | Visual LGTM only |
| Update conflict-aware docs | Let agents follow outdated research over SSOT |

---

## Alignment with monorepo tools

| Layer | UDS default |
|-------|-------------|
| PM / workspaces | pnpm |
| Tasks | Turborepo + `pnpm run verify` |
| Versioning | Changesets ⭐ |
| CI | GitHub Actions |
| Registry | GitHub Packages (private) — see publish research |
| Scope | `@uds/*` |

Details: [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md), [`top-cicd-2026.md`](./top-cicd-2026.md), [`top-package-publish-registry-2026.md`](./top-package-publish-registry-2026.md).

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-package-publish-registry-2026.md`](./top-package-publish-registry-2026.md) | How versions leave the building |
| [`top-cicd-2026.md`](./top-cicd-2026.md) | Verify + release pipelines |
| [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md) | Storybook / portals as contracts |
| [`top-visual-qa-2026.md`](./top-visual-qa-2026.md) | Visual gates on facade |
| [`top-component-codegen-2026.md`](./top-component-codegen-2026.md) | Generators must not fork DS |
| [`design-system-rules.md`](./design-system-rules.md) | Industry R0–R11 distilled |
| [`agents/RULES.md`](../../agents/RULES.md) | Hard agent rules |

---

## References

- Nygard — Documenting architecture decisions (ADRs)  
- Changesets documentation — multi-package versioning  
- Design system contribution guides (Spectrum, Material, Carbon patterns)  
- Semver.org — version semantics  
- UDS: `docs/governance/versioning.md`, `docs/adr/0001-uds-foundations.md`  
- UDS conflict order: `agents/CONFLICT-ORDER.md`  

**Last research pass:** 2026-07-17
