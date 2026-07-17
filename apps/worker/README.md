# `@uds/worker` — reference job runner skeleton

**Purpose:** Minimal background **job process** that pairs with `@uds/api` and UDS backend job patterns.  
**Default:** pure TypeScript **in-process** `JobRunner` — **no Redis required** for typecheck, build, or local demo.  
**Production path:** replace with **BullMQ** when `REDIS_URL` is available (see below).

**Motto:** *Simple. Optimal. No hidden debt.*

---

## Run (demo mode)

```bash
# from monorepo root
pnpm install
pnpm --filter @uds/validation build
pnpm --filter @uds/worker dev
```

On start, the worker enqueues sample jobs:

| Job | Payload | Result |
|-----|---------|--------|
| `ping` | `{}` | `{ pong: true, at }` |
| `echo` | `{ message }` | `{ echo, at }` |

Optional: `WORKER_EXIT_AFTER_MS=100` exits after processing (handy for scripts).

---

## Why no Redis by default

CI and `pnpm typecheck` must not hang on a Redis connection. This package:

1. Implements an **async in-memory queue** (`JobRunner`).
2. Logs a warning if `REDIS_URL` is set but still uses demo mode until you swap the transport.
3. Documents the BullMQ upgrade path instead of shipping dual optional native deps.

---

## Swap to BullMQ

When you need durable retries / multi-process workers:

1. Add deps: `bullmq`, `ioredis`.
2. Require `REDIS_URL` (server-only).
3. Follow [`docs/backend/guides/bullmq-workers.md`](../../docs/backend/guides/bullmq-workers.md).
4. Keep handlers in `src/jobs.ts` — only change enqueue/process transport.
5. Prefer **idempotent** handlers; never treat Redis as the system of record for money/email without an outbox/ledger story.

Sketch:

```ts
// only after REDIS_URL + bullmq installed
import { Worker, Queue } from "bullmq";
// queue.add('echo', { message: '…' })
// new Worker('default', async (job) => handlers[job.name](job.data), { connection })
```

---

## Layout

```text
src/
  index.ts    → process entry + demo enqueue
  runner.ts   → in-process JobRunner
  jobs.ts     → ping / echo handlers + Zod payloads
```

---

## Pair with docs

| Topic | Guide |
|-------|--------|
| BullMQ workers | [`docs/backend/guides/bullmq-workers.md`](../../docs/backend/guides/bullmq-workers.md) |
| Jobs / events research | [`docs/backend/research/jobs-events-2026.md`](../../docs/backend/research/jobs-events-2026.md) |
| Job UX (client) | [`docs/research/top-background-job-ux-2026.md`](../../docs/research/top-background-job-ux-2026.md) |
| Email queue example | [`docs/backend/guides/email-queue.md`](../../docs/backend/guides/email-queue.md) |

**Hard rules:** no silent bulk side effects · failures must be observable · JSON not UI.

---

## Scripts

| Script | |
|--------|--|
| `dev` | `tsx watch` |
| `build` | `tsup` → `dist/` |
| `start` | `node dist/index.js` |
| `typecheck` | `tsc --noEmit` |

License: MIT.
