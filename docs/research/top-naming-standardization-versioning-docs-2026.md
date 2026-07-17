# Naming · files · standardization · normalization · versioning · documentation (2026 research)

**Purpose:** One decisive map for **how things are named**, **how files are laid out**, what **standardize vs normalize** mean, how **versions** work, and how **top documentation** stays AI+human readable — so Full-Stack UDS and products don’t invent parallel dialects.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass:** 2026-07-17  
**This whole repo is one folder** — see [`docs/STRUCTURE.md`](../STRUCTURE.md).

**Companions (don’t duplicate):**  
[`top-documentation-styles-2026.md`](./top-documentation-styles-2026.md) · [`top-changelog-release-notes-2026.md`](./top-changelog-release-notes-2026.md) · [`top-package-publish-registry-2026.md`](./top-package-publish-registry-2026.md) · [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md) · [`top-consistency-phases-modules-2026.md`](./top-consistency-phases-modules-2026.md) · [`../governance/versioning.md`](../governance/versioning.md) · [`../design/token-rules.md`](../design/token-rules.md) · [`../backend/guides/api-design-playbook.md`](../backend/guides/api-design-playbook.md)

---

## Six words people mix up

| Word | Means here | UDS home |
|------|------------|----------|
| **Naming convention** | Identifier style (case, prefixes, vocabulary) | This doc + token/API rules |
| **File naming** | Path/basename patterns on disk | This doc + STRUCTURE |
| **Standardization** | Pick **one** house style and enforce it | Decisions + lint + verify |
| **Normalization** | Reduce data/shape variance to a **canonical form** | DB, JSON, tokens, status |
| **Versioning** | How change is numbered and communicated | SemVer + Changesets + changelog |
| **Documentation** | How truth is written/indexed for humans+agents | Diátaxis + AGENTS + llms.txt |

**Rule:** Standardization is **process/policy**. Normalization is **data/shape**. Naming is **labels**. Versioning is **time**. Docs are **maps**.

---

# Part A — Naming conventions

## Case style matrix (⭐ defaults)

| Surface | Style | Example | Avoid |
|---------|-------|---------|-------|
| **JS/TS variables, functions** | `camelCase` | `getUserById` | `get_user_by_id` in TS |
| **React / Vue components** | `PascalCase` | `Button`, `EmptyState` | `button.tsx` export default anon only |
| **Types / interfaces** | `PascalCase` | `UserId`, `AppError` | `IUser` Hungarian |
| **Enums / const maps** | `PascalCase` type · `SCREAMING_SNAKE` or `camel` members | `Status.Danger` or `STATUS_DANGER` | Mixed per file |
| **Files (components)** | `PascalCase.tsx` **or** `kebab-case.tsx` — **one per package** | UDS: `button.tsx` + export `Button` | Mixing both in same package |
| **Files (hooks/utils)** | `camelCase.ts` or `kebab-case.ts` | `use-theme.ts` / `useTheme.ts` | Random |
| **CSS classes (UDS kit)** | `.uds-` + `kebab-case` | `.uds-button`, `.uds-empty-state` | BEM soup without prefix |
| **CSS custom properties** | `--` + `kebab-case` | `--status-danger`, `--radius-sm` | `--statusDanger` |
| **Tailwind theme keys** | Follow TW + token bridge | `@theme` maps from CSS vars | Parallel invent |
| **npm packages** | `@scope/kebab-case` | `@uds/react`, `@uds/css` | `@uds/React` |
| **Monorepo folders** | `kebab-case` | `packages/react`, `playground-vite` | `packages/React` |
| **REST paths** | `kebab-case` plural resources | `/v1/org-members` | `/v1/getOrgMembers` |
| **JSON / API fields** | `camelCase` (TS world) ⭐ | `{ "userId": "…" }` | snake in public JSON unless legacy |
| **DB columns / tables** | `snake_case` ⭐ | `org_id`, `created_at` | Camel in SQL |
| **Env vars** | `SCREAMING_SNAKE` | `DATABASE_URL` | `databaseUrl` in env |
| **Git branches** | `kebab-case` + type prefix | `feat/empty-state`, `fix/token-fouc` | Spaces, `Feature_X` |
| **Commits** | Conventional Commits | `feat(react): add EmptyState` | Novel prose only |
| **Error codes** | `SCREAMING_SNAKE` or dotted | `VALIDATION_FAILED` / `auth.session_expired` | Free text as code |
| **i18n keys** | `dot.kebab` or `dot.camel` — **one** | `empty.orders.title` | Sentence keys |
| **Feature flags** | `kebab-case` or `snake` — **one** | `billing-v2` | Random |
| **Events / metrics** | `snake_case` or `dot.snake` | `order_created` | Spaces |

### UDS package-specific naming

| Thing | Convention |
|-------|------------|
| Facade components | `PascalCase` export; file often `kebab` or lowercase (`button.tsx`) matching inventory |
| CSS kit | `.uds-*` only for public kit; no bare `.btn` in product |
| Tokens | Purpose over paint: `--primary`, not `--brandBlue2` in UI |
| Status vocabulary | **Canonical:** `danger` · `warning` · `success` · `neutral` · `info` (+ aliases only when documented) |
| Skills | `uds-<verb>` folders · `SKILL.md` |
| Docs research | `top-<topic>-2026.md` |
| Docs guides | `kebab-case.md` |
| ADR | `NNNN-short-title.md` when introduced |

## Naming principles (ranked)

| # | Principle | Why |
|---|-----------|-----|
| **1** | **One dialect per layer** | JS ≠ SQL ≠ CSS case — but **stable** within layer |
| **2** | **Purpose > paint / implementation** | `EmptyState` not `GreyBoxWithIcon` |
| **3** | **Stable public names** | Renames are **semver breaks** |
| **4** | **No Hungarian / type prefixes** | `IUser`, `strName` → modern TS |
| **5** | **No abbreviations except domain standard** | `org`, `id`, `url` OK; `usrMgrSvc` bad |
| **6** | **Plural resources in APIs** | `/orders/{id}` |
| **7** | **Booleans positive** | `isOpen`, not `isNotClosed` |
| **8** | **Events past tense or noun.action** | `order.created` |
| **9** | **Ban dual synonyms** | `danger` **or** `error` for status — pick one public (UDS: **danger**) |
| **10** | **Document exceptions** | Legacy DB snake in JSON only with adapter |

## Naming anti-patterns

| Smell | Prefer |
|-------|--------|
| `data`, `info`, `temp`, `stuff` | Domain noun |
| `Manager` / `Helper` god files | Module + clear verb |
| Same concept, three names (`user`/`account`/`member`) | Glossary + one term per context |
| Component named after library (`MuiButton`) | Facade `Button` |
| Token named after hex role | Semantic token |
| API verb in path (`/createUser`) | `POST /users` |

---

# Part B — File & folder naming

## Repo layout rules (UDS)

```text
packages/<kebab>/          # @uds/<name>
apps/<kebab>/              # playground-vite, api, worker
docs/<area>/<kebab>.md
agents/decisions/<domain>.md
.grok/skills/<skill-id>/SKILL.md
```

| Rule | Detail |
|------|--------|
| **Lowercase paths preferred** | Windows + Linux portable |
| **No spaces** | Breaks scripts/agents |
| **No version in folder name** | `react/` not `react-v2/` — version is package.json |
| **Colocate tests** | `button.test.tsx` next to source **or** `__tests__/` — pick one per package |
| **Index barrels sparingly** | Public package `index.ts` only; deep feature barrels optional |
| **Config files** | Tool defaults (`vite.config.ts`, `eslint.config.js`) — don’t invent names |

## File name by kind

| Kind | Pattern ⭐ | Notes |
|------|-----------|-------|
| React component | `button.tsx` or `Button.tsx` | **One style per package**; UDS packages: lowercase/kebab file, Pascal export |
| Hook | `use-theme.ts` / `useTheme.ts` | Match package style |
| CSS module | `button.module.css` | Rare in UDS (prefer tokens + CVA) |
| CSS foundation | `tokens.css`, `foundation.css` | kebab |
| Story | `button.stories.tsx` | Storybook CSF |
| Test | `*.test.ts(x)` or `*.spec.ts(x)` | Vitest: prefer `.test.` |
| Types-only | `types.ts` or `button.types.ts` | Avoid `I` prefix files |
| Migration SQL | `0001_init.sql` or ORM timestamp | Sequential |
| OpenAPI | `openapi.yaml` | One public contract |
| Env example | `.env.example` | Never commit secrets |
| Docs | `kebab-case.md` | Research may use `top-…-2026.md` |

## Feature / module folders

```text
features/orders/
  ui/
  api/
  model/
  index.ts          # public feature API only
modules/billing/
  api.ts
  service.ts
  repo.ts
```

**Hard rule:** Deep-import other features’ internals = banned; go through public port.

---

# Part C — Standardization vs normalization

## Standardization (policy)

**Standardize** = choose **one** way and make deviation expensive.

| Layer | Standardized thing | Enforcer |
|-------|--------------------|----------|
| UI | One facade, radius 2/6/8, status vocab | tokens, ESLint, bans |
| Code style | Formatter + lint | Prettier/Biome + ESLint |
| Stack | CHEATSHEET ⭐ | Decision protocol |
| Docs structure | Diátaxis areas + entry files | STRUCTURE, llms.txt |
| API errors | Stable `code` + Problem Details shape | api-design-playbook |
| Commits/PRs | Conventional + checklist | CI optional + human |

**Standardization anti-pattern:** “Guidelines” with no lint/verify — agents ignore soft docs.

## Normalization (canonical form)

**Normalize** = transform many inputs into **one internal representation**.

| Domain | Normalize to | Example |
|--------|--------------|---------|
| **Strings** | Unicode NFC, trim policy | emails lowercased at boundary |
| **IDs** | Opaque string or ULID/UUID — one | Don’t mix int + uuid casually |
| **Money** | Integer minor units **or** decimal type — one | Never float |
| **Time** | UTC `timestamptz` in DB; ISO-8601 on wire | No local TZ in storage |
| **Status** | Fixed enum set | `danger|warning|success|neutral|info` |
| **JSON null vs omit** | Document; prefer omit optional | Don’t dual-meaning null |
| **Pagination** | Cursor shape | One list contract |
| **Tenant** | `org_id` on rows | Server truth |
| **CSS color** | OKLCH tokens → computed | No ad-hoc hex in features |
| **Errors** | `AppError` / Problem Details | Map vendor errors at edge |

**Normalization anti-pattern:** “Normalize in five layers differently” (client, BFF, API, ORM, DB each reshape).

### Decision tree

```text
Many ways to say the same thing in policy?
  → STANDARDIZE (pick ⭐, ban rest)

Many shapes of the same data at rest/wire?
  → NORMALIZE at the boundary (API/Zod/ORM)

Name wrong but shape ok?
  → Rename carefully (semver) or alias during migration
```

---

# Part D — Versioning

## Package / library versioning (UDS)

| Rule | Detail |
|------|--------|
| **SemVer** | `MAJOR.MINOR.PATCH` |
| **0.x** | Breaking allowed between **minors** until 1.0 — still changelog |
| **1.x+** | Breaking = major; additive = minor; fix = patch |
| **Tool** | **Changesets** ⭐ for monorepo version + changelog SSOT |
| **Peers** | React, TW v4 declared; see peer matrix |
| **Tokens rename** | Breaking for consumers of CSS vars |
| **Class / prop rename** | Breaking |
| **Deprecation** | Alias ≥1 minor (1.x) or documented window on 0.x |

Canonical short table: [`../governance/versioning.md`](../governance/versioning.md).

## What each package’s “break” means

| Package | Additive (minor) | Breaking (major / 0.x minor) |
|---------|------------------|------------------------------|
| `@uds/tokens` | New tokens | Rename/remove semantic meaning |
| `@uds/css` | New classes | Class rename/remove |
| `@uds/tailwind` | New bridges | Theme key renames |
| `@uds/react` | New components/props | Prop/API/behavior breaks |
| `@uds/validation` | New schemas/helpers | Error shape / export breaks |

## App / API versioning

| Surface | Stance ⭐ |
|---------|----------|
| **Web app deploy** | Continuous deploy; no user-facing “v3 app” |
| **Public REST** | URL or header version when external; `/v1` common |
| **Internal tRPC** | No URL version; deploy atomic with clients in monorepo |
| **Webhooks** | Version event payload or type name |
| **DB migrations** | Expand/contract; never edit applied migration |
| **Feature flags** | Temporary product versioning — kill switches dated |

## Changelog & notes

| Audience | Artifact |
|----------|----------|
| Engineers | Keep a Changelog / Changesets / GitHub Release |
| End users | Curated What’s New (not raw commits) |
| Integrators | Migration guide on breaking |

See [`top-changelog-release-notes-2026.md`](./top-changelog-release-notes-2026.md).

## Versioning anti-patterns

| Smell | Prefer |
|-------|--------|
| Silent rename of public token/prop | Deprecate + Changeset |
| `latest` as only pin in apps | Lockfile + range policy |
| Marketing “v2” with no semver | Separate product naming from package version |
| Edit published migration | New forward migration |
| Dual changelogs that disagree | One eng SSOT → derive others |

---

# Part E — Top documentation (map)

**Deep research:** [`top-documentation-styles-2026.md`](./top-documentation-styles-2026.md) — this section is the **standardization layer** over that research.

## Top documentation stack (UDS ⭐)

| # | Artifact | Role |
|---|----------|------|
| **1** | `README.md` | Human door |
| **2** | `AGENTS.md` | Agent contract |
| **3** | `llms.txt` | LLM/doc map |
| **4** | `agents/decisions/CHEATSHEET.md` | ⭐ defaults |
| **5** | Diátaxis split | `docs/start` tutorials · `docs/guides` how-to · `docs/*` reference · research explanation |
| **6** | OpenAPI / typed contracts | Public API |
| **7** | ADR | Long-lived architecture |
| **8** | Playbooks / runbooks | Ops + API + consistency |
| **9** | `SKILL.md` | Agent procedures |
| **10** | Storybook / playgrounds | Living UI reference |

## Doc naming & placement

| Kind | Path pattern |
|------|----------------|
| Start / onboarding | `docs/start/*.md` |
| How-to | `docs/guides/<job>.md` |
| Backend how-to | `docs/backend/guides/<job>.md` |
| Research landscape | `docs/research/top-<topic>-2026.md` |
| Design SSOT | `docs/design/*` |
| Governance | `docs/governance/*` |
| Architecture | `docs/architecture/*` |
| Team | `docs/team/*` |

## Documentation quality bar

| Must | Must not |
|------|----------|
| Tables + ⭐ defaults | Option spam without pick |
| Stable paths (agents bookmark) | Move files without redirects/links update |
| Commands that run | Pseudo-commands |
| Explicit bans | Soft “consider maybe” only |
| Last-updated or research date on living docs | Undated eternal truth claims |
| Link depth | Paste entire research into AGENTS |

## “Top documentation” sources (industry patterns 2026)

| Pattern | Use in UDS |
|---------|------------|
| **AGENTS.md** open format | Required root |
| **llms.txt** | Required root |
| **Diátaxis** | Organize docs tree |
| **Keep a Changelog + SemVer** | Packages |
| **ADR (Nygard)** | Foundations |
| **OpenAPI** | Public HTTP |
| **CODEOWNERS + CONTRIBUTING** | Governance |
| **Storybook CSF** | Components |
| **Runbooks** | Incidents / restore |
| **Specs as markdown in PR** | Features (short) |

---

## Decision trees

### Naming

```text
Public API / package export?
  → Stable, purpose-led, Pascal/camel by language rules
CSS / tokens?
  → kebab + --prefix / .uds-
DB?
  → snake_case
JSON to TS clients?
  → camelCase ⭐ (map from DB at boundary)
```

### Standardize vs normalize

```text
Policy divergence → standardize (one ⭐)
Data shape divergence → normalize at boundary
Both → standardize names + normalize payloads
```

### Version bump

```text
Bug fix only → patch
New additive API/token/class → minor
Rename/remove/behavior break → major (or 0.x minor + changelog)
Unsure → treat as break; document
```

### Where to document

```text
How do I do X? → guides/
What is default? → CHEATSHEET
Why did we choose? → ADR or research
What must agents never do? → BANNED + AGENTS
What changed in package? → Changeset/changelog
```

---

## Anti-patterns (combined)

| Smell | Prefer |
|-------|--------|
| Three case styles in one package | One file+export dialect |
| `utils.ts` 2000 lines | Domain modules |
| Docs in Notion + Git disagree | Git is SSOT; Notion is mirror |
| Normalize email in UI only | Normalize at API boundary |
| Version in folder names | package.json + git tags |
| Marketing version = npm version | Separate product codenames |
| Research as override of CHEATSHEET | Research informs; decisions win |

---

## Decision blocks

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | camelCase JSON · snake_case DB · map at ORM/Zod boundary |
| **Domain** | DX · Stack |
| **Why** | TS ergonomics + SQL convention; single adapter |
| **Source** | docs/research/top-naming-standardization-versioning-docs-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Changesets + SemVer; 0.x breaking between minors allowed with changelog |
| **Domain** | DX |
| **Why** | Monorepo honesty; consumer trust |
| **Source** | docs/governance/versioning.md · this research |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Status vocab danger/warning/success/neutral/info only |
| **Domain** | UI · Content |
| **Why** | Normalization of status; no tomato/error dual |
| **Source** | DESIGN.md KD-23 · token-rules · this research |
```

---

## Practical UDS defaults (copy)

| Concern | Default |
|---------|---------|
| **TS/JS** | camelCase · Pascal components/types |
| **CSS / tokens** | kebab · `--*` · `.uds-*` |
| **Packages / folders** | `@uds/kebab` · kebab paths |
| **REST** | kebab paths · plural · camel JSON |
| **DB** | snake_case |
| **Env** | SCREAMING_SNAKE |
| **Git** | Conventional Commits · kebab branches |
| **Standardize** | One facade, one status vocab, one lint/format |
| **Normalize** | UTC, money integers, status enum, Zod at edge |
| **Version** | SemVer + Changesets · 0.x noted |
| **Docs** | README + AGENTS + llms + CHEATSHEET + Diátaxis |

---

## Related playbooks

| Doc | Role |
|-----|------|
| [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) | Checklists & cheat tables |
| [`top-documentation-styles-2026.md`](./top-documentation-styles-2026.md) | Doc frameworks deep dive |
| [`../governance/versioning.md`](../governance/versioning.md) | Package semver SSOT |
| [`../guides/release-publish.md`](../guides/release-publish.md) | Publish workflow |
| [`../design/token-rules.md`](../design/token-rules.md) | Token naming |
| [`../backend/guides/api-design-playbook.md`](../backend/guides/api-design-playbook.md) | API naming |

**Last research pass:** 2026-07-17
