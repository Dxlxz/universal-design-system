# RBAC on the server

**Purpose:** Enforce **role-based access control** (and simple permissions) **on the server** — UI gates are UX only.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-permissions-rbac-ui-2026.md`](../../research/top-permissions-rbac-ui-2026.md) · [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`auth-server-sessions.md`](./auth-server-sessions.md) · [`rls-postgres.md`](./rls-postgres.md) · [`impersonation.md`](./impersonation.md) · product UI: [`workspace-access-roles.md`](../../guides/workspace-access-roles.md) · research: [`top-permissions-rbac-ui-2026.md`](../../research/top-permissions-rbac-ui-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Every mutation checks authz | Hiding buttons as the only control |
| Roles **within tenant** ⭐ for B2B | Global admin mixed into tenant roles without care |
| Small permission catalog | ABAC engine day one for a CRUD app |
| Stable `403` / `404` policy | Leaking existence of cross-tenant IDs |

---

## Defaults

| Decision | Default |
|----------|---------|
| Tenancy | Shared DB + `tenant_id` + memberships ⭐ |
| Model | **Role → permissions** (RBAC) ⭐ |
| Superuser | Separate `platform_admin` path |
| Check location | Service/policy layer (not only middleware) |
| UI | Disable/hide controls with UDS — server still enforces |

---

## Hard rules

1. **Authenticate then authorize** — 401 vs 403 correctly.
2. **Tenant membership is mandatory** for tenant resources.
3. **Never trust client `role` field** on write bodies.
4. **Deny by default** — unknown permission → false.
5. **Audit** privileged actions — [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md).

---

## Minimal model

```text
users ──< memberships >── tenants
              │
            role: owner | admin | member | viewer

role → permissions[]  (code map or table)
```

```ts
// authz/permissions.ts
export const PERMISSIONS = [
  "project:read",
  "project:write",
  "project:delete",
  "billing:read",
  "billing:manage",
  "member:invite",
  "member:remove",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export type Role = "owner" | "admin" | "member" | "viewer";

export const rolePermissions: Record<Role, readonly Permission[]> = {
  owner: [...PERMISSIONS],
  admin: [
    "project:read",
    "project:write",
    "project:delete",
    "billing:read",
    "member:invite",
    "member:remove",
  ],
  member: ["project:read", "project:write"],
  viewer: ["project:read"],
};

export function can(role: Role, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}
```

Start with a **code map**; move to DB-driven roles only when customers need custom roles.

---

## Step-by-step

### 1. Membership table

```ts
export const memberships = pgTable(
  "memberships",
  {
    userId: uuid("user_id").notNull(),
    tenantId: uuid("tenant_id").notNull(),
    role: text("role").notNull(), // Role
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.tenantId] })],
);
```

### 2. Resolve auth context

```ts
// lib/auth-context.ts
export type AuthContext = {
  userId: string;
  tenantId: string;
  role: Role;
};

export async function resolveAuthContext(
  db: Db,
  userId: string,
  tenantId: string,
): Promise<AuthContext> {
  const m = await findMembership(db, userId, tenantId);
  if (!m) throw Errors.forbidden("Not a member of this workspace");
  return { userId, tenantId, role: m.role as Role };
}
```

Active tenant from: path slug `/o/:slug`, header `x-tenant-id`, or session `activeTenantId` — **always** re-check membership.

### 3. Policy helpers

```ts
// authz/policy.ts
import { can, type Permission, type Role } from "./permissions.js";
import { Errors } from "../lib/errors.js";

export function requirePermission(role: Role, permission: Permission) {
  if (!can(role, permission)) {
    throw Errors.forbidden("Missing permission");
  }
}

export function requireAny(role: Role, permissions: Permission[]) {
  if (!permissions.some((p) => can(role, p))) {
    throw Errors.forbidden("Missing permission");
  }
}
```

### 4. Use in services (not only routes)

```ts
export function createProjectService(db: Db) {
  return {
    async create(ctx: AuthContext, input: CreateProjectInput) {
      requirePermission(ctx.role, "project:write");
      return db.insert(projects).values({
        ...input,
        tenantId: ctx.tenantId, // force server tenant
        createdBy: ctx.userId,
      }).returning();
    },

    async remove(ctx: AuthContext, projectId: string) {
      requirePermission(ctx.role, "project:delete");
      const row = await findProject(db, ctx.tenantId, projectId);
      if (!row) throw Errors.notFound();
      await db.delete(projects).where(eq(projects.id, row.id));
    },
  };
}
```

### 5. Resource ownership (optional)

```ts
// member can edit own comments only
if (ctx.role === "member" && comment.authorId !== ctx.userId) {
  throw Errors.forbidden();
}
// or grant project:write and skip per-row owner checks
```

Don’t invent a second full ABAC system until needed.

### 6. Middleware variant (coarse)

```ts
// Hono
const requirePerm = (p: Permission) =>
  createMiddleware(async (c, next) => {
    const ctx = c.get("authz") as AuthContext | undefined;
    if (!ctx) throw Errors.unauthorized();
    requirePermission(ctx.role, p);
    await next();
  });

app.post("/v1/projects", requirePerm("project:write"), handler);
```

Still re-check in service if middleware might be skipped by another entrypoint (jobs, tRPC procedure).

### 7. Platform admin vs tenant admin

```ts
export type PlatformContext = { userId: string; platformAdmin: true };

export function requirePlatformAdmin(user: { isPlatformAdmin: boolean }) {
  if (!user.isPlatformAdmin) throw Errors.forbidden();
}
```

Platform routes live under `/v1/platform/...` and **never** auto-inherit tenant owner powers without impersonation rules — [`impersonation.md`](./impersonation.md).

### 8. Invite flow (role assignment)

```ts
async function invite(ctx: AuthContext, email: string, role: Role) {
  requirePermission(ctx.role, "member:invite");
  if (role === "owner") throw Errors.forbidden("Cannot invite as owner");
  if (ctx.role === "admin" && role === "admin") {
    // optional: only owner promotes admins
  }
  // create invitation row with expiry
}
```

### 9. Expose permissions to UI (optional)

```ts
// GET /v1/me/capabilities
return {
  data: {
    tenantId: ctx.tenantId,
    role: ctx.role,
    permissions: rolePermissions[ctx.role],
  },
};
```

UI uses this for **menus**; server still enforces.

---

## Testing matrix (minimum)

| Case | Expect |
|------|--------|
| Viewer POST project | 403 |
| Member POST project | 201 |
| Member cross-tenant id | 404/403 |
| Non-member | 403 |
| Unauthenticated | 401 |
| Admin delete | 204 |
| Owner billing manage | OK |

Use Testcontainers — [`testcontainers-api.md`](./testcontainers-api.md).

---

## Verify checklist

- [ ] Permissions list is the single catalog
- [ ] Roles map only through `can()` / policy helpers
- [ ] Client cannot set `role` / `tenantId` on entities arbitrarily
- [ ] Every sensitive route has a test for 401/403
- [ ] Platform admin is separate from tenant `owner`
- [ ] UI capability endpoint (if any) matches server map
- [ ] Prefer 404 for cross-tenant resource probes
- [ ] Audit log on role changes / invites / deletes

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Privilege escalation** | Only owner assigns admin; lock role updates in service |
| **IDOR** | Authz + tenant scope + RLS defense in depth |
| **JWT claims roles** | Re-load from DB for sensitive ops if claims can be stale |
| **Default role** | Least privilege on invite (`member` / `viewer`) |
| **Broken access control** | OWASP A01 — treat as P0 bugs |

---

## Related

- Multi-tenancy: [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md)
- RLS: [`rls-postgres.md`](./rls-postgres.md)
- Sessions: [`auth-server-sessions.md`](./auth-server-sessions.md)
- UI research: [`top-permissions-rbac-ui-2026.md`](../../research/top-permissions-rbac-ui-2026.md)
