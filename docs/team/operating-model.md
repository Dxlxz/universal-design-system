# UDS operating model

**Purpose:** How product squads **consume**, **request**, and **ship** against the Universal Design System — processes, cadence, monorepo vs published packages, do/don’t, and escalation.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Index:** [`docs/team/README.md`](./README.md) · **Roles / RACI:** [`roles-and-povs.md`](./roles-and-povs.md)  
**Contribute:** [`docs/governance/contributing.md`](../governance/contributing.md) · [`contributing-day1.md`](../guides/contributing-day1.md)  
**Versioning:** [`docs/governance/versioning.md`](../governance/versioning.md) · **Release:** [`docs/guides/release-publish.md`](../guides/release-publish.md) · **Naming:** [`docs/guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) · **Docs style:** [`docs/research/top-documentation-styles-2026.md`](../research/top-documentation-styles-2026.md)  
**Conflict order:** [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md)  
**Research freshness:** [`docs/research/research-freshness-cadence.md`](../research/research-freshness-cadence.md)

---

## 1. Principles (operating)

| Principle | Practice |
|-----------|----------|
| **Compose first** | Build screens from inventory primitives before requesting new components |
| **Facade only** | Features import `@uds/react` or `.uds-*` — never raw Radix / MUI / Chakra / Ant |
| **Tokens before paint** | New color/radius/shadow → token, brand pack, or persona — not feature hex |
| **Server owns truth** | Authz, money, tenancy on the server; UI presents states |
| **One release story** | Changesets + changelog; no tribal “we shipped” as SSOT |
| **Decide, don’t debate forever** | Decision protocol + defaults; escalate only when protocol says ask |

---

## 2. How squads consume UDS

### 2.1 Choose install path

| Situation | Path | Guide |
|-----------|------|-------|
| App lives **in this monorepo** | `workspace:*` deps | [`consume-monorepo.md`](../guides/consume-monorepo.md) |
| App lives **in another repo** and packages are published | GitHub Packages `@uds/*` | [`consume-npm.md`](../guides/consume-npm.md) |
| Publish CI **not** green yet | Prefer monorepo / workspace / nested workspace | [`release-publish.md`](../guides/release-publish.md) § monorepo-only |
| Static HTML / no React | `@uds/css` + `.uds-*` only | [`plain-html-css.md`](../guides/plain-html-css.md) · [`non-tailwind.md`](../guides/non-tailwind.md) |
| React + Tailwind v4 | `@uds/css` + `@uds/tailwind` + `@uds/react` | [`vite-react-uds.md`](../guides/vite-react-uds.md) · [`nextjs-uds.md`](../guides/nextjs-uds.md) |

**Consumer matrix (from AGENTS.md)**

| App type | Install | Do **not** use |
|----------|---------|----------------|
| React + Tailwind v4 | `@uds/css` + `@uds/tailwind` + `@uds/react` | Raw `@radix-ui/*` in features |
| No Tailwind (HTML, Vue SFC, CSS Modules) | `@uds/css` only + `.uds-*` | `@uds/react` |
| CSS-in-JS | `@uds/css` for CSS variables | `@uds/react` facade in v1 as primary chrome |

### 2.2 Screen build order (AI + human recipe)

```text
1. Wireframe / layout intent (structure first)
2. Tokens & surfaces (background, card, primary, status)
3. Facade components / .uds-* classes (not raw HTML chrome)
4. Typography roles (Heading / Text when available)
5. Empty + loading + error states (required, not optional)
6. Focus, keyboard, reduced-motion check
7. Self-check against BANNED-PATTERNS.md + PR checklist
```

### 2.3 Local verification bar

| Check | Command / doc |
|-------|----------------|
| Full monorepo | `pnpm run verify` |
| UI PR | [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) |
| A11y | [`docs/guides/a11y-verify.md`](../guides/a11y-verify.md) |
| Smoke after install | [`consume-smoke-tests.md`](../guides/consume-smoke-tests.md) |
| Playgrounds | `pnpm run dev:vite` · `dev:next` · `dev:html` · `dev:storybook` |

### 2.4 Solo / tiny notes

- Use playgrounds as living reference.  
- Skip formal RFC for tiny compositions.  
- Still follow banned patterns and conflict order.  
- Prefer monorepo consume until you truly need a registry.

---

## 3. Component request path

**Default policy:** **Compose first** → request DS only when reuse + a11y + API stability justify a primitive → **RFC** when the change is cross-package or public-API large.

```text
┌─────────────────┐
│ Need UI chrome  │
└────────┬────────┘
         ▼
┌─────────────────┐     yes     ┌──────────────────────┐
│ Exists in       │────────────►│ Compose in feature   │
│ inventory /     │             │ ship with Decision   │
│ Storybook?      │             │ block if needed      │
└────────┬────────┘             └──────────────────────┘
         │ no
         ▼
┌─────────────────┐     yes     ┌──────────────────────┐
│ Can compose     │────────────►│ App-level composition│
│ Button/Input/   │             │ (not a core primitive)│
│ Dialog/etc.?    │             └──────────────────────┘
└────────┬────────┘
         │ no — true gap
         ▼
┌─────────────────┐
│ File DS request │  (issue / short proposal)
│ see template ↓  │
└────────┬────────┘
         ▼
┌─────────────────┐     multi-package /    ┌────────────┐
│ DS steward      │──── large public API ─►│ RFC        │
│ triage          │                        └─────┬──────┘
└────────┬────────┘                              │
         │ approve small                         ▼
         ▼                              ┌────────────────┐
┌─────────────────┐                     │ Implement in   │
│ Implement via   │◄────────────────────│ packages/* +   │
│ add-react-      │                     │ inventory +    │
│ component.md    │                     │ Storybook +    │
└────────┬────────┘                     │ Changeset      │
         ▼                              └────────────────┘
┌─────────────────┐
│ Release train / │
│ workspace bump  │
└─────────────────┘
```

### 3.1 When **not** to request a core component

| Signal | Do this instead |
|--------|-----------------|
| Used on **one** screen | Compose in the app |
| Domain-specific (aviation map chrome, marketplace plugin UI) | Keep in **product** package — not `@uds/*` |
| “Slightly different radius” | Persona/brand process — not a new Button |
| Missing empty copy | Content + `EmptyState` — not a new kit |
| Want MUI/Ant behavior | Headless logic + UDS chrome — **no dual kit** |

### 3.2 Request template (issue / PR description)

```markdown
### DS request
| Field | Value |
|-------|--------|
| **Need** | What user job fails without this? |
| **Compose attempt** | What existing primitives did we try? |
| **Reuse** | How many squads/screens will use it? |
| **A11y** | Keyboard / focus / SR expectations |
| **API sketch** | Props (semantic, not style soup) |
| **CSS kit parity?** | Need `.uds-*` for non-React consumers? |
| **Inventory row** | Planned under React 0.2 / new? |
| **Out of scope** | Domain chrome that stays in app |

### Decision
| Field | Value |
|-------|--------|
| **Pick** | request-core | compose-in-app | defer |
| **Domain** | DX / UI |
| **Why** | … |
| **Rejected** | … |
| **Debt risk** | Low \| Med \| High |
| **Source table** | agents/decisions/… |
```

### 3.3 Implementation after approval

Follow [`docs/guides/add-react-component.md`](../guides/add-react-component.md):

1. Inventory row → implementation → tests  
2. Storybook story (contract)  
3. CSS kit parity if HTML consumers need it  
4. Changeset  
5. `pnpm run verify`  
6. UI PR checklist + a11y verify  

RFC when: new subsystem, multi-package public API, or deprecation of a widely used primitive. ADR when: durable architecture (foundations, registry, package boundaries) — see [`docs/adr/`](../adr/).

---

## 4. Token and theme change process

**Law:** Tokens are SSOT in `packages/tokens` → re-exported by `@uds/css`. Never change Tailwind or React paint without updating tokens first. Full impact matrix: [`docs/design/token-change-impact.md`](../design/token-change-impact.md).

### 4.1 Roll-out pipeline (always this order)

```text
1. @uds/tokens          packages/tokens/src/tokens.css
2. @uds/css             foundation / components / themes
3. @uds/tailwind        @theme inline bridge
4. @uds/react           CVA / class strings
5. Themes / personas    brand packs + soft-saas
6. Apps                 playgrounds, Storybook, consumers
7. Docs / inventory     design-system.md, decision tables if defaults change
8. Verify               pnpm run verify + visual smoke
```

### 4.2 Who may change what

| Change | Path | Accountable |
|--------|------|-------------|
| Additive semantic token | PR through tokens → bridge → docs | DS steward |
| Semantic rename/remove | Alias window + changelog; major/0.x break policy | DS steward |
| Brand pack (new client hue) | `themes/brands/*` + `data-brand` docs | DS steward (+ brand C) |
| Soft-saas persona | Persona CSS only; selected explicitly, never a feature-level scale | DS steward |
| Status token meaning for fashion | **Forbidden** | — |
| Feature-level hex / raw `--gray-700` | **Banned** in product UI | Feature FE must not |

### 4.3 Theme activation (product)

```css
/* Neutral base configuration (current radius tokens: 2 / 6 / 8) */
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css"; /* if TW v4 */

/* Optional soft-saas persona (import only) */
@import "@uds/css/themes/soft-saas.css";

/* Optional brand pack */
@import "@uds/css/themes/brands/teal.css";
```

```html
<html data-brand="teal" data-theme="dark"> <!-- data-theme = color scheme if used; brand ≠ persona -->
```

See [`theming-brands.md`](../guides/theming-brands.md) · [`personas.md`](../design/personas.md).

### 4.4 Semver expectations (summary)

| Change | 1.x intent | 0.x honesty |
|--------|------------|-------------|
| Additive token/class/prop | Minor | Minor |
| Rename/remove public API | Major | Breaking minor allowed — still document |
| Status meaning / default radius personality | Major / forbidden for fashion | Same rigor |

Details: [`docs/governance/versioning.md`](../governance/versioning.md).

---

## 5. Cadence

### 5.1 DS office hours

| Item | Recommendation |
|------|----------------|
| **Frequency** | Weekly 30–45 min (multi-squad); biweekly OK for startup |
| **Host** | DS steward |
| **Agenda** | Open requests · triage compose-vs-core · review one PR/pattern · peer bumps |
| **Intake** | Issue list or shared doc using request template |
| **Output** | Accepted / compose / defer decisions recorded (issue comment + Decision block) |

Solo teams: replace with a **monthly** self-review against banned patterns and inventory.

### 5.2 Release train

| Mode | When | Practice |
|------|------|----------|
| **Monorepo workspace** | Default today | Apps depend on `workspace:*`; train = merge + `pnpm run verify` |
| **Published packages** | External consumers | Changesets on main → CI release → GitHub Packages; consumers bump on a schedule |
| **Coordinated bump** | Tokens + CSS + React coupled | Single PR or same train; note peer matrix |

Do **not** hand-publish from a laptop as the routine process ([`release-publish.md`](../guides/release-publish.md)).

**Suggested multi-squad rhythm**

| Cadence | Activity |
|---------|----------|
| **Continuous** | Feature compose PRs; DS small fixes |
| **Weekly** | Office hours; merge Changesets |
| **Per release** | Changelog read-out; upgrade guide notes if break |
| **Quarterly** | Research freshness pass ([below](#53-research-freshness)) |

### 5.3 Research freshness

Research docs are **evidence**, not law. Living pins:

| Artifact | Cadence |
|----------|---------|
| Frontend version matrix + peer compatibility | On trigger (React/Next/TW major) **or** quarterly |
| Topic `top-*-2026.md` | Trigger or quarterly batch |
| Decision tables | When defaults change |
| `pnpm run verify` | Every PR that touches packages |

Pointer: [`docs/research/research-freshness-cadence.md`](../research/research-freshness-cadence.md).

### 5.4 Design ↔ eng sync (if Figma used)

| Cadence | Activity |
|---------|----------|
| Per primitive | Figma library maps to `@uds/react` name; status tokens fixed in both |
| Per brand | Variables / modes for brand — not freestyle hex components |
| Never | Shadow “team UI kit” Figma that ships as a second production kit |

Evidence: [`docs/research/top-design-ops-figma-2026.md`](../research/top-design-ops-figma-2026.md).

---

## 6. Monorepo vs published package consumers

### 6.1 Comparison

| Dimension | Monorepo (`workspace:*`) | Published (`@uds/*` registry) |
|-----------|--------------------------|-------------------------------|
| **Lag** | Zero — same commit | Semver lag until bump |
| **Best for** | UDS + apps same org/repo; 0.x churn | External repos, multi-org, contract clarity |
| **Version SSOT** | Git SHA / workspace | Changesets + npm version |
| **Break discipline** | PR review + verify | Semver + changelog + upgrade guide |
| **Auth** | Repo access | GitHub Packages token / OIDC |
| **Default until publish CI green** | **Yes** | Only when release workflow is trusted |

### 6.2 Hybrid reality (common)

```text
universal-design-system/     ← packages + playgrounds + storybook
product-app/                 ← another repo, later on registry
  or
universal-design-system/
  apps/product-a             ← workspace consumer
  apps/product-b
  packages/*
```

**Rules**

- Do **not** long-term copy-paste `tokens.css` into apps.  
- Do **not** run two divergent forks of `@uds/react`.  
- Document which consumers are workspace vs registry in your internal README.

### 6.3 Upgrade path for published consumers

1. Read changelog / Changesets notes.  
2. Follow [`upgrade-uds.md`](../guides/upgrade-uds.md).  
3. Run smoke checklist ([`consume-smoke-tests.md`](../guides/consume-smoke-tests.md)).  
4. Hard rule: Tailwind **v3 unsupported** for facade — plan TW4.

---

## 7. Do / Don’t for product teams

### Do

| Do | Why |
|----|-----|
| Import `@uds/react` or re-export via `components/ui/*` | Single facade |
| Use semantic tokens (`bg-background`, `--primary`, status roles) | Themeable + a11y |
| Ship empty, loading, and error states | Incomplete UX is debt |
| Map API codes → UDS status vocabulary once | Consistent billing/ops chrome |
| Emit Decision blocks for non-obvious picks | Traceability |
| Ask DS for primitives only after compose fails | Kit stays small |
| Honor `prefers-reduced-motion` and motion tiers | Safety + polish |
| Run PR checklist + a11y verify on interactive UI | Merge gate |
| Keep domain chrome in the app | Core stays universal |

### Don’t

| Don’t | Why |
|-------|-----|
| Import raw `@radix-ui/*` / MUI / Ant / Chakra / HeroUI in features | Dual kit / a11y drift |
| Hardcode hex/OKLCH or raw `--gray-700` in features | Breaks themes |
| Restyle `--status-*` for brand fashion | Status must stay fixed |
| Use `rounded-2xl` / ad-hoc radii | Scale drift (use persona if product-wide soft) |
| Animate validation/safety at non-zero duration | Motion tier 0 ms |
| Use emoji as status | Not accessible; banned |
| Return HTML/CSS class maps from the API | Backend companion rule |
| Hand-publish packages from a laptop as process | Unreproducible |
| Invent a third visual persona in one screen’s CSS | Documented persona file only |
| Skip inventory/Storybook when adding core components | Invisible API |

Banned gallery: [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) · [`anti-slop-gallery.md`](../design/anti-slop-gallery.md).

---

## 8. Escalation ladder

Use the lowest rung that unblocks. Document the outcome on the issue/PR.

| Level | Trigger | Who | Timebox | Outcome |
|-------|---------|-----|---------|---------|
| **L0 — Self-serve** | How do I use X? | Docs: AGENTS, guides, Storybook, cheatsheet | Minutes | Implement |
| **L1 — Decision default** | Two valid options | Decision tables + protocol; pick ⭐ / lower debt | Minutes | Decision block in PR |
| **L2 — Office hours / DS request** | Compose vs new primitive; theme pack; pattern dispute | DS steward + requester | ≤ 1 week cycle | Accept / compose / defer |
| **L3 — RFC** | Cross-package API, deprecation, multi-squad impact | DS steward A; eng + design C | Days–weeks | Written RFC → implement or reject |
| **L4 — ADR / architecture** | Package boundaries, registry, stack lock change | DS steward + platform; update DESIGN/ADR | Weeks | ADR + conflict-order-aware docs |
| **L5 — Safety override** | A11y regression, security/authz hole, data loss risk | A11y champion / security / eng lead | Immediate | Ship fix or rollback; taste waits |

### Escalation rules

1. **A11y and security skip the queue** — go to L5 when user harm or privilege risk is real.  
2. **Taste disputes** die at L1–L2 using locked constants and personas — not L4.  
3. **Backend authz** is not escalated to DS — escalate to security/backend ([`docs/backend`](../backend/README.md)).  
4. **Semver breaks** need DS steward + release notes; consumers get upgrade guidance.  
5. Agents: if protocol says “ask user” (legal/compliance/safety), **ask** — do not invent.

### Escalation one-pager

```text
Docs & defaults (L0–L1)
        ↓ still stuck
DS request / office hours (L2)
        ↓ cross-cutting API
RFC (L3)
        ↓ architecture / foundation
ADR (L4)
        ↓ harm / security
Immediate safety path (L5)
```

---

## 9. Size-specific operating notes

### Solo / tiny

| Practice | Lightweight form |
|----------|------------------|
| Office hours | Monthly self-audit vs banned patterns |
| Release train | `pnpm run verify` on main |
| Requests | Note in PR; almost always compose |
| Escalation | You are L0–L4; still respect conflict order |

### Startup (one squad)

| Practice | Form |
|----------|------|
| Named DS steward | Even 20% |
| Office hours | Biweekly or async issue triage |
| Release | Workspace; Changesets when multi-package churn hurts |
| Backend | Companion docs; shared error codes early |

### Multi-squad

| Practice | Form |
|----------|------|
| Platform/DS team | Owns packages + train |
| Office hours | Weekly with intake SLA |
| Requests | Template required |
| Scorecard (optional) | Facade adoption %, dual-kit lint, a11y defects |

### Agency / multi-brand

| Practice | Form |
|----------|------|
| Core freeze | Components shared; packs vary |
| Per-client kickoff | Choose persona + brand pack; document |
| Escalation | Client brand asks for status recolor → **reject** with pack alternative |

---

## 10. Related checklists

### Feature PR (product)

- [ ] Facade / `.uds-*` only  
- [ ] Semantic tokens only  
- [ ] Empty + loading + error  
- [ ] Status = icon + label + color  
- [ ] Decision block if non-default choice  
- [ ] [`PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)  
- [ ] A11y smoke if interactive  

### DS PR (packages)

- [ ] Tokens before consumers  
- [ ] Inventory + Storybook  
- [ ] Changeset  
- [ ] `pnpm run verify`  
- [ ] Impact notes if token/API rename ([`token-change-impact.md`](../design/token-change-impact.md))  
- [ ] Conflict order docs updated if defaults change  

### Release

- [ ] CI green  
- [ ] Changelog / Changesets  
- [ ] Peer matrix still honest  
- [ ] Consumers notified if break  

---

## 11. Quick links

| Topic | Doc |
|-------|-----|
| Roles & RACI | [`roles-and-povs.md`](./roles-and-povs.md) |
| Team index | [`README.md`](./README.md) |
| Agent entry | [`AGENTS.md`](../../AGENTS.md) |
| Guides index | [`docs/guides/README.md`](../guides/README.md) |
| Backend | [`docs/backend/README.md`](../backend/README.md) |
| Decisions | [`agents/decisions/README.md`](../../agents/decisions/README.md) |
| Governance research | [`top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) |
| Component inventory | [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) |
