# Saga cookbook — orchestration, choreography, compensation

**Purpose:** Coordinate **multi-step business flows** across DB, queues, and external APIs with **sagas** — choreography vs orchestration, Temporal/Inngest sketches, compensation, and **outbox** — without distributed 2PC fantasy.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`../research/jobs-events-2026.md`](../research/jobs-events-2026.md) · [`../research/architecture-patterns-2026.md`](../research/architecture-patterns-2026.md) · [`../research/data-layer-2026.md`](../research/data-layer-2026.md) · [`../research/reliability-scale-2026.md`](../research/reliability-scale-2026.md) · [`../../research/top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`../../research/top-message-brokers-2026.md`](../../research/top-message-brokers-2026.md) · [`../../research/top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md)  
**Guides:** [`outbox-pattern.md`](./outbox-pattern.md) · [`inngest-workflows.md`](./inngest-workflows.md) · [`bullmq-workers.md`](./bullmq-workers.md) · [`workflow-automation.md`](./workflow-automation.md) · [`transactions-consistency.md`](./transactions-consistency.md) · [`idempotency-store.md`](./idempotency-store.md) · [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) · [`webhook-sender.md`](./webhook-sender.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Reliable multi-step flows with **retries + compensation** | XA / 2PC across Stripe + Postgres + Redis |
| Clear pick: **local txn** vs **saga** vs **durable workflow** | Saga for every form submit |
| At-least-once handlers that are **idempotent** | Exactly-once magic without inbox/keys |
| One primary workflow product per domain | BullMQ + Inngest + Temporal for the same flow |

---

## When to use a saga

| Situation | Prefer |
|-----------|--------|
| Single DB, multi-row invariants | **Postgres transaction** ⭐ ([`transactions-consistency.md`](./transactions-consistency.md)) |
| After commit: email + search index + webhook | **Outbox** ⭐ ([`outbox-pattern.md`](./outbox-pattern.md)) — not always a full saga |
| Reserve inventory → charge card → create shipment (each can fail independently) | **Saga / durable workflow** ⭐ |
| Human wait, dunning sleeps, multi-day onboarding | **Inngest / Temporal** ⭐ |
| Cross-service writes in a mesh | Saga + idempotent APIs |

**Do not use:** saga tables for a single `UPDATE` that fits one transaction; nested `setTimeout` chains as “workflow.”

---

## Mental model

```text
Distributed “transaction” ≈
  sequence of local transactions
  + decisions on failure
  + compensating actions (or retries to success)
  + idempotency everywhere
```

| Guarantee | Reality |
|-----------|---------|
| Atomic all-or-nothing across systems | **Usually false** |
| At-least-once delivery | **Default** |
| Readable history / resume after crash | Durable workflow engine ⭐ |

---

## Choreography vs orchestration

### Choreography

Services/reactors listen to events and emit new events.

```text
OrderPlaced → (inventory) Reserved → (payments) Charged → (shipping) Shipped
     │ fail              │ fail
     ▼                   ▼
  OrderReject         ReleaseReserve → …
```

| Pros | Cons |
|------|------|
| Loose coupling | Hard to see whole flow |
| Easy to add consumers | Emergent cycles / lost events |
| Fits event-first orgs | Compensation paths scatter |

**Use when:** simple fan-out, few steps, strong observability on event types, outbox-backed events.

### Orchestration ⭐ for complex flows

A **coordinator** (workflow function) tells participants what to do next.

```text
Orchestrator:
  1. reserveInventory
  2. chargePayment
  3. createShipment
  on failure → compensate completed steps in reverse
```

| Pros | Cons |
|------|------|
| One place to read the flow | Orchestrator is a dependency |
| Explicit compensation order | Overkill for 1–2 side effects |
| Natural in Inngest/Temporal | Don’t embed huge business logic forever in glue |

**Use when:** 3+ steps, waits, branching, money, must explain flow to humans.

---

## Ranked implementation options

| # | Option | Stance |
|---|--------|--------|
| **1** | **Inngest / Trigger-class durable functions** | ⭐ SaaS multi-step without Redis ops |
| **2** | **BullMQ steps + state row** | ⭐ Already on Redis workers; simple linear flows |
| **3** | **Temporal** | ⭐ Heavy / long-running / strict workflow-as-code at scale |
| **4** | **Choreography + outbox only** | ⭐ Simple event fan-out |
| **5** | **Homegrown infinite state machine soup** | ❌ unless tiny and documented |

Pick via [`workflow-automation.md`](./workflow-automation.md) · [`inngest-workflows.md`](./inngest-workflows.md) · [`bullmq-workers.md`](./bullmq-workers.md).

---

## Architecture sketch (orchestrated order)

```text
API: create order (status=pending) + outbox OrderSubmit requested
        │
        ▼
Orchestrator (Inngest/Temporal/worker)
  step reserve  → inventory service (idempotent key)
  step charge   → Stripe (idempotency key)
  step ship     → shipper API
  step mark paid/fulfilled in DB
        │
        fail at charge
        ▼
  compensate: release reserve
  mark order failed + notify user
```

---

## Step-by-step patterns

### 1. Prefer local transaction first

```ts
// sketch — same DB: no saga
await db.transaction(async (tx) => {
  await tx.insert(orders).values(order);
  await tx.insert(orderLines).values(lines);
  await tx.insert(outbox).values({ eventType: "order.placed", payload: { orderId } });
});
// relay sends email / index — not a distributed transaction
```

### 2. Outbox as the bridge into async

Every saga trigger that must not be lost after commit should be **outbox or durable workflow event send after commit**. See [`outbox-pattern.md`](./outbox-pattern.md).

### 3. Inngest orchestration sketch

```ts
// sketch — durable steps
export const fulfillOrder = inngest.createFunction(
  { id: "fulfill-order", retries: 3 },
  { event: "app/order.placed" },
  async ({ event, step }) => {
    const { orderId } = event.data;

    const reservation = await step.run("reserve-inventory", async () => {
      return reserveInventory({ orderId, idempotencyKey: `reserve:${orderId}` });
    });

    try {
      const payment = await step.run("charge-payment", async () => {
        return chargeOrder({ orderId, idempotencyKey: `charge:${orderId}` });
      });

      await step.run("create-shipment", async () => {
        return createShipment({ orderId, paymentId: payment.id });
      });

      await step.run("mark-fulfilled", async () => {
        await markOrder(orderId, "fulfilled");
      });

      return { ok: true };
    } catch (err) {
      await step.run("compensate-release-inventory", async () => {
        await releaseInventory({
          reservationId: reservation.id,
          idempotencyKey: `release:${orderId}`,
        });
      });
      await step.run("mark-failed", async () => {
        await markOrder(orderId, "failed");
      });
      throw err;
    }
  },
);
```

Details: [`inngest-workflows.md`](./inngest-workflows.md).

### 4. Temporal sketch (same idea)

```ts
// sketch — workflow + activities
export async function fulfillOrderWorkflow(orderId: string): Promise<void> {
  const reservation = await reserveInventory(orderId);
  try {
    await chargePayment(orderId);
    await createShipment(orderId);
    await markFulfilled(orderId);
  } catch (e) {
    await releaseInventory(reservation.id);
    await markFailed(orderId);
    throw e;
  }
}
// Activities are idempotent; timeouts/retries configured on activities
```

Use Temporal when you need **long** histories, signals/queries, multi-team workflow platform. Don’t adopt it for “send welcome email.”

### 5. BullMQ linear saga (state row)

```ts
// sketch — order_saga state machine
// status: pending → reserved → charged → shipped | compensating → failed

async function processSaga(orderId: string) {
  const saga = await loadSaga(orderId);

  switch (saga.status) {
    case "pending":
      await reserve(orderId);
      await updateSaga(orderId, "reserved");
      await queue.add("saga", { orderId }, { jobId: `saga:${orderId}:charge` });
      break;
    case "reserved":
      try {
        await charge(orderId);
        await updateSaga(orderId, "charged");
      } catch {
        await release(orderId);
        await updateSaga(orderId, "failed");
      }
      break;
    // …
  }
}
```

Use **`jobId`** for idempotent enqueue; store saga status in Postgres.

### 6. Compensation catalog

| Forward action | Compensation | Notes |
|----------------|--------------|-------|
| Reserve stock | Release reserve | Idempotent release |
| Stripe PaymentIntent success | Refund | Partial refunds; ledger |
| Create external account | Suspend/delete via API | May be async |
| Send email | Rarely “unsend” | Send **after** success; or “cancel” notice |
| Grant entitlement | Revoke / expire | [`billing-entitlements-state.md`](./billing-entitlements-state.md) |

**Rules:**

1. Compensation must be **idempotent** (safe to retry).  
2. Prefer **semantic cancel** over physical delete when auditors care.  
3. If compensation fails → **alert + DLQ / manual ops** — don’t loop forever silently.  
4. Document **partial visibility** (user saw “paid” then refund).

### 7. Choreography + inbox (consumer side)

```ts
// sketch — consumer idempotency
await db.transaction(async (tx) => {
  const inserted = await tx.insert(processedEvents).values({ id: event.id }).onConflictDoNothing();
  if (!inserted) return; // already applied
  await apply(tx, event);
});
```

Outbox (producer) + inbox (consumer) ≈ reliable choreography. Research: [`../research/jobs-events-2026.md`](../research/jobs-events-2026.md).

### 8. Idempotency keys at every boundary

| Boundary | Key |
|----------|-----|
| HTTP create that starts saga | `Idempotency-Key` ([`idempotency-store.md`](./idempotency-store.md)) |
| Stripe calls | Stripe idempotency key |
| Inventory reserve | `reserve:{orderId}` |
| Queue jobs | `jobId: saga:{orderId}:{step}` |
| Webhooks | Provider event id |

### 9. User-visible state

Expose **order/job status** for the client — never spinner forever:

```text
pending → processing → fulfilled | failed | cancelled
```

UI maps via UDS async states: [`../../guides/async-states-empty-error.md`](../../guides/async-states-empty-error.md).  
Long work: `202` + operation resource per [`api-design-playbook.md`](./api-design-playbook.md).

---

## Choosing quickly

```text
One DB write unit?
  → Transaction ⭐

Commit + side effects only?
  → Outbox ⭐

Multi-step + waits + money + branch?
  → Orchestrated durable workflow (Inngest ⭐ or Temporal)
  → Compensation plan written down

Many independent reactors, simple graph?
  → Choreography + outbox/inbox
```

---

## Hard rules

1. **No network I/O inside a DB transaction** as a habit ([`transactions-consistency.md`](./transactions-consistency.md)).  
2. **Idempotent every step and compensation.**  
3. **Outbox or durable event** to start async work after commit.  
4. **One workflow system** per domain flow.  
5. **Poison → DLQ + alert**, not infinite retry.  
6. **Status fields** users/support can read.  
7. **Don’t saga what a transaction can do.**

---

## Anti-patterns

| Avoid | Prefer |
|-------|--------|
| Dual-write DB + Redis “and hope” | Outbox |
| Compensate by “delete everything” without audit | Explicit reverse actions + ledger |
| Orchestrator calling 20 services synchronously in HTTP | Async steps |
| Choreography with no event schema/version | Versioned events |
| Silent partial fulfillment | Failed state + user message + ops hook |

---

## Verify

- [ ] Crash after step 2: restart **does not** double-charge (keys + inbox).  
- [ ] Failure at step 3 runs compensation for steps 1–2 only once (idempotent).  
- [ ] Outbox/workflow event is not lost if Redis blips after commit.  
- [ ] DLQ/alert when compensation fails.  
- [ ] Support can explain order status from DB.  
- [ ] Load test doesn’t pile unbounded saga rows without TTL/archival plan.

---

## Related guides

| Guide | Role |
|-------|------|
| [`outbox-pattern.md`](./outbox-pattern.md) | Commit then publish |
| [`inngest-workflows.md`](./inngest-workflows.md) | Managed orchestration |
| [`bullmq-workers.md`](./bullmq-workers.md) | Queue workers |
| [`workflow-automation.md`](./workflow-automation.md) | Stack choice |
| [`idempotency-store.md`](./idempotency-store.md) | HTTP + side-effect keys |
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Money ledger |
| [`transactions-consistency.md`](./transactions-consistency.md) | Local ACID first |
| [`../research/jobs-events-2026.md`](../research/jobs-events-2026.md) | Jobs research |

---

## Decision block template

```text
Decision: Flow X = orchestrated saga on Inngest (or Temporal / BullMQ state)
Trigger: outbox / durable event after local commit
Steps: reserve → charge → ship; compensate reverse on fail
Idempotency: per-step keys + jobIds + provider keys
Not chosen: 2PC, dual-write without outbox, saga for single-table updates
```
