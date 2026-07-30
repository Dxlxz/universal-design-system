# Roles and multi-POV model

**Purpose:** Define who owns what in a UDS org — core design-system roles, product squads, platform/ops, and cross-cutting POVs — with RACI, decision examples, and team shapes.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Index:** [`docs/team/README.md`](./README.md) · **Process:** [`operating-model.md`](./operating-model.md)  
**Conflict order (docs):** [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md)  
**Decisions:** [`agents/decisions/README.md`](../../agents/decisions/README.md) · protocol [`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)  
**Backend:** [`docs/backend/README.md`](../backend/README.md)  
**Visual personas:** [`docs/design/personas.md`](../design/personas.md)

---

## 1. Two meanings of “persona”

| Term | Domain | Question it answers | Canonical doc |
|------|--------|---------------------|---------------|
| **Visual persona** | Design system chrome | How *dense / soft / precise* does the product look? | [`docs/design/personas.md`](../design/personas.md) |
| **Human persona (role / POV)** | Org & product delivery | Who decides, implements, reviews, or is accountable? | **This file** |

### Visual personas (summary)

| Visual persona | Activation | Radius | Use |
|----------------|------------|--------|-----|
| Base configuration | `@import "@uds/css"` only | 2 / 6 / 8 px | Neutral compatible starter; record explicit authority-modern selection only when intended |
| **Soft-SaaS** (reference persona) | + `@import "@uds/css/themes/soft-saas.css"` | 6 / 12 / 16 px | Friendlier app shell; **import only** (no `data-persona` in v1) |

**Brand packs** (`data-brand`, `themes/brands/*`) recolor brand hue only. They are **not** visual personas and must **never** set `--status-*`.

### Human roles (summary)

Humans wear **hats**, not permanent silos. A solo founder is DS owner + product eng + a11y champion. Multi-squad orgs name a **DS steward** so requests and publish do not become rumor.

---

## 2. Role catalog

Roles below are **capabilities**. Map them to people in your org chart; one person may hold several.

### 2.1 Core design system

| Role | Owns | Must care about | Does not own |
|------|------|-----------------|--------------|
| **DS lead / steward** | Package coherence, conflict order, inventory, deprecation, release intent | Facade-only rule, compose-first, semver honesty, research freshness | Feature roadmap, domain chrome |
| **Token engineer** | `@uds/tokens`, semantic mapping, required-vars tests, brand pack validity | Brand vs status split, a11y contrast on semantics, [`token-change-impact.md`](../design/token-change-impact.md) | One-off product hex in apps |
| **CSS / foundation engineer** | `@uds/css` foundation, motion, `.uds-*` kit, theme re-exports | Import order, reduced-motion, class contracts | Product layout pages |
| **React facade engineer** | `@uds/react` (Radix + CVA), Storybook, unit tests | A11y contracts, semantic utilities only, inventory updates | Raw Radix in product apps |
| **Tailwind bridge engineer** | `@uds/tailwind` `@theme inline` | Utility names track semantics | Custom product themes outside packs |
| **Design systems designer** | Figma/library alignment (if used), visual QA of primitives, empty/error patterns | Radius lock, anti-slop, status = icon + label + color | Shipping second kit for “marketing only” |
| **Docs / DX engineer** | Guides, AGENTS, decision tables, playgrounds, CLI | Agent decide-not-list, consume matrix | Product copy for revenue features |

### 2.2 Product squad

| Role | Owns | Must care about | Does not own |
|------|------|-----------------|--------------|
| **Product manager** | Problem, priority, success metrics | Empty/loading/error as ship criteria; no “ship chrome debt” | Token scales, second UI kit |
| **Product designer** | Screens, flows, content hierarchy on UDS chrome | Visual SSOT, banned patterns, persona choice (default vs soft-saas) | Inventing radius or status colors |
| **Feature frontend eng** | Screens, feature composition, app-level routes | Facade imports only, semantic tokens, PR checklist | Forking `@uds/react` for one feature |
| **Feature backend eng** | APIs, authz, jobs, contracts | Stable error `code`s, pagination, tenancy; **no UI in JSON** | CSS classes or dual kit props from API |
| **Full-stack eng** | End-to-end slice | Both sides of async state mapping ([`async-states-empty-error.md`](../guides/async-states-empty-error.md)) | Silent dual stacks (e.g. MUI + UDS) |
| **QA / quality** | Regression, a11y smoke, visual smoke | Keyboard, contrast, reduced-motion, status not color-only | Redefining design tokens to “pass” a flaky test |

### 2.3 Platform / ops

| Role | Owns | Must care about | Does not own |
|------|------|-----------------|--------------|
| **Platform eng** | Monorepo tooling, CI `verify`, workspace layout | Peer matrix, Node engines, turbo/pnpm health | Product feature scope |
| **Release engineer** | Changesets, publish CI, GitHub Packages | [`versioning.md`](../governance/versioning.md), monorepo-only until publish green | Feature content |
| **SRE / ops** | Runtime of **product** services (not DS packages themselves) | Observability, deploys, rollbacks | Changing UDS radius for “ops dashboard feel” without persona process |
| **Security** | Authn/authz review, secrets, dependency risk | Server truth for permissions; CSRF/CORS with cookie sessions | UI status colors as security signal alone |

### 2.4 Cross-cutting

| Role | Owns | Must care about |
|------|------|-----------------|
| **A11y champion** | WCAG 2.2 AA path on facade + high-traffic screens | Focus, keyboard, contrast, live regions, status triple |
| **Content / UX writing** | Labels, empty copy, error tone | Content decisions table; no emoji-as-status |
| **Brand / marketing** | Brand hue packs, marketing sites | Soft-saas persona if needed; **status tokens fixed** |
| **AI / agent operator** | Agent workflows, skills, Decision blocks | [`AGENTS.md`](../../AGENTS.md), decide-not-list, conflict order |
| **Legal / compliance** (when present) | Consent, retention, regulated copy | Ask user when protocol says legal ambiguity |

---

## 3. POV tables — what each seat optimizes

Use these when a PR or RFC stalls (“whose POV wins on this axis?”).

### Design system steward

| Axis | Preference |
|------|------------|
| Scope | Small public API, large composition space |
| Change | Alias before hard remove; inventory always updated |
| Debt | Dual kit = fail; silent persona selection or a feature-local scale = fail |
| Success | `pnpm run verify` green; Storybook = contract |

### Product designer

| Axis | Preference |
|------|------------|
| Scope | Coherent screens, not one-off snowflake controls |
| Change | Persona/brand via documented imports, not ad-hoc CSS |
| Debt | Missing empty/error/loading = not done |
| Success | Users complete tasks; chrome feels intentional |

### Feature frontend

| Axis | Preference |
|------|------------|
| Scope | Ship the feature with `@uds/react` / `.uds-*` |
| Change | Compose first; request primitive only when reuse is real |
| Debt | Raw Radix/MUI in features = ban |
| Success | Typecheck + a11y checklist + no hardcoded paint |

### Feature backend

| Axis | Preference |
|------|------------|
| Scope | Stable JSON + authz + idempotency |
| Change | Error codes stable for UI mapping |
| Debt | HTML/CSS from API = ban ([`docs/backend`](../backend/README.md)) |
| Success | Server is source of truth for permissions and money |

### Platform / release

| Axis | Preference |
|------|------------|
| Scope | Reproducible builds, one peer story |
| Change | Coordinated bumps when tokens↔react couple |
| Debt | Laptop-only publish as routine = ban |
| Success | CI green; changelog exists |

### A11y champion

| Axis | Preference |
|------|------------|
| Scope | Keyboard and SR parity with mouse |
| Change | Safety/validation motion = 0 ms; honor reduced-motion |
| Debt | Color-only status = fail |
| Success | WCAG path documented and tested |

### Brand / marketing

| Axis | Preference |
|------|------------|
| Scope | Recognizable brand hue and optional softer radius |
| Change | Brand packs + optional soft-saas; never status recolor |
| Debt | Purple/pink chrome gradients as “premium” = banned |
| Success | Brand pack ships without forking components |

---

## 4. RACI for UDS work

**Legend:** **R** = Responsible (does the work) · **A** = Accountable (one throat to choke) · **C** = Consulted · **I** = Informed  

If a cell is empty, that role is not in the critical path.

### 4.1 Foundations & packages

| Work item | DS steward | Token eng | CSS eng | React eng | Product designer | Feature FE | Platform / release | A11y |
|-----------|------------|-----------|---------|-----------|------------------|------------|--------------------|------|
| **Token add / rename** | A | R | C | C | C | I | C | C |
| **Token value tweak (semantic)** | A | R | C | I | C | I | I | C |
| **`.uds-*` kit class** | A | C | R | C | C | I | I | C |
| **`@uds/react` component** | A | I | C | R | C | C | I | C |
| **Tailwind `@theme` bridge** | A | C | C | C | I | I | I | I |
| **Brand pack** | A | R | C | I | C | I | I | C |
| **Soft-saas persona file** | A | C | R | I | C | I | I | I |
| **Storybook story** | A | I | I | R | C | I | I | C |
| **Inventory update** | A | I | C | R | I | I | I | I |
| **Decision table change** | A | C | C | C | C | I | I | C |
| **ADR (architecture)** | A | C | C | C | C | I | C | C |
| **Publish / Changeset** | A | C | C | C | I | I | R | I |

### 4.2 Product consumption

| Work item | PM | Product designer | Feature FE | Feature BE | DS steward | A11y | Security |
|-----------|----|------------------|------------|------------|------------|------|----------|
| **Screen / flow** | A/C* | R/C* | R | C | C (if new pattern) | C | C (if auth) |
| **Compose existing components** | I | C | R/A | I | I | C | I |
| **Request new DS primitive** | C | C | R | I | A | C | I |
| **RFC (cross-package API)** | C | C | C | C | A | C | C |
| **API contract for UI** | C | I | C | R/A | I | I | C |
| **Authz / permissions truth** | C | I | C | R | I | I | A |
| **Billing status display** | C | C | R | A (money truth) | C (status mapping) | C | C |
| **Theme / brand in product** | C | R | R | I | A (if new pack) | C | I |

\* PM owns **problem priority**; designer owns **interaction quality**; FE owns **implementation**. Accountability for “ship ready” is usually PM + eng lead jointly — name one in the PR.

### 4.3 RACI one-liners (memory aid)

| Topic | Accountable |
|-------|-------------|
| Tokens / visual scales | DS steward (+ token eng R) |
| Facade components | DS steward (+ React eng R) |
| Product screens | Feature team (compose only) |
| API + authz + money | Backend (+ security A on authz) |
| Publish | DS steward A · release eng R |
| A11y gate on facade | A11y champion C · DS steward A (merge gate) |

---

## 5. Multi-POV decision examples

Every example ends with a **Decision block** shape from [`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md). Agents and humans use the same format.

### 5.1 Button variant for a destructive action

| POV | Wants |
|-----|--------|
| Product designer | Clear “delete” affordance, not buried |
| Feature FE | Existing `Button` API — no new component |
| A11y | Not color-only; confirm on irreversible delete |
| DS steward | No second destructive kit; use status/danger semantics |
| Backend | Delete is server-authorized; UI cannot invent permission |

**Resolution**

1. Use facade **Button** with danger/destructive **variant** already in inventory (or `variant` + status styling per UI decisions) — do not invent a new `SuperDeleteButton`.  
2. Irreversible deletes: confirm dialog (Dialog) with explicit label.  
3. Backend enforces authz; UI hides/disables only as UX — never as sole security.  
4. Status/danger tokens stay fixed; brand does not recolor danger.

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Facade Button danger/destructive + confirm Dialog for irreversible |
| **Domain** | UI + UX + A11y |
| **Why** | Existing API covers intent; confirm protects irreversible; server still authz |
| **Rejected** | Custom red hex button — dual paint / no inventory |
| **Debt risk** | Low |
| **Source table** | `agents/decisions/ui.md` · `ux.md` · `a11y.md` |
```

### 5.2 Billing status (past_due / active / trial)

| POV | Wants |
|-----|--------|
| PM | Users understand paywall and risk |
| Product designer | Badge/Alert pattern consistent with rest of app |
| Feature FE | Map API enum → UDS status vocabulary |
| Backend | Stripe/ledger truth; stable status codes |
| Brand | Nice purple “premium” badge |
| DS / a11y | Status = **icon + label + color**; fixed status tokens |

**Resolution**

1. Backend returns stable codes (`active`, `trialing`, `past_due`, `canceled`, …) — not CSS.  
2. UI maps to canonical UDS status: e.g. `past_due` → **danger** or **warning** (product pick once; document), `active` → **success**, `trialing` → **info**, `canceled` → **neutral**.  
3. Render **Badge** or **Alert** with icon + human label (never color alone; never emoji).  
4. Brand pack may recolor **primary** CTAs; it must **not** recolor status for “premium” fashion.  
5. Guides: [`billing-stripe-shell.md`](../guides/billing-stripe-shell.md) · backend payments research as evidence only.

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | API enum → UDS status (danger/warning/success/neutral/info) + Badge/Alert icon+label |
| **Domain** | UX + Content + Stack (boundary) |
| **Why** | Server owns money truth; UDS owns status presentation contract |
| **Rejected** | Brand-purple status for past_due — status fashion / a11y risk |
| **Debt risk** | Med — document mapping table in feature once; mitigate with shared mapper util |
| **Source table** | `agents/decisions/ux.md` · `content.md` · `docs/backend` error/status contracts |
```

### 5.3 “Can we use soft radius on this admin tool?”

| POV | Wants |
|-----|--------|
| Brand | Friendlier cards |
| Ops users / HCI | Dense, precise chrome |
| DS steward | Use the neutral base unless product context selects a persona; never add a feature-local scale |

**Resolution:** Start from the neutral foundation when the brief is not decisive. Select authority-modern for an explicitly precision-oriented admin experience, or import Soft-SaaS when the product brief calls for it. Either choice is product-wide (or shell-wide), documented, and never implemented as one-off `rounded-2xl`.

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Neutral foundation; evaluate authority-modern only if the admin brief requires it |
| **Domain** | Taste |
| **Why** | No third radius scale in feature CSS; persona follows the product brief |
| **Rejected** | One-off rounded-2xl — banned scale drift |
| **Debt risk** | Low |
| **Source table** | `agents/decisions/taste-and-feel.md` · `docs/design/personas.md` |
```

### 5.4 “Ship MUI DataGrid next to UDS buttons”

| POV | Wants |
|-----|--------|
| Feature FE | Fast table features |
| DS steward | No dual design system |
| Platform | Bundle and a11y drift risk |

**Resolution:** Dual kit is **banned**. Use UDS chrome + documented table approach ([`data-tables.md`](../guides/data-tables.md)); headless table logic is fine if chrome stays UDS.

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | UDS chrome + headless table logic if needed — no MUI kit |
| **Domain** | Stack + DX |
| **Why** | Dual kit = theme war, bundle, a11y drift |
| **Rejected** | MUI DataGrid as second kit — banned pattern |
| **Debt risk** | High if dual kit; Low if UDS-only |
| **Source table** | `agents/BANNED-PATTERNS.md` · `frontend-decisions.md` |
```

---

## 6. Team shapes by size

### Solo / tiny (1–3 people)

| Hat | Who |
|-----|-----|
| DS steward + token + React + feature FE | Same person or pair |
| Backend | Same or contractor |
| Designer | Founder or fractional |

**Rules of thumb**

- Prefer **playgrounds** and monorepo consume.  
- Almost never add primitives — compose.  
- Always emit Decision blocks so future-you remembers why.  
- Skip heavy RACI; keep the **conflict order** and **banned patterns**.

### Startup (one product squad)

| Seat | FTE-ish |
|------|---------|
| DS steward | 0.2–0.5 (named) |
| Feature FE | 1–3 |
| Backend | 1–2 |
| Designer | 0.5–1 |
| A11y | Rotating champion |

**Rules of thumb**

- Steward owns inventory + office hours (even informal).  
- Feature PRs do not change tokens without steward.  
- Backend follows [`docs/backend`](../backend/README.md); client maps states.

### Multi-squad

| Seat | Model |
|------|-------|
| DS / platform team | Owns `@uds/*`, publish, Storybook, CI |
| Each squad | Feature FE/BE/design; **consumes** only |
| A11y | Shared champion or platform |
| Security | Platform or dedicated |

**Rules of thumb**

- Request path is mandatory ([`operating-model.md`](./operating-model.md)).  
- Release train + Changesets.  
- No private squad forks of the facade.  
- Scorecard optional: % screens on facade, dual-kit lint clean.

### Agency / multi-brand

| Seat | Model |
|------|-------|
| Core UDS | Shared across clients |
| Per client | Brand pack + optional soft-saas persona |
| Client feature teams | Compose only |

**Rules of thumb**

- One component API; N brand packs.  
- Status vocabulary **identical** across clients.  
- Document which persona each client imports.

---

## 7. Conflict resolution order (people + sources)

When humans disagree, resolve in this order. **Safety and law outrank taste.**

### 7.1 Human / risk priority (always first)

| Priority | Concern | Wins over |
|----------|---------|-----------|
| **1** | **Accessibility & user safety** (WCAG path, motion safety, not color-only status) | Visual fashion, shipping speed |
| **2** | **Security & server authz** (permissions, tenancy, money, PII) | Client-only checks, “but the button is hidden” |
| **3** | **Visual & architecture SSOT** ([`CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) — design-system → frontend-decisions → runtime CSS → decisions → DESIGN.md) | Research opinions, old NDOS notes, tribal Slack |
| **4** | **Semver / consumer contract** ([`versioning.md`](../governance/versioning.md)) | Convenient silent breaks |
| **5** | **Decision cheatsheet defaults** ([`CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md)) | Equal-weight option shopping |
| **6** | **Squad preference / deadline** | — only after 1–5 are satisfied |

**Memory line:** *a11y/security → DESIGN SSOT → server authz → semver → cheatsheet → preference.*

### 7.2 Doc conflict order (SSOT)

Full table lives in [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md). Summary:

| Priority | Source |
|----------|--------|
| 1 | `docs/design/design-system.md` |
| 2 | `docs/design/frontend-decisions.md` |
| 3 | Runtime CSS (`@uds/tokens` → `@uds/css`) |
| 4 | `agents/decisions/*` (which option to pick) |
| 5 | `DESIGN.md` |
| 6 | Component inventory |
| 7 | `AGENTS.md` + skills |
| 8 | Storybook / playgrounds (examples) |
| 9 | Research / old ADRs (evidence only) |

### 7.3 Locked constants (do not re-litigate in app PRs)

| Topic | Lock |
|-------|------|
| Package scope | `@uds/*` |
| Registry | GitHub Packages |
| Radius contract | Semantic `--radius-*` tokens; v1 base values are 2 / 6 / 8, while visual persona is a documented product choice |
| Motion | 0 / ≤150 / 200 / 300 ms tiers |
| Brand vs status | brand themable; status fixed |
| React adapter | Tailwind v4 **required** peer |
| Status names | danger / warning / success / neutral / info (+ aliases) |
| Theme brand attr | `data-brand` (not `data-theme`) |
| Persona | import CSS file only (no `data-persona` in v1) |

Escalate product-level personality changes via DS steward + persona/brand process — not feature CSS.

### 7.4 Backend vs frontend disputes

| Dispute | Winner |
|---------|--------|
| Is the user allowed to do X? | **Server authz** |
| How is loading/empty/error shown? | **Client / UDS** |
| Does the API return HTML or class maps? | **No** — JSON only |
| Error code stability | **Backend** owns codes; **FE** maps to Alert/EmptyState |
| Money / subscription state | **Backend / ledger** |

See [`docs/backend/README.md`](../backend/README.md) and [`async-states-empty-error.md`](../guides/async-states-empty-error.md).

---

## 8. Cross-links

| Need | Open |
|------|------|
| How work flows week to week | [`operating-model.md`](./operating-model.md) |
| Pick a default without debate | [`agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md) |
| Visual personality | [`docs/design/personas.md`](../design/personas.md) |
| Contribute code | [`docs/governance/contributing.md`](../governance/contributing.md) · [`contributing-day1.md`](../guides/contributing-day1.md) |
| Governance evidence | [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) |
| Component exists? | [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) |
| Anti-slop | [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) · [`anti-slop-gallery.md`](../design/anti-slop-gallery.md) |

---

## 9. Quick self-check (any role)

- [ ] Am I inventing a **visual persona** change or a **human process** change? Named correctly?  
- [ ] Does my PR import only the **facade** / `.uds-*` (or token/CSS layers I own)?  
- [ ] Semantic tokens only in product UI?  
- [ ] Status shown as **icon + label + color**?  
- [ ] Empty / loading / error considered?  
- [ ] Server owns authz/money if relevant?  
- [ ] Decision block present when I chose among valid options?  
- [ ] Conflict order respected if docs disagreed?
