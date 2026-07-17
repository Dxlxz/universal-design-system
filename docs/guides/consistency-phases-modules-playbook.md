# Consistency · phases · modules · submodules — playbook

**Purpose:** Hands-on checklists for keeping UDS consistent, phasing work, modularizing code, and choosing how to attach this UDS folder to a product.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17  
**Research:** [`../research/top-consistency-phases-modules-2026.md`](../research/top-consistency-phases-modules-2026.md)  
**Pressed principle:** [`../design/consistency.md`](../design/consistency.md)  
**Laws / Nielsen / WCAG:** [`../research/top-frontend-laws-rules-books-2026.md`](../research/top-frontend-laws-rules-books-2026.md)

**This repo is one folder** with everything inside (`packages/`, `agents/`, `docs/`, `apps/`).

---

## 1. Consistency (daily)

### Always

| Check | How |
|-------|-----|
| Semantic tokens | No raw chrome hex/oklch in features |
| One UI system | `@uds/react` or `.uds-*` only |
| Radius / motion | 2/6/8 · motion tiers |
| Status | Icon + label + color |
| Async UI | Empty + loading + error |
| Agent policy | `AGENTS.md` + CHEATSHEET ⭐ |
| Verify | `pnpm run verify` (or app gate) |

### Weekly / release

| Check | How |
|-------|-----|
| Dual kit grep | No `@mui`, `antd`, `@chakra-ui` growth |
| Inventory | COMPONENT-INVENTORY matches exports |
| Storybook | New facade pieces have stories |
| Backend codes | Errors still stable |

### Tools

- `agents/BANNED-PATTERNS.md`  
- `docs/design/anti-slop-gallery.md`  
- skill: `uds-design-ssot`  
- ESLint dual-kit ban — `@uds/eslint-config` (wire in app eslint config)  

---

## 2. Phase plans (templates)

### Greenfield (copy into epic)

```markdown
## Greenfield plan
- [ ] P0 Open UDS folder · AGENTS · docs/start/INSTALL
- [ ] P1 App shell + ThemeProvider + CSS order
- [ ] P2 Auth chrome (if any) UDS-only
- [ ] P3 Core screens + empty/loading/error
- [ ] P4 API contracts (codes, cursor lists)
- [ ] P5 Jobs/webhooks if needed
- [ ] P6 a11y + verify + observability
Verify: …
```

### Brownfield (copy into epic)

```markdown
## Brownfield plan
- [ ] P0 Inventory kits · freeze new old-kit UI
- [ ] P1 @uds/css tokens live on page
- [ ] P2 New routes = UDS only
- [ ] P3 Migrate high-traffic touched screens
- [ ] P4 ESLint ban old kit
- [ ] P5 Remove deps · anti-slop pass
Kill-old-kit date: YYYY-MM-DD
```

### Feature vertical slice

```markdown
## Feature: <name>
Goal: …
Verify: …
- [ ] Decision block (if stack/UI choice)
- [ ] API / schema
- [ ] UI facade + async states
- [ ] Tests
- [ ] Docs if public contract
```

### When to write an ADR

| Yes ADR | No — Decision block only |
|---------|---------------------------|
| Change token foundation / radius policy | Button variant on one screen |
| New deploy topology | Library version bump (unless peer break) |
| Public consume path break | Internal refactor |

→ [`../architecture/adr-index.md`](../architecture/adr-index.md)

---

## 3. Modules (how to split code)

### Backend (modular monolith ⭐)

```text
server/
  modules/
    identity/
      api.ts          # public ports
      service.ts
      repo.ts
    billing/
    …
  shared/
    db.ts
    errors.ts
apps/api/src → adapters call module ports
apps/worker  → same modules
```

| Rule | |
|------|--|
| No `billing/repo` reading `identity` tables | Cross-module via ports/events |
| Outbox for side effects | After commit |
| Extract service only with force | Team/scale/blast radius |

### Frontend

```text
src/
  features/
    orders/
      ui/
      api/
      model/
  shared/           # thin; prefer @uds/react for chrome
```

| Rule | |
|------|--|
| Features don’t deep-import each other | Public feature API only |
| UI chrome from UDS | Not local Button forever |

---

## 4. Submodules & consume (pick one)

| Situation | Pick ⭐ | Avoid |
|-----------|--------|--------|
| Product **in** this monorepo | `workspace:*` | Submodule of self |
| Product **outside**, packages published | `pnpm add @uds/*` | Copy-paste packages |
| Org owns UDS, wants source pin | Git submodule **or** monorepo | Submodule **and** npm dual versions |
| Only need agent policy in product | Point agents at UDS clone path / publish docs | Nested full monorepo always |

### Git submodule (if you must)

```bash
# product repo
git submodule add <uds-remote-url> vendor/uds
# agents: AGENTS.md path = vendor/uds/AGENTS.md
# packages: prefer npm still, OR workspace file: links — pick one
```

**Pain points:** CI `submodule update --init`; teammates forget update; detached SHAs.  
**Prefer monorepo or npm** unless you have a platform team.

### Decision helper

```text
One company monorepo for product+UDS?
  YES → keep product under apps/ ⭐
Separate product git repo?
  YES → npm @uds/* ⭐
  Need live UDS source for agents?
    → clone UDS alongside OR sparse docs; avoid dual package sources
```

---

## 5. Consistency + phases together (example)

**Brownfield SaaS with MUI:**

| Week | Phase | Consistency move |
|------|-------|------------------|
| 1 | P0–P1 | Tokens on; freeze MUI new usage |
| 2–3 | P2–P3 | New dashboard = UDS; migrate settings |
| 4 | P4–P5 | Ban MUI; remove theme provider |
| Ongoing | Modules | `features/*` + server `modules/*` walls |

---

## 6. PR checklist (combined)

- [ ] Consistency: tokens, facade, async trio, bans  
- [ ] Phase: matches greenfield/brownfield/epic plan  
- [ ] Modules: no illegal cross-imports / table peeks  
- [ ] Consume: not introducing second UDS install mode  
- [ ] Decision/ADR if required  
- [ ] Verify green  

---

## Related

| Doc | Role |
|-----|------|
| Research | [`../research/top-consistency-phases-modules-2026.md`](../research/top-consistency-phases-modules-2026.md) |
| Naming · version · docs | [`naming-standardization-versioning-playbook.md`](./naming-standardization-versioning-playbook.md) |
| Reusability (pressed) | [`../design/reusability.md`](../design/reusability.md) — reuse needs consistency |
| Start | [`../start/GREENFIELD.md`](../start/GREENFIELD.md) · [`BROWNFIELD.md`](../start/BROWNFIELD.md) |
| Operating model | [`../team/operating-model.md`](../team/operating-model.md) |
| Architecture | [`../architecture/README.md`](../architecture/README.md) |
