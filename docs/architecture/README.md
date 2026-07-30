# System architecture — Full-Stack UDS products

**Purpose:** Home for **how Full-Stack UDS products are structured end-to-end** — client (UDS), API, data, workers, webhooks, and observability — so agents and humans pick **one coherent shape** instead of inventing dual kits or a distributed monolith.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass / updated:** 2026-07-17  
**Status:** Architecture index + product conventions. **Not** a visual SSOT override.

| Layer | Owns look / behavior |
|-------|----------------------|
| **Visual / tokens** | [`docs/design/design-system.md`](../design/design-system.md) · runtime `@uds/tokens` / `@uds/css` |
| **FE decisions** | [`agents/decisions/*`](../../agents/decisions/README.md) |
| **Backend decisions** | [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) · [`backend.md`](../backend/decisions/backend.md) |
| **Package / monorepo plan** | [`DESIGN.md`](../../DESIGN.md) |
| **Full-stack definition** | [`docs/research/full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md) |
| **Server pattern evidence** | [`docs/backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) |
| **This folder** | Product **system** architecture, C4 conventions, ADR index |
| **Naming · modules · version** | [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) · [`../guides/consistency-phases-modules-playbook.md`](../guides/consistency-phases-modules-playbook.md) · [`../governance/versioning.md`](../governance/versioning.md) |
| **Default SaaS C4** | [`c4-default-saas.md`](./c4-default-saas.md) |
| **How to consume UDS** | [`../guides/consume-overview.md`](../guides/consume-overview.md) |
| **Package pipeline** | [`../design/how-it-works.md`](../design/how-it-works.md) |

**Hard rules (non-negotiable):**

1. **JSON not UI** — APIs return data/error envelopes; never HTML fragments, CSS class maps, or dual-kit props. Presentation (loading / empty / error) lives on the **UDS client**.  
2. **Modular monolith default** — one deploy unit + optional workers until a measured force requires extract.  
3. **Server truth** — authz, tenancy, entitlements enforced on the backend; UI only reflects.  
4. **No `@uds/server`** — backend is docs/decisions/patterns, not a second npm design system.  
5. **Facade only (React)** — features import `@uds/react` (or local re-exports), never raw Radix/MUI/Ant.  
6. **UDS repo = reference SSOT** — product deploys your app; this monorepo’s `apps/*` are demos ([consume overview](../guides/consume-overview.md)).

---

## End-to-end product shape

Default Full-Stack UDS product: **your app** uses **UDS packages** for chrome, talks to **your typed API**, which owns **Postgres**, enqueues **workers**, receives/sends **webhooks**, and emits **observability** signals. Workers and webhooks are **entrypoints into the same modules** — not a second business-logic repo.

```mermaid
flowchart LR
  subgraph UDSRepo["UDS repo - not the deployable product"]
    PKG["@uds/* packages"]
    POL["AGENTS + docs/backend"]
  end

  subgraph Client["Client - your deploy"]
    UI["@uds/react / .uds-*"]
    TQ["TanStack Query"]
    UI --> TQ
  end

  subgraph Edge["Edge / CDN"]
    CDN["Static / CDN / WAF"]
  end

  subgraph API["API modular monolith - your deploy"]
    HTTP["Hono / Fastify / tRPC / REST"]
    MOD["Modules<br/>identity · billing · domain"]
    HTTP --> MOD
  end

  subgraph Data["Data"]
    PG[("Postgres 16")]
    RD[("Redis")]
  end

  subgraph Async["Workers"]
    W["BullMQ / Inngest<br/>same modules"]
  end

  subgraph Ext["Integrations"]
    WH_IN["Webhook receivers"]
    WH_OUT["Webhook senders"]
    STRIPE["Stripe / Resend / …"]
  end

  subgraph Obs["Observability"]
    LOG["Structured logs + requestId"]
    ERR["Sentry"]
    OTEL["OTel traces optional"]
  end

  PKG --> UI
  POL -.->|patterns| MOD
  POL -.->|AppError codes| HTTP
  UI --> CDN
  TQ -->|"JSON only"| HTTP
  MOD --> PG
  MOD --> RD
  MOD --> W
  W --> PG
  W --> RD
  WH_IN --> HTTP
  MOD --> WH_OUT
  WH_OUT --> STRIPE
  WH_IN --> STRIPE
  HTTP --> LOG
  W --> LOG
  LOG --> ERR
  HTTP -.-> OTEL
  W -.-> OTEL
```

| Box | Deployed as product? |
|-----|----------------------|
| Client + API + workers + data | **Yes** — your app |
| UDS packages | As **dependencies** |
| UDS playgrounds / `apps/api` demo | **No** — learn/CI only |

### Request path (happy + failure)

```mermaid
sequenceDiagram
  participant U as User
  participant C as UDS Client
  participant A as API adapter
  participant M as Domain module
  participant DB as Postgres
  participant Q as Queue
  participant W as Worker
  participant O as Observability

  U->>C: Action (form / button)
  C->>C: Loading UI (UDS)
  C->>A: JSON request + auth cookie/header
  A->>A: Validate Zod / authz
  A->>M: Public port (use case)
  M->>DB: Transaction
  alt Async side effect
    M->>DB: Outbox row
    M->>Q: Enqueue job
  end
  M-->>A: Result / domain error
  A-->>C: Envelope { data } or { error: { code, message, requestId } }
  C->>C: Success / empty / error presentation
  Q->>W: Job
  W->>M: Same module ports
  W->>O: Logs + errors
  A->>O: requestId correlated
```

---

## Pick architecture by team size

Architecture follows **team and force**, not blog fashion. Prefer the **leftmost** column that still fits.

| Team / context | Deploy shape | API style | Data | Jobs | FE default | Avoid |
|----------------|--------------|-----------|------|------|------------|--------|
| **Solo / 2 eng** | Modular monolith + optional worker process | tRPC+Zod internal *or* REST | Postgres one ORM | In-process queue or BullMQ | Vite SPA (tools) or Next (SEO) | Microservices, K8s, dual ORM |
| **One squad (~3–8)** | Modular monolith; workers as second entry | Same; OpenAPI if public partners | Postgres + Redis | BullMQ *or* Inngest (**one**) | Same + TanStack Query | Service-per-CRUD, MFE |
| **2–3 squads, shared product** | Modular monolith with **hard module walls**; extract 0–2 islands if forced | Module public ports; REST for external | Module-owned tables; RLS if multi-tenant | Outbox + workers | Monorepo packages; one UI kit | Shared god DB across “services” |
| **Platform + many product teams** | Few services on **proven seams** + platform (CI, OTel, auth) | Contracts first (OpenAPI/events) | DB per service *only after extract* | Dedicated job services where needed | Shared `@uds/*`; no dual kits | Distributed monolith (network + shared DB) |
| **Enterprise multi-region / compliance islands** | Modular core + extracted compliance/billing/media | Explicit SLOs per surface | Isolation by force (PCI-adjacent, residency) | Isolated workers | UDS + BFF composition if clients diverge | Big-bang rewrite to 40 services |

```mermaid
flowchart TD
  START([Greenfield product?]) --> T{Team size / forces}
  T -->|Solo–one squad| MM[Modular monolith ⭐<br/>+ workers if async]
  T -->|Multi-squad shared DB pain| WALL[Hard module walls first]
  WALL --> FORCE{Measured force?<br/>scale · compliance · cadence}
  FORCE -->|No| MM
  FORCE -->|Yes one seam| EXT[Extract THAT module<br/>contract + dual-run]
  FORCE -->|Many teams + platform| MS[Few microservices<br/>budget platform tax]
  T -->|Tempted by 12 services day 1| NO[❌ Stop — read hard rules]
  NO --> MM
```

**Detail:** [`docs/backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) · ranked options: [`docs/research/top-system-architectures-2026.md`](../research/top-system-architectures-2026.md).

---

## Index — architecture docs (this folder)

| Doc | Purpose |
|-----|---------|
| **[README.md](./README.md)** (this file) | E2E shape, team-size picker, research index, hard rules |
| **[system-design.md](./system-design.md)** | Product system-design dossier — constraints, quality goals, boundaries, failure/recovery, operations, ownership, and review gate |
| **[c4-default-saas.md](./c4-default-saas.md)** | Default SaaS C4 — UDS as package dependency, not host app |
| **[c4-and-diagram-conventions.md](./c4-and-diagram-conventions.md)** | C4 L1–L3, Mermaid templates, colors/labels, when to use which diagram |
| **[adr-index.md](./adr-index.md)** | How to write ADRs; Decision block vs ADR; index of known ADRs |

---

## Index — architecture research (`docs/research`)

| Doc | Purpose |
|-----|---------|
| [`full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md) | What Full-Stack UDS *is* (layers, contracts, governance) |
| [`top-system-architectures-2026.md`](../research/top-system-architectures-2026.md) | Top 10 **system** shapes (modular monolith ⭐ … multi-tenant SaaS) |
| [`top-frontend-architectures-2026.md`](../research/top-frontend-architectures-2026.md) | SPA / Next / islands / BFF / FSD / hexagonal FE |
| [`top-fullstack-reference-architectures-2026.md`](../research/top-fullstack-reference-architectures-2026.md) | Copy-paste reference stacks A–E with full mermaid |
| [`agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md) | Agent flow: open table → pick ⭐ → Decision block |
| [`ai-slop-anti-patterns-2026.md`](../research/ai-slop-anti-patterns-2026.md) | Premature architecture + underspecified failure |

### Related FE / platform research (top-*)

| Doc | Use when |
|-----|----------|
| [`top-meta-frameworks-2026.md`](../research/top-meta-frameworks-2026.md) | Vite vs Next vs Astro vs others |
| [`top-api-2026.md`](../research/top-api-2026.md) | REST / tRPC / GraphQL stance |
| [`top-backend-http-frameworks-2026.md`](../research/top-backend-http-frameworks-2026.md) | Hono / Fastify / Nest |
| [`top-databases-orms-2026.md`](../research/top-databases-orms-2026.md) | Postgres + one ORM |
| [`top-caching-queues-2026.md`](../research/top-caching-queues-2026.md) | Redis, BullMQ, Inngest |
| [`top-hosting-2026.md`](../research/top-hosting-2026.md) | Where to deploy FE/API |
| [`top-observability-2026.md`](../research/top-observability-2026.md) | Sentry, logs, OTel |
| [`top-multi-tenancy-2026.md`](../research/top-multi-tenancy-2026.md) | Org / tenant product chrome + isolation |
| [`top-webhooks-integrations-2026.md`](../research/top-webhooks-integrations-2026.md) | Inbound/outbound integrations |
| [`top-micro-frontends-2026.md`](../research/top-micro-frontends-2026.md) | **Reject by default** |
| [`top-auth-libraries-2026.md`](../research/top-auth-libraries-2026.md) | Authn libraries paired with UDS shells |
| Full research catalog | [`docs/research/README.md`](../research/README.md) |

### Backend layer (patterns + decisions + guides)

| Doc | Purpose |
|-----|---------|
| [`docs/backend/README.md`](../backend/README.md) | Backend layer index of Full-Stack UDS |
| [`docs/backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) | Modular monolith, BFF, extract criteria |
| [`docs/backend/research/api-design-2026.md`](../backend/research/api-design-2026.md) | HTTP surface patterns |
| [`docs/backend/research/data-layer-2026.md`](../backend/research/data-layer-2026.md) | Schema, tenancy, CQRS-lite |
| [`docs/backend/research/jobs-events-2026.md`](../backend/research/jobs-events-2026.md) | Jobs, outbox, events |
| [`docs/backend/research/multi-tenancy-data-2026.md`](../backend/research/multi-tenancy-data-2026.md) | Tenant data isolation |
| [`docs/backend/research/observability-backend-2026.md`](../backend/research/observability-backend-2026.md) | Server observability |
| Guides (Hono, Postgres, workers, webhooks…) | [`docs/backend/guides/README.md`](../backend/guides/README.md) |

### Package / monorepo architecture (UDS itself)

| Doc | Purpose |
|-----|---------|
| [`DESIGN.md`](../../DESIGN.md) | Complete UDS architecture plan (packages, KD, PR slices) |
| [`docs/design/how-it-works.md`](../design/how-it-works.md) | Token → CSS → facade pipeline |
| [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md) | Stack & anti-slop for UDS consumers |
| [`docs/adr/0001-uds-foundations.md`](../adr/0001-uds-foundations.md) | Foundations ADR |

---

## JSON not UI (boundary contract)

```mermaid
flowchart TB
  subgraph Server["Server (truth)"]
    V["Zod validate"]
    AZ["Authz + tenancy"]
    D["Domain + DB"]
    E["Error envelope<br/>code · message · requestId"]
    V --> AZ --> D
    D --> E
  end

  subgraph Wire["Wire"]
    J["JSON only<br/>no HTML · no class maps · no kit props"]
  end

  subgraph Client["Client (UDS presentation)"]
    Q["TanStack Query status"]
    L["Loading"]
    EMP["Empty"]
    ERR["Error + next action"]
    OK["Success UI"]
    Q --> L
    Q --> EMP
    Q --> ERR
    Q --> OK
  end

  E --> J --> Q
```

| Server returns | Client does |
|----------------|-------------|
| `{ data, meta? }` | Render success / empty from data shape |
| `{ error: { code, message, details?, requestId } }` | Map `code` → UDS Alert/Toast + recovery CTA |
| Job `{ id, status, progress? }` | Poll or SSE; progress UI — never invent status colors alone |
| **Never** `className`, HTML strings, or component trees as chrome | Own presentation via `@uds/react` / `.uds-*` |

See: [`docs/guides/async-states-empty-error.md`](../guides/async-states-empty-error.md) · [`docs/backend/guides/error-handling-api.md`](../backend/guides/error-handling-api.md).

---

## Modular monolith default (mental model)

```text
apps/web          → UDS client (Vite or Next)
apps/api          → HTTP/tRPC adapters only
  src/modules/*   → domain + app services + repos (own tables)
  src/shared/*    → thin kernel (ids, errors, clock)
apps/worker       → same modules, different entry (optional)
packages/*        → shared types, @uds/* FE packages
```

| Do | Don’t |
|----|--------|
| Module public ports | Cross-module table writes |
| One primary OLTP | Redis as system of record |
| Workers load same modules | Fork domain into a second repo |
| Extract on measured force | Microservices for a CRUD MVP |

---

## Diagrams & ADRs

| Need | Open |
|------|------|
| C4 levels, Mermaid templates, diagram hygiene | [`c4-and-diagram-conventions.md`](./c4-and-diagram-conventions.md) |
| Write / index Architecture Decision Records | [`adr-index.md`](./adr-index.md) |
| Day-to-day stack pick (not long-lived ADR) | Decision block in [`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) |

---

## Decision block (product architecture)

When locking a product shape, emit:

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Modular monolith + BullMQ workers; Vite SPA + Hono API + Postgres |
| **Domain** | Stack \| Backend |
| **Why** | One team, tool-shaped product, async email/export needed |
| **Rejected** | Microservices greenfield — no scale/team force |
| **Debt risk** | Low if modules own tables |
| **Source table** | docs/architecture/README.md · top-system-architectures-2026.md |
```

Copy-paste stacks: [`top-fullstack-reference-architectures-2026.md`](../research/top-fullstack-reference-architectures-2026.md).

---

## Related team & governance

| Doc | Role |
|-----|------|
| [`docs/team/README.md`](../team/README.md) | Multi-POV index |
| [`docs/team/decision-ownership.md`](../team/decision-ownership.md) | Who owns architecture choices |
| [`docs/team/agent-vs-human.md`](../team/agent-vs-human.md) | Escalation (legal, dual kits, breaking publish) |
| [`docs/governance/versioning.md`](../governance/versioning.md) | Semver / deprecation |
| [`AGENTS.md`](../../AGENTS.md) | Agent entrypoint for all product work |

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Start modular monolith + UDS client | Distributed monolith (network hops + shared DB) |
| JSON contracts + UDS presentation | CSS/HTML chrome from the API |
| One UI kit (`@uds/*`) | Dual kits (MUI + UDS, etc.) |
| Document C4 L1–L2 for the product | Diagram every class (unmaintainable L4 spam) |
| ADR for durable “why” | Standup-only architecture lore |
| Link research as evidence | Treat research as override of SSOT |

**Last research pass / updated:** 2026-07-17
