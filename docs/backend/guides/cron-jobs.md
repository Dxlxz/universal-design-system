# Cron jobs — schedules with a single owner

**Purpose:** Run **time-based** work (digests, cleanup, reconciliation) with **one scheduler owner**, clear idempotency, and no overlapping double runs across instances.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One **scheduler SSOT** per environment | OS cron + BullMQ repeat + Inngest cron + platform cron for the same task |
| Overlap protection (mutex / `jobId`) | “It’s fine if it runs twice” for money/email |
| Observable success/failure | Silent crontab with no logs |
| Prefer enqueue-then-worker over fat cron scripts | 30-minute business logic inside the scheduler tick |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Daily digest, nightly cleanup, hourly reconcile | Cron / repeatable job ⭐ |
| Reaction to user action | Domain **event** (not polling cron) |
| Multi-step with waits | Inngest schedules ([inngest-workflows](./inngest-workflows.md)) |
| Platform has native cron (Fly, CF, Vercel) | Platform cron → **thin** HTTP that enqueues |

**Do not use:** cron to replace webhooks (“poll Stripe every minute for all customers” as primary billing truth); multi-minute heavy work without a job queue.

---

## Prerequisites

- Chosen owner: **BullMQ repeat**, **Inngest cron**, **platform cron → enqueue**, or **k8s CronJob** — pick one style per app.
- Distributed lock strategy if multiple API instances might tick.
- Timezone policy documented (prefer **UTC** storage; display local in UI).

---

## Architecture sketch

```text
Option A (BullMQ):
  QueueScheduler / repeatable job  →  worker handler

Option B (Inngest):
  { cron: "0 * * * *" } function  →  steps

Option C (platform):
  Fly/CF/Vercel cron  →  POST /internal/cron/xyz (signed)
                       →  enqueue work  →  worker
```

```text
Tick must be thin:
  cron → claim work window → enqueue N jobs → exit
  NOT: cron → process 50k rows inline in HTTP timeout
```

---

## Step-by-step

### 1. Pick a single owner

| Stack | Default |
|-------|---------|
| Redis + workers | BullMQ repeatable ⭐ |
| Serverless / Inngest already | Inngest cron ⭐ |
| No queue yet, tiny app | Platform cron + secure route (graduate soon) |
| K8s | CronJob → same enqueue pattern |

Record the choice in a Decision block; delete competing schedules.

### 2. Naming & catalog

```text
cron.cleanup.expired-sessions
cron.billing.reconcile-past-due
cron.search.reindex-stale
cron.export.purge-old-files
```

Keep a short catalog in repo (`docs` or `jobs/catalog.ts`) so agents don’t invent duplicates.

### 3. BullMQ repeatable sketch

```ts
await reconcileQueue.add(
  "reconcile",
  { scope: "past_due" },
  {
    repeat: { pattern: "0 * * * *", tz: "UTC" },
    jobId: "cron:billing:reconcile-past-due",
  },
);
```

Handler:

```ts
async function reconcilePastDue(job) {
  const runId = `${job.id}:${job.timestamp}`;
  // process in batches; enqueue child jobs per tenant if large
}
```

### 4. Inngest cron sketch

```ts
export const hourlyReconcile = inngest.createFunction(
  { id: "cron-billing-reconcile" },
  { cron: "0 * * * *" },
  async ({ step }) => {
    await step.run("reconcile", async () => reconcilePastDue());
  },
);
```

### 5. Platform cron → signed internal route

```ts
// POST /internal/cron/reconcile — sketch
export async function POST(req: Request) {
  const secret = req.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return new Response("unauthorized", { status: 401 });
  }
  await reconcileQueue.add("reconcile", { scope: "past_due" });
  return Response.json({ ok: true });
}
```

- `CRON_SECRET` long random, server-only.  
- Prefer network-restricted internal routes when the platform allows.

### 6. Overlap protection

| Technique | Use |
|-----------|-----|
| Stable repeatable `jobId` | BullMQ won’t stack identical repeats carelessly — still design handlers safe |
| Redis lock `SET nx px` | Multi-instance HTTP crons |
| DB advisory lock | Postgres-centric apps |
| “run window” row | `cron_runs(name, started_at, finished_at)` |

```ts
// sketch — Redis lock
const ok = await redis.set(`lock:cron:reconcile`, runId, "PX", 55 * 60 * 1000, "NX");
if (!ok) return; // previous still running
```

### 7. Batching large work

```text
cron tick
  → SELECT tenants WHERE needs_digest LIMIT 500
  → enqueue digest per tenant (jobId: digest:2026-07-17:tenantId)
  → exit
```

Avoid one job that holds a lock for an hour if children can parallelize safely.

### 8. Timezones

- Schedule in **UTC**.  
- Business “9am local per tenant” → enqueue per-tenant delayed jobs or store `tz` on tenant and compute next run.

### 9. Observability

- Log `cron_name`, `run_id`, duration, rows affected.  
- Alert if cron has not succeeded within 2× interval.  
- Trace root span per run ([otel-api-instrumentation](./otel-api-instrumentation.md)).

---

## Security notes

| Rule | Why |
|------|-----|
| Authenticate cron HTTP triggers | Public URL = free RCE-adjacent enqueue |
| No user auth cookies as the only gate | CSRF-ish drive-by |
| Least privilege DB role for cleanup jobs | Destructo-cron |
| Careful with mass email crons | Deliverability + legal |

---

## Verify

- [ ] Exactly one scheduler definition per job name in prod.
- [ ] Overlap-safe under 2+ instances.
- [ ] Tick is thin; heavy work in workers.
- [ ] Failures alert (not only stdout).
- [ ] Timezone documented (UTC).
- [ ] Disable/delete old platform cron when moving to BullMQ/Inngest.

```bash
# dry-run handler locally
pnpm tsx scripts/run-cron.ts reconcile --dry-run
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`bullmq-workers.md`](./bullmq-workers.md) | Repeatable + workers |
| [`inngest-workflows.md`](./inngest-workflows.md) | Managed cron + steps |
| [`admin-export-job.md`](./admin-export-job.md) | User-triggered vs scheduled exports |
| [`backup-restore-drill.md`](./backup-restore-drill.md) | Backup schedules are a special cron class |
| [`email-queue.md`](./email-queue.md) | Digest sending |

---

## Decision block template

```text
Decision: Cron owner = <BullMQ repeat | Inngest cron | platform→enqueue>
Rejected: multi-scheduler double fire; fat inline cron handlers
Overlap: Redis/DB lock + idempotent jobIds
```
