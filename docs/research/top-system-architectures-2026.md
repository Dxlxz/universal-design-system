# Top 10 system architectures (2026 research)

**Purpose:** Rank **system-level** shapes for Full-Stack UDS products — how many deployables, how modules talk, when to go async or multi-tenant — with a decisive UDS stance.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass / updated:** 2026-07-16 → **2026-07-17**  
**Status:** Evidence + ranked defaults. **Not** a visual SSOT override.  
**UI note:** Architecture does not own look. Clients use **UDS**; APIs return **JSON not UI**.

**Companions:**  
[`docs/architecture/README.md`](../architecture/README.md) · [`docs/backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) · [`full-stack-design-system-2026.md`](./full-stack-design-system-2026.md) · [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) · [`DESIGN.md`](../../DESIGN.md) · [`top-fullstack-reference-architectures-2026.md`](./top-fullstack-reference-architectures-2026.md)

Sources: Fowler MonolithFirst / modular monolith, Sam Newman microservice prerequisites, Team Topologies, Stripe/Shopify modular monolith writeups, serverless & edge patterns 2025–2026, multi-tenant SaaS surveys, CQRS/actor system practice notes.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Modular monolith ⭐ until forced out** | Lowest ops tax; free transactions; extract later if walls exist |
| **Reject distributed monolith** | Network hops + shared DB + no ownership = worst of both worlds |
| **Split on measured force** | Scale, compliance island, team cadence — not fashion |
| **Workers ≠ microservices** | Async entrypoints into **same modules** |
| **One primary OLTP** | Dual-write without saga/outbox plan = hidden debt |
| **JSON not UI** | No HTML/CSS/kit props from API |
| **BFF composes; domain decides** | Authz/invariants stay in modules |
| **Observe before you shard** | Traces beat guesswork services |
| **Team Topologies > vanity org chart** | Service-per-team only when teams are real |
| **UDS one kit** | Architecture must not invent a second UI system |

---

## Top 10 ranked

| # | Architecture | Deploy units | Best for | UDS stance |
|---|--------------|--------------|----------|------------|
| **1** | **Modular monolith** ⭐ | 1 app (+ optional workers) | Most SaaS / tools through growth | ⭐ **Default** |
| **2** | **Classic monolith** | 1 app | Tiny MVPs, scripts-turned-product | Acceptable short-term; add walls ASAP |
| **3** | **Monolith + workers / event-driven edges** | App + workers | Email, exports, webhooks, OCR | ⭐ Default when work is async |
| **4** | **CQRS lite** (same monolith) | 1 app + read models | Heavy read/report paths | ⭐ Pattern inside modular monolith |
| **5** | **Multi-tenant SaaS shapes** | Usually modular monolith | B2B org products | ⭐ With `org_id` + server truth |
| **6** | **Edge + origin** | Edge worker + origin API | Global low-latency edge, auth at edge | When latency/geo force |
| **7** | **Serverless (functions as glue)** | Many functions + managed data | Spikes, glue, cron | ⚠️ Easy distributed monolith |
| **8** | **SOA (service-oriented, coarse)** | Few coarse services | Enterprise integration estates | Rare greenfield; coarse > nano |
| **9** | **Microservices platform** | Many services + platform | Large multi-team independent SLOs | Only with platform budget |
| **10** | **Actor systems** | Actors / virtual actors | Extremely high concurrency domains | Niche; not UDS default |

**Honorable / reject-as-default:** nano-services (one-lambda-per-route), shared-DB “microservices,” dual frontend kits as “architecture,” big-bang rewrite to 40 services.

---

## Comparison matrix

| Architecture | Ops cost | Solo/small speed | Blast isolation | Team scale | Debt if misused |
|--------------|----------|------------------|-----------------|------------|-----------------|
| **Modular monolith ⭐** | **Lowest** | **Fastest** | Med (process) | 1–~3 teams | Fake modules / god DB |
| **Classic monolith** | Lowest | Fast early | Weak | 1 team | Spaghetti forever |
| **+ Workers / events** | Low | Fast | Better for long jobs | Same | Domain forked into worker |
| **CQRS lite** | Low–Med | Fast if scoped | Read path isolation | Same | Full CQRS ceremony early |
| **Multi-tenant SaaS** | Low–Med | Med | Tenant isolation critical | SaaS teams | Trusting client `orgId` |
| **Edge + origin** | Med | Med | Edge vs origin split | Edge-literate | Logic split / dual auth |
| **Serverless soup** | Med–High | Fast until debug | Weak | Spikes | Undebuggable graph |
| **SOA coarse** | High | Slow | Med–High | Enterprise | ESB tar pit |
| **Microservices** | **Highest** | Slow early | High *if* owned | Large org | Platform tax, distributed tx |
| **Actors** | Med–High | Slow learn | High concurrency model | Specialist | Wrong tool for CRUD SaaS |

---

## Deep dives (with mini mermaid)

### 1. Modular monolith ⭐ **Default**

| | |
|--|--|
| **What** | One deployable API process, one primary DB, **module walls** (public ports, owned tables) |
| **Pros** | Transactions, one typecheck, simple local dev, extract-ready |
| **Cons** | Process-level blast radius; needs discipline |
| **Debt** | **Low** if modules are real |
| **Choose when** | Almost every greenfield UDS product |
| **Avoid when** | Proven multi-team cadence + independent SLOs *and* platform exists |

```mermaid
flowchart TB
  HTTP[HTTP / tRPC adapters]
  subgraph Modules["Modules"]
    I[identity]
    B[billing]
    D[domain]
  end
  PG[(Postgres)]
  HTTP --> I & B & D
  I & B & D --> PG
```

**Detail:** [`architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) · layout: [`backend-project-layout.md`](../backend/guides/backend-project-layout.md).

---

### 2. Classic monolith

| | |
|--|--|
| **What** | Single deploy, little/no module boundaries (`controllers` + `services` free-for-all) |
| **Pros** | Ships tomorrow |
| **Cons** | Refactors become archaeology |
| **Debt** | **Med → High** over time |
| **UDS stance** | OK for spike; **promote to modular** before second squad |

```mermaid
flowchart LR
  R[Routes] --> S[God services] --> DB[(DB)]
```

---

### 3. Monolith + workers / event-driven edges ⭐ async default

| | |
|--|--|
| **What** | Same modules; second entrypoint for jobs; outbox for reliable side effects |
| **Pros** | Fast HTTP; retries; no “12 services” |
| **Cons** | Need idempotency + observability |
| **Debt** | Low if one job system |
| **Choose when** | Email, webhooks, exports, media, dunning |

```mermaid
flowchart LR
  API[API] --> PG[(Postgres)]
  API --> Q[(Redis queue)]
  Q --> W[Worker]
  W --> PG
  W --> EXT[Email / webhooks]
```

See: [`jobs-events-2026.md`](../backend/research/jobs-events-2026.md) · [`bullmq-workers.md`](../backend/guides/bullmq-workers.md) · [`outbox-pattern.md`](../backend/guides/outbox-pattern.md).

---

### 4. CQRS lite (inside the monolith)

| | |
|--|--|
| **What** | Separate **write model** (OLTP) from **read model** (SQL view, projection table, search index) — not full event-sourced CQRS |
| **Pros** | Protects OLTP from heavy list/report queries |
| **Cons** | Eventual consistency UX must be honest |
| **Debt** | Med if dual-write without owner |
| **Choose when** | Admin exports, search, dashboards thrashing primary tables |
| **Avoid when** | Every CRUD form — overkill |

```mermaid
flowchart LR
  CMD[Commands / writes] --> OLTP[(OLTP tables)]
  OLTP --> PROJ[Projector / worker]
  PROJ --> RM[(Read model / FTS)]
  QRY[Queries] --> RM
```

---

### 5. Multi-tenant SaaS shapes ⭐ B2B default pattern

| | |
|--|--|
| **What** | Usually **modular monolith** + tenant key (`org_id` / `tenant_id`) on rows; optional RLS; tenant chrome in UDS |
| **Shapes** | Pool (shared DB/schema) ⭐ → schema-per-tenant → db-per-tenant (compliance force) |
| **Pros** | One deploy serves many orgs |
| **Cons** | Cross-tenant leak is catastrophic |
| **Debt** | High if client-supplied tenant trusted |
| **Hard rule** | **Server resolves tenant from session/membership**, not body alone |

```mermaid
flowchart TB
  U[User] --> WEB[UDS Web<br/>org switcher]
  WEB --> API[API + tenant context]
  API --> PG[(Postgres<br/>org_id on rows)]
  API -.->|optional| RLS[RLS policies]
```

See: [`top-multi-tenancy-2026.md`](./top-multi-tenancy-2026.md) · [`multi-tenancy-data-2026.md`](../backend/research/multi-tenancy-data-2026.md) · [`rls-postgres.md`](../backend/guides/rls-postgres.md).

---

### 6. Edge + origin

| | |
|--|--|
| **What** | CDN/edge worker for geo latency, auth session touch, or static; **origin** modular API owns domain + DB |
| **Pros** | Fast global reads; WAF/bot at edge |
| **Cons** | Dual runtime limits; easy to split domain logic badly |
| **Debt** | Med |
| **Choose when** | Global static + thin BFF; geo routing; bot fight |
| **Avoid when** | Putting OLTP writes only on flaky edge without origin |

```mermaid
flowchart LR
  U[User] --> E[Edge<br/>CF Workers / CDN]
  E -->|cache hit| U
  E -->|API / miss| O[Origin API<br/>modular monolith]
  O --> PG[(Postgres)]
```

Reference stack D: [`top-fullstack-reference-architectures-2026.md`](./top-fullstack-reference-architectures-2026.md).

---

### 7. Serverless (functions as architecture)

| | |
|--|--|
| **What** | Many managed functions + managed DB/queue as the *primary* structure |
| **Pros** | Scale-to-zero, quick glue |
| **Cons** | Local parity, cold starts, distributed tracing mandatory |
| **Debt** | **High** if every route is a nano-service |
| **UDS stance** | ⚠️ Use for **glue/cron/edge**; core domain prefers cohesive deployable |

```mermaid
flowchart TB
  GW[API Gateway] --> F1[fn]
  GW --> F2[fn]
  GW --> F3[fn]
  F1 & F2 & F3 --> DB[(Managed DB)]
```

**Reject:** one-lambda-per-CRUD-route as default product architecture.

---

### 8. SOA (coarse service-oriented)

| | |
|--|--|
| **What** | Few large services (e.g. “billing platform,” “identity,” “core”) with explicit contracts — not hundreds of nanoservices |
| **Pros** | Clear ownership at enterprise scale |
| **Cons** | Integration tax; needs platform |
| **Debt** | High without contracts/tests |
| **Choose when** | Existing enterprise service estate; not greenfield CRUD |

```mermaid
flowchart LR
  GW[Gateway / ESB-lite] --> ID[Identity svc]
  GW --> CORE[Core svc]
  GW --> BILL[Billing svc]
```

---

### 9. Microservices platform

| | |
|--|--|
| **What** | Many independently deployable services, each with data ownership, mesh/platform, multi-team |
| **Pros** | Independent deploy & scale *when prerequisites hold* |
| **Cons** | Highest ops cost; distributed failure modes |
| **Debt** | **Highest** if premature |
| **Prerequisites** | Working modular seams, real teams, contracts, OTel, on-call, no fantasy 2PC |

```mermaid
flowchart TB
  WEB[Web] --> BFF[BFF]
  BFF --> S1[Svc A]
  BFF --> S2[Svc B]
  BFF --> S3[Svc C]
  S1 --> D1[(DB A)]
  S2 --> D2[(DB B)]
  S3 --> D3[(DB C)]
```

**Extract playbook:** contract → dual-run → migrate → delete old path ([architecture-patterns](../backend/research/architecture-patterns-2026.md)).

---

### 10. Actor systems

| | |
|--|--|
| **What** | Domain modeled as actors (e.g. Orleans, Akka, Cloudflare Durable Objects for specific entities) |
| **Pros** | Excellent for hot entities, realtime coordination |
| **Cons** | Mental model + ops; poor fit for standard relational SaaS |
| **Debt** | High for typical CRUD products |
| **UDS stance** | Niche island (e.g. collaborative session object) — **not** whole product default |

```mermaid
flowchart LR
  C[Client] --> G[Gateway]
  G --> A1[Actor entity]
  G --> A2[Actor entity]
  A1 --> ST[(State)]
```

---

## Reject: distributed monolith

```mermaid
flowchart LR
  S1[Service A] --> DB[(One shared DB)]
  S2[Service B] --> DB
  S3[Service C] --> DB
  S1 -->|sync HTTP| S2 --> S3
```

| Smell | Reality |
|-------|---------|
| Many repos/processes | But one schema free-for-all |
| Network between “services” | No independent deploy value |
| No ownership | Every bug is everyone’s bug |
| **Fix** | Collapse to modular monolith **or** real extract with **data ownership** |

---

## Decision tree

```text
Greenfield / small–medium team / one primary DB?
  → Modular monolith ⭐ (+ workers if async)

Multi-tenant B2B?
  → Same + org_id context + server authz ⭐
  → RLS when isolation demands

Heavy reads/search crushing OLTP?
  → CQRS lite projections / FTS ⭐

Global static + thin compute at edge?
  → Edge + origin (domain stays origin)

One module on fire (CPU, compliance, cadence)?
  → Extract THAT seam with contract + dual-run
  → Do not “go microservices”

Many teams + platform org + independent SLOs proven?
  → Microservices with budget for mesh, OTel, CI

Tempted by 12 services or nano-lambdas day one?
  → No. Re-read hard rules.
```

---

## Pairing with UDS packages & backend docs

| Layer | Default |
|-------|---------|
| Client | `@uds/css` + `@uds/tailwind` + `@uds/react` (React+TW) **or** `@uds/css` only |
| API | Hono or Fastify modular monolith |
| Data | Postgres 16 + one ORM |
| Jobs | BullMQ **or** Inngest |
| Contracts | tRPC+Zod internal · REST+OpenAPI public |
| Errors | Stable envelope + `requestId` |
| Decisions | [`CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) · FE [`tech-stack.md`](../../agents/decisions/tech-stack.md) |

Copy-paste stacks: [`top-fullstack-reference-architectures-2026.md`](./top-fullstack-reference-architectures-2026.md).  
E2E diagram home: [`docs/architecture/README.md`](../architecture/README.md).

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Modular monolith + workers; multi-tenant via org_id + server context |
| **Domain** | Backend \| Stack |
| **Why** | One squad, B2B SaaS, async email/export, no multi-team platform yet |
| **Rejected** | Microservices greenfield — platform tax without force |
| **Debt risk** | Low if module table ownership enforced; med if god services/ folder returns |
| **Source table** | docs/research/top-system-architectures-2026.md § Modular monolith |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Module walls + one OLTP | Distributed monolith |
| Workers for long work | 30s HTTP for PDF export |
| Extract on seams | Rewrite everything to services |
| Tenant from session | Trust body `orgId` alone |
| JSON + UDS presentation | API-returned chrome |
| CQRS lite when measured | Event-sourcing theater for todo apps |

**Last research pass / updated:** 2026-07-17
