# Postgres Row Level Security (RLS)

**Purpose:** Add **defense-in-depth tenant isolation** with **Postgres RLS** so a missing `WHERE tenant_id = ?` does not become a breach-class bug.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`rbac-server.md`](./rbac-server.md) · [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) · [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) · [`transactions-consistency.md`](./transactions-consistency.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| DB enforces `tenant_id` isolation ⭐ | Replacing app RBAC entirely |
| Session variable sets tenant per request | Trusting only ORM global filters |
| Works with Drizzle/Prisma connection pooling | Cross-tenant analytics without a deliberate break-glass role |
| Tested policies | Copy-paste RLS without `FORCE` understanding |

---

## When to use

| Situation | Approach |
|-----------|----------|
| Multi-tenant SaaS on shared schema | **RLS** ⭐ default high-assurance |
| Early MVP single tenant | App filters OK; plan RLS before multi-tenant launch |
| Schema-per-tenant | Isolation via schema; RLS optional within schema |
| Superuser reports | Separate role / `BYPASSRLS` carefully |

---

## Hard rules

1. **App still scopes queries** — RLS is a seatbelt, not an excuse for sloppy SQL.
2. **Set tenant on the same connection** that runs queries (pool-safe).
3. **Table owner / superuser bypass** — know who bypasses RLS.
4. **`FORCE ROW LEVEL SECURITY`** on tables so even owners obey when intended.
5. **Never** set tenant id from unauthenticated client without membership check.

---

## Model

```text
Request → auth → membership OK → BEGIN
  SET LOCAL app.tenant_id = '<uuid>'
  SET LOCAL app.user_id = '<uuid>'   -- optional
  ... queries ...
COMMIT  -- LOCAL settings end
```

Use **`SET LOCAL`** inside a transaction so pooled connections don’t leak tenant context.

---

## Step-by-step

### 1. Tenant column everywhere

```sql
-- example
CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  name text NOT NULL,
  ...
);
CREATE INDEX ON projects (tenant_id);
```

### 2. Enable RLS + policy

```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects FORCE ROW LEVEL SECURITY;

CREATE POLICY projects_tenant_isolation ON projects
  FOR ALL
  TO app_user
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
```

| Clause | Meaning |
|--------|---------|
| `USING` | Which rows can be read/updated/deleted |
| `WITH CHECK` | Which rows can be inserted/updated to |
| `TO app_user` | Runtime role (not superuser) |

`current_setting('app.tenant_id', true)` — second arg `true` = return NULL instead of throw if missing (policy then fails closed if cast/compare carefully).

**Fail closed pattern:**

```sql
USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid)
```

If setting missing → no rows.

### 3. App role (not owner)

```sql
CREATE ROLE app_user LOGIN PASSWORD '...';
GRANT CONNECT ON DATABASE app TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
-- sequence grants as needed
```

Migrations run as **migrator** role; app uses **app_user**.

### 4. Set context (Drizzle / postgres.js)

```ts
// db/with-tenant.ts
import type { Db } from "./client.js";
import { sql } from "drizzle-orm";

export async function withTenant<T>(
  db: Db,
  tenantId: string,
  fn: (tx: Db) => Promise<T>,
  userId?: string,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('app.tenant_id', ${tenantId}, true)`);
    if (userId) {
      await tx.execute(sql`SELECT set_config('app.user_id', ${userId}, true)`);
    }
    return fn(tx as unknown as Db);
  });
}
```

`set_config(..., true)` → equivalent to `SET LOCAL`.

### 5. Prisma

```ts
await prisma.$transaction(async (tx) => {
  await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;
  return tx.project.findMany(); // still add where: { tenantId } in app code
});
```

**Pool warning:** Interactive transactions pin a connection — good for `SET LOCAL`. Avoid setting session-level (`false`) on pooled connections without reset.

### 6. Request middleware sketch

```ts
app.use("/v1/*", requireUser, async (c, next) => {
  const tenantId = await resolveTenantId(c); // membership checked
  c.set("tenantId", tenantId);
  await next();
});

// in route/service:
const data = await withTenant(db, c.get("tenantId"), async (tx) => {
  return listProjects(tx);
});
```

### 7. Policies per command (optional split)

```sql
CREATE POLICY projects_select ON projects FOR SELECT TO app_user
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);

CREATE POLICY projects_insert ON projects FOR INSERT TO app_user
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
```

Useful when insert rules differ from select (e.g. user_id = app.user_id).

### 8. Break-glass / admin

| Approach | Notes |
|----------|-------|
| Separate DB role `app_admin` with `BYPASSRLS` | Tightly controlled jobs |
| `SET ROLE` | Rare |
| Platform schema outside RLS | Explicit |

Never use bypass for normal tenant user requests.

### 9. Testing RLS

```ts
it("cannot read other tenant rows even without where clause", async () => {
  await withTenant(db, tenantA, async (tx) => {
    await tx.insert(projects).values({ tenantId: tenantA, name: "A" });
  });

  const leaked = await withTenant(db, tenantB, async (tx) => {
    // deliberate footgun query — should return []
    return tx.select().from(projects);
  });
  expect(leaked).toEqual([]);
});
```

Also test insert with mismatched `tenant_id` in values vs setting → should fail `WITH CHECK`.

---

## ORM filters vs RLS

| Layer | Role |
|-------|------|
| **App `where tenantId`** | Clarity, performance, intent |
| **RLS** | Safety net + shared DB roles |
| **RBAC permissions** | Action allowed? — [`rbac-server.md`](./rbac-server.md) |

All three for serious multi-tenant SaaS.

---

## Common pitfalls

| Pitfall | Fix |
|---------|-----|
| Connecting as table owner | RLS not applied unless `FORCE` |
| `SET` without `LOCAL` on pool | Tenant bleed across requests |
| Setting tenant before membership check | IDOR / tenant spoof |
| Policies use `user_id` only | Cross-tenant if user in many tenants — prefer tenant setting |
| Forgetting new tables | RLS checklist in migration PR template |

---

## Verify checklist

- [ ] App DB role is not superuser / not table owner (or FORCE RLS on)
- [ ] Every tenant table has RLS + policies
- [ ] `withTenant` uses transaction + `set_config(..., true)`
- [ ] Membership validated before setting `app.tenant_id`
- [ ] Integration test proves cross-tenant select returns empty
- [ ] Insert `WITH CHECK` rejects wrong tenant_id
- [ ] Migrator role separate from runtime role
- [ ] Admin bypass path documented and audited

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Defense in depth** | RLS + app filters + RBAC |
| **Logging** | Don’t log all row contents on policy failure |
| **Supabase** | Platform RLS patterns differ slightly — still validate membership in app |
| **Reporting** | Cross-tenant analytics via warehouse / admin role, not app_user |

---

## Related

- Multi-tenancy research: [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md)
- Transactions: [`transactions-consistency.md`](./transactions-consistency.md)
- Impersonation: [`impersonation.md`](./impersonation.md)
