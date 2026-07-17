# Inngest workflows — durable multi-step jobs without Redis ops

**Purpose:** Run **event-driven, multi-step** background work with **Inngest** (managed durable functions) when you want retries, sleeps, fan-out, and a dashboard **without** operating BullMQ workers.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One **managed** job system for multi-step SaaS flows | BullMQ **and** Inngest for the same events |
| Steps with automatic retries + `step.sleep` | Ad-hoc `setTimeout` and hope the instance lives |
| Events as the public contract | Hidden side effects only in HTTP handlers |
| Local dev with Inngest Dev Server | Production keys in client bundles |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Next/serverless, little appetite for worker ops | **Inngest** ⭐ |
| Multi-step onboarding, dunning, digests with waits | **Inngest** ⭐ |
| Already run Redis workers at scale, simple single jobs | **BullMQ** ([bullmq-workers](./bullmq-workers.md)) |
| Heavy CPU in your VPC with custom binaries | Own workers (BullMQ / custom) + optional event bridge |
| AWS-only org standard | SQS + workers — or Inngest if multi-cloud OK |

**Do not use:** splitting every DB line into a step (chatty, expensive, hard to reason); dual systems “just in case.”

---

## Prerequisites

- App that can expose an **Inngest serve** endpoint (Next route, Hono, etc.).
- `INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY` server-only (prod).
- Clear **event names** taxonomy (`app/user.created`, not `doStuff`).
- Idempotent side effects (emails, charges, webhooks).

---

## Architecture sketch

```text
Product API ──inngest.send(event)──► Inngest Cloud
                                         │
                                         │ invokes signed HTTP
                                         ▼
                                   /api/inngest  (your functions)
                                         │
                              step.run / step.sleep / step.invoke
                                         ▼
                                   DB · email · Stripe · webhooks
```

```text
Local:  app + `npx inngest-cli@latest dev`  →  Dev Server UI
Prod:   app deploy + Inngest app synced via serve handler
```

---

## Step-by-step

### 1. Install

```bash
pnpm add inngest
```

### 2. Client + events

```ts
// src/inngest/client.ts — sketch
import { Inngest } from "inngest";

export const inngest = new Inngest({ id: "your-app" });

// typed events (illustrative)
export type Events = {
  "app/user.created": {
    data: { userId: string; email: string };
  };
  "app/invoice.paid": {
    data: { invoiceId: string; customerId: string };
  };
};
```

### 3. Function with steps

```ts
// src/inngest/functions/onboarding.ts — sketch
import { inngest } from "../client";

export const userCreated = inngest.createFunction(
  { id: "user-created-onboarding", retries: 4 },
  { event: "app/user.created" },
  async ({ event, step }) => {
    const { userId, email } = event.data;

    await step.run("send-welcome-email", async () => {
      await sendWelcomeEmail({ to: email, userId });
    });

    await step.sleep("wait-for-day-2", "48h");

    await step.run("send-tips-email", async () => {
      await sendTipsEmail({ to: email, userId });
    });

    await step.run("flag-onboarding-complete", async () => {
      await db.user.update({
        where: { id: userId },
        data: { onboardingNudgeDone: true },
      });
    });
  },
);
```

**Step rule:** each `step.run` should be **idempotent**. Inngest may re-execute after crashes; memoized step results help, but external APIs still need keys.

### 4. Serve handler (Next App Router sketch)

```ts
// app/api/inngest/route.ts — sketch
import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { userCreated } from "@/inngest/functions/onboarding";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [userCreated],
});
```

### 5. Emit events from product code

```ts
// after DB commit — sketch
await inngest.send({
  name: "app/user.created",
  data: { userId: user.id, email: user.email },
  id: `user.created:${user.id}`, // event idempotency when supported
});
```

Prefer **after successful commit**. If commit + send must not diverge, use [outbox-pattern](./outbox-pattern.md) with a small relay that calls `inngest.send`.

### 6. Fan-out & fan-in

```ts
// sketch — invoke child functions or send multiple events
await step.sendEvent("fan-out-exports", {
  name: "app/export.requested",
  data: { jobId, part: 1 },
});
```

Keep **event contracts versioned** (`app/export.requested@v1` or payload `schemaVersion`).

### 7. Failure handling

| Tool | Use |
|------|-----|
| Function `retries` | Transient provider errors |
| `onFailure` handler | Alert, compensate, write failed row for UI |
| Inngest dashboard | Replay, inspect steps |
| Sentry | Unexpected exceptions inside steps |

Surface job state in product UI: queued / running / failed / succeeded ([background job UX](../../research/top-background-job-ux-2026.md)).

### 8. Local dev

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
pnpm dev
```

Send test events from the Dev Server UI; do not require prod keys locally when possible.

### 9. When **not** to use steps

| Anti-pattern | Prefer |
|--------------|--------|
| One step per SQL line | One step per **external boundary** or logical unit |
| Business logic only in Inngest, none in domain services | Domain functions called **from** steps |
| Cron for everything that is really a domain event | Event-first; cron only for true schedules ([cron-jobs](./cron-jobs.md)) |

---

## Security notes

| Rule | Why |
|------|-----|
| Signing key verifies Inngest → your app | Forged events = arbitrary side effects |
| Event key only on server | Anyone with event key can trigger workflows |
| Validate event payloads (Zod) | Trust-but-verify even signed envelopes |
| Least privilege in steps | Steps often hold broad DB + API access |
| Don’t put secrets in event payloads | Logs + dashboard retention |

---

## Verify

- [ ] Prod app registered; signing key set; serve route healthy.
- [ ] Critical functions have retries + failure path.
- [ ] Events use stable names + idempotency ids where doubles hurt.
- [ ] No second job system processing the same events.
- [ ] UI shows terminal failure states for user-visible jobs.
- [ ] Local dev path documented for new engineers.

```bash
# smoke
curl -sS http://localhost:3000/api/inngest  # or Inngest introspect
# trigger test event from Dev Server
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`bullmq-workers.md`](./bullmq-workers.md) | Self-hosted Redis queue alternative |
| [`outbox-pattern.md`](./outbox-pattern.md) | Reliable emit after commit |
| [`cron-jobs.md`](./cron-jobs.md) | Schedules |
| [`email-queue.md`](./email-queue.md) | Email via jobs |
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Payment events → workflows |

---

## Decision block template

```text
Decision: Multi-step / serverless jobs = Inngest (single job SSOT)
Rejected: dual BullMQ+Inngest; setTimeout workflows; step-per-query chat
Idempotency: event ids + idempotent step side effects
```
