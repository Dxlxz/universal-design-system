# Jobs, events & workflows (2026 backend research)

**Purpose:** Design **reliable async work** — retries, poison messages, outbox/inbox, cron, durable workflows, and when (not) to go event-driven — without dual queues and silent failure.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Job design, delivery guarantees, schedulers, Temporal/Inngest-class workflows, Kafka vs queue choice, notification pipelines, DLQ ops.  
**Not:** UI lifecycle chrome (see product UX companion) or raw broker product matrix alone.

**Companions (tools / inventory):**  
[`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-message-brokers-2026.md`](../../research/top-message-brokers-2026.md) · [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md) · [`top-email-notifications-2026.md`](../../research/top-email-notifications-2026.md) · [`top-in-app-notifications-2026.md`](../../research/top-in-app-notifications-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`reliability-scale-2026.md`](./reliability-scale-2026.md) · [`observability-backend-2026.md`](./observability-backend-2026.md)

Sources: BullMQ / SQS / Inngest / Temporal docs; transactional outbox literature; CloudEvents; Kafka consumer-group patterns; DLQ ops runbooks 2025–2026.

---

## Mental model (pick the right abstraction)

| Need | Abstraction | ⭐ Default class | Avoid |
|------|-------------|-----------------|-------|
| “Do this work once after HTTP returns” | **Job queue** | BullMQ / SQS / CF Queues | Fire-and-forget in request |
| “Multi-step + waits + retries with history” | **Durable workflow** | Inngest / Trigger.dev; Temporal when heavy | Nested `setTimeout` + DB flags |
| “Many systems care that X happened” | **Domain event + consumers** | Outbox ⭐ → queue/bus | Dual-write without outbox |
| “Replay, high throughput ordered log” | **Stream** | Kafka/Redpanda *when justified* | Kafka for password-reset email |
| “Run at 03:00 / every 5m” | **Scheduler → job** | Queue delayed jobs / platform cron | Unobserved cron on one box |

```text
HTTP request  →  write DB + outbox (same txn)  →  publisher  →  queue/bus
                                                              →  workers (idempotent)
                                                              →  DLQ on poison
```

**Rule:** At-least-once is normal. Design **idempotent handlers**. Exactly-once is a marketing term until you own every dual-write path.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Idempotency keys on every handler** | Duplicates will happen (visibility timeout, crash after success) |
| **Outbox ⭐ for reliable domain events** | DB commit without event publish = lost side effects |
| **Inbox / processed-event table for consumers** | Deduplicate by `eventId` / natural key |
| **Small payloads** | Queue message = ids + type; load entity in worker |
| **Bounded retries + backoff + jitter** | Thundering herd and infinite loops |
| **Poison → DLQ, not infinite retry** | Bad payload must not block the queue |
| **Timeouts on handlers** | Hung jobs hold concurrency slots forever |
| **One primary jobs product per domain** | BullMQ + Inngest + SQS for same emails = ops chaos |
| **Cron enqueues work; workers do work** | Cron that does 20 minutes of SQL is a footgun |
| **UI/API status for user-visible jobs** | See background-job UX research; never spinner forever |
| **Secrets never in job payloads** | Reference vault/env; redact logs |
| **Alert on DLQ depth & lag** | Silent poison queue = hidden debt |

---

## Job design (retry, backoff, poison)

### Failure classes

| Class | Example | Policy |
|-------|---------|--------|
| **Transient** | 503 from provider, deadlock, network blip | Retry with exponential backoff + jitter |
| **Permanent** | Validation fail, 404 entity gone, bad schema | **No retry** → fail / DLQ / human |
| **Unknown / timeout** | Worker killed mid-job | Retry (idempotent) or compensate |
| **Poison** | Unparseable payload, always-throws bug | Max attempts → **DLQ** + alert |

### Retry matrix (defaults)

| Setting | ⭐ Default | Notes |
|---------|-----------|-------|
| **Max attempts** | 5–8 (domain-specific) | Payments / webhooks may need more with longer windows |
| **Backoff** | Exponential: 1s → 2s → 4s … cap 15–60m | Always **+ jitter** (e.g. ±20%) |
| **Visibility / lock** | > max expected runtime | Too short = duplicate workers on same job |
| **Concurrency** | Per-queue limits | Protect DB and third parties |
| **Priority** | Separate queues | Don’t put “invoice PDF” behind “password reset” |
| **Idempotency store** | DB unique key or Redis SET NX with TTL | Key = `jobType + businessKey` |

### Handler contract (minimal)

```text
1. Parse + validate payload (fail permanent if invalid)
2. Check idempotency / load current entity version
3. Do work (timeout budget)
4. Persist outcome (same txn as side effects when possible)
5. Ack / complete only after durable success
6. On throw: classify → retry vs permanent fail
```

**Anti-pattern:** Catch-all `try/catch` that logs and **acks** — work vanishes.

---

## Outbox / inbox ⭐ (reliable events)

### Why outbox is the default

| Dual-write approach | Failure mode |
|---------------------|--------------|
| Write DB, then publish to Kafka/SQS | Publish fails → event lost; consumer never runs |
| Publish first, then write DB | DB fails → ghost event; consumers act on non-existent state |
| **Transactional outbox ⭐** | Same DB transaction: business row + `outbox` row; async publisher drains outbox |

### Outbox table (shape)

| Column | Role |
|--------|------|
| `id` (uuid) | Event id (idempotency for consumers) |
| `aggregate_type` / `aggregate_id` | Routing / debug |
| `type` | e.g. `order.paid` |
| `payload` (jsonb) | Event body (or reference) |
| `created_at` | Order / lag metrics |
| `published_at` | Null until sent |

**Publisher:** poll or LISTEN/NOTIFY / Debezium CDC → broker. At-least-once publish; consumers still dedupe.

### Inbox (consumer dedupe)

| Pattern | When |
|---------|------|
| **Processed events table** `(consumer, event_id) UNIQUE` | ⭐ Default for multi-step side effects |
| **Natural unique constraint** | e.g. one “welcome email” per `user_id` |
| **Provider idempotency key** | Stripe-style keys on external calls |

**Inbox rule:** Check → process → insert processed row in **one transaction** with business writes when possible.

---

## Cron & schedulers

| Approach | ⭐ When | Debt risk |
|----------|---------|-----------|
| **Queue delayed / repeatable jobs** (BullMQ, SQS delay, Inngest cron) | App-owned schedules | Low if one system |
| **Platform cron** (k8s CronJob, Cloud Scheduler, GitHub Actions) | Ops / batch / sparse | Med if business logic lives only in cron container |
| **DB-driven scheduler** (pg_cron, graphile-worker) | Postgres-centric shops | Coupling to DB |
| **Multiple crons doing the same work** | Never | Race + duplicate side effects |

**Hard rules for cron:**

1. Cron **enqueues** idempotent jobs (or acquires a lease).  
2. **Single-runner** guarantee (distributed lock / leader) if the job is not naturally idempotent.  
3. Catch-up policy documented (skip missed vs run all).  
4. Timezone explicit (UTC ⭐ for servers).  
5. Metrics: last success, duration, skip count.

---

## Durable workflows: Temporal / Inngest / Trigger

| Tool class | Ops | Best for | Stance |
|------------|-----|----------|--------|
| **[Inngest](https://www.inngest.com)** | Low (managed) | SaaS multi-step, waits, fan-out, TS DX | ⭐ **Default workflow without worker fleet** |
| **[Trigger.dev](https://trigger.dev)** | Low | Long-running TS tasks, Next-friendly | ⭐ DX-first long jobs |
| **[Temporal](https://temporal.io)** | Higher (or Temporal Cloud) | Complex long-lived processes, sagas, human-in-loop, multi-lang | ⭐ When process complexity outgrows steps |
| **BullMQ Flows** | You run workers | Node + Redis multi-step | Good if already BullMQ-deep |
| **AWS Step Functions** | Low on AWS | AWS-native orchestration | When AWS gravity is total |

### When to reach for workflows vs plain jobs

| Signal | Prefer |
|--------|--------|
| One shot: send email, resize image | **Plain job** |
| Sleep days, wait for webhook, branch | **Workflow engine** |
| Compensating transactions / saga | **Workflow or explicit saga table** |
| “Orchestrator service” hand-rolled with status columns | Prefer real engine before home-grown state machine sprawl |

**Rule:** Workflows are **not** free — they add mental model and vendor/runtime. Prefer **one** of Inngest *or* Trigger *or* Temporal per product surface, not all three.

---

## Event-driven: when / when-not

### When event-driven helps ⭐

| Condition | Why |
|-----------|-----|
| Multiple bounded contexts react to the same fact | Loose coupling |
| Peak load must not block write path | Async absorb |
| Integration fan-out (search index, analytics, webhooks) | Outbox → many consumers |
| Clear domain language (`InvoicePaid`) | Auditability |

### When **not** to go event-driven

| Smell | Prefer |
|-------|--------|
| Two services that always call each other in sequence | **Sync API** or single service |
| “Microservices for a 3-person team” | Modular monolith + jobs |
| Debugging requires 6 topic hops | Collapse boundaries |
| No idempotency / no observability | Fix foundations first |
| Need immediate user-facing consistency | Sync write path + eventual secondary |

```text
User must see result in this request  →  SYNC (or sync write + poll job status)
Side effects may lag seconds/minutes  →  ASYNC job/event
Many independent reactions           →  EVENT + consumers (outbox)
```

---

## Kafka vs queue (decision)

Cross-link: full broker matrix in [`top-message-brokers-2026.md`](../../research/top-message-brokers-2026.md); jobs tools in [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md).

| Dimension | **Queue** (SQS, BullMQ, Rabbit) | **Stream** (Kafka, Redpanda) |
|-----------|----------------------------------|------------------------------|
| Primary use | Do work once | Durable ordered log + many readers |
| Replay | Usually no | **Yes** |
| Ops | Lower (managed queue) | Higher (or managed MSK/Confluent) |
| Ordering | Optional / limited | Per partition key |
| Fan-out | SNS → SQS, or multi-queue | Consumer groups |
| ⭐ Default for SaaS jobs | **Queue** | Only when stream needs appear |

| Signal | Pick |
|--------|------|
| Email, PDF, webhooks, thumbnails | **Queue ⭐** |
| CDC, multi-team analytics backbone, high sustained throughput | **Kafka/Redpanda** |
| “Maybe we’ll need replay someday” | Still start **queue** — don’t pre-pay Kafka |

---

## Notification pipelines

| Channel | Reliability pattern | Notes |
|---------|---------------------|-------|
| **Email** | Job + provider idempotency + suppressions | See [`top-email-notifications-2026.md`](../../research/top-email-notifications-2026.md) / deliverability research |
| **In-app** | Write notification row (txn) + optional push fan-out job | See [`top-in-app-notifications-2026.md`](../../research/top-in-app-notifications-2026.md) |
| **Push / SMS** | Queue + provider status webhooks | Store delivery state; never trust only HTTP 200 |
| **Customer webhooks** | Outbox → signed delivery worker + retries + DLQ | See [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) |

### Canonical pipeline ⭐

```text
Domain write + outbox event
  → router (preference / channel matrix)
    → email job | push job | in-app insert | webhook job
      → provider
      → status updates (webhook/inbound)
      → DLQ + user-visible failure where product requires it
```

**Rules:**

- Respect **user prefs** and legal consent **before** send.  
- **One** template/version story; don’t fork copy in five workers.  
- Rate-limit outbound per tenant/user.  
- Deduplicate: “order shipped” email once per `order_id`.

---

## DLQ operations

| Practice | Detail |
|----------|--------|
| **Every queue has a DLQ** | Or explicit failed-job store with retention |
| **Alert on depth / age** | Page when depth > N or oldest > T |
| **Classify before redrive** | Bugfix vs bad data vs downstream outage |
| **Redrive with care** | Fix code first if poison is systemic |
| **Preserve original payload + error** | Include `lastError`, `attempts`, `failedAt` |
| **Retention policy** | Days–weeks; not infinite PII graveyard |
| **Runbook** | Who redrives; how to poison-drop; how to sample |

### DLQ decision tree

```text
New message in DLQ
  → Is it one-off bad payload? Drop or fix data + redrive once
  → Is it widespread exception? Fix deploy → bulk redrive
  → Is downstream still down? Hold; don’t redrive into fire
  → Unknown? Sample 5, add metrics, do not blind redrive 100k
```

---

## Comparison matrix — orchestration stack

| Stack shape | Jobs | Events | Workflows | Ops load |
|-------------|------|--------|-----------|----------|
| **Node SaaS containers ⭐** | BullMQ | Outbox → Redis/SQS | BullMQ flows *or* Inngest | Med |
| **Serverless Next ⭐** | Inngest / Trigger | Outbox → managed bus | Inngest/Trigger | Low |
| **AWS microservices ⭐** | SQS (+ SNS) | Outbox → SNS/EventBridge | Step Functions / Temporal | Low–Med |
| **Stream backbone** | Consumers as workers | Kafka/Redpanda | Temporal for saga | High |
| **MVP almost no infra** | Platform cron + small managed jobs | Sync side effects only | Avoid | Low |

---

## Delivery guarantees (honest)

| Guarantee | Reality |
|-----------|---------|
| **At-most-once** | Easy; can lose work — rarely acceptable for money/email |
| **At-least-once ⭐** | Default with queues; requires idempotency |
| **Effectively-once** | Idempotent handlers + dedupe store |
| **Broker exactly-once** | Narrow conditions; still design for duplicates |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Postgres transactional outbox + BullMQ workers; Inngest only if we drop worker fleet |
| **Domain** | Jobs / events |
| **Why** | Reliable domain events without dual-write; one queue product; idempotent handlers |
| **Rejected** | Kafka day-one; publish-after-commit without outbox; infinite retries |
| **Debt risk** | Low–Med (outbox publisher must be monitored) |
| **Source** | docs/backend/research/jobs-events-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Outbox + inbox for cross-system effects | Dual-write DB and broker in two steps |
| Idempotent handlers + business keys | Assume exactly-once |
| Exponential backoff + jitter + max attempts | Retry forever without DLQ |
| Separate queues by priority/domain | One giant `default` queue for everything |
| Cron enqueues; workers execute | 30-minute SQL inside CronJob with no lock |
| Alert on DLQ depth and consumer lag | Ignore failed jobs until users report |
| Small id-based payloads | Stuff entire PDF/base64 into the message |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| “Fire and forget” `void sendEmail()` in request | Durable job + status |
| Nested jobs without saga/idempotency | Workflow engine or explicit steps |
| Shared mutable job payload updated in place | Immutable messages + versioned state in DB |
| Replay entire Kafka topic to “fix prod” | Controlled redrive + consumer offsets discipline |
| Domain events that are really RPC (“PleaseChargeCard”) | Commands vs events naming clarity |
| No poison strategy | DLQ + owner + runbook |
| Temporal *and* Inngest *and* BullMQ for the same flows | **One** orchestration story per surface |

---

## Related research

| Doc | Use for |
|-----|---------|
| [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) | Redis, BullMQ, Inngest, SQS tool pick |
| [`top-message-brokers-2026.md`](../../research/top-message-brokers-2026.md) | SQS/SNS/Kafka/NATS/Rabbit matrix |
| [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) | Signed outbound/inbound webhooks |
| [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md) | User-visible job lifecycle UI |
| [`reliability-scale-2026.md`](./reliability-scale-2026.md) | Timeouts, bulkheads, load tests |
| [`observability-backend-2026.md`](./observability-backend-2026.md) | Queue metrics, trace job handlers |

---

## References

- BullMQ docs (retries, stalls, flows)  
- AWS SQS (visibility timeout, DLQ, redrive)  
- Inngest / Trigger.dev / Temporal documentation  
- Transactional outbox pattern (Microservices.io / industry writeups)  
- CloudEvents; idempotency key practices (Stripe-style)  
- Kafka consumer groups & poison pill handling notes  

**Last research pass:** 2026-07-17
