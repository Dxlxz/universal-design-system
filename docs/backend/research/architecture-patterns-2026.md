# Backend architecture patterns (2026 research)

> **See also:** [`docs/architecture/README.md`](../../architecture/README.md) (system architecture index) · [`top-system-architectures-2026.md`](../../research/top-system-architectures-2026.md) (product deploy shapes / full-stack landscape).

**Purpose:** Choose **how to structure the server** — deploy units, module boundaries, and when (not) to split services — without inventing a microservices tax on a product that fits one process.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Patterns and decision rules. **Not** a tool catalog.  
**Tools already covered:** HTTP hosts → [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · API contract styles → [`top-api-2026.md`](../../research/top-api-2026.md) · queues/cache → [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · brokers → [`top-message-brokers-2026.md`](../../research/top-message-brokers-2026.md) · containers → [`top-containers-k8s-wsl-2026.md`](../../research/top-containers-k8s-wsl-2026.md) · multi-tenancy → [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · observability → [`top-observability-2026.md`](../../research/top-observability-2026.md).

**This doc owns:** modular monolith vs microservices, BFF, in-process module boundaries, extract/split criteria, anti-distributed-monolith rules.

Sources: Fowler modular monolith / microservice prerequisites, Sam Newman “When to use microservices,” Team Topologies, Stripe/Shopify modular monolith case studies, BFF patterns (Netflix/SoundCloud lineage), 2025–2026 SaaS stack surveys.

---

## Core problems (don’t mix them)

| Problem | Symptom | Prefer |
|---------|---------|--------|
| **How many deployables?** | “We need k8s for a CRUD app” | Start one deploy unit |
| **How is code organized?** | Spaghetti imports, god folders | Modules with hard boundaries |
| **How does the UI talk to domain?** | N+1 client waterfalls | BFF or typed procedures |
| **Who owns data?** | Shared DB with silent coupling | Clear data ownership per module |
| **When do we split?** | Scale / team / blast radius pain | Split on **force**, not fashion |
| **How do jobs run?** | Slow HTTP for batch | Workers **beside** the app, not 12 services |

**Hard rule:** **Architecture follows constraints** (team size, latency, blast radius, compliance). Fashion does not.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Modular monolith ⭐ until forced out** | One deploy, one DB, module walls — lowest ops debt for most products |
| **Modules own their tables/APIs** | No free-for-all cross-module table writes |
| **Public module surface only** | Other modules call exported functions / ports — not internals |
| **No distributed monolith** | Network hops + shared DB + no ownership = worst of both worlds |
| **Split on pain with a plan** | Extract with contract, dual-run, rollback — not big-bang rewrite |
| **BFF is a pattern, not a product** | One composition layer for a client surface; not a second domain dump |
| **Async boundaries are real boundaries** | Jobs/events with explicit contracts beat “call service X in a loop” |
| **One primary OLTP** | Dual-write without saga plan = hidden debt (see data-layer doc) |
| **Observe before you shard** | Traces/metrics show hot modules; guesswork creates wrong services |
| **Team Topologies > org chart vanity** | Service per team only when teams are real and stable |

---

## Ranked architecture options

| # | Pattern | Deploy units | Best for | Stance |
|---|-----------|--------------|----------|--------|
| **1** | **Modular monolith ⭐** | 1 app (+ optional workers) | Most SaaS / product backends through growth | ⭐ **Default** |
| **2** | **Monolith + workers** | App + job worker(s) | Email, exports, webhooks, OCR | ⭐ Default when work is async |
| **3** | **BFF in front of monolith** | App + thin BFF (or same process routes) | Multi-client composition, mobile/web shapes | ⭐ When clients diverge |
| **4** | **Modular monolith → extracted services** | Few services on clear seams | Hot path scale, compliance island, separate team cadence | When **forces** appear |
| **5** | **Microservices platform** | Many services + mesh/platform | Large org, multi-team ownership, independent SLOs | Rare greenfield; expensive |
| **6** | **Serverless functions as “services”** | Many functions | Event glue, spikes, edge | ⚠️ Easy distributed monolith |
| **7** | **Nano-services / one-lambda-per-route** | Extreme | Almost never | ❌ Anti-pattern default |

---

## Comparison matrix

| Pattern | Ops cost | Change speed (solo/small) | Blast isolation | Team scale fit | Debt if misused |
|---------|----------|---------------------------|-----------------|----------------|-----------------|
| **Modular monolith ⭐** | **Lowest** | **Fastest** | Med (process) | 1–~3 teams | Fake modules (shared god DB) |
| **Monolith + workers** | Low | Fast | Better for long jobs | Same | Syncing domain into worker spaghetti |
| **BFF** | Low–Med | Fast for UI | N/A (composition) | Client teams | BFF becomes second domain |
| **Few extracted services** | Med | Med | **High** on seams | 2–N teams | Chatty network, dual DBs |
| **Full microservices** | **Highest** | Slow early | High *if* ownership real | Large org | Platform tax, distributed transactions |
| **Function soup** | Med–High | Fast until debug | Weak | Spikes | No module ownership |

---

## ⭐ Default: modular monolith

### What it is

One **deployable** application process (plus optional **same-repo workers**), one primary **OLTP** database, code organized into **modules** with:

| Boundary | Rule |
|----------|------|
| **Folder / package** | `modules/billing`, `modules/identity`, `modules/projects` (names vary) |
| **Public API** | Each module exports use-cases / ports only |
| **Data** | Module owns its tables; others never `UPDATE other_module_tables` |
| **Cross-module** | Call exported application service **or** publish domain event |
| **UI/API layer** | Thin HTTP/tRPC adapters call modules — no business rules in route handlers |

### Why default (2026)

- Transactionality is free (single DB).
- Refactors stay in one PR / one typecheck.
- Local dev is `pnpm dev`, not a compose of fifteen services.
- You can still extract a module later **because** walls already exist.

### Module checklist (pass/fail)

| Check | Pass |
|-------|------|
| Can you delete module X’s internals without grepping the whole repo? | Yes if only public ports used |
| Does billing write projects tables? | **No** |
| Are domain events named and versioned? | Yes if async coupling |
| Is there a single “utils that import everything”? | **No** — that is a god layer |
| Can you test a module with fakes at the port? | Yes |

### Same process ≠ no structure

```text
apps/api
  src/
    http/ or trpc/     ← adapters only
    modules/
      identity/        ← domain + app services + repo
      billing/
      catalog/
    shared/            ← truly cross-cutting (clock, ids, errors) — thin
  workers/             ← optional; same modules, different entry
```

**Anti-pattern:** “layers only” (`controllers/`, `services/`, `repos/` with every domain mixed) at scale. Prefer **module-first**, layers **inside** modules.

---

## Monolith + workers (async boundary)

| Job type | Stay in request? | Prefer |
|----------|------------------|--------|
| Validate + write row | Yes | Sync in module |
| Send email / SMS | No | Queue → worker |
| PDF export / bulk CSV | No | Job + progress resource |
| Webhook delivery | No | Outbox + worker |
| Payment capture confirmation | Edge | Idempotent handler + retry |

**Rule:** Workers load the **same modules** — do not fork a second business-logic copy. See queues research for tooling; this doc only requires **one domain, multiple entrypoints**.

---

## BFF (Backend for Frontend)

### When

| Signal | BFF? |
|--------|------|
| One web app, tRPC/REST already shaped for it | Often **no** separate BFF — adapters are enough |
| Web + mobile need different aggregates | ⭐ **Yes** (or dedicated query procedures per client) |
| Aggregating 3+ backends for one screen | ⭐ **Yes** |
| “BFF” that reimplements domain rules | ❌ Wrong layer |

### Forms (ranked)

| # | Form | Stance |
|---|------|--------|
| **1** | **In-process composition** (route/procedure aggregates modules) | ⭐ Default in modular monolith |
| **2** | **Dedicated BFF deployable** in front of APIs | When clients or scale need isolation |
| **3** | **GraphQL gateway as BFF** | When graph query is the product need |
| **4** | **Per-team BFFs without domain ownership** | ⚠️ Duplicated authz and drift |

### Hard rules for BFF

| Rule | Why |
|------|-----|
| **BFF composes; domain decides** | Authz and invariants stay in modules/services |
| **No dual auth models** | Same identity/session as domain APIs |
| **Cache carefully** | Stale BFF cache ≠ source of truth |
| **One BFF per client family max** | Web BFF + Mobile BFF OK; BFF-per-page is noise |

---

## Microservices — when to split

### Prerequisites (all should be roughly true)

1. **Module boundaries already work** in a monolith (you know the seams).
2. **Team or cadence difference** is real (billing team ships weekly; core daily) *or* **scale/compliance island** is proven.
3. **You can own** deploy, observability, on-call, and data for the new service.
4. **Contract first** (OpenAPI/proto/events) with consumer tests.
5. **No distributed transaction fantasy** — sagas/outbox planned for cross-service writes.

### Good extract candidates

| Candidate | Why it splits cleanly |
|-----------|----------------------|
| **Identity / auth edge** | Different scaling, clear API |
| **Billing / payments** | Compliance, PCI adjacency, vendor webhooks |
| **Search indexer** | Read model, different store |
| **Notification sender** | Throughput + provider fan-out |
| **Media processing** | CPU/GPU, queue-native |
| **Reporting / OLAP export** | Must not thrash OLTP |

### Bad extract candidates (usually)

| Candidate | Why |
|-----------|-----|
| “User service” that every request needs sync | Latency + coupling magnet |
| Splitting every CRUD table into a service | Network CRUD tax |
| Extract before second team exists | Ops without ownership benefit |
| Shared database across “services” | Distributed monolith |

### Split playbook (expand/contract style)

```text
1. Confirm seam (module already isolated)
2. Define contract (API or events) + consumer tests
3. Dual-run: new service behind flag; monolith still source
4. Migrate traffic; watch error budget + traces
5. Remove old path; delete dead code
6. Never “rewrite everything to microservices”
```

---

## Modular boundaries (in-process)

### Dependency direction

```text
http/trpc adapters  →  application (use cases)  →  domain
                              ↓
                         infrastructure (db, bus, email)
```

| Allowed | Forbidden |
|---------|-----------|
| Adapter → module public API | Adapter → raw SQL of foreign module |
| Module A → Module B **public** port | Module A → Module B repository internals |
| Shared kernel: ids, Result/error types, clock | Shared kernel: half the domain models |
| Domain events for loose coupling | Circular module imports |

### Data ownership

| Style | Stance |
|-------|--------|
| **Table per module ownership ⭐** | Default |
| **Shared read models** (views/replicas) | OK for reporting |
| **Any service writes any table** | ❌ |
| **Database per module early** | Overkill until extract |

### Integration styles inside monolith (ranked)

| # | Style | When |
|---|-------|------|
| **1** | Direct function call to public port ⭐ | Same transaction, same process |
| **2** | Domain event in-process bus | Decouple side effects |
| **3** | Outbox → worker | Reliable external side effects |
| **4** | Sync HTTP to another service | Only after extract |

---

## Decision tree

```text
Greenfield product / small team / one primary DB?
  → Modular monolith ⭐ (+ workers if async work)

Clients need very different aggregates?
  → In-process BFF composition ⭐
  → Dedicated BFF only if deploy isolation needed

One module is on fire (CPU, compliance, team boundary)?
  → Extract THAT module with contract + dual-run
  → Do not “go microservices”

Many teams, platform org, independent SLOs proven?
  → Microservices with platform (mesh, OTel, CI) — budget for it

Tempted to start with 12 services?
  → No. Modular monolith first. Re-read hard rules.
```

---

## Anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|--------------|--------------|------------|
| **Distributed monolith** | Network + shared DB + no ownership | Modular monolith or real extract |
| **Premature microservices** | Ops tax before scale | Modules + workers |
| **God `services/` folder** | No domain walls | Module packages |
| **BFF as second domain** | Duplicated rules, dual bugs | Thin composition only |
| **Shared mutable “common” domain** | Hidden coupling | Explicit ports/events |
| **Sync chain of 6 services for one click** | Latency + partial failure | Aggregate in one place; async where possible |
| **One DB transaction across services** | 2PC pain | Saga / outbox / single writer |
| **Rewrite to clean architecture theater** | Months of zero product | Incremental module walls |
| **Per-route lambdas as “architecture”** | Undebuggable graph | Cohesive deployable + modules |
| **Copy-paste domain into worker repo** | Dual SSOT | Same package, different entry |

---

## Related backend research (patterns)

| Doc | Owns |
|-----|------|
| [`api-design-2026.md`](./api-design-2026.md) | HTTP/API surface patterns |
| [`error-taxonomy-2026.md`](./error-taxonomy-2026.md) | Stable error contracts |
| [`request-correlation-2026.md`](./request-correlation-2026.md) | Trace/request ids across boundaries |
| [`data-layer-2026.md`](./data-layer-2026.md) | Schema, tenancy cols, CQRS-lite |
| [`authn-authz-2026.md`](./authn-authz-2026.md) | Identity & policy placement |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Modular monolith + async workers; in-process BFF via tRPC routers |
| **Domain** | Backend architecture |
| **Why** | Single team, one OLTP, need clear module walls without ops tax |
| **Rejected** | Microservices greenfield — no team/scale force yet |
| **Debt risk** | Low if modules own tables; med if “shared services” god layer returns |
| **Source** | docs/backend/research/architecture-patterns-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Module-first packages with public ports | Mega `services/` dumping ground |
| One deploy + workers | 12 services for CRUD |
| Extract on measured seams | Split because a blog said so |
| BFF composition only | Domain logic in the BFF |
| Contracts before network hops | Shared DB “temporary forever” |
| OTel across entrypoints | Debug via SSH and vibes only |

---

## References

- Martin Fowler — MonolithFirst / modular monolith notes  
- Sam Newman — *Building Microservices* (when **not** to)  
- Team Topologies — team-aligned boundaries  
- Shopify / Stripe engineering — modular monolith at scale writeups  
- Netflix BFF lineage (client-specific aggregation)  
- Outbox / saga patterns for cross-boundary side effects  

**Last research pass:** 2026-07-17
