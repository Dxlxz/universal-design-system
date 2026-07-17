# Idempotency-Key store

**Purpose:** Implement **`Idempotency-Key`** for creates and payments — durable store (Redis or Postgres), TTL, response replay, and conflict detection — so client retries don’t double-charge or double-provision.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`../research/api-design-2026.md`](../research/api-design-2026.md) · [`../research/error-taxonomy-2026.md`](../research/error-taxonomy-2026.md) · [`../research/jobs-events-2026.md`](../research/jobs-events-2026.md) · [`../../research/top-payments-2026.md`](../../research/top-payments-2026.md) · [`../../research/top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`../../research/top-api-2026.md`](../../research/top-api-2026.md)  
**Guides:** [`api-design-playbook.md`](./api-design-playbook.md) · [`openapi-public-api.md`](./openapi-public-api.md) · [`transactions-consistency.md`](./transactions-consistency.md) · [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) · [`webhook-receiver.md`](./webhook-receiver.md) · [`error-handling-api.md`](./error-handling-api.md) · [`rate-limit-redis.md`](./rate-limit-redis.md)  
**UI pair:** [`../../guides/async-states-empty-error.md`](../../guides/async-states-empty-error.md) · billing [`../../guides/billing-stripe-shell.md`](../../guides/billing-stripe-shell.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Same key + same payload → **same outcome** (replay status + body) | Exactly-once across every distributed system without consumer design |
| Same key + **different** payload → **409** stable code | Server-generated keys for client retries |
| Works for **payments / invites / provisions** | Idempotency on pure GET |
| TTL’d records (24–72h typical) | Infinite storage of every POST forever |

---

## When to use

| Situation | Idempotency |
|-----------|-------------|
| Charge, subscribe, capture payment | **Required** ⭐ |
| Create with email / provision side effect | **Required** ⭐ |
| Webhook handler | **Required** via provider `event.id` ([`webhook-receiver.md`](./webhook-receiver.md)) |
| PUT full replace already natural | Key optional but still helps mid-flight retries |
| GET / safe reads | N/A |

**Do not use:** “generate key on server and return it” as the only mechanism — **clients must own the key across retries**. Don’t treat `request-id` as an idempotency key (different job — correlation).

---

## Prerequisites

- Stable error envelope with codes ([`error-handling-api.md`](./error-handling-api.md)).
- Redis **or** Postgres (or both: Redis fast path + PG durability — pick one SSOT for v1).
- Request body hashing (canonical JSON or raw body hash).
- Clear scope: **identity (tenant/user/api-key) + route + key**.

---

## Contract

| Piece | Rule |
|-------|------|
| Header | `Idempotency-Key: <client-unique>` (8–128 chars; UUID/ULID fine) |
| Scope | `hash(tenantId \| userId \| apiKeyId \| method \| path \| key)` |
| Same key + same body fingerprint | Replay **stored status + response body** |
| Same key + different body fingerprint | **`409`** `idempotency.key_reuse_mismatch` |
| In-flight concurrent same key | Second waits **or** `409`/`425` — pick one; document |
| TTL | **24h–72h** ⭐ (payments often 24–48h) |
| Missing key on money path | **400** `idempotency.key_required` (recommended for charges) |

```text
Client timeout → retry with SAME Idempotency-Key + SAME body
  → server returns original 201/200 even if first request already committed
```

Research: [`../research/api-design-2026.md`](../research/api-design-2026.md) § Idempotency keys.

---

## Architecture sketch

```text
POST /v1/charges
  Idempotency-Key: ck_…
        │
        ▼
  Lookup store by scope+key
        │
        ├─ completed → replay response
        ├─ in_progress → wait / conflict
        ├─ mismatch fingerprint → 409
        └─ miss → begin record (in_progress)
                    │
                    ▼
              business txn + side effects (careful)
                    │
                    ▼
              store response snapshot → completed
                    │
                    ▼
              return response
```

---

## Store design

### Option A — Postgres ⭐ (durable, multi-instance)

```sql
CREATE TABLE idempotency_keys (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope_hash      TEXT NOT NULL,           -- tenant+route+actor
  key             TEXT NOT NULL,
  request_hash    TEXT NOT NULL,           -- body fingerprint
  status          TEXT NOT NULL,           -- in_progress | completed | failed
  response_status INT,
  response_body   JSONB,
  response_headers JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at      TIMESTAMPTZ NOT NULL,
  UNIQUE (scope_hash, key)
);

CREATE INDEX idempotency_keys_expires_idx ON idempotency_keys (expires_at);
```

- Use **`INSERT … ON CONFLICT`** to win the first writer.
- Periodic delete where `expires_at < now()`.

### Option B — Redis (fast, TTL native)

```text
key = idem:{scope_hash}:{idempotencyKey}
value = JSON { requestHash, status, responseStatus, responseBody }
TTL = 86400–259200
SET NX for first claim
```

| Redis | Postgres |
|-------|----------|
| Great TTL + speed | Great durability + transactional pairing with business row |
| Restart/flush risk | Heavier writes |
| Fine for many SaaS APIs with AOF/managed Redis | ⭐ Payments if you want key in same DB as ledger |

**v1 recommendation:** Postgres for **money**; Redis OK for lower-stakes creates if Redis is already durable/HA. Don’t dual-write two SSOTs without a plan.

---

## Step-by-step

### 1. Fingerprint the request

```ts
import { createHash } from "node:crypto";

export function requestHash(body: unknown): string {
  // Prefer raw body string if available; else stable JSON stringify
  const canonical = JSON.stringify(body, Object.keys(body as object).sort());
  return createHash("sha256").update(canonical).digest("hex");
}

export function scopeHash(parts: {
  tenantId: string;
  actorId: string;
  method: string;
  path: string; // normalized route pattern, not raw id variance if you intentionally share keys
}): string {
  return createHash("sha256")
    .update([parts.tenantId, parts.actorId, parts.method, parts.path].join("|"))
    .digest("hex");
}
```

Use the **route pattern** (`/v1/projects`) not path params if keys are per-collection create; document scope.

### 2. Middleware / helper

```ts
// sketch
type IdemRecord = {
  requestHash: string;
  status: "in_progress" | "completed" | "failed";
  responseStatus?: number;
  responseBody?: unknown;
};

export async function withIdempotency<T>(opts: {
  store: IdemStore;
  key: string | undefined;
  required: boolean;
  scope: { tenantId: string; actorId: string; method: string; path: string };
  body: unknown;
  handler: () => Promise<{ status: number; body: T }>;
}): Promise<{ status: number; body: T }> {
  if (!opts.key) {
    if (opts.required) {
      throw Errors.badRequest("idempotency.key_required", "Idempotency-Key header required");
    }
    return opts.handler();
  }

  const scope = scopeHash(opts.scope);
  const hash = requestHash(opts.body);
  const existing = await opts.store.get(scope, opts.key);

  if (existing) {
    if (existing.requestHash !== hash) {
      throw Errors.conflict(
        "idempotency.key_reuse_mismatch",
        "Idempotency-Key already used with a different request body",
      );
    }
    if (existing.status === "completed" && existing.responseStatus != null) {
      return { status: existing.responseStatus, body: existing.responseBody as T };
    }
    if (existing.status === "in_progress") {
      // simple approach: conflict; better: short poll/wait
      throw Errors.conflict("idempotency.in_progress", "Request with this key is still processing");
    }
  }

  const claimed = await opts.store.claim(scope, opts.key, hash, ttlHours(24));
  if (!claimed.ok) {
    // concurrent claim — re-read and replay or conflict
    return withIdempotency(opts); // or explicit branch
  }

  try {
    const result = await opts.handler();
    await opts.store.complete(scope, opts.key, result.status, result.body);
    return result;
  } catch (e) {
    await opts.store.fail(scope, opts.key); // allow retry with same key after fail — product choice
    throw e;
  }
}
```

**Failed requests:** Either leave `failed` and allow retry with same key, or store the error response as completed. **Payments:** usually allow retry after hard fail; never double-apply success.

### 3. Wire a payment create

```ts
// sketch — POST /v1/checkout-sessions
app.post("/v1/checkout-sessions", async (c) => {
  const body = createCheckoutSchema.parse(await c.req.json());
  const key = c.req.header("idempotency-key");

  const result = await withIdempotency({
    store,
    key,
    required: true,
    scope: {
      tenantId: c.get("tenantId"),
      actorId: c.get("userId"),
      method: "POST",
      path: "/v1/checkout-sessions",
    },
    body,
    handler: async () => {
      const session = await createCheckoutSession(c.get("tenantId"), body);
      return { status: 201, body: session };
    },
  });

  return c.json(result.body, result.status as 201);
});
```

Also pass the **same key** (or Stripe’s idempotency key) into Stripe API calls so processor + your DB agree. See [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) — webhooks still need **event id** ledger; this header covers **your** POST surface.

### 4. Postgres claim (race-safe)

```sql
-- sketch
INSERT INTO idempotency_keys (scope_hash, key, request_hash, status, expires_at)
VALUES ($1, $2, $3, 'in_progress', now() + interval '24 hours')
ON CONFLICT (scope_hash, key) DO NOTHING
RETURNING *;
```

If `RETURNING` empty → row exists → load and branch (replay / mismatch / in progress).

### 5. Redis claim

```ts
// sketch
const redisKey = `idem:${scope}:${key}`;
const ok = await redis.set(
  redisKey,
  JSON.stringify({ requestHash: hash, status: "in_progress" }),
  "EX",
  86_400,
  "NX",
);
// if not ok → GET and branch
```

### 6. What to store in the snapshot

| Store | Skip |
|-------|------|
| HTTP status | `Set-Cookie` with new secrets if not intentional |
| JSON body returned to client | Huge binary blobs |
| Stable resource ids | Per-request debug headers only |

Replay must not re-run **emails / charges** — only return the first outcome.

### 7. Natural uniqueness as belt-and-suspenders

```sql
-- business uniqueness still matters
CREATE UNIQUE INDEX charges_tenant_idem_idx
  ON charges (tenant_id, idempotency_key);
```

Idempotency **middleware** + **DB unique** + **provider idempotency** is defense in depth for money.

### 8. OpenAPI documentation

Document header on money/create routes — [`openapi-public-api.md`](./openapi-public-api.md):

```yaml
# sketch
parameters:
  - in: header
    name: Idempotency-Key
    required: true
    schema: { type: string, minLength: 8, maxLength: 128 }
```

---

## Concurrency patterns

| Pattern | Pros | Cons |
|---------|------|------|
| **Second request 409 in_progress** | Simple | Client must retry later |
| **Wait/poll store until completed** | Better UX under double-submit | Need timeout; holds worker |
| **Advisory lock / row lock** | Serializes handlers | Longer critical section |

⭐ Default: claim row → process → complete; concurrent → `idempotency.in_progress` or short wait (1–5s) then replay.

---

## Error codes (stable)

| Code | HTTP | When |
|------|------|------|
| `idempotency.key_required` | 400 | Money path, header missing |
| `idempotency.key_reuse_mismatch` | 409 | Same key, different body |
| `idempotency.in_progress` | 409 | Concurrent first flight |
| `idempotency.key_invalid` | 400 | Empty / too long / bad charset |

Map in [`error-handling-api.md`](./error-handling-api.md) · taxonomy [`../research/error-taxonomy-2026.md`](../research/error-taxonomy-2026.md).

---

## Hard rules

1. **Client owns the key** across retries.  
2. **Scope includes actor/tenant** — not a global bare string alone.  
3. **Fingerprint the body** — prevent key reuse for different charges.  
4. **Replay doesn’t re-execute side effects.**  
5. **TTL + cleanup** — table doesn’t grow unbounded.  
6. **Payments: required key + processor idempotency + webhook ledger.**  
7. **Not a substitute for authz.**

---

## Verify

- [ ] Two identical POSTs with same key → one side effect, same response body/ids.
- [ ] Same key, different body → **409** `idempotency.key_reuse_mismatch`.
- [ ] Missing key on charge → **400**.
- [ ] Concurrent double-submit doesn’t create two rows (unique + claim).
- [ ] After TTL expiry, key can be reused (or document longer retention for disputes).
- [ ] Stripe/provider calls also pass an idempotency key.

```bash
# sketch
curl -H "Idempotency-Key: t1" -d @body.json …  # 201
curl -H "Idempotency-Key: t1" -d @body.json …  # 201 same id
curl -H "Idempotency-Key: t1" -d @other.json … # 409
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`api-design-playbook.md`](./api-design-playbook.md) | When keys are mandatory |
| [`openapi-public-api.md`](./openapi-public-api.md) | Document header on `/v1` |
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Event ledger ≠ this header |
| [`transactions-consistency.md`](./transactions-consistency.md) | Short txns + external IO |
| [`webhook-receiver.md`](./webhook-receiver.md) | Provider event id idempotency |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Redis ops patterns |
| [`billing-entitlements-state.md`](./billing-entitlements-state.md) | Entitlement transitions |

---

## Decision block template

```text
Decision: Idempotency-Key required on payment/create-with-side-effects
Store: Postgres idempotency_keys (TTL 24h) — or Redis SET NX for non-money
Scope: tenant + actor + method + route + key; body sha256 fingerprint
Replay: stored status + JSON body; mismatch → 409 idempotency.key_reuse_mismatch
Not chosen: server-only keys, request-id as idempotency, re-running handler on replay
```
