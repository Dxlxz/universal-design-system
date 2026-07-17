# Consistency · phases/plans · modules · submodules (2026 research)

**Purpose:** How Full-Stack UDS stays **consistent**, how work is **phased/planned**, how code is split into **modules**, and how teams **consume** UDS (git submodule vs monorepo vs npm) — without dual kits or half-migrated chaos.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass:** 2026-07-17  
**This whole repo is one folder** with everything inside — see [`docs/STRUCTURE.md`](../STRUCTURE.md).

**Companions:**  
[`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`../architecture/README.md`](../architecture/README.md) · [`../backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) · [`../team/operating-model.md`](../team/operating-model.md) · [`../start/GREENFIELD.md`](../start/GREENFIELD.md) · [`../start/BROWNFIELD.md`](../start/BROWNFIELD.md) · [`DESIGN.md`](../../DESIGN.md)

---

## Four different words (don’t mix them)

| Word | Means | UDS home |
|------|--------|----------|
| **Consistency** | Same tokens, components, API codes, patterns everywhere | Tokens, facade, decisions, bans |
| **Phase / plan** | Ordered delivery (MVP → expand; strangler migration) | `docs/start/*`, DESIGN PR plan, ADRs |
| **Module** | Code boundary inside an app/backend (billing, identity…) | Architecture modular monolith |
| **Submodule** | **Git** submodule (repo nested in repo) | Consume strategy — usually **not** default |

---

# Part A — Consistency

## What must stay consistent

| Layer | Consistent thing | Enforced by |
|-------|------------------|-------------|
| **Visual** | Radius 2/6/8, motion tiers, semantic colors, status | tokens + `design-system.md` + banned patterns |
| **Components** | One facade API, same states | `@uds/react` / `.uds-*` + inventory |
| **UX** | Empty / loading / error on async | UX decisions + PR checklist |
| **Copy** | What + why + next action | content decisions |
| **API** | Error codes, pagination, JSON-not-UI | api-design-playbook |
| **Data** | One OLTP, one ORM, tenant rules | backend cheatsheet |
| **Agent** | Same AGENTS + CHEATSHEET | CONFLICT-ORDER |

## Consistency mechanisms (ranked)

| # | Mechanism | Strength | UDS stance |
|---|-----------|----------|------------|
| **1** | **Runtime tokens + packages** | Machine-enforced look | ⭐ |
| **2** | **Facade-only imports** (+ eslint ban dual kit) | Stops MUI creep | ⭐ |
| **3** | **Decision tables + ⭐ defaults** | Stops option thrash | ⭐ |
| **4** | **BANNED-PATTERNS + anti-slop gallery** | Stops AI slop | ⭐ |
| **5** | **PR checklist + verify** | Catches drift before merge | ⭐ |
| **6** | **Storybook / playgrounds** | Living examples | ⭐ |
| **7** | **ADR for foundations** | Durable “why” | ⭐ |
| **8** | **Design review / SSOT skill** | Human+agent audit | Good |
| **9** | **Visual regression CI** | Pixel gates | When mature |
| **10** | **Figma = code** (strict) | Hard; often drifts | Tokens first, Figma follows |

## Consistency anti-patterns

| Smell | Prefer |
|-------|--------|
| “Just this one hex” | Token or brand pack |
| Second button component in app | Extend facade |
| Different error shapes per endpoint | Shared envelope |
| Agent invents new radius scale | 2/6/8 only |
| Docs say A, code does B | CONFLICT-ORDER + fix SSOT |

### Consistency checklist (every PR)

- [ ] Semantic tokens only (no raw chrome hex)  
- [ ] Facade / `.uds-*` only  
- [ ] Async trio present if data  
- [ ] Status = icon + label + color  
- [ ] API errors have stable `code` (if API PR)  
- [ ] `pnpm run verify` (or app equivalent) green  

---

# Part B — Phases & plans

## Plan types

| Plan type | Use for | Artifact |
|-----------|---------|----------|
| **Greenfield phase plan** | New product on UDS | `docs/start/GREENFIELD.md` |
| **Brownfield / strangler plan** | Migrate existing UI | `docs/start/BROWNFIELD.md` |
| **DS package roadmap** | UDS itself 0.1 → 0.2 | `DESIGN.md` PR plan |
| **Feature plan** | One epic | Short plan + Decision blocks |
| **ADR** | Durable topology/foundation | `docs/adr/*` |
| **Release plan** | Version/publish | Changesets + release guide |

## ⭐ Default phase models

### 1) Greenfield product (app)

```text
P0  Clone/open UDS folder · read AGENTS + start/INSTALL
P1  App shell + ThemeProvider + CSS order
P2  Auth + layout chrome (UDS only)
P3  Core CRUD screens + empty/loading/error
P4  API contracts (errors, cursor lists)
P5  Jobs/webhooks if needed
P6  Hardening (a11y, verify, monitoring)
```

### 2) Brownfield migration

```text
P0  Inventory dual kits · freeze new old-kit UI
P1  @uds/css tokens on page
P2  New routes = UDS only
P3  Migrate touched screens
P4  ESLint ban old kit
P5  Remove dead deps · anti-slop pass
```

### 3) UDS design-system release (factory)

```text
0.1  Tokens + css + react MVP + playgrounds + agent docs  ← current
0.2  More components · publish · fonts optional · deeper Storybook
0.3  Figma pipeline · visual QA CI · more adapters
```

From DESIGN.md — do not invent parallel roadmaps.

### 4) Feature epic (any product)

```text
1. Goal + verify command
2. Decision block(s) if stack/UI choice
3. Vertical slice (API + UI + empty states)
4. Tests / verify
5. Ship small; avoid big-bang
```

## Phase plan anti-patterns

| Smell | Prefer |
|-------|--------|
| “Phase 1: perfect design system, Phase 2: product” | Vertical slices |
| Migrate everything weekend | Strangler |
| Plan without verify | Goal + `pnpm verify` |
| 12-week plan no Decision blocks | Decide ⭐ early |
| Parallel dual kits “temporarily” forever | Dated kill of old kit |

---

# Part C — Modules (code architecture)

## What a module is

A **module** is a **code boundary** with:

- Public API (functions/ports)  
- Own tables (backend) or own feature folder (frontend)  
- No cross-module deep imports / table peeks  

```text
apps/api or server/
  modules/
    identity/     # users, sessions
    billing/      # stripe, entitlements
    catalog/      # products
  shared/         # errors, db client
```

## Module rules (⭐)

| Rule | Why |
|------|-----|
| **Modules own data** | No foreign table writes |
| **Talk via public ports** | Or events/outbox |
| **Workers import same modules** | Don’t fork domain |
| **UI features map to modules** | Feature folders, not random dumps |
| **Extract service only with force** | Modular monolith first |

## Frontend modules

| Pattern | Stance |
|---------|--------|
| **Feature folders** (`features/orders/`) | ⭐ Default |
| **Shared ui only via `@uds/react`** | ⭐ |
| **No circular features** | Hard rule |
| **Micro-frontends** | ⚠️ Reject default |

## Backend modules

See architecture patterns: modular monolith ⭐, outbox for cross-module side effects, sagas when multi-step money/identity.

---

# Part D — Submodules & consume modes

## Consume UDS (how the product gets the system)

**Canonical overview + mermaid:** [`../guides/consume-overview.md`](../guides/consume-overview.md) · remote https://github.com/Dxlxz/universal-design-system

| # | Mode | How | When | Debt | UDS stance |
|---|------|-----|------|------|------------|
| **0** | **Reference clone ⭐** | Clone whole UDS; agents → `AGENTS.md`; product installs packages | Default product teams | Low | ⭐ **Product default** |
| **1** | **This monorepo** (`apps/*` + `workspace:*`) | Product lives inside UDS folder | Building UDS + product together | Low | ⭐ Optional co-locate |
| **2** | **npm / GitHub Packages** `@uds/*` | Versioned packages | Multiple repos, stable consume | Low | ⭐ **Multi-repo packages** |
| **3** | **Git submodule** of whole UDS | `git submodule add … uds` | Need docs+agents+packages source pinned | **Med–High** | ⚠️ Only if you maintain UDS |
| **4** | **Git subtree** | Vendored history slice | Rare | Med | Optional |
| **5** | **Copy paste packages** | Manual vendor | Emergency | **High** | Avoid |
| **6** | **Sparse checkout** | Clone only some paths | Advanced | Med | Optional |
| **Demos** | `pnpm day1` | Vite + reference API | Learn / CI proof | Low | Optional — not production host |

## Git submodule — honest take

| Pros | Cons |
|------|------|
| Pin exact UDS commit | Nested git pain, CI complexity |
| Get agents + docs + packages | Updates are clumsy; partial clones confuse |
| One “folder” in product | **Submodule of whole monorepo is heavy** |

**UDS recommendation:**

```text
Need packages only          → npm @uds/* ⭐
Need packages + agent docs  → npm + point agents at published docs
  OR monorepo workspace ⭐
Need to contribute to UDS   → work inside this folder (clone factory)
Git submodule of UDS        → only for org that owns UDS + accepts ops cost
```

**Do not** submodule UDS *and* also install conflicting `@uds/*` versions.

## Module vs package vs submodule

| | Module | Package (`@uds/react`) | Git submodule |
|--|--------|----------------------|---------------|
| Boundary | Code/folder | npm version | Nested repo |
| Versioned? | App release | Semver | Git SHA |
| Consumer | Same app | Any app | Host repo |

---

## Decision trees

### Consistency

```text
Drift found?
  → Token/visual → fix packages/css or brand pack
  → Component → facade only; inventory
  → Agent thrash → AGENTS + CHEATSHEET + ban
  → API shape → error taxonomy + playbook
```

### Phases

```text
New product? → Greenfield phases
Existing kit? → Brownfield strangler
Changing foundation? → ADR
One feature? → Vertical slice plan
```

### Modules

```text
Need isolation?
  → Start modular monolith walls
  → Split deployable only if team/scale/blast-radius force
```

### Submodules / consume

```text
Single monorepo product+UDS? → workspace ⭐
Separate product repo? → npm packages ⭐
Must pin full UDS source? → submodule (accept pain) or monorepo
```

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| Dual design systems “for one sprint” | Strangler with freeze date |
| Plan with no verify | Goal + `pnpm verify` |
| God `utils/` module | Domain modules |
| Submodule + npm dual UDS | One consume mode |
| Consistency by screenshot only | Tokens + facade + checklist |
| 40-phase waterfall before code | Vertical slice |

---

## Decision blocks

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Brownfield strangler P0–P5; freeze MUI for new UI |
| **Domain** | DX · UI |
| **Why** | Consistency without big-bang |
| **Source** | docs/research/top-consistency-phases-modules-2026.md · docs/start/BROWNFIELD.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Consume via pnpm `@uds/*` + monorepo AGENTS linked; no git submodule |
| **Domain** | DX · Stack |
| **Why** | Low ops; semver; agents still have policy |
| **Rejected** | Submodule of full UDS factory |
| **Source** | docs/research/top-consistency-phases-modules-2026.md |
```

---

## Practical UDS defaults (copy)

| Concern | Default |
|---------|---------|
| **Consistency** | Tokens + facade + bans + verify + cheatsheet |
| **Greenfield phases** | Install → shell → core screens → API → harden |
| **Brownfield phases** | Tokens → new=UDS → migrate touches → delete old kit |
| **Modules** | Modular monolith, feature folders |
| **Consume** | `workspace:*` or npm `@uds/*` — **not** submodule by default |
| **Plans** | Vertical slices + Decision blocks + ADR for foundations |

---

## Related playbooks

| Doc | Role |
|-----|------|
| [`../guides/consistency-phases-modules-playbook.md`](../guides/consistency-phases-modules-playbook.md) | How-to checklists |
| [`../design/consistency.md`](../design/consistency.md) | Pressed consistency principle |
| [`top-frontend-laws-rules-books-2026.md`](./top-frontend-laws-rules-books-2026.md) | Fitts/Hick/Jakob · Nielsen · WCAG · books |
| [`top-naming-standardization-versioning-docs-2026.md`](./top-naming-standardization-versioning-docs-2026.md) | Naming · normalize · SemVer · docs |
| [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) | Naming day-to-day checklists |
| [`../start/GREENFIELD.md`](../start/GREENFIELD.md) · [`BROWNFIELD.md`](../start/BROWNFIELD.md) | Phase checklists |
| [`../architecture/adr-index.md`](../architecture/adr-index.md) | When to ADR |
| [`../team/operating-model.md`](../team/operating-model.md) | Squad consume process |

**Last research pass:** 2026-07-17
