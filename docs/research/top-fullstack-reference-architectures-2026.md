# Top full-stack reference architectures (2026)

**Purpose:** **Copy-paste reference stacks** for Full-Stack UDS products — each with full mermaid, when-to-use, packages, debt, and links into UDS UI + backend docs.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass / updated:** 2026-07-17  
**Status:** Reference blueprints. Defaults align with decision cheatsheets; verify npm majors at install.  
**Hard rules:** **JSON not UI** · **modular monolith default** · **one UI kit** · **server truth** · **no `@uds/server` package**.

**Companions:**  
[`docs/architecture/README.md`](../architecture/README.md) · [`top-system-architectures-2026.md`](./top-system-architectures-2026.md) · [`top-frontend-architectures-2026.md`](./top-frontend-architectures-2026.md) · [`full-stack-design-system-2026.md`](./full-stack-design-system-2026.md) · [`docs/backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) · [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) · [`DESIGN.md`](../../DESIGN.md) · [`docs/guides/compose-fullstack-local.md`](../guides/compose-fullstack-local.md)

---

## Quick picker

| ID | Name | Pick when |
|----|------|-----------|
| **A** ⭐ tools | Vite + Hono + Postgres + Redis workers | Auth dashboards, internal tools, SPA products |
| **B** | Next monolith (App Router + server) | SEO/hybrid product, single deploy preference |
| **C** | Next UI + Fly/Hono API + managed DB | Split FE PaaS + always-on API; clear FE/BE hosts |
| **D** | Edge (CF Workers) + origin API | Global edge, thin BFF, origin owns domain |
| **E** ⭐ SaaS | Multi-tenant SaaS modular monolith | B2B org tenancy, billing, workers |

```mermaid
flowchart TD
  START([Product shape?]) --> Q1{SEO / public marketing primary?}
  Q1 -->|No — auth tool| A[A: Vite + Hono ⭐]
  Q1 -->|Yes — hybrid| Q2{Want single Node deploy?}
  Q2 -->|Yes| B[B: Next monolith]
  Q2 -->|No — split hosts| C[C: Next + Fly API]
  START --> Q3{Global edge latency force?}
  Q3 -->|Yes| D[D: Edge + origin]
  START --> Q4{B2B multi-tenant?}
  Q4 -->|Yes| E[E: Multi-tenant modular monolith ⭐]
  E --> Q1
```

---

## Shared invariants (all stacks)

| Concern | Standard |
|---------|----------|
| UI | UDS facade / `.uds-*` — no dual kits |
| API body | JSON envelopes; stable `error.code` + `requestId` |
| Validation | Zod on **server** always |
| DB | Postgres 16 managed; **one** ORM (Drizzle *or* Prisma) |
| Jobs | BullMQ *or* Inngest — **not both** for same work |
| Authz | Server enforced; UI reflects |
| Local | Docker Compose Postgres + Redis when API/workers exist |
| Observability | Structured logs + Sentry; OTel when multi-hop |

---

## A) Vite + Hono + Postgres + Redis workers ⭐ tools

### When

- Auth’d admin, ops, internal tools, design-system playgrounds  
- SEO is not the product  
- Team wants **fast FE DX** + simple API  

### Topology

```mermaid
flowchart LR
  U([User])

  subgraph FE["Web — static/CDN"]
    VITE["Vite + React<br/>@uds/css + tailwind + react"]
    TQ["TanStack Query"]
    VITE --> TQ
  end

  subgraph API["API — modular monolith"]
    HONO["Hono<br/>tRPC and/or REST"]
    MOD["modules/*"]
    HONO --> MOD
  end

  subgraph Data["Data"]
    PG[("Postgres 16")]
    RD[("Redis 7")]
  end

  subgraph Async["Workers"]
    W["Worker entry<br/>BullMQ or Inngest"]
  end

  subgraph Obs["Observability"]
    Sentry["Sentry + requestId logs"]
  end

  U --> VITE
  TQ -->|HTTPS JSON| HONO
  MOD --> PG
  MOD --> RD
  MOD --> W
  W --> PG
  W --> RD
  HONO --> Sentry
  W --> Sentry
```

```mermaid
sequenceDiagram
  participant C as Vite SPA + UDS
  participant H as Hono API
  participant M as Module
  participant P as Postgres
  participant R as Redis/BullMQ
  participant W as Worker

  C->>H: tRPC/REST + session cookie
  H->>M: use case
  M->>P: TX write
  M->>R: enqueue email/export
  H-->>C: { data } / { error }
  C->>C: UDS loading/empty/error
  R->>W: job
  W->>M: same ports
  W->>P: update job status
```

### Packages & pins (indicative)

| Layer | Choice |
|-------|--------|
| FE | React, Vite, Tailwind v4, `@uds/css`, `@uds/tailwind`, `@uds/react`, TanStack Query, React Router or TanStack Router |
| API | Node 22, Hono, Zod, tRPC (internal) and/or REST+OpenAPI (public) |
| DB | Postgres 16, Drizzle **or** Prisma |
| Jobs | Redis + BullMQ **or** Inngest |
| Auth | Better Auth / Clerk headless + UDS auth shell |
| Host | FE: Cloudflare Pages / Netlify / any static · API: Fly / Railway / Cloud Run |

### Debt

| Risk | Mitigation |
|------|------------|
| CORS/cookies across hosts | Same-site plan or documented CORS ([`cors-cookies-csrf.md`](../backend/guides/cors-cookies-csrf.md)) |
| SEO later | Don’t pretend SPA ranks; add marketing site or migrate surface to Next |
| Dual job systems | Pick one |

### UDS UI + backend links

| Need | Doc |
|------|-----|
| Vite wiring | [`docs/guides/vite-react-uds.md`](../guides/vite-react-uds.md) |
| tRPC + Query screens | [`docs/guides/trpc-query-uds.md`](../guides/trpc-query-uds.md) |
| Async UI states | [`docs/guides/async-states-empty-error.md`](../guides/async-states-empty-error.md) |
| Hono starter | [`docs/backend/guides/hono-api-starter.md`](../backend/guides/hono-api-starter.md) |
| Postgres | [`postgres-drizzle-starter.md`](../backend/guides/postgres-drizzle-starter.md) / [`postgres-prisma-starter.md`](../backend/guides/postgres-prisma-starter.md) |
| Workers | [`bullmq-workers.md`](../backend/guides/bullmq-workers.md) |
| Local compose | [`compose-fullstack-local.md`](../guides/compose-fullstack-local.md) |
| FE architecture | [`top-frontend-architectures-2026.md`](./top-frontend-architectures-2026.md) § SPA |

### Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | A — Vite + Hono modular monolith + Postgres + Redis workers |
| **Domain** | Stack \| Backend |
| **Why** | Auth tool surface; max FE DX; async email/export without microservices |
| **Rejected** | Next monolith — no SEO force |
| **Debt risk** | Low |
| **Source table** | docs/research/top-fullstack-reference-architectures-2026.md § A |
```

---

## B) Next monolith (App Router + server)

### When

- Marketing + app in one product  
- SEO/RSC matters  
- Team wants **one** primary Node/TS deployable (plus DB/Redis)  

### Topology

```mermaid
flowchart TB
  U([User])

  subgraph Next["Next.js container"]
    RSC["Server Components<br/>layouts · SEO pages"]
    CC["Client Components<br/>@uds/react"]
    RH["Route Handlers / server actions<br/>thin adapters"]
    MOD["modules/* domain"]
    RSC --> CC
    CC --> RH
    RH --> MOD
    RSC --> MOD
  end

  PG[("Postgres")]
  RD[("Redis optional")]
  W["Worker process optional<br/>same modules"]
  EXT["Stripe / Resend"]

  U --> RSC
  MOD --> PG
  MOD --> RD
  MOD --> W
  W --> PG
  RH <-->|webhooks| EXT
```

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next server
  participant M as Module
  participant DB as Postgres

  B->>N: GET /app (RSC)
  N->>M: load data
  M->>DB: query
  N-->>B: HTML + RSC payload
  B->>N: mutation (client or server action)
  N->>M: command
  M->>DB: write
  N-->>B: result / revalidate
  Note over B: Interactive chrome = UDS client components
```

### Packages & pins

| Layer | Choice |
|-------|--------|
| FE/Server | Next App Router (15.x playground; verify 16.x peers), React, TW v4, full `@uds/*` React stack |
| Domain | Same modular folders; **no business rules only in components** |
| Data | Postgres + one ORM |
| Jobs | Separate worker still recommended for long work (don’t block serverless timeouts) |
| Host | Vercel ⭐ for Next UI; ensure long jobs not on request thread |

### Debt

| Risk | Mitigation |
|------|------------|
| Everything `"use client"` | Keep RSC for data shells; UDS interactivity at leaves |
| Serverless timeout on exports | Worker + job resource UI |
| Dual data paths (RSC + ad-hoc client) | TanStack Query for live client; clear ownership |

### UDS UI + backend links

| Need | Doc |
|------|-----|
| Next + UDS | [`docs/guides/nextjs-uds.md`](../guides/nextjs-uds.md) |
| Meta-framework compare | [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) |
| Hosting | [`top-hosting-2026.md`](./top-hosting-2026.md) |
| Error envelope | [`error-handling-api.md`](../backend/guides/error-handling-api.md) |
| Stripe webhooks | [`stripe-webhooks-ledger.md`](../backend/guides/stripe-webhooks-ledger.md) |

### Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | B — Next App Router monolith + modules + Postgres |
| **Domain** | Stack |
| **Why** | SEO + product hybrid; one primary app deploy |
| **Rejected** | Split Vite+API — extra host without need yet |
| **Debt risk** | Med — caching/RSC literacy required |
| **Source table** | docs/research/top-fullstack-reference-architectures-2026.md § B |
```

---

## C) Next UI + Fly/Hono API + managed DB

### When

- Next on Vercel (or similar) for UI  
- API needs **long-running Node**, WebSockets-ish, or heavier CPU than edge/serverless likes  
- Clear split of FE host vs API host  

### Topology

```mermaid
flowchart LR
  U([User])

  subgraph Vercel["FE host"]
    NEXT["Next + UDS<br/>RSC + client"]
  end

  subgraph Fly["API host — Fly / Railway / Cloud Run"]
    HONO["Hono modular monolith"]
    WRK["Worker dyno/process"]
  end

  PG[("Managed Postgres<br/>Neon/RDS/Supabase")]
  RD[("Redis / Upstash")]
  EXT["Stripe · Resend · S3/R2"]

  U --> NEXT
  NEXT -->|JSON HTTPS| HONO
  HONO --> PG
  HONO --> RD
  HONO --> WRK
  WRK --> PG
  WRK --> RD
  HONO <--> EXT
  WRK --> EXT
```

```mermaid
sequenceDiagram
  participant B as Browser Next+UDS
  participant N as Next server optional BFF
  participant H as Hono on Fly
  participant DB as Postgres
  participant W as Worker

  B->>N: RSC / document
  N-->>B: shell
  B->>H: API JSON (cookie/Bearer)
  H->>DB: TX
  H->>W: enqueue
  H-->>B: envelope
  B->>B: UDS states
```

### Packages & pins

| Layer | Choice |
|-------|--------|
| FE | Next + full UDS React stack; TanStack Query to API |
| API | Hono or Fastify on Fly; Zod; OpenAPI if public |
| Data | Managed Postgres; Redis for jobs/rate-limit |
| Deploy API | [`deploy-api-fly.md`](../backend/guides/deploy-api-fly.md) · [`docker-api-image.md`](../backend/guides/docker-api-image.md) |

### Debt

| Risk | Mitigation |
|------|------------|
| Cookie cross-site | Document auth strategy (Bearer vs cookie + CSRF) |
| Two deploy pipelines | Preview envs for **both** FE and API |
| Next route handlers + Hono dual domain | Pick **one** domain owner (Hono); Next stays BFF-thin |

### UDS UI + backend links

| Need | Doc |
|------|-----|
| Next UI | [`nextjs-uds.md`](../guides/nextjs-uds.md) |
| Hono | [`hono-api-starter.md`](../backend/guides/hono-api-starter.md) |
| Fly deploy | [`deploy-api-fly.md`](../backend/guides/deploy-api-fly.md) |
| Rate limit | [`rate-limit-redis.md`](../backend/guides/rate-limit-redis.md) |
| Health | [`health-readiness.md`](../backend/guides/health-readiness.md) |
| Architecture patterns | [`architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) |

### Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | C — Next+UDS on Vercel; Hono modular API on Fly; managed Postgres+Redis |
| **Domain** | Stack \| Backend |
| **Why** | SEO UI host + always-on API/workers without forcing jobs onto serverless |
| **Rejected** | All-on-Vercel serverless workers for heavy jobs |
| **Debt risk** | Med — dual deploy + auth cookie design |
| **Source table** | docs/research/top-fullstack-reference-architectures-2026.md § C |
```

---

## D) Edge (CF Workers) + origin API

### When

- Global low-latency **edge** concerns (geo, bot, session touch, static, thin BFF)  
- **Origin** still owns domain rules + Postgres  
- Not: entire OLTP domain only on edge without origin  

### Topology

```mermaid
flowchart LR
  U([User])

  subgraph Edge["Cloudflare"]
    CDN["CDN / Pages / static UDS assets"]
    WKR["Workers<br/>thin BFF / auth edge / cache"]
  end

  subgraph Origin["Origin — modular monolith"]
    API["Hono/Fastify API"]
    MOD["modules/*"]
    WRK["Workers"]
    API --> MOD
  end

  PG[("Postgres origin region")]
  RD[("Redis")]
  EXT["Third parties"]

  U --> CDN
  U --> WKR
  WKR -->|HTTPS| API
  CDN --> U
  MOD --> PG
  MOD --> RD
  MOD --> WRK
  API <--> EXT
```

```mermaid
sequenceDiagram
  participant U as User
  participant E as Edge Worker
  participant O as Origin API
  participant DB as Postgres

  U->>E: Request
  alt Cacheable read
    E-->>U: Edge response
  else Domain read/write
    E->>O: Forward + headers (requestId)
    O->>DB: Query/TX
    O-->>E: JSON
    E-->>U: JSON / HTML shell
  end
```

### Packages & pins

| Layer | Choice |
|-------|--------|
| Edge | Cloudflare Workers/Pages; Hono on Workers **for thin layer** |
| Origin | Node modular monolith (Hono/Fastify), Postgres |
| FE | Static Vite **or** Next static export / hybrid; UDS CSS/React as appropriate |
| Limits | Know CPU/time limits; no heavy PDF at edge |

### Debt

| Risk | Mitigation |
|------|------------|
| Split-brain domain logic | **Origin is source of truth** |
| Dual auth implementations | One identity model; edge only enforces/forwards |
| Debugging multi-hop | `requestId` + OTel ([`request-correlation-2026.md`](../backend/research/request-correlation-2026.md)) |

### UDS UI + backend links

| Need | Doc |
|------|-----|
| System shape | [`top-system-architectures-2026.md`](./top-system-architectures-2026.md) § Edge + origin |
| Hosting | [`top-hosting-2026.md`](./top-hosting-2026.md) · [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) |
| JS runtimes | [`top-js-runtimes-2026.md`](./top-js-runtimes-2026.md) |
| Hono portable | [`hono-api-starter.md`](../backend/guides/hono-api-starter.md) |
| OTel | [`otel-api-instrumentation.md`](../backend/guides/otel-api-instrumentation.md) |

### Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | D — CF edge thin layer + origin Hono modular monolith + Postgres |
| **Domain** | Backend \| Stack |
| **Why** | Global latency/WAF needs without moving OLTP to edge |
| **Rejected** | Full domain on Workers only — DB and runtime limits |
| **Debt risk** | Med — multi-hop observability required |
| **Source table** | docs/research/top-fullstack-reference-architectures-2026.md § D |
```

---

## E) Multi-tenant SaaS modular monolith ⭐ B2B

### When

- B2B product with **orgs/workspaces**  
- Billing, invites, RBAC, audit logs  
- Still **one** primary deploy (not service-per-tenant)  

### Topology

```mermaid
flowchart TB
  U([Member user])
  ADM([Org admin])

  subgraph Client["UDS client — Vite or Next"]
    SHELL["App shell<br/>org switcher · impersonation banner"]
    FEAT["Feature screens<br/>@uds/react"]
    SHELL --> FEAT
  end

  subgraph API["Modular monolith"]
    HTTP["HTTP / tRPC adapters"]
    TEN["Tenant context<br/>from session membership"]
    ID["module: identity / membership"]
    BILL["module: billing"]
    DOM["module: product domain"]
    AUD["module: audit"]
    HTTP --> TEN
    TEN --> ID & BILL & DOM & AUD
  end

  PG[("Postgres<br/>org_id on tenant rows")]
  RLS["RLS optional"]
  RD[("Redis")]
  W["Workers<br/>email · dunning · export"]
  STRIPE["Stripe"]
  MAIL["Resend"]

  U --> SHELL
  ADM --> SHELL
  FEAT -->|JSON| HTTP
  ID & BILL & DOM & AUD --> PG
  PG --- RLS
  BILL --> RD
  HTTP --> W
  W --> PG
  W --> MAIL
  BILL <-->|webhooks| STRIPE
```

```mermaid
sequenceDiagram
  participant C as UDS Client
  participant A as API
  participant T as Tenant context
  participant D as Domain module
  participant DB as Postgres

  C->>A: Request + session
  A->>T: Resolve org from membership (not body alone)
  T->>D: use case with org_id
  D->>DB: WHERE org_id = ?
  alt Forbidden
    A-->>C: 403 { code: FORBIDDEN, requestId }
    C->>C: UDS error + next action
  else OK
    A-->>C: { data }
  end
```

### Packages & pins

| Layer | Choice |
|-------|--------|
| FE | Vite **or** Next per SEO needs; UDS; org switcher patterns |
| API | Modular monolith; RBAC server-side |
| Tenancy | `org_id` + server context; RLS when isolation demands |
| Billing | Stripe + webhook verify + idempotency |
| Jobs | Invites, dunning, exports via workers |
| Audit | Append-only audit write path |

### Debt

| Risk | Mitigation |
|------|------------|
| Cross-tenant leak | Never trust client `orgId`; tests for isolation |
| Billing dual-write | Ledger + webhook idempotency |
| Impersonation abuse | Banner in UDS + audit ([`impersonation.md`](../backend/guides/impersonation.md)) |

### UDS UI + backend links

| Need | Doc |
|------|-----|
| Multi-tenant UX research | [`top-multi-tenancy-2026.md`](./top-multi-tenancy-2026.md) |
| Data isolation | [`multi-tenancy-data-2026.md`](../backend/research/multi-tenancy-data-2026.md) |
| RLS | [`rls-postgres.md`](../backend/guides/rls-postgres.md) |
| RBAC server | [`rbac-server.md`](../backend/guides/rbac-server.md) |
| RBAC UI | [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) |
| Auth UI | [`auth-ui-uds.md`](../guides/auth-ui-uds.md) · [`auth-server-sessions.md`](../backend/guides/auth-server-sessions.md) |
| Billing shell | [`billing-stripe-shell.md`](../guides/billing-stripe-shell.md) · [`stripe-webhooks-ledger.md`](../backend/guides/stripe-webhooks-ledger.md) |
| Audit | [`audit-log-write-path.md`](../backend/guides/audit-log-write-path.md) |
| System architectures | [`top-system-architectures-2026.md`](./top-system-architectures-2026.md) § Multi-tenant |

### Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | E — Multi-tenant modular monolith; org_id + server context; Stripe; UDS org chrome |
| **Domain** | Backend \| Stack |
| **Why** | B2B SaaS; one deploy; isolation without db-per-tenant yet |
| **Rejected** | Microservice-per-tenant — ops explosion |
| **Debt risk** | Med until isolation tests + RLS/policy review |
| **Source table** | docs/research/top-fullstack-reference-architectures-2026.md § E |
```

---

## Side-by-side

| | **A** Vite+Hono | **B** Next mono | **C** Next+Fly | **D** Edge+origin | **E** Multi-tenant |
|--|-----------------|-----------------|----------------|-------------------|---------------------|
| **FE** | Vite SPA | Next | Next | Static/Next + edge | Vite or Next |
| **API** | Hono | In Next + modules | Hono on Fly | Origin Hono/Fastify | Hono/Fastify modules |
| **Tenancy** | Optional | Optional | Optional | Optional | **Required** |
| **SEO** | Weak | Strong | Strong | Edge-dependent | Per FE choice |
| **Ops** | Low | Low–Med | Med | Med–High | Med |
| **Default for** | Tools ⭐ | Hybrid SEO | Split hosts | Global edge | B2B SaaS ⭐ |

---

## Anti-patterns across all references

| Anti-pattern | Fix |
|--------------|-----|
| HTML/CSS in JSON | UDS client presentation |
| Dual UI kits | `@uds/*` only |
| Microservices day one | A/B/E modular monolith |
| Jobs on HTTP only | Workers + progress resource |
| Trust `orgId` from body | Session membership (E) |
| Domain logic only in Next server actions *and* Hono | One owner |
| No `requestId` | Correlation on every envelope |

---

## Map to architecture home

```mermaid
flowchart LR
  REF[This doc A–E] --> HOME[docs/architecture/README.md]
  REF --> SYS[top-system-architectures]
  REF --> FE[top-frontend-architectures]
  REF --> BE[docs/backend/*]
  REF --> DES[DESIGN.md packages]
```

C4 conventions for drawing your variant: [`docs/architecture/c4-and-diagram-conventions.md`](../architecture/c4-and-diagram-conventions.md).  
ADRs when topology is durable: [`docs/architecture/adr-index.md`](../architecture/adr-index.md).

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Copy A or E as default starting points | Invent a sixth stack without force |
| Keep modules extractable | Shared god DB across fake services |
| Link guides when implementing | Duplicate starter code into research forever |
| Emit Decision block with stack letter | “We use cloud native” with no diagram |

**Last research pass / updated:** 2026-07-17
