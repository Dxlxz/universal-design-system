# BullMQ workers — Node job queue on Redis

**Purpose:** Run **durable background jobs** in Node with **BullMQ** + **Redis** — retries, concurrency, delayed jobs, and a separate worker process — without treating Redis as the system of record or doing “fire and forget” inside HTTP handlers.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-message-brokers-2026.md`](../../research/top-message-brokers-2026.md) · [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md)  
**Related product UX:** job progress / failed / retry surfaces need icon + label + color ([background job UX](../../research/top-background-job-ux-2026.md)).

---

## Goal

| Goal | Non-goal |
|------|----------|
| One primary **Node** queue on Redis (BullMQ ⭐) | BullMQ + Inngest + SQS for the same domain |
| At-least-once delivery + **idempotent** handlers | Exactly-once without an outbox / ledger |
| Separate **API** and **worker** processes | Jobs only inside serverless request timeouts |
| Named queues, retries, DLQ / failed set | Unbounded infinite retry with no poison handling |
| Redis persistence tuned for **jobs** | Using cache Redis (volatile) as job store |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Self-hosted / VPS / Fly / Docker with Redis already | **BullMQ** ⭐ |
| Serverless-only, no long workers | **Inngest** / Trigger ([inngest-workflows](./inngest-workflows.md)) |
| Multi-step waits, fan-out, calendars | Inngest ⭐ workflows |
| AWS-native microservices | SQS (+ optional BullMQ elsewhere — pick **one** domain owner) |
| “Email after signup” in request | Enqueue → return 202/200; worker sends |

**Do not use:** Redis `LIST` DIY queues without retries/visibility; `setTimeout` in the API process as “jobs”; dual BullMQ + Inngest for the same events without a plan.

---

## Prerequisites

- Redis 6+ (7 preferred) with **AOF or RDB** appropriate for job durability — not a pure cache instance that flushes on memory pressure without a story.
- Node ≥20, TypeScript monorepo or app.
- `REDIS_URL` **server-only** (worker + API).
- Process model that can run a **worker** (Dockerfile `CMD`, Fly process group, Compose `worker` service).
- Domain rule: **idempotency keys** for anything that touches money, email, webhooks, or external APIs.

---

## Architecture sketch

```text
┌──────────────┐    add(job)     ┌─────────────┐
│  API / tRPC  │ ──────────────► │ Redis       │
│  Hono/Nest   │                 │ BullMQ keys │
└──────────────┘                 └──────┬──────┘
                                        │
                                 Worker process
                                        │
                                        ▼
                                 ┌──────────────┐
                                 │ handlers     │
                                 │ email, PDF,  │
                                 │ webhook out  │
                                 └──────────────┘
```

```text
HTTP request
  → validate + write DB (optional)
  → queue.add('email.send', payload, { jobId, attempts, backoff })
  → respond (do not await heavy work)
Worker
  → process → success | throw (retry) | move to failed
```

**Rule:** Losing **cache** is annoying. Losing the only copy of a job is a product bug ([queues research](../../research/top-caching-queues-2026.md)).

---

## Step-by-step

### 1. Dependencies

```bash
pnpm add bullmq ioredis
# optional: @bull-board/api @bull-board/express  # or Hono adapter
```

### 2. Shared connection (one Redis role for jobs)

```ts
// packages/jobs/connection.ts — sketch
import { Redis } from "ioredis";

export function createRedisConnection() {
  const url = process.env.REDIS_URL;
  if (!url) throw new Error("REDIS_URL required");
  return new Redis(url, {
    maxRetriesPerRequest: null, // required by BullMQ
  });
}
```

Prefer a dedicated Redis DB index or instance for jobs vs pure cache when eviction policies differ.

### 3. Queue definitions (API side)

```ts
// packages/jobs/queues.ts — sketch
import { Queue } from "bullmq";
import { createRedisConnection } from "./connection";

const connection = createRedisConnection();

export const emailQueue = new Queue("email", {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "exponential", delay: 2_000 },
    removeOnComplete: { count: 1_000 },
    removeOnFail: { count: 5_000 },
  },
});

export type EmailJob = {
  to: string;
  template: "magic-link" | "receipt";
  payload: Record<string, unknown>;
  /** Dedupe across retries / double-clicks */
  idempotencyKey: string;
};
```

### 4. Enqueue from the API (never work in-request)

```ts
// app route / tRPC mutation — sketch
await emailQueue.add(
  "send",
  {
    to: user.email,
    template: "magic-link",
    payload: { url },
    idempotencyKey: `magic-link:${user.id}:${tokenId}`,
  },
  {
    jobId: `magic-link:${user.id}:${tokenId}`, // BullMQ jobId = natural dedupe
  },
);
```

Use stable `jobId` when re-submitting the same logical work is harmful (double email).

### 5. Worker process

```ts
// apps/worker/src/index.ts — sketch
import { Worker } from "bullmq";
import { createRedisConnection } from "@your/jobs/connection";

const connection = createRedisConnection();

const worker = new Worker(
  "email",
  async (job) => {
    const { to, template, payload, idempotencyKey } = job.data;
    // 1) check processed_events table by idempotencyKey
    // 2) send email
    // 3) mark processed
    await sendEmail({ to, template, payload });
  },
  {
    connection,
    concurrency: 5,
  },
);

worker.on("failed", (job, err) => {
  console.error("job failed", job?.id, err);
  // emit metric / Sentry
});

async function shutdown() {
  await worker.close();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
```

Deploy as a **separate** process from the HTTP server.

### 6. Retries, timeouts, poison jobs

| Setting | Guidance |
|---------|----------|
| `attempts` | 3–8 for external APIs; lower for pure bugs that won’t heal |
| `backoff` | Exponential; jitter if many workers |
| `lockDuration` | ≥ max expected handler time; extend with `job.extendLock` for long work |
| Failed set | Inspect; fix; **replay** deliberately — don’t silent-drop |
| Concurrency | Start low (2–5); raise with DB pool limits in mind |

```ts
// long job — sketch
await job.updateProgress(10);
// ... work ...
await job.updateProgress(100);
```

Expose progress to the UI via job id polling or SSE ([sse-notifications-api](./sse-notifications-api.md), [admin-export-job](./admin-export-job.md)).

### 7. Delayed & repeatable jobs

```ts
// delay 1 hour
await emailQueue.add("send", data, { delay: 60 * 60 * 1000 });

// cron-like via QueueScheduler / repeat (BullMQ Pro or built-in repeat patterns)
await emailQueue.add(
  "digest",
  { tenantId },
  { repeat: { pattern: "0 9 * * 1" }, jobId: `digest:${tenantId}` },
);
```

Prefer **one** scheduler owner — see [cron-jobs](./cron-jobs.md). Don’t also run OS cron for the same task.

### 8. Observability & dashboard

- Metrics: processed, failed, lag (waiting count), age of oldest job.
- Optional Bull Board behind **admin auth** only.
- Correlate `job.id` / `idempotencyKey` in logs and Sentry tags ([sentry-backend](./sentry-backend.md)).

### 9. Compose local stack

```yaml
# fragment — sketch
services:
  redis:
    image: redis:7-alpine
    command: ["redis-server", "--appendonly", "yes"]
    ports: ["6379:6379"]
  worker:
    build: .
    command: ["node", "dist/worker.js"]
    environment:
      REDIS_URL: redis://redis:6379
    depends_on: [redis]
```

Pair with [compose-fullstack-local](../../guides/compose-fullstack-local.md).

---

## Idempotency (required)

```text
Handler must tolerate:
  - API enqueues twice
  - Worker crash after side effect but before ACK
  - Manual retry from failed set
```

Patterns:

1. **Natural jobId** = business key.  
2. **processed_events** table: `(idempotency_key PRIMARY KEY, completed_at)`.  
3. Outbox when “DB commit + enqueue” must not diverge — [outbox-pattern](./outbox-pattern.md).

---

## Security notes

| Rule | Why |
|------|-----|
| `REDIS_URL` server-only | Queue is a remote code path into your side effects |
| Never put PII/secrets in job names/IDs that appear in logs loosely | Leak via dashboards |
| Redact payloads in Bull Board | Admins ≠ need full card numbers / tokens |
| Auth on any job UI | Open dashboard = enqueue RCE-adjacent actions |
| Validate job data with Zod in the worker | Poison / malicious enqueue from compromised API key |
| Separate prod Redis ACL / network | Public Redis without AUTH is catastrophic |

---

## Verify

- [ ] Worker process runs in **prod** (not only local).
- [ ] Redis persistence / memory policy documented for **jobs** role.
- [ ] Enqueue uses `jobId` or DB idempotency for critical side effects.
- [ ] Failed jobs visible; replay path documented.
- [ ] Graceful `SIGTERM` closes worker.
- [ ] Concurrency vs DB pool sized together.
- [ ] No dual primary queues for the same domain events.
- [ ] Metrics or log alerts on failed / lag.

```bash
# local
docker compose up -d redis
pnpm --filter worker dev
# enqueue from API, watch worker logs
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`inngest-workflows.md`](./inngest-workflows.md) | Managed multi-step alternative |
| [`outbox-pattern.md`](./outbox-pattern.md) | Commit + publish safety |
| [`cron-jobs.md`](./cron-jobs.md) | Schedules without double owners |
| [`email-queue.md`](./email-queue.md) | Email-specific pipeline |
| [`file-processing-worker.md`](./file-processing-worker.md) | Long media/PDF jobs |
| [`webhook-sender.md`](./webhook-sender.md) | Outbound delivery jobs |
| [`otel-api-instrumentation.md`](./otel-api-instrumentation.md) | Traces across enqueue/process |

---

## Decision block template

```text
Decision: Background jobs = BullMQ on Redis; separate worker process
Rejected: in-request heavy work; dual BullMQ+Inngest for same domain; volatile cache Redis as job SSOT
Idempotency: jobId + processed_events (and outbox where commit/publish must align)
```
