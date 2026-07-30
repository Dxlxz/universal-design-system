# Naming · standardization · normalization · versioning · docs — playbook

**Purpose:** Day-to-day checklists so agents and humans name things the same way, standardize policy, normalize data, version honestly, and put docs in the right place.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17  
**Research:** [`../research/top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md)  
**Docs styles (deep):** [`../research/top-documentation-styles-2026.md`](../research/top-documentation-styles-2026.md)  
**Semver SSOT:** [`../governance/versioning.md`](../governance/versioning.md)

---

## 1. Naming cheat sheet (print this)

| Surface | Style | Example |
|---------|-------|---------|
| Variables / functions | `camelCase` | `createOrder` |
| Components / types | `PascalCase` | `EmptyState`, `AppError` |
| React files (UDS pkgs) | lowercase / `kebab` + Pascal export | `button.tsx` → `Button` |
| CSS classes | `.uds-kebab` | `.uds-button` |
| CSS variables | `--kebab` | `--status-danger` |
| npm / folders | `kebab-case` | `@uds/react`, `playground-vite` |
| REST paths | kebab plural | `/v1/org-members` |
| JSON fields | `camelCase` | `orgId` |
| DB | `snake_case` | `org_id` |
| Env | `SCREAMING_SNAKE` | `DATABASE_URL` |
| Branches | `type/kebab` | `feat/empty-state` |
| Commits | Conventional | `feat(css): add empty state` |
| Error codes | `SCREAMING_SNAKE` or `domain.reason` | `VALIDATION_FAILED` |
| Status | fixed set | `danger` `warning` `success` `neutral` `info` |
| i18n keys | one dialect | `empty.orders.title` |
| Research docs | `top-<topic>-2026.md` | — |
| Guides | `kebab-case.md` | — |

### Glossary rule

Pick **one product word** per concept (user vs member vs account). Put dual meanings in a one-page glossary if the domain forces it — don’t free-rename in each PR.

### Rename policy

| Scope | Action |
|-------|--------|
| Private / unexported | Rename freely |
| Public package API / CSS class / token | Deprecate → alias → Changeset → remove later |
| DB column | Expand/contract migration; dual-write if needed |
| API JSON field | Version or dual-field window |

---

## 2. File & folder checklist

- [ ] Paths **lowercase kebab** (or agreed package style) — no spaces  
- [ ] No version numbers in folder names (`react/` not `react-v2/`)  
- [ ] Tests: `*.test.ts(x)` colocated **or** `__tests__/` — match package  
- [ ] Stories: `*.stories.tsx` next to component when Storybook covers it  
- [ ] Features export only via `features/<name>/index.ts` (or documented public path)  
- [ ] Backend modules: `modules/<domain>/{api,service,repo}.ts`  
- [ ] New doc: right Diátaxis bucket (start / guides / research / design / governance)

### New file quick picker

```text
UI component?     → packages/react or app features/…/ui/
Token/CSS?        → packages/tokens or packages/css
API route?        → apps/api + modules/<domain>
How-to?           → docs/guides/ or docs/backend/guides/
Landscape/why?    → docs/research/top-…
Package policy?   → docs/governance/
Agent default?    → agents/decisions/ + CHEATSHEET row if ⭐
```

---

## 3. Standardization checklist (policy)

| Area | One standard | Ban |
|------|--------------|-----|
| UI kit | `@uds/react` or `.uds-*` | Second kit |
| Radius / motion | 2/6/8 · motion tiers | Random radii |
| Status words | danger/warning/success/neutral/info | tomato / error dual |
| Format/lint | One formatter + ESLint or Biome | Dual format wars |
| Stack picks | CHEATSHEET ⭐ | Option spam PRs |
| Consume UDS | workspace **or** npm | Both + submodule dual |
| Money | Integer minor **or** decimal type | float |
| Time storage | UTC timestamptz | Local TZ in DB |
| Lists | Cursor pagination contract | Random page shapes per endpoint |

**PR question:** “Did I introduce a second way to do an existing thing?” If yes → stop or ADR.

---

## 4. Normalization checklist (data/shape)

At **every boundary** (HTTP in, worker job, file import):

- [ ] Validate with **Zod** (or schema SSOT)  
- [ ] Map DB `snake_case` → JSON `camelCase` in one place  
- [ ] Timestamps → ISO-8601 UTC on wire  
- [ ] Status → enum; reject unknown  
- [ ] Money → canonical unit  
- [ ] IDs → one type (string ULID/UUID)  
- [ ] Errors → `AppError` / Problem Details with stable `code`  
- [ ] Trim/normalize emails/usernames per product rules  
- [ ] Tenant `org_id` from **server** context, not client trust alone  

### Normalize vs display

| Layer | Holds |
|-------|--------|
| DB / domain | Canonical normalized values |
| API JSON | Stable contract (camel) |
| UI | Presentation only (labels, formatting via `Intl`) |

Never “fix” canonical data only in the React tree.

---

## 5. Versioning checklist

### Before merge that touches public `@uds/*`

- [ ] Additive only? → minor Changeset  
- [ ] Rename/remove/behavior break? → major (or 0.x minor + loud changelog)  
- [ ] Token/class/prop deprecation path documented?  
- [ ] Peer matrix still true? (`uds-peer-compatibility`)  
- [ ] Migration note if consumers must change imports/CSS  

### App / API

- [ ] Public HTTP break? → version path/header or coordinated deploy  
- [ ] Internal monorepo tRPC? → atomic deploy OK  
- [ ] DB? → expand/contract; never rewrite applied migration  
- [ ] User-facing notes? → curated What’s New ≠ eng changelog dump  

### Commands (when Changesets enabled)

```bash
pnpm changeset          # declare impact
pnpm changeset version  # bump + changelog
# publish via CI / release-publish guide
```

See [`release-publish.md`](./release-publish.md) · [`upgrade-uds.md`](./upgrade-uds.md).

---

## 6. Documentation checklist

### Where does this go?

| Content | Put it in |
|---------|-----------|
| First hour setup | `docs/start/` |
| How to wire X | `docs/guides/` or `docs/backend/guides/` |
| ⭐ default pick | `agents/decisions/CHEATSHEET.md` + domain table |
| Hard ban | `agents/BANNED-PATTERNS.md` / RULES |
| Why / landscape | `docs/research/top-…` |
| Durable architecture choice | ADR under `docs/architecture/` or `docs/adr/` |
| Semver policy | `docs/governance/versioning.md` |
| Agent procedure | `.grok/skills/*/SKILL.md` |
| Human map | `README.md` |
| Agent map | `AGENTS.md` + `llms.txt` |

### Every living doc

- [ ] Purpose + motto line
- [ ] Primary reader, scope, status, and canonical owner are clear
- [ ] Plain professional English; define jargon and acronyms where they first matter
- [ ] Binding rules, defaults, exceptions, assumptions, and open questions are explicit
- [ ] Tables where agents must pick
- [ ] Links to SSOT (not copy-paste dual truth)
- [ ] Reusable templates/checklists used instead of near-duplicate guidance
- [ ] Last updated or research date
- [ ] Indexed from README/research/guides/INDEX when critical

### Agent-facing bar

- [ ] Paths stable
- [ ] Commands copy-pasteable
- [ ] ⭐ defaults explicit
- [ ] Bans explicit
- [ ] No “see Notion” as only source

**Canonical prose policy:** [`documentation-standards.md`](../governance/documentation-standards.md) · **research basis:** [`top-documentation-styles-2026.md`](../research/top-documentation-styles-2026.md).

---

## 7. Combined PR checklist

- [ ] **Names** match layer dialect (TS/CSS/DB/API)  
- [ ] **Files** match package folder conventions  
- [ ] **No second standard** for same job  
- [ ] **Boundaries normalize** (Zod/map/errors)  
- [ ] **Version impact** declared if public package  
- [ ] **Docs** updated if public contract or agent policy changed  
- [ ] `pnpm run verify` (or app gate) green  

---

## 8. Quick decision blocks

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | camelCase JSON · snake_case DB · map at boundary |
| **Domain** | DX · Stack |
| **Why** | One dialect per layer |
| **Source** | naming-standardization-versioning playbook |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Changeset minor for additive EmptyState export |
| **Domain** | DX |
| **Why** | SemVer honesty |
| **Source** | docs/governance/versioning.md |
```

---

## Related

| Doc | Role |
|-----|------|
| Research | [`../research/top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md) |
| Doc styles | [`../research/top-documentation-styles-2026.md`](../research/top-documentation-styles-2026.md) |
| Changelog research | [`../research/top-changelog-release-notes-2026.md`](../research/top-changelog-release-notes-2026.md) |
| Versioning | [`../governance/versioning.md`](../governance/versioning.md) |
| Token names | [`../design/token-rules.md`](../design/token-rules.md) |
| API names | [`../backend/guides/api-design-playbook.md`](../backend/guides/api-design-playbook.md) |
| Consistency | [`consistency-phases-modules-playbook.md`](./consistency-phases-modules-playbook.md) |
| Reusability (pressed) | [`../design/reusability.md`](../design/reusability.md) |
