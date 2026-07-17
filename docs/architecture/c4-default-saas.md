# C4 — default Full-Stack UDS SaaS (modular monolith)

**Status:** Reference architecture (promoted from research).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Default pick:** Multi-tenant modular monolith + UDS client — see [`../research/top-fullstack-reference-architectures-2026.md`](../research/top-fullstack-reference-architectures-2026.md) shape **E**.  
**Conventions:** [`c4-and-diagram-conventions.md`](./c4-and-diagram-conventions.md)  
**Consume UDS:** product app depends on `@uds/*`; this UDS repo is **SSOT reference** — [`../guides/consume-overview.md`](../guides/consume-overview.md).

---

## L1 — System context

```mermaid
flowchart LR
  User[Operator / end user]
  Admin[Admin]
  Product[Your product app]
  UDSRepo[UDS repo reference<br/>@uds/* + AGENTS]
  Stripe[Stripe]
  Email[Resend]

  User --> Product
  Admin --> Product
  UDSRepo -.->|packages + policy| Product
  Product --> Stripe
  Product --> Email
```

| Actor | Relationship |
|-------|----------------|
| End user / admin | Use **your** product, not the UDS playground |
| Product app | Owns domain; consumes `@uds/*` |
| UDS repo | Reference + packages; optional demos only |

---

## L2 — Containers

```mermaid
flowchart TB
  subgraph Client
    Web[Web SPA or Next<br/>@uds/react]
  end
  subgraph Edge
    CDN[CDN / WAF]
  end
  subgraph Origin
    API[API modular monolith<br/>Hono or Fastify]
    Worker[Worker process<br/>same modules]
  end
  subgraph Data
    PG[(Postgres)]
    Redis[(Redis)]
    Obj[Object storage R2/S3]
  end
  subgraph UDS["UDS packages - not a deployable"]
    Tokens["@uds/tokens"]
    CSS["@uds/css"]
    React["@uds/react"]
    Val["@uds/validation"]
  end

  Tokens --> CSS --> React
  React --> Web
  Val --> API
  Web --> CDN --> API
  API --> PG
  API --> Redis
  Worker --> PG
  Worker --> Redis
  API --> Obj
  Worker --> Obj
  API -.->|enqueue| Worker
```

| Container | Deploy? | Notes |
|-----------|---------|--------|
| Web | Yes | UDS client chrome |
| API | Yes | Your modular monolith |
| Worker | Yes (if jobs) | Same domain modules |
| `@uds/*` | As npm/workspace deps | **Not** a separate “UDS server” |

---

## L3 — API modules (in-process)

```text
server/
  modules/
    identity/   # sessions, users
    billing/    # stripe, entitlements
    catalog/    # domain
  shared/
    db.ts · errors.ts · config.ts
apps/api (adapters) → module ports
apps/worker → same modules
```

**Rules:** modules own tables; talk via ports/events; outbox for side effects; **JSON not UI**.

```mermaid
flowchart TB
  HTTP[HTTP / tRPC adapter] --> ID[identity module]
  HTTP --> BILL[billing module]
  HTTP --> DOM[domain module]
  ID --> DB[(Postgres)]
  BILL --> DB
  DOM --> DB
  DOM --> Outbox[outbox]
  Outbox --> Worker[worker]
  Worker --> DOM
```

---

## UDS placement

| Layer | Package / docs | Product uses as |
|-------|----------------|-----------------|
| Tokens / CSS / React | `@uds/*` | Dependency |
| Validation / AppError | `@uds/validation` | Shared codes |
| Backend decisions | `docs/backend/*` | Reference |
| Agent policy | `AGENTS.md` | Reference path for agents |
| Playgrounds / `apps/api` | This monorepo demos | Learning / CI only |

---

## Request path (happy + failure)

```mermaid
sequenceDiagram
  participant U as User
  participant C as UDS Client
  participant A as API adapter
  participant M as Domain module
  participant DB as Postgres
  participant Q as Queue
  participant W as Worker

  U->>C: Action
  C->>C: Loading UI UDS
  C->>A: JSON + auth
  A->>A: Zod + authz
  A->>M: Public port
  M->>DB: Transaction
  alt Async side effect
    M->>DB: Outbox
    M->>Q: Enqueue
  end
  M-->>A: Result or domain error
  A-->>C: data or error code + requestId
  C->>C: Success empty or error UI
  Q->>W: Job
  W->>M: Same modules
```

---

## When to leave this shape

Only with **measured force**: multi-team deploy independence, blast radius, scale limits — not day-one fashion.  
Research: [`../backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md)

## Related

- Consume overview: [`../guides/consume-overview.md`](../guides/consume-overview.md)  
- Golden path: [`../guides/golden-path-fullstack.md`](../guides/golden-path-fullstack.md)  
- Architecture index: [`README.md`](./README.md)
