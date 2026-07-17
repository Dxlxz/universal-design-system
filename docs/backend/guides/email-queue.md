# Email queue — durable transactional send path

**Purpose:** Send transactional email **via a job queue** (BullMQ or Inngest) so request paths stay fast, retries are automatic, and double-sends are controlled — sitting in front of Resend/SES.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-email-notifications-2026.md`](../../research/top-email-notifications-2026.md) · [`top-email-deliverability-2026.md`](../../research/top-email-deliverability-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md)  
**Templates / Resend:** [`email-resend-react-email.md`](../../guides/email-resend-react-email.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Enqueue email jobs; worker renders + sends | Calling Resend with secret from the browser |
| Idempotent sends for auth/receipts | Newsletters on the same IP/stream without a plan |
| Bounce/complaint suppression hooks | Building a full ESP |
| Clear failure metrics | Fire-and-forget without retries |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Magic link, reset, invite, receipt | **Queue + Resend** ⭐ |
| High volume marketing | Separate product/stream/provider |
| Serverless without workers | Inngest step that sends ([inngest-workflows](./inngest-workflows.md)) |

**Do not use:** awaiting provider send inside every UI mutation without timeout/retry story; embedding `@uds/react` in email HTML.

---

## Prerequisites

- Provider API key server-only (`RESEND_API_KEY`).
- Verified domain (SPF/DKIM).
- Queue ([bullmq-workers](./bullmq-workers.md) or Inngest).
- React Email templates package ([email guide](../../guides/email-resend-react-email.md)).
- Optional: provider webhook for bounces ([webhook-receiver](./webhook-receiver.md)).

---

## Architecture sketch

```text
Domain event / tRPC mutation
  → (outbox optional)
  → email queue job { to, template, props, idempotencyKey }
  → worker: render html+text → Resend
  → store provider message id
  → bounce webhook → suppress list
```

---

## Step-by-step

### 1. Job payload

```ts
type EmailJob = {
  to: string;
  template: "magic-link" | "password-reset" | "invite" | "receipt";
  props: Record<string, unknown>;
  idempotencyKey: string;
  orgId?: string;
};
```

Never put raw password or long-lived tokens that shouldn’t be logged — pass **ids** and load secrets at send time when possible.

### 2. Enqueue API

```ts
await emailQueue.add(
  "send",
  {
    to: user.email,
    template: "password-reset",
    props: { tokenId },
    idempotencyKey: `password-reset:${tokenId}`,
  },
  { jobId: `password-reset:${tokenId}` },
);
```

### 3. Worker send

```ts
// sketch
async function processEmail(job: EmailJob) {
  if (await alreadySent(job.idempotencyKey)) return;

  if (await isSuppressed(job.to)) {
    await recordSkipped(job, "suppressed");
    return;
  }

  const token = await loadToken(job.props.tokenId); // fresh URL
  const { html, text } = await renderTemplate(job.template, {
    ...job.props,
    url: token.url,
  });

  const result = await resend.emails.send({
    from: "Product <noreply@yourdomain.com>",
    to: job.to,
    subject: subjectFor(job.template),
    html,
    text,
    headers: {
      "X-Entity-Ref-ID": job.idempotencyKey, // provider-dependent
    },
  });

  await recordSent(job.idempotencyKey, result.id);
}
```

### 4. Retries

| Error class | Action |
|-------------|--------|
| 429 / 5xx provider | Retry with backoff |
| 4xx invalid address | Fail permanently; don’t infinite retry |
| Template render bug | Fail; fix code; replay carefully |

### 5. Suppression list

```sql
CREATE TABLE email_suppressions (
  email       CITEXT PRIMARY KEY,
  reason      TEXT NOT NULL, -- bounce | complaint | manual
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

Wire provider webhooks → insert suppression ([webhook-receiver](./webhook-receiver.md)).

### 6. Rate & fairness

- Per-tenant concurrency limits if multi-tenant blasts.  
- Separate **transactional** queue priority from bulk digests.  
- Digests via [cron-jobs](./cron-jobs.md) → many child jobs.

### 7. Observability

- Metrics: enqueued, sent, failed, suppressed.  
- Trace `idempotencyKey` / message id.  
- Alert on failure rate and provider 401 (bad key).

---

## Security notes

| Rule | Why |
|------|-----|
| API key server-only | Abuse sending |
| Short-lived auth links | Forwarded mail |
| Don’t log full magic URLs at info level | Log drain leaks |
| Generic responses on “email sent” where needed | Enumeration |
| Template auto-escape user names | HTML injection |

---

## Verify

- [ ] Double enqueue with same `jobId` sends once.
- [ ] Worker restart mid-send does not double without ledger (or provider idempotency).
- [ ] Bounce webhook suppresses future sends.
- [ ] html + text both present.
- [ ] Key absent from client bundles.
- [ ] Local test send path documented.

```bash
pnpm --filter worker dev
pnpm tsx scripts/enqueue-test-email.ts
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`email-resend-react-email.md`](../../guides/email-resend-react-email.md) | Templates + Resend |
| [`bullmq-workers.md`](./bullmq-workers.md) | Queue runtime |
| [`inngest-workflows.md`](./inngest-workflows.md) | Alternative runner |
| [`outbox-pattern.md`](./outbox-pattern.md) | Emit after commit |
| [`cron-jobs.md`](./cron-jobs.md) | Digests |

---

## Decision block template

```text
Decision: Transactional email = queue job → React Email render → Resend
Rejected: browser send; in-request only without retry; marketing on transactional stream
Idempotency: jobId + sent ledger + suppressions
```
