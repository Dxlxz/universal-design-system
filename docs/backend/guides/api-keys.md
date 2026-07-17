# API keys

**Purpose:** Issue and verify **API keys** for partners, CLI, and automation — separate from browser cookie sessions.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) · [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`auth-server-sessions.md`](./auth-server-sessions.md) · [`rbac-server.md`](./rbac-server.md) · [`cors-cookies-csrf.md`](./cors-cookies-csrf.md) · [`error-handling-api.md`](./error-handling-api.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Opaque keys, **hashed at rest** | Putting long-lived secrets in frontend bundles |
| Scoped keys (tenant + permissions) | One god key for all customers |
| Rotate / revoke without downtime | Logging raw keys |
| Distinct from session cookies | Using cookies for server-to-server |

---

## Defaults

| Decision | Default |
|----------|---------|
| Transport | `Authorization: Bearer <key>` or `X-API-Key` ⭐ pick one |
| Storage | SHA-256 (or HMAC) **hash** only |
| Prefix | Public prefix for ID + UX (`uds_live_…` / `sk_…`) |
| Show raw key | **Once** at creation |
| Rate limit | Per key + per tenant ⭐ |

---

## Hard rules

1. **Never store raw API keys** in the database.
2. **Never** put API keys in SPA source or public repos.
3. **Scope** every key to a tenant (and optional permissions).
4. **Revocation is immediate** (row flag / delete).
5. Browser product auth stays on **sessions** — [`auth-server-sessions.md`](./auth-server-sessions.md).

---

## Key format

```text
uds_live_<prefixId>_<secret>
         └─ lookup ─┘ └─ random 32+ bytes ─┘
```

- **prefixId**: 8+ chars, stored plaintext for lookup
- **secret**: high entropy; only hash stored
- Env: `uds_test_` vs `uds_live_` to prevent prod mixups

```ts
// modules/api-keys/token.ts
import { createHash, randomBytes } from "node:crypto";

export function generateApiKey(env: "live" | "test" = "live") {
  const prefixId = randomBytes(9).toString("base64url"); // ~12 chars
  const secret = randomBytes(32).toString("base64url");
  const token = `uds_${env}_${prefixId}_${secret}`;
  return {
    token,
    prefixId,
    tokenHash: hashApiKey(token),
    displayLast4: secret.slice(-4),
  };
}

export function hashApiKey(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function parsePrefixId(token: string): string | null {
  const parts = token.split("_");
  // uds, live, prefixId, secret
  if (parts.length < 4 || parts[0] !== "uds") return null;
  return parts[2] ?? null;
}
```

Optional: store `HMAC(key, serverPepper)` instead of bare SHA-256 for extra defense if DB leaks.

---

## Step-by-step

### 1. Schema

```ts
export const apiKeys = pgTable("api_keys", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  name: text("name").notNull(),
  prefixId: text("prefix_id").notNull().unique(),
  tokenHash: text("token_hash").notNull().unique(),
  lastFour: text("last_four").notNull(),
  scopes: text("scopes").array().notNull().default([]), // or jsonb
  createdBy: uuid("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});
```

### 2. Create (session auth + RBAC)

```ts
export async function createApiKey(
  db: Db,
  ctx: AuthContext,
  input: { name: string; scopes: Permission[] },
) {
  requirePermission(ctx.role, "member:invite"); // or api_key:manage
  const gen = generateApiKey(env.NODE_ENV === "production" ? "live" : "test");

  const [row] = await db
    .insert(apiKeys)
    .values({
      tenantId: ctx.tenantId,
      name: input.name,
      prefixId: gen.prefixId,
      tokenHash: gen.tokenHash,
      lastFour: gen.displayLast4,
      scopes: input.scopes,
      createdBy: ctx.userId,
    })
    .returning();

  // return raw token ONCE
  return { key: row, token: gen.token };
}
```

### 3. Verify middleware

```ts
export async function authenticateApiKey(db: Db, header: string | undefined) {
  if (!header) return null;
  const token = header.startsWith("Bearer ") ? header.slice(7) : header;
  const prefixId = parsePrefixId(token);
  if (!prefixId) throw Errors.unauthorized("Invalid API key");

  const row = await db.query.apiKeys.findFirst({
    where: eq(apiKeys.prefixId, prefixId),
  });
  if (!row || row.revokedAt) throw Errors.unauthorized("Invalid API key");
  if (row.expiresAt && row.expiresAt < new Date()) {
    throw Errors.unauthorized("API key expired");
  }
  if (row.tokenHash !== hashApiKey(token)) {
    throw Errors.unauthorized("Invalid API key");
  }

  // fire-and-forget lastUsedAt update (or batch)
  void db.update(apiKeys).set({ lastUsedAt: new Date() }).where(eq(apiKeys.id, row.id));

  return {
    kind: "apiKey" as const,
    keyId: row.id,
    tenantId: row.tenantId,
    scopes: row.scopes as Permission[],
  };
}
```

```ts
// Hono
app.use("/v1/*", async (c, next) => {
  const sessionUser = c.get("user");
  if (sessionUser) return next();

  const auth = c.req.header("authorization");
  const keyCtx = await authenticateApiKey(db, auth);
  if (keyCtx) {
    c.set("authz", {
      userId: `api_key:${keyCtx.keyId}`,
      tenantId: keyCtx.tenantId,
      role: "member", // or derive from scopes only
      scopes: keyCtx.scopes,
      via: "api_key",
    });
  }
  await next();
});
```

Prefer **scopes on the key** over mapping to a full user role when possible.

### 4. Scope checks

```ts
export function requireScope(scopes: string[], needed: Permission) {
  if (!scopes.includes(needed) && !scopes.includes("*")) {
    throw Errors.forbidden("API key missing scope");
  }
}
```

### 5. Revoke / rotate

```ts
export async function revokeApiKey(db: Db, ctx: AuthContext, keyId: string) {
  requirePermission(ctx.role, "api_key:manage");
  await db
    .update(apiKeys)
    .set({ revokedAt: new Date() })
    .where(and(eq(apiKeys.id, keyId), eq(apiKeys.tenantId, ctx.tenantId)));
}
```

**Rotate** = create new + revoke old (grace period optional with two keys).

### 6. Rate limiting

Key by `apiKeyId` / `tenantId`:

```ts
// sketch
await rateLimit({ key: `api:${keyId}`, limit: 1000, window: "1m" });
```

See [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md). Return `429` + `Retry-After`.

### 7. CORS

API-key browser calls from random origins are usually **undesired**. Prefer server-side use. If browser must call, tight origin allowlist — [`cors-cookies-csrf.md`](./cors-cookies-csrf.md).

### 8. List keys UI data

Return metadata only:

```json
{
  "id": "...",
  "name": "CI",
  "prefixId": "xY9...",
  "lastFour": "ab12",
  "scopes": ["project:read"],
  "createdAt": "...",
  "lastUsedAt": "...",
  "revokedAt": null
}
```

Never re-show full token.

---

## OAuth / partner alternatives

| Need | Prefer |
|------|--------|
| Simple automation | API keys ⭐ |
| User-delegated third-party apps | OAuth2 / OIDC |
| Enterprise SSO users | Not API keys — SAML/OIDC |
| Public open data | None or publishable keys with strict limits |

---

## Verify checklist

- [ ] Raw key returned only once on create
- [ ] DB has hash + prefix; no plaintext column
- [ ] Revoked keys fail immediately
- [ ] Scopes enforced on routes
- [ ] Tenant isolation on key rows
- [ ] Rate limit per key
- [ ] Audit: create/revoke events
- [ ] Docs warn against frontend embedding
- [ ] Test keys clearly namespaced (`uds_test_`)

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Leak response** | Same 401 for unknown prefix vs bad secret (after constant work if feasible) |
| **GitHub scanning** | Use distinctive prefix (`uds_live_`) for secret scanning |
| **Pepper** | Server-side pepper in env for HMAC hashes |
| **IP allowlists** | Optional enterprise control on keys |
| **Principle of least scope** | Default read-only scopes |
| **Expiry** | Optional TTL for contractor keys |

---

## Related

- Sessions: [`auth-server-sessions.md`](./auth-server-sessions.md)
- RBAC: [`rbac-server.md`](./rbac-server.md)
- Errors: [`error-handling-api.md`](./error-handling-api.md)
- Audit research: [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md)
