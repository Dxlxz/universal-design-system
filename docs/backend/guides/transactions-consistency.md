# Transactions and consistency

**Purpose:** Use **Postgres transactions** correctly — unit of work, isolation, retries on conflict, and when *not* to hold a transaction open.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-message-brokers-2026.md`](../../research/top-message-brokers-2026.md) · [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`top-payments-2026.md`](../../research/top-payments-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) · [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) · [`migrations-zero-downtime.md`](./migrations-zero-downtime.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Multi-row writes atomic when business requires | Wrapping every read in a transaction |
| Clear isolation expectations | Distributed sagas for every form submit |
| Idempotent external side effects | HTTP call inside open DB transaction as habit |
| Map serialization failures to retries | Silent data corruption |

---

## Hard rules

1. **Transaction = one business unit of work** (not “the whole HTTP request forever”).
2. **No network I/O** (Stripe, email, S3) **inside** a DB transaction unless you accept holding locks.
3. **Keep transactions short** — compute first, write second.
4. **Idempotency keys** for payments, webhooks, and double-submit.
5. **Cache invalidation / queue publish** after commit (or outbox pattern).

---

## Isolation (practical)

| Level | Use |
|-------|-----|
| **Read Committed** (PG default) | Most app traffic ⭐ |
| **Repeatable Read** | Rare; understand anomalies |
| **Serializable** | Money-ish invariants when needed + retry |

Postgres default is enough for many apps if you enforce constraints (unique, FK) and careful updates.

---

## Step-by-step

### 1. Drizzle transaction

```ts
import type { Db } from "../db/client.js";

export async function transferQty(
  db: Db,
  input: { fromId: string; toId: string; qty: number; tenantId: string },
) {
  return db.transaction(async (tx) => {
    const [from] = await tx
      .select()
      .from(items)
      .where(and(eq(items.id, input.fromId), eq(items.tenantId, input.tenantId)))
      .for("update");

    const [to] = await tx
      .select()
      .from(items)
      .where(and(eq(items.id, input.toId), eq(items.tenantId, input.tenantId)))
      .for("update");

    if (!from || !to) throw Errors.notFound();
    if (from.qty < input.qty) throw Errors.validation("Insufficient qty");

    await tx
      .update(items)
      .set({ qty: from.qty - input.qty })
      .where(eq(items.id, from.id));
    await tx
      .update(items)
      .set({ qty: to.qty + input.qty })
      .where(eq(items.id, to.id));
  });
}
```

`FOR UPDATE` prevents lost updates under concurrency for those rows.

### 2. Prisma transaction

```ts
await prisma.$transaction(async (tx) => {
  const from = await tx.item.findFirst({
    where: { id: fromId, tenantId },
  });
  // ...
  await tx.item.update({ where: { id: fromId }, data: { qty: from.qty - qty } });
  await tx.item.update({ where: { id: toId }, data: { qty: to.qty + qty } });
});
```

For strict row locks in Prisma, use `$queryRaw` `SELECT ... FOR UPDATE` or atomic SQL:

```ts
await prisma.$executeRaw`
  UPDATE items SET qty = qty - ${qty}
  WHERE id = ${fromId}::uuid AND tenant_id = ${tenantId}::uuid AND qty >= ${qty}
`;
// check rows affected === 1
```

### 3. Optimistic concurrency (version column)

```ts
// schema: version int not null default 0
const result = await db
  .update(documents)
  .set({
    body: input.body,
    version: row.version + 1,
    updatedAt: new Date(),
  })
  .where(and(eq(documents.id, row.id), eq(documents.version, row.version)))
  .returning();

if (result.length === 0) throw Errors.conflict("Document was modified", { code: "VERSION_CONFLICT" });
```

UI: reload + merge message.

### 4. Unique constraints as correctness

Prefer DB unique over check-then-insert:

```ts
try {
  await db.insert(items).values({ tenantId, name });
} catch (e) {
  if (isUniqueViolation(e)) throw Errors.conflict("Name taken");
  throw e;
}
```

### 5. Side effects: after commit

```ts
// BAD
await db.transaction(async (tx) => {
  await tx.insert(orders).values(...);
  await stripe.charges.create(...); // holds txn; partial failure hell
});

// GOOD
const order = await db.transaction(async (tx) => {
  return tx.insert(orders).values({ status: "pending", ... }).returning();
});
await stripe.charges.create({ idempotencyKey: order.id, ... });
await db.update(orders).set({ status: "paid" }).where(eq(orders.id, order.id));
```

For “DB + message must both happen,” use **transactional outbox**:

```text
txn:
  write business row
  write outbox row (payload)
commit
worker:
  publish outbox → mark sent
```

### 6. Idempotency keys

```ts
// table idempotency_keys (key pk, response jsonb, created_at)
export async function withIdempotency<T>(
  db: Db,
  key: string,
  handler: () => Promise<T>,
): Promise<T> {
  const existing = await getIdempotent(db, key);
  if (existing) return existing as T;

  const result = await handler();
  await saveIdempotent(db, key, result);
  return result;
}
```

Require `Idempotency-Key` header on POST payments / invites.

### 7. Serialization failure retry

```ts
async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!isRetryableTxError(e) || i === attempts - 1) throw e;
      await sleep(25 * (i + 1));
    }
  }
  throw last;
}

function isRetryableTxError(e: unknown): boolean {
  const code = (e as { code?: string })?.code;
  return code === "40001" || code === "40P01"; // serialization / deadlock
}
```

### 8. Read-your-writes

After write in the same request, read from primary (default). Don’t send the next read to a lagging replica without sticky sessions.

### 9. Multi-tenant

Always include `tenant_id` predicates **inside** the transaction. RLS session vars must be set on the **same connection** as the txn — [`rls-postgres.md`](./rls-postgres.md).

---

## When you don’t need a transaction

| Case | Why |
|------|-----|
| Single-row insert | Already atomic |
| Independent audit log best-effort | Don’t fail user for log write — or use outbox |
| Long report generation | Snapshot isolation / temp tables / batch jobs |

---

## Verify checklist

- [ ] Multi-row invariants covered by txn or single SQL statement
- [ ] No external HTTP inside open transactions (or explicitly accepted + short)
- [ ] Unique / FK constraints exist for race-critical fields
- [ ] Version or `FOR UPDATE` on contested rows
- [ ] Idempotency on payment-like POSTs
- [ ] Outbox or post-commit for queue events
- [ ] Deadlock/serialization errors retried or mapped to 409
- [ ] Tests with concurrent requests for the critical path — [`testcontainers-api.md`](./testcontainers-api.md)

---

## Security notes

| Topic | Practice |
|-------|----------|
| **TOCTOU** | Check permission inside same txn as write when needed |
| **Partial updates** | Don’t leave half-applied admin actions on error |
| **Tenant** | Never update by `id` alone in multi-tenant DB |
| **Logs** | Don’t log full card / secret payloads on retry |

---

## Related

- Error mapping: [`error-handling-api.md`](./error-handling-api.md)
- Webhooks research: [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md)
- Queues: [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md)
