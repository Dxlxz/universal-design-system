# Admin export job — async CSV/JSON downloads

**Purpose:** Run **large exports** (CSV/JSON) as **background jobs** with authz, row limits, signed download URLs, and clear UI states — never streaming 2M rows through a synchronous admin click without a plan.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-data-import-export-2026.md`](../../research/top-data-import-export-2026.md) · [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-object-storage-2026.md`](../../research/top-object-storage-2026.md) · [`top-permissions-rbac-ui-2026.md`](../../research/top-permissions-rbac-ui-2026.md) · [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Async export job + download when ready | Unbounded sync export blocking workers |
| RBAC: admin/owner only | “Anyone logged in” data dumps |
| Audit who exported what | Silent PII exfil paths |
| Expiring signed URLs | Permanent public object ACLs |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Admin CSV of users/orders | **Async job** ⭐ |
| < few thousand rows, rare | Sync stream OK with hard cap |
| Customer-facing “export my data” | Same pattern; stricter privacy |

**Do not use:** `SELECT *` to browser without limits; emailing full dumps without encryption policy.

---

## Prerequisites

- Queue + worker ([bullmq-workers](./bullmq-workers.md)).
- Object storage for artifacts.
- Role checks on create + download.
- Audit log write path ([audit-log-write-path](./audit-log-write-path.md)).

---

## Architecture sketch

```text
Admin UI → POST /admin/exports { type, filters }
        → export_jobs row status=queued
        → enqueue job
Worker  → stream query → write CSV to storage
        → status=ready, object_key set
Admin UI → poll/SSE → GET download URL (signed, short TTL)
```

---

## Step-by-step

### 1. Job table

```sql
CREATE TABLE export_jobs (
  id           UUID PRIMARY KEY,
  org_id       UUID NOT NULL,
  requested_by UUID NOT NULL,
  type         TEXT NOT NULL,       -- 'orders_csv'
  filters      JSONB NOT NULL DEFAULT '{}',
  status       TEXT NOT NULL,       -- queued|running|ready|failed|expired
  row_count    INT,
  object_key   TEXT,
  error        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  ready_at     TIMESTAMPTZ,
  expires_at   TIMESTAMPTZ
);
```

### 2. Create export (API)

```ts
// sketch
assertRole(user, ["owner", "admin"]);
assertWithinRateLimit(user.id, "export");

const job = await db.exportJob.create({
  data: {
    orgId: user.orgId,
    requestedBy: user.id,
    type: "orders_csv",
    filters: parsedFilters,
    status: "queued",
    expiresAt: daysFromNow(7),
  },
});

await exportQueue.add(
  "run",
  { exportJobId: job.id },
  { jobId: `export:${job.id}` },
);

await audit({
  action: "export.requested",
  actorId: user.id,
  orgId: user.orgId,
  meta: { exportJobId: job.id, type: job.type },
});

return { id: job.id };
```

### 3. Worker

```ts
async function runExport(exportJobId: string, job: Job) {
  const row = await loadJob(exportJobId);
  await mark(exportJobId, "running");

  const key = `exports/${row.orgId}/${exportJobId}.csv`;
  let count = 0;

  await storage.openWriteStream(key, async (write) => {
    write("id,created_at,total_cents\n");
    for await (const batch of queryOrdersBatches(row.orgId, row.filters, 500)) {
      for (const o of batch) {
        write(`${o.id},${o.createdAt.toISOString()},${o.totalCents}\n`);
        count++;
        if (count > MAX_ROWS) throw permanent("too_many_rows");
      }
      await job.updateProgress(Math.min(99, count / MAX_ROWS * 100));
    }
  });

  await db.exportJob.update({
    where: { id: exportJobId },
    data: { status: "ready", objectKey: key, rowCount: count, readyAt: new Date() },
  });
}
```

### 4. Download

```ts
// sketch
assertCanDownload(user, exportJob);
if (exportJob.status !== "ready") throw conflict();
if (exportJob.expiresAt < new Date()) throw gone();

const url = await storage.presignGet(exportJob.objectKey, { expiresIn: 60 });
await audit({ action: "export.downloaded", ... });
return { url };
```

### 5. UI states (required)

| Status | UI |
|--------|----|
| queued | “Export queued” + spinner/pending badge |
| running | Progress if available |
| ready | Download button |
| failed | Error alert + support/retry |
| expired | Empty state: re-run export |

Use icon + label + color — not color alone ([background job UX](../../research/top-background-job-ux-2026.md)).

### 6. Caps & fairness

| Cap | Why |
|-----|-----|
| MAX_ROWS | Memory / time / abuse |
| Concurrent exports per org | Noisy neighbor |
| Filter required for huge tables | Accidental full dump |
| TTL delete via cron | Storage cost + PII window |

### 7. Column policy

- Export **allowlists** columns per type.  
- Never dump password hashes, tokens, raw webhook secrets.  
- Mask secrets; consider separate “privacy export” legal flow.

---

## Security notes

| Rule | Why |
|------|-----|
| RBAC on create + download | IDOR |
| Audit request + download | Insider / compliance |
| Short-lived signed GET | Link forwarding |
| Tenant isolation in query | Cross-org leak |
| Rate-limit export API | Bulk exfil |
| Encrypt buckets at rest | Default cloud hygiene |

---

## Verify

- [ ] Non-admin cannot create/download.
- [ ] Cross-org object key access denied.
- [ ] MAX_ROWS enforced.
- [ ] Expired job cannot download.
- [ ] Audit rows written.
- [ ] UI covers failed/ready/expired.
- [ ] Cron purges old objects ([cron-jobs](./cron-jobs.md)).

```bash
pnpm tsx scripts/export-smoke.ts --org demo --type orders_csv
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`bullmq-workers.md`](./bullmq-workers.md) | Runner |
| [`file-processing-worker.md`](./file-processing-worker.md) | Related file pipeline |
| [`audit-log-write-path.md`](./audit-log-write-path.md) | Audit |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Abuse caps |
| [`sse-notifications-api.md`](./sse-notifications-api.md) | Live job status |

---

## Decision block template

```text
Decision: Large admin exports = async job + signed URL + audit + row caps
Rejected: unbounded sync CSV in request; public permanent object URLs
```
