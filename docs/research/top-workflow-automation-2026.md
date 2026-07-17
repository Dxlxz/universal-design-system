# Top workflow automation (product/backend) — 2026 research

**Purpose:** Choose **first-party durable workflows and job orchestration** for Full-Stack UDS products — multi-step business processes, sagas, waits, fan-out — without RPA bots or iPaaS as the product core.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Workflows are **async**. UDS **skeleton / progress / empty / error** + cancel/retry where user-visible. Status always **icon + label + color**. Never silent bulk.  
**Last research pass:** **2026-07-17**

**Companions:**  
[`../backend/research/jobs-events-2026.md`](../backend/research/jobs-events-2026.md) ⭐ **pair first** · [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) · [`top-message-brokers-2026.md`](./top-message-brokers-2026.md) · [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) · [`top-background-job-ux-2026.md`](./top-background-job-ux-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-testing-2026.md`](./top-testing-2026.md) · [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) · [`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md) · [`top-rpa-tools-2026.md`](./top-rpa-tools-2026.md) · [`top-browser-automation-2026.md`](./top-browser-automation-2026.md) · [`../backend/guides/`](../backend/guides/) · [`../backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md)

Sources: Inngest / Temporal / Trigger.dev / BullMQ / Step Functions / Hatchet / Restate / Windmill / Prefect / Airflow docs and 2025–2026 comparisons; jobs-events backend research.

---

## What this doc is (and is not)

| Is | Is **not** |
|----|------------|
| **Product/backend** workflows you own (code + durable runtime) | **RPA** UI bots (see [`top-rpa-tools-2026.md`](./top-rpa-tools-2026.md)) |
| Multi-step jobs with retries, waits, sagas | **iPaaS** Zapier/Make as core billing path (see [`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md)) |
| Orchestration of *your* APIs and workers | Browser scraping as product logic (see [`top-browser-automation-2026.md`](./top-browser-automation-2026.md)) |
| Companion to queues/cache tool matrix | Replacing HTTP request handling |

```text
Product domain work (email, PDF, onboarding, saga, wait-for-webhook)
  → first-party jobs / durable workflow ⭐
Customer/ops glue outside core product
  → iPaaS (edge only)
Legacy UI with no API
  → RPA (last resort — reject for greenfield SaaS core)
E2E verify UI
  → Playwright (tests), not production workflow engine
```

---

## Hard rules

| Rule | Why |
|------|-----|
| **First-party jobs for product core** | Billing, auth side-effects, tenancy, entitlements must not live in Zapier |
| **One primary workflow/jobs product per domain** | Inngest + Temporal + BullMQ Flows + Step Functions for same emails = ops chaos |
| **Idempotent steps** | At-least-once delivery is normal; design for duplicates |
| **Small payloads** | Pass ids + type; load entity in the step/worker |
| **Outbox for domain events** | DB commit without publish = lost side effects — see jobs-events |
| **Bounded retries + DLQ / failure state** | Infinite retry hides bugs; silent failure is product slop |
| **UI status for user-visible work** | Progress, cancel, failure + next action — see background-job UX |
| **Not RPA** | Do not drive product UX via UI bots; expose APIs |
| **Not dual kits from server** | Workflows return data/status; never HTML/CSS class maps |
| **Secrets out of payloads** | Vault/env references; redact logs |
| **Test handlers, not only the dashboard** | Unit + integration for steps; optional workflow e2e |
| **Cron enqueues; workers execute** | Cron that runs 20 min of SQL is a footgun |

---

## Top 10 (July 2026)

| # | Name | Class | Superpower | UDS stance |
|---|------|-------|------------|------------|
| **1** | **[Inngest](https://www.inngest.com)** | Managed durable functions / events | Multi-step, waits, fan-out, TS DX, low ops | ⭐ **Default product workflow** (no worker fleet) |
| **2** | **[BullMQ](https://docs.bullmq.io)** (+ Flows) | Redis-backed Node queue | Retries, schedules, priorities, self-host control | ⭐ **Default Node queue** when you already run Redis + workers |
| **3** | **[Temporal](https://temporal.io)** | Durable execution engine | Long-lived sagas, multi-service, human-in-loop, multi-lang | ⭐ **When process complexity outgrows “steps”** |
| **4** | **[Trigger.dev](https://trigger.dev)** | Managed / open TS jobs | Long-running tasks, Next-friendly DX | ⭐ DX-first long jobs (pick **one** of Inngest *or* Trigger) |
| **5** | **[AWS Step Functions](https://aws.amazon.com/step-functions/)** | Managed orchestrator | AWS-native state machines, IAM gravity | ⭐ When stack is fully AWS |
| **6** | **[Hatchet](https://hatchet.run)** | Open durable workflows | Self-host friendly task/workflow runtime | Rising OSS alternative |
| **7** | **[Restate](https://restate.dev)** | Durable execution / virtual objects | Durable RPC + state, low-latency workflows | When you want code-first durability without classic workflow DSL |
| **8** | **[Windmill](https://www.windmill.dev)** | Scripts + flows platform | Internal ops automation, multi-lang scripts | Internal tools — not SaaS product core |
| **9** | **Prefect / Airflow** | Data orchestration | ETL/ELT, data pipelines, DAG culture | **Data plane only** — not app product workflows |
| **10** | **Platform cron → queue** (Cloud Scheduler, k8s CronJob, GH Actions) | Schedule only | Sparse schedules that **enqueue** jobs | ⭐ For schedules; never the only “workflow engine” |

**Honorable:** Graphile Worker / pg-boss (Postgres jobs), Cloudflare Queues + Workflows, Azure Durable Functions, Cadence (Temporal lineage), DBOS, River (Go), Sidekiq-Pro patterns (Ruby), Nest bull module (only if already Nest-deep).

---

## Comparison matrix

| Tool | Ops burden | Multi-step / waits | Long runs | Multi-lang | Self-host | Best fit | Debt if misused |
|------|------------|--------------------|-----------|------------|-----------|----------|-----------------|
| **Inngest** | **Low** | **Excellent** | Good | TS-first | Limited / cloud-centric | SaaS product steps | Over-splitting every line into steps |
| **BullMQ** | Med (Redis + workers) | Good (Flows) | Worker-limited | Node | **Yes** | Node + existing Redis | No worker process in prod |
| **Temporal** | Higher (or Cloud) | **Best-in-class** | **Best** | **Yes** | Yes / Cloud | Sagas, multi-service | Using for “send welcome email” only |
| **Trigger.dev** | Low | Strong | **Strong story** | TS | Options | Full-stack TS apps | Dual with Inngest |
| **Step Functions** | Low on AWS | Strong (ASL) | Good | Via Lambda/etc. | AWS only | AWS microservices | JSON ASL sprawl for simple jobs |
| **Hatchet** | Med | Strong | Good | Multi | **Yes** | OSS control | Young ecosystem risk |
| **Restate** | Med | Strong (code) | Good | Multi | Yes | Durable services | New mental model for team |
| **Windmill** | Low–Med | Flows + scripts | Good | Multi | Yes | Internal ops | Product core in low-code scripts |
| **Prefect/Airflow** | High (Airflow) / Med | DAGs | Batch | Python-first | Yes | Data pipelines | App domain logic in DAGs |
| **Cron → queue** | Low | None alone | N/A | N/A | Yes | Schedules only | Business logic only in cron |

---

## Deep dives (short)

### 1. Inngest ⭐ default product workflow

| | |
|--|--|
| **What** | Event-driven durable functions: steps, sleeps, fan-out, retries, observability |
| **Pros** | Minimal ops; excellent multi-step; TS DX; pairs with SaaS monorepos |
| **Cons** | Vendor gravity; not a general message bus |
| **Choose when** | Onboarding sequences, wait-for-webhook, fan-out side effects without owning workers |
| **Pair with** | Your API (tRPC/REST), Postgres, UDS job UX; outbox → event |
| **Don’t dual with** | Trigger.dev + Temporal for the same domain |

### 2. BullMQ ⭐ Node + Redis default

| | |
|--|--|
| **What** | Redis-backed queues, delayed jobs, rate limits, FlowProducer multi-step |
| **Pros** | Full control, mature Node ecosystem, Bull Board dashboards |
| **Cons** | You run workers, Redis memory/persistence, deploy discipline |
| **Choose when** | Already on Redis for cache/sessions; need predictable self-host jobs |
| **Pair with** | Redis namespacing (cache vs jobs keys); DLQ/failed set; worker health metrics |
| **Workflow note** | Flows help; for day-long waits + human approval, prefer Inngest/Temporal |

### 3. Temporal ⭐ complex durable multi-service

| | |
|--|--|
| **What** | Durable execution: workflow code + activities; history as source of truth |
| **Pros** | Sagas, multi-week processes, multi-language workers, strong failure models |
| **Cons** | Ops/learning curve; overkill for single-shot email |
| **Choose when** | Multi-service saga, compensation, human-in-the-loop, process is the product |
| **Pair with** | Activity timeouts, worker versioning, metrics; not UI bots |
| **Cloud** | Temporal Cloud lowers ops; still a platform commitment |

### 4. Trigger.dev ⭐ long-running TS

| | |
|--|--|
| **What** | Background jobs / tasks oriented at full-stack TypeScript apps |
| **Pros** | Long-run story, developer experience, Next-friendly patterns |
| **Cons** | Overlaps Inngest — **pick one** managed jobs product |
| **Choose when** | Team prefers Trigger DX and long compute tasks over event-centric model |

### 5. AWS Step Functions

| | |
|--|--|
| **What** | Managed state machines orchestrating Lambda/ECS/etc. |
| **Pros** | IAM, AWS integrations, visual console, no Redis to run |
| **Cons** | ASL complexity; AWS lock-in; awkward outside AWS |
| **Choose when** | Product already fully on AWS and org standard is SFN |

### 6–8. Hatchet · Restate · Windmill

| Pick | When |
|------|------|
| **Hatchet** | Want open self-host workflows closer to modern DX than classic Airflow |
| **Restate** | Durable RPC / virtual objects fit service design better than DAG tools |
| **Windmill** | Internal scripts, ops automation, low-code + code hybrid — **not** customer billing path |

### 9. Prefect / Airflow (data only)

| | |
|--|--|
| **Use for** | ETL, warehouse loads, ML batch, data quality DAGs |
| **Don’t use for** | User signup email, invoice PDF, authz side effects, SaaS product domain |
| **UDS rule** | Data plane ≠ product plane. Separate ownership and failure budgets. |

### 10. Cron → enqueue

| | |
|--|--|
| **Use for** | “Every night at 03:00 UTC enqueue reconcile jobs” |
| **Rules** | Cron **enqueues** idempotent work; single-runner if needed; UTC; metrics on last success |
| **Avoid** | Unobserved cron on one VM doing all business logic |

---

## Decision tree

```text
Need async work after HTTP returns?
  → One-shot (email, resize, webhook deliver)?
       Yes → BullMQ ⭐ (have Redis+workers) OR Inngest/Trigger ⭐ (no worker ops)
  → Multi-step + sleeps + wait for event/webhook?
       Yes → Inngest ⭐ or Trigger.dev ⭐ (pick one)
  → Multi-service saga / weeks-long / human approval / compensation?
       Yes → Temporal ⭐ (or Temporal Cloud)
  → 100% AWS, org standard?
       → Step Functions ⭐
  → Need self-host open durable runtime?
       → Hatchet / Restate / Temporal self-host
  → Internal ops scripts (not product core)?
       → Windmill or iPaaS (see top-ipaas-nocode)
  → Data ETL / warehouse?
       → Prefect or Airflow (data team) — NOT app workflow default
  → “We’ll click through the competitor’s UI”?
       → STOP — use their API; RPA only if forced (top-rpa-tools)
```

---

## Product vs data vs edge glue

| Plane | Default | Examples |
|-------|---------|----------|
| **Product** | Inngest ⭐ or BullMQ ⭐ | Onboarding, billing side effects, exports, notifications |
| **Complex product process** | Temporal ⭐ | Multi-party onboarding saga, fulfillment compensation |
| **Data / ML batch** | Prefect / Airflow | Warehouse sync, feature jobs |
| **Customer/ops glue** | iPaaS edge ([`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md)) | “When deal closes, notify Slack + sheet” |
| **Legacy UI no API** | RPA ⚠️ reject for greenfield core | Desktop ERP click-path |

---

## Full-stack UDS stance

```text
User action (UDS UI)
  → API validates + authz (server truth)
  → DB write + outbox (same txn) ⭐
  → Workflow/job runtime (Inngest | BullMQ | Temporal …)
       → steps: load entity, call providers, emit webhooks
  → Persist status (queued | running | succeeded | failed)
  → UDS surfaces: progress, cancel, error with next action
```

| Layer | Owns |
|-------|------|
| **API** | Authz, validation, enqueue/start workflow, status read models |
| **Workflow runtime** | Retries, waits, step durability |
| **Workers/activities** | Side effects (email, storage, OCR, webhooks) |
| **UDS UI** | Loading/empty/error/progress — never invents permission truth |
| **JSON** | Data + error envelopes — never HTML chrome from jobs |

**No `@uds/server`:** backend patterns live in `docs/backend/*`; runtime packages stay FE `@uds/*`.

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| Zapier/Make as **billing or auth** path | First-party jobs + your API |
| Nested `setTimeout` + DB flags as “workflow” | Inngest / Temporal / real queue |
| BullMQ + Inngest + SQS for the **same** emails | **One** primary system |
| Temporal for a single password-reset email | Plain job |
| Airflow DAG for user-facing SaaS features | Product workflow engine |
| Fire-and-forget in HTTP without durability | Enqueue + ack after durable write |
| Silent bulk import with no progress/errors | Job UX + per-row errors |
| RPA bot as integration strategy for greenfield | Official API + webhooks |
| Workflow returning CSS classes / HTML fragments | JSON status + client UDS render |
| Cron that is the system of record | Cron enqueues; DB + workers own state |
| Secrets in job payloads / logs | References + redaction |
| No DLQ / no alert on failed depth | Poison → failed state + alert |

---

## Decision block examples

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | **Inngest** for multi-step product workflows; BullMQ not introduced |
| **Domain** | Stack · Backend |
| **Why** | SaaS multi-step + waits without operating Redis workers; TS monorepo DX |
| **Rejected** | Temporal (overkill for current process complexity); dual Inngest+Trigger; Zapier for billing |
| **Debt risk** | Low–Med (vendor) |
| **Source** | docs/research/top-workflow-automation-2026.md · docs/backend/research/jobs-events-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | **BullMQ** on existing Redis for one-shot + scheduled jobs |
| **Domain** | Stack · Backend |
| **Why** | Already run Redis + Node workers; simple domain jobs; Flows if multi-step stays small |
| **Rejected** | Airflow for app jobs; second managed workflow product |
| **Debt risk** | Med (worker ops) |
| **Source** | docs/research/top-workflow-automation-2026.md · top-caching-queues-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | **Temporal** for multi-service order/fulfillment saga |
| **Domain** | Stack · Backend |
| **Why** | Long-lived process, compensation, multi-lang activities; outgrew step functions-in-app |
| **Rejected** | Hand-rolled status machine tables only; RPA for partner portals |
| **Debt risk** | Med–High (platform + training) |
| **Source** | docs/research/top-workflow-automation-2026.md · docs/backend/research/jobs-events-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Start with **Inngest or BullMQ** for product | Start with Airflow/RPA for SaaS core |
| Use **Temporal** when sagas are real | Use Temporal for every email |
| **One** jobs/workflow product per domain | Dual managed + self-host without policy |
| Outbox → event → workflow | Dual-write DB then hope publish works |
| Idempotent steps + UDS job UI | Spinner forever / silent bulk |
| Expose **APIs + webhooks** for integrators | Tell customers “use our undocumented UI bot” |
| Pair with jobs-events hard rules | Invent a second reliability model |

---

## Related

| Doc | Role |
|-----|------|
| [`../backend/research/jobs-events-2026.md`](../backend/research/jobs-events-2026.md) | **SSOT patterns** — retries, outbox, DLQ, when workflow vs job |
| [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) | Redis, BullMQ, Inngest tool matrix |
| [`top-message-brokers-2026.md`](./top-message-brokers-2026.md) | Kafka vs queue |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | Wait-for-webhook, outbound delivery |
| [`top-background-job-ux-2026.md`](./top-background-job-ux-2026.md) | Progress / cancel / failure UI |
| [`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md) | Edge glue only |
| [`top-rpa-tools-2026.md`](./top-rpa-tools-2026.md) | Reject for greenfield core |
| [`top-browser-automation-2026.md`](./top-browser-automation-2026.md) | Playwright tests ≠ product workflows |
| [`top-cicd-2026.md`](./top-cicd-2026.md) | Deploy workers / migrate carefully |
| [`top-testing-2026.md`](./top-testing-2026.md) | Test handlers and critical journeys |
| [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) | Agents: no prod write via automation |
| [`../backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) | Backend defaults |

**Last research pass:** 2026-07-17 — product workflow top-10; defaults Inngest/BullMQ; Temporal for sagas; not RPA.
