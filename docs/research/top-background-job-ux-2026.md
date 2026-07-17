# Top background job UX (2026 research)

**Purpose:** Design **user-facing async work** — processing states, poll vs push, cancel, toast vs page, failure recovery — so UDS apps never leave users on infinite spinners when queues run the real work.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** A job is a **product entity** with lifecycle UI: `queued` · `running` · `succeeded` · `failed` · `canceled` (optional `paused`). Status = **icon + label + color**. Infrastructure choice (BullMQ, Inngest, SQS) is secondary here — see [`top-caching-queues-2026.md`](./top-caching-queues-2026.md).  
**Default:** **Durable job + status page/panel for long work**; **toast + optional inbox** when user can leave; **poll with backoff or SSE/WS push** for live progress; **always** recover from failure (retry, support ref, dead-letter visibility for ops).

Sources: Nielsen system status; Stripe/Linear/Vercel async UX patterns; BullMQ/Inngest progress events; TanStack Query polling; SSE job streams; WCAG status messages; incident-friendly failure copy 2025–2026. Companions: [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) · [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) · [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) · [`top-data-import-export-2026.md`](./top-data-import-export-2026.md) · [`top-realtime-2026.md`](./top-realtime-2026.md).

---

## Core problems (don’t mix them)

| Problem | User thinks | Prefer |
|---------|-------------|--------|
| **Short mutation** | “Did save work?” | Button pending + toast — not a “job” |
| **Long work** | “Is it still going?” | Job entity + progress |
| **User navigates away** | “Did it finish?” | Persist run; notify on complete |
| **Failure** | “What now?” | Why + retry + support |
| **Partial failure** | “Is data half-written?” | Explicit partial status + report |
| **Cancel** | “Stop charging / stop writing” | Cooperative cancel + defined semantics |
| **Ops poison messages** | “Why stuck forever?” | DLQ + visible failed runs |
| **Double submit** | Two exports | Idempotency key + disable |

**Hard rule:** If work can outlive a single HTTP request, it is a **job** with a **stable id** and **queryable status**. Spinners without an id are hidden debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Job id returned immediately** | Client can track after 202/200 accept |
| **Terminal states are explicit** | succeeded / failed / canceled |
| **Idempotent handlers** | At-least-once delivery is normal |
| **Progress honest** | Indeterminate OK; fake % not OK |
| **Failure has recovery path** | Retry, edit inputs, contact support |
| **Cancel is cooperative** | Document whether partial commits remain |
| **Authz on job read** | Users only see own / permitted runs |
| **Status = icon + label + color** | No emoji-only or color-only |
| **One toast system** | Job complete toast uses app toaster |
| **Don’t block entire app shell** | Panel/page region for job chrome |
| **Timeouts & DLQ** | Infinite “running” hides bugs |
| **Correlate support** | Show run id for humans & Sentry |

---

## Lifecycle model

```text
        ┌──────────┐
        │  queued  │
        └────┬─────┘
             ▼
        ┌──────────┐     cancel
        │ running  │─────────────► canceled
        └────┬─────┘
       ┌─────┴─────┐
       ▼           ▼
  succeeded     failed ──retry──► queued/running
```

| State | UDS status tone | User copy focus |
|-------|-----------------|-----------------|
| **queued** | info / neutral | Position or “Waiting to start” |
| **running** | info | Phase + progress |
| **succeeded** | success | Result + next action |
| **failed** | danger | Cause + retry/support |
| **canceled** | neutral | Confirm stopped + partial notes |
| **partial** | warning | Counts + download report |

---

## Top patterns (2026)

| # | Pattern | When | UDS stance |
|---|---------|------|------------|
| **1** | **Accept + job resource** | Any async work | ⭐ **Default architecture** |
| **2** | **Inline progress panel** | User stays on flow (import, generate) | ⭐ Default in-flow |
| **3** | **Toast on complete** | User may navigate away; low attachment | ⭐ Supplement, not sole record |
| **4** | **Notification center entry** | Must rediscover later | ⭐ With inbox product |
| **5** | **Jobs / activity list page** | Power users, many runs | ⭐ When volume warrants |
| **6** | **Poll status API (backoff)** | Universal fallback | ⭐ Always implement |
| **7** | **SSE/WS progress push** | Fine-grained progress | ⭐ When UX needs smooth % |
| **8** | **Optimistic UI + job** | Snappy feel for enqueue | Only enqueue ack — not fake success |
| **9** | **Cancel control** | User-initiated stop | When side effects allow |
| **10** | **Automatic retry w/ budget** | Transient infra errors | Server policy; surface “retrying” |

**Honorable:** Email “your export is ready,” webhook callbacks for integrations, batch parent job with child steps, multi-step Inngest functions with per-step UI.

---

## Comparison matrix — feedback surfaces

| Surface | Persistence | Interrupts | Best for | Insufficient alone when |
|---------|-------------|------------|----------|-------------------------|
| **Button pending** | None | Low | &lt;2s mutations | Work &gt; request life |
| **Toast** | Seconds | Med | Complete / soft fail | User misses it; need history |
| **Inline panel** | While on page | Low | Wizards, generators | User leaves page |
| **Banner** | Until dismiss | Med | Account-wide processing | Many concurrent jobs |
| **Jobs list** | Durable | Low | Audit & rediscovery | Overkill for rare 1s jobs |
| **Inbox notification** | Durable | Low | Cross-session | No inbox product yet |
| **Email** | Durable | Med | Out-of-app | Latency; noise |

| Duration | Primary UI ⭐ | Secondary |
|----------|--------------|-----------|
| **&lt; 2s** | Control pending | Toast on error |
| **2–15s** | Inline progress | Toast on complete if navigable |
| **15s–minutes** | Job panel + persist | Inbox / toast when done |
| **Minutes–hours** | Jobs list + notify | Email optional |

---

## Comparison matrix — poll vs push

| Mode | Pros | Cons | Choose |
|------|------|------|--------|
| **Poll with backoff** ⭐ | Simple, firewall-friendly, Query-native | Latency sawtooth; load if aggressive | **Default baseline** |
| **SSE push** | Smooth progress; less waste | Connection mgmt; proxies | Active progress views |
| **WebSocket** | Bidirectional | Heavier if only server→client | Already on WS stack |
| **Poll only fast forever** | — | Battery, cost, thundering herd | ❌ |
| **Push only no history** | — | Missed events on disconnect | ❌ without gap fill |

```text
Recommended client loop
  on enqueue → open detail subscription (SSE) OR poll 1s
  while running → exponential backoff to 5–15s if backgrounded
  on terminal → stop poll; toast/inbox once
  on reconnect → GET job by id (source of truth)
```

**Hard rule:** **Push is optimization; GET job by id is truth.**

---

## Deep dives

### 1. Accept response shape ⭐

```text
POST /exports
→ 202 Accepted
{
  "jobId": "job_…",
  "status": "queued",
  "statusUrl": "/api/jobs/job_…"
}
```

| | |
|--|--|
| **What** | Immediate ack with trackable id |
| **UI** | Navigate to progress or show panel bound to `jobId` |
| **Debt** | High if only “OK” with no id |

Also valid: `200` + job payload if you don’t use HTTP 202 semantics — still return `jobId`.

---

### 2. Progress semantics

| Type | UI | When |
|------|-----|------|
| **Indeterminate** | Spinner + phase label | Unknown total ⭐ honest default |
| **Determinate** | Progress bar + % | `processed/total` trusted |
| **Stepped** | Stepper (Parse → Write → Index) | Multi-phase pipelines ⭐ |
| **Logs stream** | Advanced technical jobs | Optional; not primary consumer UX |

**Never** animate 0→99% on a timer without server data.

---

### 3. Cancel ⭐ define semantics

| Policy | Meaning | UI copy |
|--------|---------|---------|
| **Best-effort stop** | May finish current unit | “Cancel requested…” |
| **No partial publish** | Transactional rollback | “Discarding work…” |
| **Partial kept** | Committed chunks remain | “Stopped; X items saved” warning |
| **Not cancelable** | Hide control or explain | “This step can’t be stopped” |

Cancel button: confirm if destructive/costly; disable when terminal; status → `canceled`.

---

### 4. Failure recovery ⭐

| Failure class | UI | Action |
|---------------|-----|--------|
| **Validation** | Warning/danger + field/row report | Fix inputs; re-run |
| **Transient** | Info “Retrying automatically” or fail with retry | Retry button |
| **Quota / billing** | Warning | Upgrade / contact |
| **Permission** | Neutral/danger | Request access |
| **Unknown** | Danger + run id | Retry + support link with id |

```text
Failed panel anatomy
  [icon] Title (what failed)
  Short cause (human)
  Run id (copyable)
  Primary: Retry
  Secondary: Download report / Contact support / View docs
```

---

### 5. Toast vs page (decision)

| Prefer **page/panel** when | Prefer **toast** when |
|----------------------------|------------------------|
| User must wait or act on result | FYI completion |
| Errors need detail | Success “Export ready” with link |
| Multi-minute work | Enqueue ack (“Working in background”) |
| Compliance / money | Low-risk notify |

**Rule:** Toast may **link** into the durable job record. Toast must not be the only place a failure appears for consequential jobs.

---

### 6. Multi-step & parent jobs

| Pattern | UI |
|---------|-----|
| **Single job** | One status |
| **Parent + children** | Overall status = worst/rollup; expandable steps |
| **Fan-out** | “12 of 40 complete” |
| **Workflow (Inngest-style)** | Step list with per-step status chips |

Use same status vocabulary everywhere — don’t invent “done-ish.”

---

### 7. Double-submit & idempotency

| Practice | Why |
|----------|-----|
| Disable submit on enqueue | Duplicate jobs |
| Idempotency-Key header / body | Safe retries |
| Show existing running job | “Already generating…” deep link |
| Dedupe identical export params | Cost control |

---

## Copy guidelines

| Bad | Better |
|-----|--------|
| “Something went wrong” | “Export failed: file too large (max 100MB). Try fewer columns.” |
| “Processing…” forever | “Processing row 12,400 of 40,000” or “Writing file…” |
| “Success” without result | “Export ready” + Download |
| Blame user only | Name system limits honestly |

Tone: calm, specific, actionable — Content decision guide applies.

---

## Decision tree

```text
Can this finish inside one reliable HTTP request?
  → YES: mutation pending + inline/toast error — not a background job
  → NO: create job entity ⭐

User must watch until done?
  → YES: inline panel + poll/SSE on that page
  → NO: enqueue toast + durable record + notify on complete

Progress % available from server?
  → YES: determinate bar
  → NO: phases + indeterminate

Consequential if failed (billing, data loss, legal)?
  → Page/panel + inbox; never toast-only

Need cancel?
  → Define partial semantics first; then show control

Already have queue infra?
  → Pair top-caching-queues-2026; UI still follows this lifecycle
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Job resource + inline progress panel + poll backoff + complete toast with link; failure panel with retry + run id |
| **Domain** | Background job UX |
| **Why** | Durable truth; honest progress; recovery paths; works if user navigates away |
| **Rejected** | Spinner without id; fake %; toast-only failures for exports |
| **Debt risk** | Low |
| **Source** | docs/research/top-background-job-ux-2026.md |
```

---

## UDS UI notes

| Concern | Practice |
|---------|----------|
| **Status chips** | Map job states → success/warning/danger/info/neutral + icon + label |
| **Progress** | Semantic primary track; not purple gradient chrome |
| **Panels** | Card on canvas; radius 2/6/8 |
| **Buttons** | Retry primary on fail; Cancel quiet/destructive as appropriate |
| **Empty jobs list** | “No activity yet” — not error |
| **Loading** | Skeleton for jobs table; local spinner on row refresh |
| **Motion** | Progress animation ≤ chrome tier; honor `prefers-reduced-motion` |
| **Toasts** | One system (Sonner or UDS wrapper) |
| **Run id** | Mono font token for ids; copy button |

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Infinite spinner, no job id | Can’t recover or support |
| Fake timer-based % | Trust destruction |
| Toast-only payment capture job | Missed failure = money bugs |
| Auto-retry infinite without UI | Silent loops / bills |
| Cancel button that does nothing | Cruel UX |
| Polling 100ms global | Melts API |
| Different state names per feature | Agent & user confusion |
| Emoji ⏳ as only running signal | Banned status pattern |
| Exposing other tenants’ jobs | Authz bug |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Return `jobId` on accept | Fire-and-forget with no track |
| Persist terminal results | Lose status on refresh |
| Throttle live regions | Announce every percent tick |
| Show run id on failure | “Contact support” with no reference |
| Stop polling when terminal | Leak intervals forever |
| Align with queue retries | UI “failed” while worker still retrying without saying so |
| Document cancel semantics | Ambiguous partial writes |
| Pair notify channel | Assume user stares at panel |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| **Progressbar** | role + value when determinate; labeled by job name |
| **Live updates** | `aria-live="polite"` for phase/terminal; throttle |
| **Focus** | On completion in-flow, move focus to result heading or primary download |
| **Cancel** | Confirm dialog accessible; Escape works |
| **Time** | Don’t rely on animation alone for “still working” |
| **Color** | Status always has text label |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) | **Infra** queues/workers — this doc is **UX** |
| [`top-data-import-export-2026.md`](./top-data-import-export-2026.md) | Primary consumer of long jobs |
| [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) | Complete/fail fan-out |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | State trio patterns |
| [`top-realtime-2026.md`](./top-realtime-2026.md) | SSE/WS progress pipes |
| [`top-observability-2026.md`](./top-observability-2026.md) | Correlate run id ↔ traces |
| [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) | Out-of-app “ready” mail |
| [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) | Long generations as jobs |

---

## References

- HTTP 202 Accepted & job/status resource patterns  
- BullMQ / Inngest / Trigger.dev — progress events & retries (map to UI states)  
- TanStack Query `refetchInterval` polling patterns  
- WCAG status messages (4.1.3)  
- Stripe long-running operation UX (exports, reports)  
- Cooperative cancellation & idempotent consumer literature  

**Last research pass:** 2026-07-17
