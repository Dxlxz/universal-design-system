# C4 — default Full-Stack UDS SaaS (modular monolith)

**Status:** Reference architecture (promoted from research).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Default pick:** Multi-tenant modular monolith + UDS client — see [`../research/top-fullstack-reference-architectures-2026.md`](../research/top-fullstack-reference-architectures-2026.md) shape **E**.  
**Conventions:** [`c4-and-diagram-conventions.md`](./c4-and-diagram-conventions.md)

---

## L1 — System context

```mermaid
flowchart LR
  User[Operator / end user]
  Admin[Admin]
  UDSApp[UDS product app]
  Stripe[Stripe]
  Email[Resend]
  User --> UDSApp
  Admin --> UDSApp
  UDSApp --> Stripe
  UDSApp --> Email
```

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
  Web --> CDN --> API
  API --> PG
  API --> Redis
  Worker --> PG
  Worker --> Redis
  API --> Obj
  Worker --> Obj
  API -.->|enqueue| Worker
```

---

## L3 — API modules (in-process)

```text
apps/api  →  adapters (HTTP)
modules/
  identity/   # sessions, users
  billing/    # stripe, entitlements
  catalog/    # domain
shared/
  db.ts · errors.ts · config.ts
apps/worker → same modules
```

**Rules:** modules own tables; talk via ports/events; outbox for side effects; **JSON not UI**.

---

## UDS placement

| Layer | Package / docs |
|-------|----------------|
| Tokens / CSS / React | `@uds/*` |
| Validation / AppError | `@uds/validation` |
| Backend decisions | `docs/backend/*` |
| Agent policy | `AGENTS.md` |

---

## When to leave this shape

Only with **measured force**: multi-team deploy independence, blast radius, scale limits — not day-one fashion.  
Research: [`../backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md)

## Related

- Golden path: [`../guides/golden-path-fullstack.md`](../guides/golden-path-fullstack.md)  
- Architecture index: [`README.md`](./README.md)
