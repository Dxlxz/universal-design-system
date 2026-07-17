# Workflow automation — choose and ship product async flows

**Purpose:** Choose **how** product automation runs (queue, durable workflow, orchestration, or external iPaaS) and implement it so APIs stay fast, side effects are reliable, and UDS surfaces honest job status — without RPA theater, dual job systems, or silent bulk work.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-workflow-automation-2026.md`](../../research/top-workflow-automation-2026.md) · [`top-ipaas-2026.md`](../../research/top-ipaas-2026.md) · [`top-rpa-2026.md`](../../research/top-rpa-2026.md) · [`top-browser-automation-2026.md`](../../research/top-browser-automation-2026.md) · [`jobs-events-2026.md`](../research/jobs-events-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md) · [`top-ocr-tools-2026.md`](../../research/top-ocr-tools-2026.md) · [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md)  
**How-tos:** [`bullmq-workers.md`](./bullmq-workers.md) · [`inngest-workflows.md`](./inngest-workflows.md) · [`outbox-pattern.md`](./outbox-pattern.md) · [`file-processing-worker.md`](./file-processing-worker.md)  
**UI:** [`async-states-empty-error.md`](../../guides/async-states-empty-error.md) · [background job UX research](../../research/top-background-job-ux-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One clear automation stack per domain | BullMQ **and** Inngest **and** Temporal for the same events |
| API returns fast; heavy work runs async | Blocking HTTP on OCR / email / third-party fan-out |
| At-least-once delivery + **idempotent** steps | Exactly-once marketing without outbox/inbox design |
| Job status the UI can trust | Spinner forever; “Something went wrong” with no next action |
| First-party code owns product truth | iPaaS as the system of record for core business state |
| Documented secrets + signed webhooks | Secrets in job payloads or client bundles |

---

## Decision: BullMQ vs Inngest vs Temporal vs iPaaS

Emit a **Decision block** (protocol) when picking. Defaults match [`docs/backend/decisions/backend.md`](../decisions/backend.md) § Jobs.

| Option | Best for | Ops burden | Debt risk | UDS default? |
|--------|----------|------------|-----------|--------------|
| **BullMQ** ⭐ | Node + Redis, single-step or short pipelines, containers/VMs | You run **workers** + Redis durability | Dual queue with Inngest | **Yes** when long-lived Node + Redis already |
| **Inngest** ⭐ | Multi-step, sleeps, fan-out, serverless-friendly durable steps | Vendor + serve endpoint | Chatty micro-steps; dual system | **Yes** when workers are painful / multi-step wins |
| **Temporal** | Long-running **orchestration**, sagas, human-in-the-loop, multi-service | Cluster or Temporal Cloud + workers | Overkill for “send email after signup” | Only when orchestration complexity is real |
| **External iPaaS** (n8n / Zapier / Make / Workato…) | Ops glue, non-core integrations, marketing zaps | Vendor + connector drift | Core product logic living outside git | Edge / ops — **not** core domain SSOT |
| Trigger.dev / similar | Durable DX alternative to Inngest | Vendor | Second durable vendor “just in case” | Prefer **one** durable product |
| SQS + workers | AWS-native shops | AWS gravity | Mixing SQS + BullMQ for same emails | AWS-only standard |

### Pick matrix (decisive)

| Situation | Choose |
|-----------|--------|
| Fly/Docker, Redis already, jobs are “do X then done” | **BullMQ** ⭐ |
| Next/serverless, multi-step onboarding, dunning, digests with waits | **Inngest** ⭐ |
| Cross-service saga, weeks-long process, compensation, approval gates | **Temporal** (or Temporal Cloud) |
| Sales tools ↔ CRM ↔ Slack for **ops**, not product core path | **iPaaS** ⭐ edge |
| “Click record invoice in legacy desktop ERP with no API” | Last resort: RPA/browser — see [When NOT to use RPA](#when-not-to-use-rpa) |
| Already have BullMQ; need one sleep/reminder | Stay on BullMQ delayed jobs / cron → enqueue |
| Two teams inventing two queues for the same domain | **Stop** — one owner, one product |

```text
Jobs needed?
  → Long-lived Node + Redis, simple/medium jobs?     BullMQ
  → Multi-step durable / serverless-ish?             Inngest
  → Heavy multi-service orchestration / sagas?       Temporal
  → Non-core SaaS glue (ops/marketing)?              iPaaS (edge)
  → UI automation because “no API”?                  Prefer API/export; RPA only with exit plan
Never: BullMQ + Inngest + Temporal for the same job types
```

### iPaaS rules (product boundary)

| Allowed | Forbidden |
|---------|-----------|
| Sync non-critical CRM fields from product **webhooks** | iPaaS writes money/ledger as source of truth |
| Internal ops: “new signup → Slack” | Dual UI kits or class maps returned from n8n into product API |
| Prototype an integration path | Secrets only in Zapier with no rotation story for prod core |

Product **SSOT** stays in **your Postgres + APIs**. iPaaS consumes events; it does not own invoices.

---

## Architecture sketch

Canonical shape for UDS full-stack apps ([jobs-events research](../research/jobs-events-2026.md), [outbox](./outbox-pattern.md)):

```text
┌─────────────┐   validate + authz    ┌──────────────────┐
│  Client UI  │ ───────────────────►  │  Product API     │
│  (UDS)      │ ◄── 202 / job id ───  │  write domain    │
└─────────────┘                       │  + outbox row    │
       ▲                              └────────┬─────────┘
       │ poll / SSE                             │ COMMIT
       │                                        ▼
       │                               Outbox relay (poll / NOTIFY)
       │                                        │
       │                                        ▼
       │                               Queue / durable runner
       │                         (BullMQ | Inngest | Temporal)
       │                                        │
       │                                        ▼
       │                               Worker / function steps
       │                         OCR · email · webhooks · index
       │                                        │
       └──────── status row updated ────────────┘
```

```text
Request path (sync, short)
  1. Authz + Zod parse
  2. BEGIN → domain row + outbox (ids only) → COMMIT
  3. Respond 200/202 with resource + job/run id

Async path
  4. Relay publishes → queue/workflow
  5. Worker loads entity by id (small payload rule)
  6. Idempotent side effects; update status
  7. Transient fail → retry; permanent → failed + DLQ alert
```

| Layer | Owns | Does not own |
|-------|------|--------------|
| **API** | Authz, validation, domain write, enqueue/outbox | Minutes of OCR in the request |
| **Outbox** | At-least-once after commit | Multi-MB blobs as payload |
| **Queue / workflow** | Delivery, retries, concurrency, sleep | Business rules duplicated ad hoc |
| **Worker** | Side effects, progress, permanent vs transient | Returning HTML/CSS class maps |
| **UDS client** | Loading / empty / error / progress presentation | Enforcing authz (server truth) |

**Payload rule:** job message = `{ type, entityId, attemptMeta }` — load full state in the worker. No secrets in the payload.

---

## When NOT to use RPA

**RPA** (UiPath-class, desktop recorders) and **browser automation** (Playwright/Puppeteer as “integration”) click UIs because systems lack APIs. That is **ops glue debt**, not a product architecture default.

| Prefer instead | Why |
|----------------|-----|
| Official API / webhook / export | Stable contracts, auth, rate limits |
| File drop + your pipeline (CSV/PDF → worker) | You control validation and status |
| Partner iPaaS connector with versioned API | Still API-backed |
| Human-in-the-loop admin action with audit | Explicit, not brittle selectors |

**Do not use RPA / headless browser as the core path when:**

| Smell | Why it fails |
|-------|--------------|
| Selector breaks on every vendor CSS deploy | Silent partial failure |
| MFA / captcha / bot defense appears | Automation dies overnight |
| You need tenant isolation and audit | Browser sessions are shared footguns |
| Throughput or SLAs matter | Single-threaded UI bots don’t scale |
| PCI / secrets on screen | Credentials in bot vaults + screenshots |
| “Temporary” becomes product SSOT | No testability, no Decision block |

**When browser automation is acceptable (bounded):**

| Use | Guardrails |
|-----|------------|
| Test/E2E of **your** app | Not production integration |
| One-off migration / backfill with human watch | Kill switch, audit, delete after |
| Vendor with **no** API and low volume ops | Isolation VM, least privilege, exit plan to API |

Research: [`top-rpa-2026.md`](../../research/top-rpa-2026.md) · [`top-browser-automation-2026.md`](../../research/top-browser-automation-2026.md).

---

## UDS UI: job status, progress, empty, error

Server owns **truth** (`status`, `progress`, `errorCode`). Client maps to UDS chrome — never invent a second job UI kit.

| Job status (API) | UI contract | Notes |
|------------------|-------------|--------|
| `queued` / `pending` | Pending badge + short copy | Icon + label + color ([status rule](../../../Agents.md)) |
| `running` / `processing` | Progress (determinate if known) or indeterminate | No infinite full-page spinner for content areas |
| `succeeded` / `ready` | Success state + primary next action | e.g. “View invoice”, “Download” |
| `failed` | Alert: what / why / next | Retry when safe; support path when not |
| Empty (no jobs yet) | `EmptyState` + one CTA | First-run vs filtered empty differ |
| Loading list | Layout-matching skeleton | [`async-states-empty-error`](../../guides/async-states-empty-error.md) |

```text
GET /jobs/:id or GET /invoices/:id
  → { status, progress?: 0-100, errorCode?, resultRef? }

UI:
  Query isPending → Skeleton
  status running → Progress + polite live region (careful)
  status failed  → Alert + Retry (mutation) if errorCode retryable
  status ready   → Result actions
```

| Do | Don’t |
|----|-------|
| Poll or SSE ([sse-notifications-api](./sse-notifications-api.md)) | Spin forever with no timeout message |
| Show **icon + label + color** for status | Color-only or emoji status |
| Map server `errorCode` to user copy + next step | Dump stack traces as UX |
| Disable double-submit while enqueue in flight | Fire bulk jobs with no progress surface ([anti-slop](../../design/anti-slop-gallery.md)) |

Deep UX evidence: [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md).

---

## Security

| Rule | Practice |
|------|----------|
| **Secrets** | Worker env / secret manager only; never in queue payloads, logs, or client |
| **Least privilege** | Worker IAM: only required buckets, OCR API, email; separate from public API role if possible |
| **Webhook signing** | Inbound: verify HMAC/signature before enqueue ([webhook-receiver](./webhook-receiver.md)); outbound: sign + retry ([webhook-sender](./webhook-sender.md)) |
| **Inngest / Temporal** | Signing keys server-only; never expose serve auth to browser |
| **Authz on status** | `GET job` / progress is tenant-scoped; no IDOR by job UUID |
| **PII in OCR** | Minimize retention; encrypt at rest; audit access; redact logs |
| **Idempotency** | `jobId` / business key prevents double charge, double email, double notify |
| **Poison** | Max attempts → DLQ + alert; do not infinite-retry bad PDFs |
| **iPaaS** | Scoped tokens, rotation, no prod DB credentials in Zapier |
| **RPA** | Isolated credentials; no shared admin session; assume compromise of bot host |

```text
Bad:  job.data = { openaiKey, rawPdfBase64, userPassword }
Good: job.data = { invoiceId }; worker loads object key + uses env secrets
```

---

## Sample flow: invoice uploaded → OCR → notify

End-to-end pattern combining upload pipeline + workflow + UDS status. Prefer **one** runner (BullMQ *or* Inngest). Sketch below is runner-agnostic; plug handlers from [`bullmq-workers`](./bullmq-workers.md) or [`inngest-workflows`](./inngest-workflows.md).

### 0. Domain model (sketch)

```text
invoices
  id, org_id, uploader_id
  file_id                 -- object storage via files table
  status                  -- draft | uploaded | ocr_queued | ocr_running
                          --   | needs_review | ready | failed
  ocr_progress            -- 0..100 optional
  error_code?
  extracted_json?         -- structured fields after OCR
  created_at, updated_at

-- optional workflow_runs for multi-step observability
workflow_runs
  id, org_id, kind        -- invoice.ocr_pipeline
  entity_id               -- invoice id
  status, step, error_code?
```

Canonical statuses for UI: map to product labels with **icon + label + color** (`info` pending, `warning` needs review, `success` ready, `danger` failed).

### 1. Upload complete (API — sync)

```ts
// sketch — after presigned upload complete (see file-processing-worker)
await db.$transaction(async (tx) => {
  await tx.invoice.update({
    where: { id: invoiceId, orgId },
    data: { status: "uploaded", fileId },
  });
  await tx.outbox.create({
    data: {
      type: "invoice.ocr.requested",
      payload: { invoiceId, orgId }, // ids only
    },
  });
});
// respond 202 / 200 with { invoiceId, status: "uploaded" }
```

Do **not** run OCR in this request. Authz: uploader or role that can create invoices ([rbac-server](./rbac-server.md)).

### 2. Outbox → runner

```text
Relay reads outbox
  → BullMQ: queue.add('invoice.ocr', { invoiceId }, { jobId: `invoice:ocr:${invoiceId}`, attempts: 5 })
  → Inngest: inngest.send({ name: 'app/invoice.ocr.requested', data: { invoiceId } })
  → mark outbox published
```

### 3. Pipeline steps (worker / durable function)

| Step | Action | Progress | Failure class |
|------|--------|----------|---------------|
| 1 | Load invoice + file; set `ocr_running` | 5% | permanent if missing/forbidden |
| 2 | Stream object; magic-byte + size limits | 15% | permanent `too_large` / `type_not_allowed` |
| 3 | OCR provider call (or local) | 40–70% | transient 5xx; permanent 4xx bad image |
| 4 | Validate/normalize extracted fields (Zod) | 80% | permanent `ocr_unparseable` → `needs_review` or `failed` |
| 5 | Persist `extracted_json`; status `ready` or `needs_review` | 90% | transient DB |
| 6 | Notify (email + in-app) idempotent key `notify:invoice:ocr:${id}` | 100% | transient provider |

```ts
// sketch — BullMQ-style single job with progress
async function processInvoiceOcr(invoiceId: string, job: { updateProgress: (n: number) => Promise<void> }) {
  const invoice = await db.invoice.findUniqueOrThrow({ where: { id: invoiceId } });
  await db.invoice.update({
    where: { id: invoiceId },
    data: { status: "ocr_running", ocrProgress: 5 },
  });
  await job.updateProgress(5);

  const file = await loadFileMeta(invoice.fileId);
  const bytes = await storage.getBufferBounded(file.objectKey, MAX_OCR_BYTES);
  await job.updateProgress(20);

  const raw = await ocrProvider.extract({ bytes, mime: file.contentTypeDetected });
  await job.updateProgress(70);

  const parsed = invoiceOcrSchema.safeParse(raw);
  if (!parsed.success) {
    await db.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "needs_review",
        errorCode: "ocr_low_confidence",
        ocrProgress: 100,
        extractedJson: raw, // or null — product choice
      },
    });
    await notifyOrg({
      orgId: invoice.orgId,
      type: "invoice.needs_review",
      invoiceId,
      idempotencyKey: `notify:invoice:review:${invoiceId}`,
    });
    return;
  }

  await db.invoice.update({
    where: { id: invoiceId },
    data: {
      status: "ready",
      extractedJson: parsed.data,
      ocrProgress: 100,
      errorCode: null,
    },
  });

  await notifyOrg({
    orgId: invoice.orgId,
    type: "invoice.ocr.ready",
    invoiceId,
    idempotencyKey: `notify:invoice:ready:${invoiceId}`,
  });
}
```

**Inngest variant:** each row above as `step.run("ocr-extract", …)` so retries are per-step and sleeps (e.g. wait for human review event) are first-class — see [inngest-workflows](./inngest-workflows.md).

### 4. Notify path

| Channel | Implementation |
|---------|----------------|
| Email | [email-queue](./email-queue.md) — enqueue, don’t block OCR job on ESP if you can chain |
| In-app | Insert notification row + optional SSE |
| External | Signed webhook to customer endpoint |

Idempotency keys on every notify. Prefer chaining `invoice.ocr.completed` event → notify consumer so OCR and email scale independently.

### 5. Client surfaces (UDS)

| Screen | States |
|--------|--------|
| Upload | Mutation pending on control; then navigate to invoice detail |
| Invoice detail | Skeleton → status chip + progress while `ocr_*` → fields when `ready` |
| `needs_review` | Warning Alert + “Review fields” primary CTA |
| `failed` | Danger Alert + retry upload / contact support by `errorCode` |
| Jobs list empty | EmptyState: “No invoices yet” + Upload |

Pair with [`file-upload-presigned.md`](../../guides/file-upload-presigned.md) and [`async-states-empty-error.md`](../../guides/async-states-empty-error.md).

### 6. Observability

| Signal | Alert when |
|--------|------------|
| Queue lag / oldest job age | Exceeds SLO (e.g. 5–15m) |
| OCR failure rate | Spike vs baseline |
| DLQ depth | > 0 sustained |
| Notify bounce / 429 | Provider health |
| `status=ocr_running` stuck | Age > job lock + grace |

Correlate with `invoiceId` + `requestId` / `traceId` ([otel-api-instrumentation](./otel-api-instrumentation.md)).

---

## Implementation checklist (any product workflow)

1. **Name the business event** (`invoice.ocr.requested`) — not `doStuff`.  
2. **Pick one runner** — Decision block: BullMQ | Inngest | Temporal | iPaaS-edge.  
3. **Write domain + outbox in one transaction** when loss is unacceptable.  
4. **Small payloads, idempotent handlers**, permanent vs transient errors.  
5. **Status column(s)** the UI can poll/SSE.  
6. **Authz** on create, read status, retry.  
7. **Secrets** in env; webhook signatures verified.  
8. **DLQ + alerts**; no silent bulk.  
9. **UDS trio** on every async surface.  
10. **Verify** below before merge.

---

## Verify

- [ ] Decision recorded: **one** of BullMQ / Inngest / Temporal / iPaaS-edge for this domain.  
- [ ] No dual job systems for the same event types.  
- [ ] HTTP path does not perform OCR/heavy work; returns job/resource id.  
- [ ] Outbox (or equivalent) used when “DB ok, enqueue lost” is unacceptable.  
- [ ] Job payload has **ids only**; secrets not in Redis/payload/logs.  
- [ ] Idempotent re-delivery does not double-notify or corrupt invoice.  
- [ ] Permanent failures stop retrying; transient failures backoff.  
- [ ] DLQ / failed set monitored.  
- [ ] Tenant isolation on status/progress endpoints (no IDOR).  
- [ ] Inbound webhooks signature-verified before work.  
- [ ] UI: loading, progress, empty, success, failed with next action.  
- [ ] Status = icon + label + color (not color alone).  
- [ ] No RPA as core path without documented exit plan.  
- [ ] iPaaS (if any) is not SSOT for invoices/money.

```bash
# smoke: upload fixture → wait for ready|needs_review|failed
pnpm tsx scripts/invoice-ocr-smoke.ts --org demo --file ./fixtures/sample-invoice.pdf

# queue health (BullMQ example)
# inspect failed counts / lag in board or metrics

# Inngest: Dev Server run history for app/invoice.ocr.requested
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`bullmq-workers.md`](./bullmq-workers.md) | Redis worker runtime |
| [`inngest-workflows.md`](./inngest-workflows.md) | Durable multi-step |
| [`outbox-pattern.md`](./outbox-pattern.md) | After-commit publish |
| [`file-processing-worker.md`](./file-processing-worker.md) | Upload → process pipeline |
| [`email-queue.md`](./email-queue.md) | Notify via jobs |
| [`webhook-receiver.md`](./webhook-receiver.md) / [`webhook-sender.md`](./webhook-sender.md) | Signed edges |
| [`cron-jobs.md`](./cron-jobs.md) | Schedules enqueue work |
| [`admin-export-job.md`](./admin-export-job.md) | Async bulk export pattern |
| [`sse-notifications-api.md`](./sse-notifications-api.md) | Live job status |
| [`async-states-empty-error.md`](../../guides/async-states-empty-error.md) | UDS empty/loading/error |
| [`jobs-events-2026.md`](../research/jobs-events-2026.md) | Delivery, DLQ, workflow mental model |
| [`../decisions/CHEATSHEET.md`](../decisions/CHEATSHEET.md) | Backend defaults |

---

## Decision block template

```text
Decision: Invoice OCR pipeline = Postgres outbox → BullMQ (jobId invoice:ocr:{id}) → worker OCR + idempotent notify; UI polls invoice status with UDS progress/empty/error
Rejected: OCR in HTTP request; Zapier as invoice SSOT; BullMQ+Inngest dual for same events; Playwright RPA against vendor portal as core path
```

Alternate (serverless multi-step):

```text
Decision: Same domain events → Inngest steps (extract → validate → notify) with signing keys server-only; one durable system
Rejected: Nested setTimeout; fire-and-forget without status row
```
