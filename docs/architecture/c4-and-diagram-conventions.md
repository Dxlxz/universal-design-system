# C4 and diagram conventions (UDS products)

**Purpose:** Shared rules so architecture diagrams stay **readable, consistent, and maintainable** across UDS monorepo docs, product ADRs, and agent-generated plans.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass / updated:** 2026-07-17  
**Scope:** C4 **L1 Context · L2 Container · L3 Component** plus **dynamic** and **deployment/environment** diagrams when temporal, trust, or operational boundaries need explicit design, for **Full-Stack UDS products** (and the UDS monorepo itself when documenting package boundaries).
**Home:** [`docs/architecture/README.md`](./README.md)

**Companions:**  
[`DESIGN.md`](../../DESIGN.md) · [`docs/backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) · [`full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md) · [`adr-index.md`](./adr-index.md)

---

## Why C4 here

| Level | Question answered | Audience | Cadence |
|-------|-------------------|----------|---------|
| **L1 Context** | Who uses the system? What external systems touch it? | PM, eng lead, new hires | Stable; update on major product boundary change |
| **L2 Container** | What deployables / data stores / clients exist? | Eng, DevOps, agents scaffolding | Update when deploy topology changes |
| **L3 Component** | What major modules/packages sit inside a container? | Eng implementing that surface | Update when module walls change |
| **L4 Code** | Classes / functions | Rare in docs | Prefer IDE + modules; **do not** put L4 in architecture index |

**Rule:** Prefer **one clear L2** for the product over ten pretty but obsolete L3s. Diagrams that lie are worse than no diagrams.

---

## UDS-specific mapping

| C4 idea | Full-Stack UDS product meaning |
|---------|--------------------------------|
| **Person** | End user, admin, operator, partner integrator |
| **Software system** | Your product (web + API + workers as one system) |
| **Container** | Deployable or durable store: `web`, `api`, `worker`, Postgres, Redis, object storage, third-party SaaS |
| **Component** | Module or package *inside* a container: `modules/billing`, `@uds/react`, `trpc/routers` |
| **External system** | Stripe, Resend, IdP, partner webhooks, email ISP |

**UDS monorepo itself (when diagramming this repo):**

| Container / component | Examples |
|-----------------------|----------|
| Packages | `@uds/tokens`, `@uds/css`, `@uds/tailwind`, `@uds/react`, `@uds/cli` |
| Apps | playground-vite, playground-next, Storybook |
| Docs systems | `agents/*`, `docs/backend/*`, `docs/design/*` (not deployables — show as supporting knowledge, dashed) |

---

## When to use which diagram type

| Need | Prefer | Avoid |
|------|--------|-------|
| System in its world (users + externals) | **C4 L1** (flowchart TB/LR with people & systems) | Sequence of every click |
| Deploy units and data stores | **C4 L2** container diagram | Mixing UI components into L2 |
| Modules inside API or web app | **C4 L3** component diagram | Full class graphs |
| Request/job lifecycle, auth handshake, webhook verify | **Sequence** | C4 for temporal ordering |
| Decision tree / pick path | **Flowchart** (decision diamonds) | Sequence |
| Layering / dependency direction | **Flowchart TB** or package diagram | Undirected spaghetti |
| Comparison of options | **Table** + small mermaid per option | One giant unlabeled blob |

```mermaid
flowchart LR
  NEED([What must the reader learn?]) --> Q1{World or internals?}
  Q1 -->|World| L1[C4 L1 Context]
  Q1 -->|Deploy units| L2[C4 L2 Container]
  Q1 -->|Modules in one deploy| L3[C4 L3 Component]
  Q1 -->|Time-ordered messages| SEQ[Sequence diagram]
  Q1 -->|Choose A vs B| FLOW[Flowchart / decision tree]
```

---

## Colors and labels (keep maintainable)

Mermaid themes vary by renderer (GitHub, VS Code, Storybook). Prefer **shape + label text** over color-critical meaning. When using `classDef` / `style`, stick to this palette:

| Role | Suggested fill | Border | Label pattern |
|------|----------------|--------|---------------|
| **Person** | `#e8f0fe` | `#1a73e8` | `ActorName<br/>role` |
| **UDS client** | `#e6f4ea` | `#137333` | `Web / SPA<br/>@uds/*` |
| **API / modular monolith** | `#fef7e0` | `#b06000` | `API<br/>Hono/Fastify` |
| **Worker** | `#fce8e6` | `#c5221f` | `Worker<br/>BullMQ/Inngest` |
| **Data store** | `#f3e8fd` | `#7627bb` | `Postgres` / `Redis` (cylinder `[(Name)]`) |
| **External SaaS** | `#f1f3f4` | `#5f6368` | `Stripe` — dashed border if optional |
| **Observability** | `#e0f7fa` | `#00796b` | `Sentry / OTel` |

**Label rules:**

| Do | Don’t |
|----|--------|
| Short names + one tech hint | Paragraphs inside nodes |
| Show **protocol** on edges (`HTTPS JSON`, `AMQP`, `SMTP`) | Naked arrows with no meaning |
| Mark **async** edges (`-.->` or label `async`) | Imply sync for queue work |
| One responsibility per node | “God box” that does UI+DB+billing+AI |
| Version or env only if it matters | `v2.3.1-rc` spam on every box |

**Accessibility:** Never rely on color alone (UDS status rule applies to diagrams too). Use icons/text: `[(DB)]`, `Worker`, `External`.

---

## Mermaid templates

### T1 — C4-style L1 Context (flowchart)

```mermaid
flowchart TB
  U([End user])
  A([Admin])
  SYS["Product system<br/>Full-Stack UDS app"]
  STRIPE["Stripe"]
  MAIL["Resend"]
  IDP["IdP / Auth vendor"]

  U -->|HTTPS| SYS
  A -->|HTTPS| SYS
  SYS -->|Webhooks / API| STRIPE
  SYS -->|Email API| MAIL
  SYS -->|OIDC / sessions| IDP
```

### T2 — C4-style L2 Container

```mermaid
flowchart LR
  U([User])

  subgraph Product["Product system"]
    WEB["Web container<br/>Vite or Next + UDS"]
    API["API container<br/>modular monolith"]
    WRK["Worker container"]
    PG[("Postgres")]
    RD[("Redis")]
  end

  EXT["Stripe / partners"]

  U --> WEB
  WEB -->|JSON HTTPS| API
  API --> PG
  API --> RD
  API --> WRK
  WRK --> PG
  WRK --> RD
  API <-->|webhooks| EXT
```

### T3 — C4-style L3 Component (API container)

```mermaid
flowchart TB
  subgraph API["API container"]
    HTTP["HTTP / tRPC adapters"]
    ID["module: identity"]
    BILL["module: billing"]
    DOM["module: core domain"]
    SHARED["shared kernel<br/>errors · ids · clock"]
    HTTP --> ID
    HTTP --> BILL
    HTTP --> DOM
    ID --> SHARED
    BILL --> SHARED
    DOM --> SHARED
    BILL -.->|public port only| ID
  end
  PG[("Postgres")]
  ID --> PG
  BILL --> PG
  DOM --> PG
```

### T4 — Sequence (request + async job)

```mermaid
sequenceDiagram
  participant C as UDS Client
  participant A as API
  participant M as Module
  participant DB as Postgres
  participant Q as Queue
  participant W as Worker

  C->>A: POST /v1/exports (JSON)
  A->>M: createExport()
  M->>DB: INSERT job row (queued)
  M->>Q: enqueue
  A-->>C: 202 { jobId, status }
  Q->>W: process
  W->>M: runExport()
  W->>DB: status=succeeded
```

### T5 — Dependency direction (clean architecture lite)

```mermaid
flowchart TB
  AD["Adapters<br/>http · trpc · worker entry"]
  APP["Application<br/>use cases / ports"]
  DOM["Domain<br/>invariants"]
  INF["Infrastructure<br/>db · bus · email"]

  AD --> APP
  APP --> DOM
  APP --> INF
```

### T6 — FE data flow (SPA vs Next) — see also FE architectures doc

```mermaid
flowchart LR
  subgraph SPA["Vite SPA"]
    S1[Browser] --> S2[React + UDS]
    S2 --> S3[TanStack Query]
    S3 --> S4[API JSON]
  end
```

Copy full SPA vs Next comparison from [`top-frontend-architectures-2026.md`](../research/top-frontend-architectures-2026.md).

---

## C4 level checklists

### L1 Context — include

- [ ] Primary user personas (not every role in the company)
- [ ] The product as **one** system box (unless you truly have multiple products)
- [ ] Externals that create **compliance, latency, or failure** risk (payments, email, IdP)
- [ ] Edge label for user channel (browser, mobile later)

### L1 — exclude

- [ ] Internal modules, ORMs, Redis
- [ ] Every npm package
- [ ] CI providers (unless the product *is* CI)

### L2 Container — include

- [ ] Every **deploy unit** and **durable store**
- [ ] Client type (SPA vs SSR) if it changes trust/cookie model
- [ ] Worker process if async work exists
- [ ] Who opens outbound webhooks vs receives inbound

### L2 — exclude

- [ ] React component trees
- [ ] Folder structure unless it *is* a deployable
- [ ] Multiple environments (prod/stage) — use a separate env diagram if needed

### L3 Component — include

- [ ] Module walls that match ownership (`identity`, `billing`, …)
- [ ] Adapter vs domain boundary
- [ ] Shared kernel **thin** contents
- [ ] Forbidden dependency callouts in prose under the diagram

### L3 — exclude

- [ ] Every file and hook
- [ ] Generated clients
- [ ] Transient UI state libraries (unless architectural)

---

## Maintainability rules

| Rule | Why |
|------|-----|
| **One diagram, one story** | Readers skim; dual stories → dual confusion |
| **Update diagram in same PR as topology change** | Stale diagrams = hidden debt |
| **Link, don’t duplicate** | Reference architecture README / reference stacks instead of copy-paste drift |
| **Prefer tables for matrices** | Mermaid is bad at 10-column comparisons |
| **Cap node count (~12–15)** | Split into L2 + L3 instead of hairball |
| **Name edges** | Undirected mystery arrows age poorly |
| **No PII / secrets in diagrams** | Use `SECRET_REF` / `env` labels |
| **Agents: regenerate only when asked or topology changed** | Don’t rewrite all mermaid for cosmetic churn |

---

## Anti-patterns

| Anti-pattern | Fix |
|--------------|-----|
| **Enterprise Visio clone** (50 boxes, 3pt font) | Split levels; cut decorative nodes |
| **Color-only legend** | Text roles + shapes |
| **Sequence as architecture** | Sequence for time; C4 for structure |
| **L4 in README** | Link to module README or code |
| **“Microservice” boxes that share one DB** | Label honestly: *modular monolith* or *distributed monolith ⚠️* |
| **UI kit boxes inside API L3** | UI is client container; API returns JSON |
| **Diagram contradicts Decision/ADR** | ADR wins; fix diagram same PR |

---

## Where diagrams live

| Artifact | Diagram expectation |
|----------|---------------------|
| [`docs/architecture/README.md`](./README.md) | E2E L2 + sequence |
| Product ADR | L1 or L2 if decision changes topology |
| Backend guide (e.g. workers) | Sequence or small L3 |
| Research `top-*-architectures` | Mini mermaid per option |
| PR description | Optional small flowchart for non-obvious topology |
| Storybook | Not for system C4 (component docs only) |

---

## Decision block (diagramming standard)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | C4 L1–L3 in Mermaid; sequence for temporal flows; no L4 in architecture docs |
| **Domain** | DX \| Backend |
| **Why** | Readable in GitHub; low tool debt; matches agent-friendly markdown |
| **Rejected** | Proprietary diagram tool as SSOT — not reviewable in PR |
| **Debt risk** | Low if topology updates co-land with diagram PR |
| **Source table** | docs/architecture/c4-and-diagram-conventions.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| C4 L2 for deploy truth | Pretend workers don’t exist |
| Sequence for webhooks/jobs | Encode time in undirected C4 |
| Module names that match folders | Fantasy boxes with no code home |
| Dashed lines for async / optional | Same line style for everything |
| Cite ADR when topology is decided | Let diagrams silently invent microservices |

**Last research pass / updated:** 2026-07-17
