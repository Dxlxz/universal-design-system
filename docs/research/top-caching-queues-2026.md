# Top 10 caching & job queues (2026 research)

**Purpose:** Separate **cache** from **background jobs**, then pick tools that won’t turn UDS apps into dual Redis topologies and silent failure UIs.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Cached data still needs stale/error handling. Jobs need progress / failed / retry surfaces — never “spinner forever.”  
**Companion:** [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) (Redis is not OLTP) · [`top-api-2026.md`](./top-api-2026.md)

Sources: Redis vs Memcached 2026, Upstash serverless Redis, BullMQ docs, Inngest/Trigger.dev comparisons, AWS SQS + Cloudflare Queues guides, Sidekiq patterns for non-Ruby stacks.

---

## Two different jobs (do not conflate)

| Concern | Question | Failure mode if mixed |
|---------|----------|------------------------|
| **Cache** | How do we store hot reads cheaper/faster than the DB? | Jobs as “cache” → lost work on eviction |
| **Job queue** | How do we run work async with retries, delays, concurrency? | Cache as “queue” → no durable delivery guarantees |

```text
Read acceleration / session / rate limit  →  CACHE
Email, webhooks, PDF, AI, multi-step workflow  →  QUEUE / JOBS
Both                                              →  often Redis twice (roles differ) or cache + managed jobs
```

**Rule:** Losing cache is annoying. Losing the **only** copy of a job is a product bug.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Cache is disposable** | App must work (slower) if cache is cold/empty |
| **Jobs need durability + retries** | At-least-once is normal; design idempotent handlers |
| **One primary queue system** | BullMQ + Inngest + SQS for the same domain = ops chaos |
| **Idempotency keys** | Webhooks and payments will double-deliver |
| **Timeouts & poison messages** | Infinite retry without DLQ hides bugs |
| **UI states** | Queued / running / failed / succeeded — UDS status pattern (icon + label + color) |
| **Secrets server-side** | Redis URLs and queue credentials never in the browser |

---

## Top 10

| # | Name | Role | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **[Redis](https://redis.io)** | Cache + structures + queue backend | Self-host / managed Swiss army knife | ⭐ Default infra primitive |
| **2** | **[Upstash](https://upstash.com)** | Serverless Redis (+ QStash) | Edge/serverless, REST Redis, pay-per-request | ⭐ Serverless Redis default |
| **3** | **[Memcached](https://memcached.org)** | Simple distributed cache | Pure ephemeral KV, legacy stacks | Niche / simple cache only |
| **4** | **[BullMQ](https://docs.bullmq.io)** | Job queue (Redis-backed) | Node workers, retries, schedules, dashboards | ⭐ Default Node queue on Redis |
| **5** | **[Inngest](https://www.inngest.com)** | Managed durable functions / events | Multi-step workflows, fan-out, no worker ops | ⭐ Jobs without Redis ops |
| **6** | **[Trigger.dev](https://trigger.dev)** | Background jobs for full-stack TS | Long-running tasks, Next-friendly DX | ⭐ DX-first background jobs |
| **7** | **[AWS SQS](https://aws.amazon.com/sqs/)** | Managed queue | AWS-native services, decoupling | ⭐ AWS default queue |
| **8** | **[Cloudflare Queues](https://developers.cloudflare.com/queues/)** | Edge queue | Workers producers/consumers | ⭐ CF stack queue |
| **9** | **[RabbitMQ](https://www.rabbitmq.com)** | Message broker | Complex routing, multi-protocol, enterprise | When routing topology matters |
| **10** | **Sidekiq-class pattern** | Reliable job runner (Ruby origin) | “Reliable jobs + dashboard + retries” ideal | Port the *pattern*; Node uses BullMQ/Inngest |

**Honorable:** Valkey (Redis-compatible fork), KeyDB, Cloudflare KV/Cache API (edge cache, not job queue), Temporal (heavy durable execution), Graphile Worker (Postgres jobs), pg-boss, Bee-Queue, Agenda (legacy Mongo), Celery (Python), Hangfire (.NET).

---

## Comparison matrix — caching

| Tool | Model | Persistence | Serverless | Multi-structure | Typical use | Debt if misused |
|------|-------|-------------|------------|-----------------|-------------|-----------------|
| **Redis** | In-memory KV + rich types | Optional AOF/RDB | Via host / Upstash | Lists, sets, streams, pub/sub | Cache, session, rate limit | Treating as system of record |
| **Upstash Redis** | Redis API / REST | Provider-managed | **Best** | Redis-compatible subset | Edge + Vercel functions | Ignoring limits / multi-region cost |
| **Memcached** | Simple KV | Ephemeral | Managed variants | Minimal | Hot object cache only | Expecting durability or queues |
| **HTTP / CDN cache** | Edge HTTP | By cache rules | Native to CDN | N/A | Public assets, ISR | Caching personalized private data |
| **App memory** | Process map | Dies on deploy | N/A | N/A | Tiny single-instance only | Multi-instance inconsistency |

---

## Comparison matrix — queues / jobs

| Tool | Backend | Ops burden | Multi-step / fan-out | Long runs | Dashboard | Best fit | Debt if misused |
|------|---------|------------|----------------------|-----------|-----------|----------|-----------------|
| **BullMQ** | Redis | You run workers | Good (flows) | Worker-limited | Bull Board etc. | Node + existing Redis | No worker process in prod |
| **Inngest** | Managed | **Low** | **Excellent** | Good | Built-in | Event-driven SaaS | Over-splitting every line into steps |
| **Trigger.dev** | Managed / open options | Low | Strong | **Strong story** | Built-in | TS app background work | Vendor coupling without abstraction |
| **AWS SQS** | AWS | Low–Med (IAM) | Via Step Functions etc. | Consumer-defined | CloudWatch | AWS microservices | Chatty micro-queues |
| **CF Queues** | Cloudflare | Low on CF | Worker patterns | Consumer-defined | CF dashboard | Workers-first | Using outside CF gravity |
| **RabbitMQ** | AMQP broker | **Higher** | Exchanges/bindings | Good | Management UI | Complex routing | Over-broker for simple jobs |
| **Sidekiq pattern** | Redis (Ruby) | Worker procs | Good | Good | Sidekiq Web | Ruby apps | Copying Ruby stack into Node |

---

## Cache vs job queue — decision snapshot

| Need | Prefer | Avoid |
|------|--------|-------|
| Speed up repeated DB reads | Redis / Upstash / CDN | Queue |
| Session store | Redis / Upstash | Memcached if you need richer TTL tools (often Redis) |
| Rate limiting | Redis counters / Upstash | In-process Map on serverless |
| Send email after signup | BullMQ / Inngest / Trigger / SQS | “Fire and forget” in request without durability |
| Multi-step onboarding + waits | Inngest / Trigger / Temporal-class | Ad-hoc `setTimeout` |
| Edge worker → async process | CF Queues / Upstash QStash | Blocking the Worker on slow I/O |

---

## Deep dives

### 1. Redis ⭐ infra default

| | |
|--|--|
| **What** | In-memory data structure server: strings, hashes, lists, sets, sorted sets, streams |
| **Cache use** | `GET/SET` + TTL; cache-aside beside Postgres |
| **Queue use** | Backend for BullMQ; streams for consumers |
| **Pros** | Ubiquitous, fast, multi-purpose |
| **Cons** | Ops (memory, eviction, persistence config); easy to overload roles |
| **Debt** | Med if one Redis without key namespacing for cache vs jobs |
| **Choose when** | You already need sessions/cache and Node workers |
| **UDS** | Status for “cache miss → slow path” is still a loading state |

---

### 2. Upstash ⭐ serverless Redis

| | |
|--|--|
| **What** | Serverless Redis (REST + Redis protocol) + QStash for HTTP job delivery |
| **Pros** | No TCP pool pain on edge; per-request pricing; global options |
| **Cons** | Limits vs fat self-hosted Redis; cost at extreme chatty use |
| **Debt** | Low for serverless apps |
| **Choose when** | Vercel/Netlify/Workers, no desire to run Redis |
| **Pair with** | Postgres primary; QStash or Inngest for jobs if you don’t want workers |

---

### 3. Memcached

| | |
|--|--|
| **Pros** | Simple, battle-tested pure cache |
| **Cons** | No rich structures; weaker modern TS mindshare vs Redis |
| **Choose when** | Legacy estate or pure ephemeral object cache |
| **Avoid when** | You need queues, pub/sub, or sorted sets |

---

### 4. BullMQ ⭐ Node + Redis jobs

| | |
|--|--|
| **What** | Redis-based queue for Node: retries, backoff, repeatables, priorities, flows |
| **Pros** | Full control; great for email, image, webhook fan-in; open-source |
| **Cons** | **You must run workers** and monitor Redis memory |
| **Debt** | Med if workers not in the same deploy story as the app |
| **Choose when** | Long-lived Node process available (container, VM, not only pure serverless) |
| **UI** | Expose job status endpoints; map to UDS `info` / `success` / `danger` |

---

### 5. Inngest ⭐ managed durable workflows

| | |
|--|--|
| **What** | Event-driven functions with steps, sleeps, fan-out — platform runs reliability |
| **Pros** | Minimal worker ops; excellent multi-step; local dev story |
| **Cons** | Vendor model; think in events/steps |
| **Debt** | Low–Med (abstraction ownership) |
| **Choose when** | Serverless app, complex workflows, don’t want Redis+worker |
| **Avoid** | Replacing *all* simple crons if a single platform cron is enough |

---

### 6. Trigger.dev ⭐ TS background DX

| | |
|--|--|
| **What** | Background tasks aimed at full-stack TypeScript developers |
| **Pros** | Long-running task story; good Next integration narratives |
| **Cons** | Platform coupling; evaluate pricing/runtime limits |
| **Debt** | Low–Med |
| **Choose when** | Product team wants jobs-as-code without SQS ceremony |
| **Compare** | Overlaps Inngest — pick **one** managed jobs product |

---

### 7. AWS SQS ⭐ AWS queue

| | |
|--|--|
| **Pros** | Fully managed, scales, DLQ native, IAM security |
| **Cons** | AWS gravity; visibility timeout mastery required |
| **Debt** | Low in AWS; high if multi-cloud dual queues |
| **Choose when** | Services already on AWS; Lambda consumers |
| **Pair with** | SNS for fan-out; Step Functions for orchestration |

---

### 8. Cloudflare Queues ⭐ Workers stack

| | |
|--|--|
| **Pros** | Native to Workers; simple producer/consumer |
| **Cons** | Best inside Cloudflare ecosystem |
| **Debt** | Low on CF; awkward as only queue for non-CF backends |
| **Choose when** | Edge app is already on Cloudflare |

---

### 9. RabbitMQ

| | |
|--|--|
| **Pros** | Exchanges, routing keys, multiple protocols; enterprise patterns |
| **Cons** | Ops surface larger than SQS/Inngest for simple SaaS |
| **Debt** | **High** if used for “send welcome email” only |
| **Choose when** | Complex pub/sub topologies, existing AMQP estate |

---

### 10. Sidekiq-equivalent note (pattern, not a Node package)

| | |
|--|--|
| **Sidekiq** | Ruby gold standard: Redis jobs, retries, web UI, reliability culture |
| **Node equivalent** | **BullMQ** (closest Redis+worker model) or **Inngest/Trigger** (ops offloaded) |
| **What to copy** | Idempotent jobs, dead letters, metrics, dashboard, bounded retries |
| **What not to copy** | Running Ruby Sidekiq in a TS monorepo “because it’s famous” |

---

## Caching strategies (product)

| Strategy | Pattern | Use when |
|----------|---------|----------|
| **Cache-aside** | App reads cache → miss → DB → fill | Default for Postgres-backed apps |
| **Read-through** | Library/proxy loads on miss | Shared infrastructure layers |
| **TTL expiry** | Keys die automatically | Most UI lists/details |
| **Write invalidate** | On mutation, delete/update keys | Correctness after writes |
| **CDN / HTTP cache** | Cache-Control, ISR, s-maxage | Public marketing + static assets |

**Never cache** personalized or permissioned HTML/JSON at shared CDN without Vary/auth strategy.

---

## Job design checklist

- [ ] **Idempotent** handler (same message twice = same result)  
- [ ] **Retry** with backoff + max attempts  
- [ ] **Dead-letter / failed** state observable  
- [ ] **Timeout** per attempt  
- [ ] **Observability** (job id in logs; see observability research)  
- [ ] **UI** for user-visible jobs (export, invite, train model)  
- [ ] **Not in the request path** for > few hundred ms work  

---

## Decision tree

```text
Need faster reads only?
  → Cache: Redis or Upstash (serverless) or CDN for public assets
  → Memcached only if pure simple KV legacy

Need background work?
  Pure serverless / no worker process?
    → Inngest or Trigger.dev (pick one)
    → or Upstash QStash / SQS + Lambda
  Long-lived Node workers + already have Redis?
    → BullMQ
  AWS-native services?
    → SQS (+ DLQ); Step Functions if multi-step
  Cloudflare Workers-first?
    → Cloudflare Queues
  Complex enterprise routing / AMQP already?
    → RabbitMQ
  Ruby stack?
    → Sidekiq (pattern reference for others)

Both cache and jobs?
  → Redis/Upstash for cache (+ sessions)
  → Separate job system: BullMQ on Redis *or* managed Inngest/Trigger
  → Namespace keys; don’t use the same logical DB index blindly without plan
```

---

## Recommended UDS product stacks

| Stack shape | Cache | Jobs |
|-------------|-------|------|
| **Default Node SaaS (containers)** | Redis | **BullMQ** |
| **Serverless Next (no workers)** | **Upstash Redis** | **Inngest** *or* **Trigger.dev** |
| **AWS microservices** | ElastiCache Redis / none | **SQS** |
| **Cloudflare edge app** | Cache API / KV (as appropriate) | **CF Queues** |
| **MVP, almost no infra** | HTTP cache + DB only | Platform cron + small managed jobs |
| **Supabase-centric** | Optional Upstash | Edge functions + queue product of choice |

---

## Hard rules (ops + UI)

| Rule | Detail |
|------|--------|
| **Separate TTLs** | Sessions ≠ list cache ≠ feature flags |
| **Key naming** | `app:env:entity:id:version` — avoid collisions |
| **No PII in cache keys** | Tokens hashed; respect GDPR deletion |
| **Queue payload small** | Store ids; load from Postgres in worker |
| **Status UX** | `pending→info`, `success`, `danger` on failure — icon + label |
| **Alert on DLQ depth** | Silent poison queue = hidden debt |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Upstash Redis for cache/sessions; Inngest for background workflows |
| **Domain** | Stack |
| **Why** | Serverless Next app — no worker fleet; clear cache vs jobs split |
| **Rejected** | BullMQ without workers; Redis as primary DB; dual Inngest+Trigger |
| **Debt risk** | Low–Med (vendor jobs; keep handlers thin + idempotent) |
| **Source** | docs/research/top-caching-queues-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Separate cache vs queue mentally | Use Redis lists as a “queue” without retry/DLQ design |
| Idempotent job handlers | Assume exactly-once delivery |
| TTL + invalidation plan | Infinite cache with no bust on write |
| One jobs product | BullMQ + Inngest + SQS for the same emails |
| UDS states for async UX | Fire-and-forget with no failure UI |
| DLQ + metrics | Infinite retry loops |
| Sidekiq *patterns* on Node via BullMQ/Inngest | Import Ruby Sidekiq into TS monorepo |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| “Global Redis” with no key policy | Namespaces + maxmemory-policy documented |
| Jobs embedded in HTTP handlers (30s+) | Queue + 202 + status poll/SSE |
| Caching full user objects forever | Short TTL + invalidate on profile update |
| One giant “default” queue | Named queues by priority/domain |
| No local dev for jobs | Inngest/Trigger dev servers or Redis in Docker Compose |

---

## References

- Redis / Valkey docs; eviction and persistence guides  
- Upstash Redis + QStash documentation  
- BullMQ official docs; Bull Board  
- Inngest vs Trigger.dev 2025–2026 comparisons  
- AWS SQS developer guide (visibility timeout, DLQ)  
- Cloudflare Queues docs  
- RabbitMQ tutorials; Sidekiq best-practice essays (pattern transfer)  
- Companion: [`top-databases-orms-2026.md`](./top-databases-orms-2026.md), [`top-observability-2026.md`](./top-observability-2026.md)

**Last research pass:** 2026-07-17
