# Transactional outbox — publish after commit without dual writes

**Purpose:** Guarantee that **domain events** (queue jobs, webhooks, search index updates) are **not lost** when “write DB then publish” fails between steps — using a **transactional outbox** table + relay.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-message-brokers-2026.md`](../../research/top-message-brokers-2026.md) · [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Atomic **business row + outbox row** in one DB transaction | Exactly-once end-to-end without consumer idempotency |
| Relay publishes to BullMQ / Inngest / HTTP with retries | Dual-write “hope both succeed” |
| At-least-once to consumers | Two-phase commit across Redis and Postgres |
| Simple polling or LISTEN/NOTIFY first | Full CDC/Debezium on day one (optional later) |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| “User created” must email **and** stay consistent with DB | **Outbox** ⭐ |
| Checkout commits order + must enqueue fulfillment | **Outbox** ⭐ |
| Best-effort analytics event | Direct send OK (or outbox if you care) |
| Single process, no multi-instance, toy app | Maybe skip — accept risk **consciously** |
| Already on Debezium/CDC platform | CDC → bus can replace polling outbox |

**Do not use:** outbox as a general job queue payload store for multi-MB blobs; store **pointers** (ids) and let consumers load state.

---

## Prerequisites

- Postgres (or other ACID RDBMS) as system of record.
- A consumer path: BullMQ, Inngest, webhook sender, Meilisearch indexer.
- Relay process (can be the API worker, cron, or dedicated).
- Consumer **idempotency** (outbox is at-least-once).

---

## Architecture sketch

```text
┌─────────────────────────────────────────┐
│  BEGIN                                  │
│    INSERT order ...                     │
│    INSERT outbox (type, payload, id)    │
│  COMMIT                                 │
└──────────────────┬──────────────────────┘
                   │
                   ▼
            Outbox relay (poll / NOTIFY)
                   │
                   ▼
         BullMQ / Inngest / HTTP
                   │
                   ▼
         Mark outbox published / delete
```

```text
Failure modes solved:
  DB ok, Redis down  → outbox still holds event; relay retries
  Crash after publish before mark → consumer idempotency handles duplicate
```

---

## Step-by-step

### 1. Schema

```sql
-- sketch
CREATE TABLE outbox (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aggregate_type  TEXT NOT NULL,          -- 'order', 'user'
  aggregate_id    TEXT NOT NULL,
  event_type      TEXT NOT NULL,          -- 'order.placed'
  payload         JSONB NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at    TIMESTAMPTZ,
  attempts        INT NOT NULL DEFAULT 0,
  last_error      TEXT
);

CREATE INDEX outbox_unpublished_idx
  ON outbox (created_at)
  WHERE published_at IS NULL;
```

Optional: `idempotency_key TEXT UNIQUE` for dedupe at insert time.

### 2. Write path (same transaction)

```ts
// sketch — Prisma-ish / SQL
await db.$transaction(async (tx) => {
  const order = await tx.order.create({ data: orderInput });

  await tx.outbox.create({
    data: {
      aggregateType: "order",
      aggregateId: order.id,
      eventType: "order.placed",
      payload: {
        orderId: order.id,
        customerId: order.customerId,
        totalCents: order.totalCents,
      },
    },
  });

  return order;
});
// Do NOT enqueue BullMQ here as the only path
```

### 3. Relay (poller)

```ts
// sketch — run every 1s or via LISTEN/NOTIFY
async function publishBatch(limit = 50) {
  const rows = await db.$queryRaw`
    SELECT * FROM outbox
    WHERE published_at IS NULL
    ORDER BY created_at
    LIMIT ${limit}
    FOR UPDATE SKIP LOCKED
  `;

  for (const row of rows) {
    try {
      await emailQueue.add(
        "order.placed",
        row.payload,
        { jobId: `outbox:${row.id}` },
      );
      await db.outbox.update({
        where: { id: row.id },
        data: { publishedAt: new Date() },
      });
    } catch (err) {
      await db.outbox.update({
        where: { id: row.id },
        data: {
          attempts: { increment: 1 },
          lastError: String(err),
        },
      });
    }
  }
}
```

`FOR UPDATE SKIP LOCKED` allows multiple relays without double-claim races.

### 4. Optional LISTEN/NOTIFY

```sql
-- after insert trigger or app NOTIFY
NOTIFY outbox_channel, 'wake';
```

```ts
// sketch — wake poller immediately; still poll as backup
```

Never rely on NOTIFY alone (messages can be missed on reconnect).

### 5. Retention

| Strategy | When |
|----------|------|
| Soft `published_at` + nightly delete > N days | Audit-ish trail |
| Delete on publish | Minimal table |
| Move to `outbox_archive` | Compliance |

### 6. CDC upgrade path

When volume or multi-table events demand it: Debezium / logical replication → Kafka/NATS → consumers. Outbox remains valid; CDC is an evolution, not a day-one requirement for most SaaS.

### 7. Consumer contract

```text
Consumers MUST:
  - treat delivery as at-least-once
  - key side effects on event id / outbox id / business id
```

Pair with [webhook-sender](./webhook-sender.md), [meilisearch-index-pipeline](./meilisearch-index-pipeline.md), [email-queue](./email-queue.md).

---

## Failure modes checklist

| Failure | Outcome with outbox |
|---------|---------------------|
| Crash after COMMIT before publish | Relay publishes later |
| Publish succeeds, mark fails | Duplicate publish; consumer idempotent |
| Poison payload | attempts↑; alert; manual fix |
| Relay down for 1h | backlog drains when restored |

---

## Security notes

| Rule | Why |
|------|-----|
| Payload = business ids + minimal fields | PII sprawl in a high-churn table |
| Restrict who can insert arbitrary `event_type` | Forged domain events |
| Relay credentials = same trust as workers | Full publish power |
| Redact `last_error` if it may contain tokens | Logs/DB dumps |

---

## Verify

- [ ] Business write + outbox insert share one transaction.
- [ ] No critical path relies on “DB then queue.add” alone.
- [ ] Relay uses `SKIP LOCKED` or equivalent.
- [ ] Consumers idempotent under double delivery.
- [ ] Metrics: unpublished age, attempts, error rate.
- [ ] Run chaos: kill Redis mid-request; confirm recovery after Redis up.

```bash
# manual drill
# 1) create order with Redis stopped
# 2) confirm outbox row unpublished
# 3) start Redis + relay
# 4) confirm job processed + published_at set
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`bullmq-workers.md`](./bullmq-workers.md) | Common publish target |
| [`inngest-workflows.md`](./inngest-workflows.md) | Managed publish target |
| [`webhook-sender.md`](./webhook-sender.md) | Outbound after domain events |
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Inbound ledger is cousin pattern |
| [`meilisearch-index-pipeline.md`](./meilisearch-index-pipeline.md) | Index updates from outbox |

---

## Decision block template

```text
Decision: Critical domain side-effects after write = transactional outbox + relay
Rejected: dual-write DB+queue without recovery; NOTIFY-only without poll backup
Consumers: at-least-once + idempotent
```
