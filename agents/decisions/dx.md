# DX — decision maker

**Domain:** Developer experience — structure, APIs, change cost.  
**Motto:** *Simple. Optimal. No hidden debt.*  
DX debt becomes product debt within one quarter.

---

## Code ownership model

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Owned facade (`@uds/react` / `components/ui`)** ⭐ | Kit-swappable; one import path; **reusable** | Thin wrapper work | Low | Always for multi-app / long life |
| App imports MUI/Chakra directly | Fast start | Theme + upgrade hell | High | Prototypes only |
| Copy-paste registry only | No package publish | Drift across apps — **reuse theater** | High | Single short-lived demo |

**Pressed:** [`docs/design/reusability.md`](../../docs/design/reusability.md) — compose → system PR → domain-local; promote at 2+ uses.

---

## Styling approach (implementation)

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Tokens + TW v4 utilities** ⭐ | Speed + consistency | Must learn tokens | Low | React product apps |
| Tokens + `.uds-*` only | Framework free | Less composability | Low | Multi-framework / HTML |
| CSS Modules + vars | Scoped | More files | Low | Non-TW React |
| UnoCSS / Panda alone | Fast / typed | Dual if + TW | Med | Only if **not** UDS React path |
| CSS-in-JS runtime | Colocated | SSR/bundle cost | Med–High | Avoid as system primary |
| Bootstrap / DaisyUI | Fast kits | Dual design system | High | Never with UDS |
| Utility-only no tokens | Fast hack | Incoherent UI | High | Never for product |

**Research:** [`docs/research/top-css-libraries-2026.md`](../../docs/research/top-css-libraries-2026.md)

---

## Monorepo vs many repos

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **DS monorepo (pnpm + turbo)** ⭐ | Atomic changes; shared CI | Tooling learning | Low | UDS itself; multi-package |
| DS inside product monorepo | Simple | Hard to reuse | Med | Single product forever |
| Publish-only packages | Clear versioning | Cross-PR friction | Low | After 0.1 when multi-consumer |

---

## API shape for components

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **DOM-like props** (`onClick`, `disabled`, `variant="primary"`) ⭐ | Predictable; less lock-in | — | Low | UDS default |
| Library dialect (`onPress`, `isDisabled`) | Matches one kit | Migration tax | Med | Only for temporary compat |
| Infinite prop surface | Flexible | Unmaintainable | High | Prefer composition |

---

## Validation & types

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Shared Zod (or equiv) client+server** ⭐ | One source of truth | Schema discipline | Low | Full-stack apps |
| Duplicate types manually | — | Drift | High | Never |
| `any` for speed | Ships today | Runtime landmines | High | Never in DS |

---

## Docs for agents & humans

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **AGENTS.md + decision tables** ⭐ | AI decisive | Must maintain | Low | This repo |
| Tribal Slack knowledge | — | Bus factor | High | Never |
| Storybook only | Visual | No rules | Med | Pair with AGENTS |

**Research:** [`top-documentation-styles-2026.md`](../../docs/research/top-documentation-styles-2026.md) · [`top-naming-standardization-versioning-docs-2026.md`](../../docs/research/top-naming-standardization-versioning-docs-2026.md)

---

## Naming · files · standardize · normalize

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **One dialect per layer** (camel TS · Pascal components · kebab CSS/pkg · snake DB · camel JSON) ⭐ | Agents + humans share rules | Map at boundary | Low | Always |
| Mix cases randomly per file | Fast local | Chaos at scale | High | Never |
| snake_case JSON to “match DB” | Less mapping | Bad TS ergonomics | Med | Only forced legacy APIs |
| Version numbers in folder names | “Clear” | Breaks imports on bump | High | Never — use package.json |

**Playbook:** [`naming-standardization-versioning-playbook.md`](../../docs/guides/naming-standardization-versioning-playbook.md)  
**SemVer:** [`docs/governance/versioning.md`](../../docs/governance/versioning.md)

| Concern | ⭐ Default |
|---------|-----------|
| Standardize | One facade · one status vocab · one lint/format |
| Normalize | UTC · money unit · Zod at edge · status enum |
| Version tool | Changesets + SemVer; 0.x break between minors with changelog |
| Public rename | Deprecate → alias → Changeset → remove |

---

## Tooling burden

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Lint ban + golden token test** ⭐ | Cheap enforcement | — | Low | Always |
| Heavy codegen day-0 (SD, multi-platform) | Future multi-native | Tooling theater | Med–High | After web tokens stable |
| No checks | Speed | Entropy | High | Never |

---

## DX decision tree

```text
Will >1 app use this UI?
  → Yes: packages + facade + tokens
  → No single app: still facade folder (cheap insurance)

Can a junior change a button safely?
  → If no: simplify API / remove dual kits

Is this “temporary”?
  → Assume permanent → pick low debt
```
