# Full-Stack Universal Design System (2026 research)

**Purpose:** Define what a **Full-Stack Universal Design System** means in 2026, and how UDS upgrades from **FE-only framing** to a **full product system** — without pretending to ship Stripe, invent dual kits, or push CSS over the wire.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass:** 2026-07-17  
**Status:** Evidence + framing for agents and humans. **Not** a visual SSOT override.  
**Conflict:** Visual literals → [`docs/design/design-system.md`](../design/design-system.md) / runtime tokens; stack & product choices → [`agents/decisions/*`](../../agents/decisions/README.md); implementers → [`AGENTS.md`](../../AGENTS.md).

**Companions:**  
[`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md) · [`docs/backend/README.md`](../backend/README.md) · [`docs/team/README.md`](../team/README.md) · [`design-system-rules.md`](./design-system-rules.md) · [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md) · [`top-naming-standardization-versioning-docs-2026.md`](./top-naming-standardization-versioning-docs-2026.md) · [`top-documentation-styles-2026.md`](./top-documentation-styles-2026.md) · [`top-consistency-phases-modules-2026.md`](./top-consistency-phases-modules-2026.md) · [`agent-stack-pick-playbook.md`](./agent-stack-pick-playbook.md)

---

## 0 — One-sentence definition

A **full-stack design system** is the **shared operating system for shipping product** — tokens, UI, UX patterns, content rules, API/data contracts, authz shapes, job/observability conventions, and agent/human governance — so every surface (screen, JSON response, worker status, audit log) speaks the **same vocabulary** and incurs **no dual-system debt**.

It is **not** “a bigger Figma file,” “every backend library vendored into the monorepo,” or “the API returns class names.”

---

## 1 — Industry shift: DS as product OS (not component dump)

### 1.1 From kit dump → product OS

| Era framing | What teams shipped | Failure mode |
|-------------|-------------------|--------------|
| **Component dump (2010s)** | Buttons, modals, color swatches | Drift per product; a11y retrofit; “use whatever you want” |
| **Token + component DS (early 2020s)** | Design tokens, Storybook kits, theming | FE consistent; server invents snowflake errors & status words |
| **Product OS (2025–2026)** | Tokens + patterns + contracts + governance + AI rules | Optional “when we have time” collapses under multi-squad + agents |

Industry practice has converged on treating the design system as the **default path for shipping UI at scale**: principles, tokens, components, **patterns**, code packages, accessibility, and governance — not a dump of frames. NN/g-style language (shared system that reduces redundancy) still holds; the 2026 extension is that **agents** and **full-stack boundaries** are first-class consumers of that system, not afterthoughts.

### 1.2 Patterns that define the shift

| Pattern | What it means | Why it matters for full-stack |
|---------|---------------|-------------------------------|
| **Token-first, multi-platform** | Primitive → semantic → component; same *concepts* across web/native/email | Brand and status mean the same thing even when the runtime differs |
| **Pattern libraries beyond components** | Empty / loading / error, forms, RBAC chrome, job progress — not only Button | Most product bugs are **state and flow**, not missing chrome |
| **API-first contracts parallel to UI contracts** | Stable error codes, pagination, idempotency — versioned like props | Client UI cannot be coherent if the envelope is free-form JSON |
| **AI-agent governance** | Decision tables, conflict order, banned patterns, skills | Agents ship volume; without rails they invent dual kits and hex slop |
| **Multi-platform parity of concepts** | Same status vocabulary, density, and authz *ideas* — different bindings | “Universal” is concept parity, not one React tree everywhere |

### 1.3 Evidence notes (paraphrased, 2026 research pass)

- Mature orgs describe design systems as an **OS for shipping UI at scale**, not a component marketplace.  
- Pattern libraries that document **forms, empty, loading, and error** (and related product flows) outperform pure component catalogs for real product quality.  
- **Token-first** pipelines remain the multi-platform backbone; semantic layers isolate brand from status and structure.  
- **API-first** architecture is treated as a peer contract to UI: clients and partners depend on stable shapes the way screens depend on stable props.  
- **Multi-platform parity** means shared *concepts* (status, density, permissions) with platform-appropriate presentation — not CSS-from-API or one mega-framework for every surface.  
- Governance (semver, deprecation, compose-first, ADR/RFC) is what keeps a “product OS” from becoming unowned wiki sludge. See [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md).

### 1.4 R0 extended for full-stack

From [`design-system-rules.md`](./design-system-rules.md) R0 — extended:

| Is | Is not |
|----|--------|
| Principles + tokens + components + **UX patterns** + **API/data contracts** + a11y + **agent/docs governance** | A dump of Figma frames **or** a dump of backend blogs |
| Shared language that reduces redundancy **across client and server** | A second brand kit per team **or** a second error taxonomy per service |
| Operating system for shipping **product** (2026 framing) | Optional “when FE has time” **or** “when BE has time” |

**Rule FS0.1:** Every full-stack UDS change must name which **layer** it touches (see §2). Prefer one layer per PR when possible.

---

## 2 — Layers of a full-stack design system

Think **rings of contract**, not “everything in one npm package.” Outer rings may be **docs + defaults** while inner rings are **published code**.

```text
┌─────────────────────────────────────────────────────────────┐
│  8. Agent / docs / team governance (first-class)            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  7. Jobs / observability contracts                    │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │  6. Data & authz patterns                       │  │  │
│  │  │  ┌───────────────────────────────────────────┐  │  │  │
│  │  │  │  5. API contracts (errors, pages, idem.)  │  │  │  │
│  │  │  │  ┌─────────────────────────────────────┐  │  │  │  │
│  │  │  │  │  4. Content / voice                 │  │  │  │  │
│  │  │  │  │  ┌───────────────────────────────┐  │  │  │  │  │
│  │  │  │  │  │  3. UX patterns               │  │  │  │  │  │
│  │  │  │  │  │  ┌─────────────────────────┐  │  │  │  │  │  │
│  │  │  │  │  │  │  2. Components          │  │  │  │  │  │  │
│  │  │  │  │  │  │  ┌───────────────────┐  │  │  │  │  │  │  │
│  │  │  │  │  │  │  │  1. Visual tokens │  │  │  │  │  │  │  │
│  │  │  │  │  │  │  └───────────────────┘  │  │  │  │  │  │  │
│  │  │  │  │  │  └─────────────────────────┘  │  │  │  │  │  │
│  │  │  │  │  └───────────────────────────────┘  │  │  │  │  │
│  │  │  │  └─────────────────────────────────────┘  │  │  │  │
│  │  │  └───────────────────────────────────────────┘  │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Layer 1 — Visual tokens + foundation

| Concern | Full-stack expectation |
|---------|------------------------|
| Color (brand vs status), type, space, radius, elevation, motion | Semantic tokens only in product UI |
| Themes / brand packs | Override **brand** surfaces; never restyle **status** for fashion |
| Multi-surface | Same token *names/concepts* for web CSS; email/native map via guides, not dual semantics |

### Layer 2 — Components (facade)

| Concern | Full-stack expectation |
|---------|------------------------|
| Primitives (Button, Input, Dialog…) | One owned facade — features never import raw Radix/MUI/Ant |
| States | default / hover / focus / disabled / loading / error as applicable |
| A11y | WCAG 2.2 AA at source on the facade |

### Layer 3 — UX patterns (beyond atoms)

| Pattern family | Full-stack expectation |
|----------------|------------------------|
| **Empty / loading / error / offline** | Required for async lists and tables — not optional polish |
| **Forms** | Validation timing, field errors, submit, success — shared with server codes |
| **RBAC UI** | Hide/disable/explain; **server is truth** — UI is convenience |
| **Jobs / long-running work** | Progress, cancel, failure recovery — maps to job contracts (§ layer 7) |
| **Auth / tenancy chrome** | Sign-in, org switcher, impersonation banners — consistent shell |

### Layer 4 — Content / voice

| Concern | Full-stack expectation |
|---------|------------------------|
| Error copy | User-safe; code-driven catalogs preferred for i18n |
| Status labels | Canonical vocabulary: `danger | warning | success | neutral | info` (+ documented aliases) |
| Empty-state CTA language | Actionable, non-blaming |
| Tone | Plain language; earn trust (see design principles) |

### Layer 5 — API contracts

| Contract | Full-stack expectation |
|----------|------------------------|
| **Errors** | One envelope (Problem Details–style); stable `code`; correlation id; no internal leak |
| **Pagination** | Cursor/keyset default; allowlisted filters |
| **Idempotency** | Documented for mutating retries |
| **Versioning** | Public REST + OpenAPI; internal tRPC + Zod in TS monorepos |
| **JSON not UI** | No HTML fragments, CSS class maps, or dual-kit prop trees from the API |

### Layer 6 — Data & authz patterns

| Concern | Full-stack expectation |
|---------|------------------------|
| Tenant isolation | `tenant_id` + RLS or app checks — **server truth** |
| RBAC / permissions | Same permission *names* in UI gates and server checks |
| Validation | Shared Zod (or equivalent) at boundaries; client for UX, server for enforcement |
| Migrations / seeds | Product fixtures align with empty/demo states in UI |

### Layer 7 — Jobs / observability contracts

| Concern | Full-stack expectation |
|---------|------------------------|
| Background jobs | Status model clients can poll/subscribe to (queued → running → succeeded/failed) |
| Outbox / webhooks | At-least-once honesty; idempotent receivers |
| Correlation | `request_id` / trace across API → worker → UI support surfaces |
| Logs / Sentry / OTel | Stacks and PII rules on **server**; UI shows safe messages + codes |
| Health | Live/ready probes separate from product “status” banners |

### Layer 8 — Agent / docs as first-class

| Concern | Full-stack expectation |
|---------|------------------------|
| Entry docs | Single agent entry (`AGENTS.md`); conflict order; banned patterns |
| Decision protocol | Pick defaults; emit Decision blocks — no equal-weight option dumps |
| Team / RACI | Who owns tokens vs API shape vs content vs security exceptions |
| Research | Evidence only — never silent override of SSOT |
| Skills / playbooks | `uds-decide`, stack pick, screen recipe |

**Rule FS2.1:** Packages ship **layers 1–2** (and some pattern components). **Layers 3–8** are enforced by docs, defaults, shared schemas in *product* repos, and governance — not by stuffing Stripe into `@uds/*`.

---

## 3 — What full-stack is NOT

| Theater claim | Reality |
|---------------|---------|
| “Full-stack DS = monorepo that includes Stripe/Clerk/Postgres itself” | UDS **documents defaults and integration contracts**; product apps own vendor SDKs and infra |
| “API returns CSS / Tailwind classes / component trees” | **JSON not UI.** Presentation stays on client (`@uds/react` / `.uds-*`) |
| “One mega package `@uds/everything`” | Layered packages + **docs companions** — FE packages stay FE |
| “Second UI kit for admin / marketing / mobile web” | **No dual kits.** Brand packs and density — not forked systems |
| “Server-driven UI as the default product path” | Optional advanced pattern; default is typed client + contracts |
| “Agents free to invent stack and chrome” | Agents follow decision tables, conflict order, banned patterns |
| “Status colors mean whatever marketing wants” | **Status fixed**; brand themable |
| “Backend companion = invent `@uds/server` in 0.1” | Docs + recipes first; shared schema packages live in **product** monorepos unless explicitly promoted later |
| “Full-stack means FE team owns authz” | UI may hide; **server enforces** |
| “Research top-10 lists override runtime tokens” | Research is evidence; SSOT order wins ([`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md)) |

---

## 4 — UDS mapping: who owns which layer

| Full-stack layer | Primary owner (path / package) | Also see |
|------------------|--------------------------------|----------|
| **Visual tokens** | `packages/tokens` → `@uds/tokens` | [`docs/design/token-rules.md`](../design/token-rules.md), [`docs/design/design-system.md`](../design/design-system.md) |
| **CSS foundation / kit classes** | `packages/css` → `@uds/css` | Themes under `packages/css/src/themes/` |
| **Tailwind bridge** | `packages/tailwind` → `@uds/tailwind` | Tailwind v4 `@theme inline` |
| **React facade components** | `packages/react` → `@uds/react` | Inventory: [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) |
| **Lint / generate DX** | `packages/eslint-config`, `packages/cli` | Facade import rules, scaffolds |
| **UX patterns (empty/loading/error, forms, tables…)** | `docs/guides/*` + pattern components in `@uds/react` | e.g. [`async-states-empty-error.md`](../guides/async-states-empty-error.md), [`forms-rhf-zod.md`](../guides/forms-rhf-zod.md), research `top-empty-loading-error-2026.md` |
| **Content / voice / status vocabulary** | `docs/design/principles.md`, agents content/taste decisions, status rules in AGENTS | [`agents/decisions/`](../../agents/decisions/README.md) · Content domain |
| **API contracts** | [`docs/backend/`](../backend/README.md) research + guides | `error-taxonomy`, `api-design`, `pagination-filtering`, `zod-on-the-boundary` |
| **Data & authz** | [`docs/backend/`](../backend/README.md) | `authn-authz`, `rbac-server`, `rls-postgres`, `multi-tenancy-data` + FE [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) |
| **Jobs / observability** | [`docs/backend/`](../backend/README.md) | `jobs-events`, `observability-backend`, guides (BullMQ, OTel, Sentry) + FE job UX research |
| **Full-stack local compose** | [`docs/guides/compose-fullstack-local.md`](../guides/compose-fullstack-local.md), [`trpc-query-uds.md`](../guides/trpc-query-uds.md) | Product app wiring |
| **Agent / conflict / banned** | [`AGENTS.md`](../../AGENTS.md), [`agents/*`](../../agents/RULES.md) | Protocol, inventory, conflict order |
| **Team / RACI / agent vs human** | [`docs/team/`](../team/README.md) | Review matrix, decision ownership |
| **Research evidence (tool landscape)** | [`docs/research/`](./README.md) | `top-*` catalogs — pick via decisions, don’t re-debate |
| **Architecture plan** | [`DESIGN.md`](../../DESIGN.md) | Package contracts, scope honesty |
| **Governance / versioning** | [`docs/governance/`](../governance/versioning.md), ADRs | Semver, contribution |

### Honest package boundary (0.x)

| In `@uds/*` packages (code) | In docs companions (defaults + how-to) | In product apps |
|-----------------------------|----------------------------------------|-----------------|
| Tokens, CSS, Tailwind bridge, React facade, eslint, cli | Backend decisions, API patterns, ops recipes, team RACI, research | Domain schemas, auth deployment, Stripe, workers, DB, feature screens |

UDS packages remain **FE/DS-first**. The full-stack upgrade is **framing + companion depth + shared vocabulary**, not a secret second kit.

---

## 5 — Comparison: traditional UI kit vs full-stack UDS

| Dimension | Traditional UI kit | Full-stack UDS |
|-----------|--------------------|----------------|
| **Primary artifact** | Components + theme | Tokens + facade + **patterns + contracts + governance** |
| **Success metric** | “Looks on-brand” | **Ships coherent product** (UI + API + states + ops language) |
| **Empty / error** | Often missing or demo-only | **Required** pattern; codes map client ↔ server |
| **Status** | Per-app colors | **Canonical vocabulary** + icon + label + color |
| **Server** | Out of scope | **Companion SSOT** for errors, pagination, authz, jobs |
| **Authz** | Hide a menu item | Server truth + UI gates + shared permission names |
| **Agents** | Paste Storybook | Decision protocol, banned patterns, conflict order |
| **Multi-brand** | Fork the kit | Brand packs; status fixed |
| **Debt model** | Copy components into app | Facade only; compose first; no dual kits |
| **Versioning** | “Latest main” | Semver / Changesets per package + deprecation policy |
| **Motto fit** | Pretty until scale | *Simple. Optimal. No hidden debt.* |

---

## 6 — Principles for full-stack consistency

### FS-P1 — Same status vocabulary client + server

| Rule | Detail |
|------|--------|
| Canonical set | `danger \| warning \| success \| neutral \| info` |
| Aliases | e.g. blocking→danger, clear→success, pending→info — **documented**, not ad hoc |
| Presentation | Icon + label + color (never color alone) |
| API | Prefer stable `code` + optional severity hint; UI maps to UDS status components |
| Brand | Never recolor status for fashion |

### FS-P2 — Shared boundary schemas (Zod ⭐ in TS monorepos)

| Rule | Detail |
|------|--------|
| Parse at the edge | Request/response (and tRPC inputs) validated once at boundary |
| Client | Same shapes for forms and optimistic UX where safe |
| Server | Enforcement always — client validation is UX only |
| Guide | [`docs/backend/guides/zod-on-the-boundary.md`](../backend/guides/zod-on-the-boundary.md) · FE [`forms-rhf-zod.md`](../guides/forms-rhf-zod.md) |

### FS-P3 — One error taxonomy

| Rule | Detail |
|------|--------|
| Envelope | Problem Details–style fields + required `code` + `request_id` |
| UI | Branches on **codes**; shows UDS error/empty patterns |
| Ops | Verbose logs/traces server-side; sparse client payload |
| Research | [`docs/backend/research/error-taxonomy-2026.md`](../backend/research/error-taxonomy-2026.md) |

### FS-P4 — Decision protocol everywhere

| Rule | Detail |
|------|--------|
| Pick the Default (⭐) | From FE or backend decision tables |
| Emit Decision block | [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) |
| Escalate when required | Legal, security exceptions, dual kits, breaking publish, new visual persona — [`docs/team/agent-vs-human.md`](../team/agent-vs-human.md) |

### FS-P5 — JSON not UI; facade only

| Rule | Detail |
|------|--------|
| API | Data + codes + pagination metadata |
| Client | `@uds/react` or `.uds-*` — never raw Radix/MUI in features |
| No dual kits | Compose or request DS — don’t fork |

### FS-P6 — Async completeness is a contract

Every list/detail/mutation surface plans: **loading · empty · error · success** (and offline when product needs it). Server provides enough signal (codes, empty collections, job status); client presents UDS patterns.

### FS-P7 — Authz is server-truth

UI may hide or disable for clarity; **every** sensitive operation re-checks on the server. Permission *names* should match across docs, gates, and policies.

### FS-P8 — Correlation for support

User-visible failures that hit support must carry a **request/correlation id** path from UI → API → logs/workers.

### FS-P9 — Conflict order unchanged

Research and backend companions **do not** override visual SSOT or decision tables. Order: design-system.md → frontend-decisions → runtime CSS → DESIGN.md → research (see [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md)).

---

## 7 — Upgrade path for this repo (rebrand messaging, not rewrite packages)

Goal: **name the system honestly** as full-stack product OS **without** rewriting `@uds/*` or inventing `@uds/server` prematurely.

### Phase A — Messaging & entry (now)

| Action | Notes |
|--------|--------|
| Frame UDS as **full-stack product system** in research + AGENTS narrative | Packages stay FE-first; companions are first-class |
| Point agents at **both** FE decisions and `docs/backend` | Already scaffolded — reinforce in recipes |
| Keep consumer matrix honest | React+TW vs CSS-only vs (later) multi-platform token maps |
| Use this doc as the **definition of full-stack** | Link from research index / backend README as needed |

### Phase B — Vocabulary alignment (low risk)

| Action | Notes |
|--------|--------|
| Align status aliases and error→UI mapping examples | Guides: async states + error-handling-api |
| Shared code catalog examples in docs | `project.not_found` style — product apps own real catalogs |
| RBAC naming examples consistent FE research ↔ backend guides | No new packages required |

### Phase C — Product monorepo patterns (consumer)

| Action | Notes |
|--------|--------|
| Recommend `packages/api-contract` (or similar) **in product apps** | Zod/OpenAPI types shared by FE+BE |
| tRPC + UDS screens recipe | [`trpc-query-uds.md`](../guides/trpc-query-uds.md) |
| Compose local full stack | [`compose-fullstack-local.md`](../guides/compose-fullstack-local.md) |

### Phase D — Optional later promotions (only if reuse proves out)

| Candidate | Promote only if |
|-----------|-----------------|
| Shared error code enum package | Multiple products need identical catalog |
| Job status DTO helpers | Multiple apps copy the same poll UX+types |
| `@uds/server` utilities | Clear non-domain helpers (not “includes Stripe”) |

**Hard rule for upgrade:** Prefer **docs + product shared packages** over bloating `@uds/react`. *Simple. Optimal. No hidden debt.*

### What we explicitly do **not** do in the upgrade

- Rewrite tokens or radius locks for “full-stack branding.”  
- Add a second component kit for “admin.”  
- Ship vendor SDKs inside `@uds/*`.  
- Return CSS from APIs.  
- Replace decision protocol with free-form agent improvisation.

---

## 8 — Anti-patterns: “full-stack DS” theater

| Anti-pattern | Why it’s debt | Do instead |
|--------------|---------------|------------|
| **Monorepo maximalism** | “Full-stack” used to justify every dependency in core | Core FE packages + backend **docs**; product owns vendors |
| **CSS-from-API** | Couples release trains; breaks multi-client; a11y chaos | JSON + client presentation |
| **Dual kits** | Theme wars, bundle bloat, a11y drift | Facade only; brand packs |
| **Error string parsing** | Brittle i18n; logic on English | Stable `code` catalog |
| **Client-only authz** | Security hole | Server enforce + UI gates |
| **Status as brand gradient** | Destroys meaning of danger/success | Fixed status tokens |
| **Pattern-free Storybook** | Happy-path only ships | Empty/loading/error required |
| **Research as law** | Stale top-10 overrides runtime | Conflict order; decisions ⭐ |
| **Agent option dumps** | No decision, endless thrash | Decision protocol block |
| **Fake `@uds/server` that wraps Stripe** | Vendor lock in design system | Integration **guides** + product code |
| **SDUI by default** | Hidden complexity for typical SaaS | Typed client + contracts; SDUI only when justified |
| **Wiki without RACI** | Unowned truth | [`docs/team`](../team/README.md) ownership |
| **Hex in features “just this once”** | Token drift | Semantic tokens only |
| **Job UX without job contract** | Infinite spinners | Shared status model + failure codes |

---

## 9 — Decision block example

Scenario: greenfield TS monorepo app needs list page with server pagination and failures that support can trace.

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | tRPC + Zod shared boundary; cursor pagination; Problem Details–equivalent errors with `code` + `request_id`; UDS Empty/Skeleton/Alert on client |
| **Domain** | Stack · UX |
| **Why** | One TypeScript monorepo: shared schemas prevent FE/BE drift; cursor scales; codes map to UDS error patterns without string parsing. |
| **Rejected** | Free-form REST JSON + offset pages + toast-only errors — snowflake envelopes and broken deep pages. |
| **Debt risk** | Low — product owns contract package; no second UI kit; server remains authz truth. |
| **Source table** | `docs/backend/decisions/CHEATSHEET.md` · `agents/decisions/tech-stack.md` · `docs/guides/async-states-empty-error.md` |
```

Scenario: someone proposes API returns `className` for buttons per role.

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | JSON not UI — API returns permission flags / resource DTOs; client renders `@uds/react` Button variants |
| **Domain** | Stack · UI |
| **Why** | Keeps presentation, a11y, and theming on the facade; avoids dual release coupling. |
| **Rejected** | CSS/class maps from API — full-stack theater, multi-client break. |
| **Debt risk** | Low |
| **Source table** | `docs/backend/README.md` (JSON not UI) · `AGENTS.md` (facade only) |
```

---

## 10 — Cross-links (start here)

### Core entry

| Doc | Role |
|-----|------|
| [`AGENTS.md`](../../AGENTS.md) | **Agent entry** — consumer matrix, hard rules, screen recipe |
| [`DESIGN.md`](../../DESIGN.md) | Architecture & package contracts |
| [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) | How to pick and record |
| [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) | What wins when sources disagree |
| [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) | Anti-slop + dual-kit bans |

### Backend companion

| Doc | Role |
|-----|------|
| [`docs/backend/README.md`](../backend/README.md) | Backend tree index; JSON not UI |
| [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) | One-screen server defaults |
| [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md) | Full server decision tables |
| [`docs/backend/research/error-taxonomy-2026.md`](../backend/research/error-taxonomy-2026.md) | Error envelope SSOT (pattern) |
| [`docs/backend/research/api-design-2026.md`](../backend/research/api-design-2026.md) | Pagination, idempotency, LRO |
| [`docs/backend/guides/zod-on-the-boundary.md`](../backend/guides/zod-on-the-boundary.md) | Parse at the edge |
| [`docs/backend/tips-and-tricks.md`](../backend/tips-and-tricks.md) | Debug order / power tips |

### Team / multi-POV

| Doc | Role |
|-----|------|
| [`docs/team/README.md`](../team/README.md) | Roles, size-based start |
| [`docs/team/agent-vs-human.md`](../team/agent-vs-human.md) | What agents may decide alone |
| [`docs/team/review-matrix.md`](../team/review-matrix.md) | Who approves what |
| [`docs/team/decision-ownership.md`](../team/decision-ownership.md) | Domain → accountable role |

### FE patterns & design SSOT

| Doc | Role |
|-----|------|
| [`docs/design/design-system.md`](../design/design-system.md) | Visual SSOT |
| [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md) | Stack / anti-slop architecture |
| [`docs/design/how-it-works.md`](../design/how-it-works.md) | How layers fit |
| [`docs/guides/README.md`](../guides/README.md) | FE + full-stack how-tos |
| [`docs/guides/async-states-empty-error.md`](../guides/async-states-empty-error.md) | Client state patterns |
| [`docs/guides/compose-fullstack-local.md`](../guides/compose-fullstack-local.md) | Local app + data plane |
| [`docs/research/design-system-rules.md`](./design-system-rules.md) | R0–R11 distilled rules |
| [`docs/research/agent-stack-pick-playbook.md`](./agent-stack-pick-playbook.md) | Matrix → Decision flow |

---

## 11 — Quick checklist (agents & humans)

When claiming “this follows full-stack UDS”:

- [ ] Layer named (token / component / pattern / content / API / data-authz / jobs-obs / governance)  
- [ ] Semantic tokens only in product UI; status fixed  
- [ ] Facade only (or `.uds-*` without Tailwind)  
- [ ] Empty + loading + error planned for async surfaces  
- [ ] Error **codes** stable; UI maps to UDS; correlation id path exists  
- [ ] Authz enforced on server; UI gates use same permission names  
- [ ] Zod (or equivalent) at boundaries in TS stacks  
- [ ] No CSS/HTML chrome from API  
- [ ] No second UI kit  
- [ ] Decision block emitted when a real choice was made  
- [ ] Escalated if protocol / team docs require a human  

---

## 12 — Summary

| Claim | UDS 2026 stance |
|-------|-----------------|
| DS is a component dump | **Reject** — product OS |
| Full-stack means rewrite packages | **Reject** — rebrand + companions + shared vocabulary |
| Full-stack means vendoring SaaS vendors into `@uds/*` | **Reject** |
| Tokens + facade remain the code core | **Keep** |
| Backend + team + research are first-class | **Keep / deepen** |
| Same status + error + permission language across the wire | **Require** |
| Agents without rails | **Reject** — protocol + conflict order + banned patterns |

**Full-stack Universal Design System** = **one vocabulary, layered contracts, decisive defaults, no dual systems.**  
Packages ship the visual OS. Docs ship the product OS. Together they are UDS.

---

*End of research pass 2026-07-17. Revisit when promoting any server helpers into packages, or when multi-platform token dual-write (DTCG) changes the token story.*
