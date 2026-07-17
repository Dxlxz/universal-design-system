# Impersonation (support / admin)

**Purpose:** Let **platform staff** act as a customer user **safely** — explicit start/stop, visible banner on UI, full audit, no password sharing.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) · [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · [`top-permissions-rbac-ui-2026.md`](../../research/top-permissions-rbac-ui-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`auth-server-sessions.md`](./auth-server-sessions.md) · [`rbac-server.md`](./rbac-server.md) · [`rls-postgres.md`](./rls-postgres.md) · UI auth: [`auth-ui-uds.md`](../../guides/auth-ui-uds.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Support can reproduce user-only bugs | Sharing customer passwords |
| Actor (staff) always retained in audit | Silent session swap with no trail |
| Hard stop / TTL | Impersonation as normal “login as” forever |
| UI warning banner (product) | Staff browsing without indicator |

---

## Defaults

| Decision | Default |
|----------|---------|
| Who can start | `platform_admin` / support role only ⭐ |
| Session model | Staff session stays; **impersonation claim** layered ⭐ |
| TTL | Short (15–60 min) ⭐ |
| Forbidden actions | Change password, delete tenant, manage billing (configurable) |
| Audit | Start, every privileged action, stop |

---

## Hard rules

1. **Never** ask the customer for their password for support.
2. **Actor ≠ subject** — logs store both `actorUserId` and `subjectUserId`.
3. **Explicit reason** required to start (ticket id).
4. **UI must show impersonation banner** (icon + label + color — UDS status rules).
5. **Block break-glass actions** during impersonation unless second approval.
6. **MFA** on staff accounts required before enabling feature.

---

## Architecture sketch

```text
Staff session (cookie)
  userId = staff
  impersonation?: {
    subjectUserId
    tenantId
    startedAt
    expiresAt
    reason
  }

Request context:
  actor = staff
  effectiveUser = subject
  tenant = subject tenant (membership enforced for subject)
```

Prefer **not** minting a raw session token that is indistinguishable from the customer’s.

---

## Step-by-step

### 1. Schema / session payload

```ts
// extend session row or signed server session blob
export type ImpersonationState = {
  subjectUserId: string;
  tenantId: string;
  reason: string; // "zendesk #1234"
  startedAt: string; // ISO
  expiresAt: string;
};

// sessions.impersonation jsonb null
```

### 2. Permission gate

```ts
export function requireCanImpersonate(staff: { isPlatformAdmin: boolean; mfaOk: boolean }) {
  if (!staff.isPlatformAdmin) throw Errors.forbidden();
  if (!staff.mfaOk) throw Errors.forbidden("MFA required");
}
```

Tenant `owner` must **not** impersonate arbitrary users outside support tooling unless product is explicitly multi-user “view as” (different feature).

### 3. Start impersonation

```ts
export async function startImpersonation(
  db: Db,
  actor: { userId: string; isPlatformAdmin: boolean; mfaOk: boolean },
  input: { subjectUserId: string; tenantId: string; reason: string },
) {
  requireCanImpersonate(actor);
  if (!input.reason.trim() || input.reason.length > 200) {
    throw Errors.validation("Reason required");
  }
  if (input.subjectUserId === actor.userId) {
    throw Errors.validation("Cannot impersonate yourself");
  }

  // subject must be member of tenant
  const membership = await findMembership(db, input.subjectUserId, input.tenantId);
  if (!membership) throw Errors.notFound();

  // optional: deny impersonating other platform admins
  const subject = await getUser(db, input.subjectUserId);
  if (subject.isPlatformAdmin) throw Errors.forbidden("Cannot impersonate staff");

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + 30 * 60 * 1000);

  const state: ImpersonationState = {
    subjectUserId: input.subjectUserId,
    tenantId: input.tenantId,
    reason: input.reason.trim(),
    startedAt: startedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };

  await saveSessionImpersonation(db, actor.userId, state);

  await writeAudit(db, {
    action: "impersonation.start",
    actorUserId: actor.userId,
    subjectUserId: input.subjectUserId,
    tenantId: input.tenantId,
    meta: { reason: state.reason, expiresAt: state.expiresAt },
  });

  return state;
}
```

### 4. Resolve effective context

```ts
export type RequestAuth = {
  actorUserId: string;
  effectiveUserId: string;
  tenantId: string | null;
  role: Role | "platform";
  impersonating: boolean;
  impersonation?: ImpersonationState;
};

export async function buildRequestAuth(session: SessionRow): Promise<RequestAuth> {
  const actorUserId = session.userId;
  const imp = session.impersonation as ImpersonationState | null;

  if (imp) {
    if (new Date(imp.expiresAt) < new Date()) {
      await clearImpersonation(session.id);
      // fall through as staff only
    } else {
      const m = await findMembership(db, imp.subjectUserId, imp.tenantId);
      if (!m) {
        await clearImpersonation(session.id);
        throw Errors.forbidden("Impersonation target no longer valid");
      }
      return {
        actorUserId,
        effectiveUserId: imp.subjectUserId,
        tenantId: imp.tenantId,
        role: m.role as Role,
        impersonating: true,
        impersonation: imp,
      };
    }
  }

  return {
    actorUserId,
    effectiveUserId: actorUserId,
    tenantId: session.activeTenantId,
    role: session.activeRole ?? "platform",
    impersonating: false,
  };
}
```

### 5. Block dangerous actions

```ts
const BLOCKED_WHILE_IMPERSONATING = new Set([
  "password:change",
  "user:delete",
  "tenant:delete",
  "billing:manage",
  "api_key:manage",
  "impersonation.start",
]);

export function assertNotBlocked(auth: RequestAuth, action: string) {
  if (auth.impersonating && BLOCKED_WHILE_IMPERSONATING.has(action)) {
    throw Errors.forbidden("Action blocked during impersonation");
  }
}
```

### 6. Stop impersonation

```ts
export async function stopImpersonation(db: Db, actorUserId: string, sessionId: string) {
  const prev = await getImpersonation(sessionId);
  await clearImpersonation(sessionId);
  if (prev) {
    await writeAudit(db, {
      action: "impersonation.stop",
      actorUserId,
      subjectUserId: prev.subjectUserId,
      tenantId: prev.tenantId,
      meta: { reason: prev.reason },
    });
  }
}
```

### 7. API surface

```http
POST /v1/platform/impersonation
{ "subjectUserId": "...", "tenantId": "...", "reason": "ticket-123" }

POST /v1/platform/impersonation/stop

GET  /v1/me
→ includes { impersonating: true, actor: { id, email }, user: { subject... }, expiresAt }
```

### 8. Audit every write (minimum)

```ts
await writeAudit(db, {
  action: "project.delete",
  actorUserId: auth.actorUserId,
  subjectUserId: auth.effectiveUserId,
  tenantId: auth.tenantId!,
  meta: { projectId, impersonating: auth.impersonating },
});
```

Research: [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md).

### 9. RLS note

When using RLS, set:

```ts
await set_config('app.tenant_id', auth.tenantId, true);
await set_config('app.user_id', auth.effectiveUserId, true);
// optional:
await set_config('app.actor_user_id', auth.actorUserId, true);
```

Policies typically key off tenant; actor is for audit.

### 10. UI banner (product)

Staff-facing shell when `impersonating`:

- **Warning** status: icon + label + color (not color alone)
- Show subject name/email + tenant + countdown
- **Stop** button → `POST .../stop`
- UDS: `Alert` / status patterns — [`async-states-empty-error.md`](../../guides/async-states-empty-error.md) · multi-tenant chrome: [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md)

---

## Alternatives (usually worse)

| Approach | Problem |
|----------|---------|
| Share password | Irrevocable, unaccountable, MFA broken |
| Magic “support password” | Same |
| Steal session cookie from user | Illegal/abusive; no actor trail |
| Long-lived god JWT as user | Indistinguishable, hard revoke |

---

## Verify checklist

- [ ] Only platform/support role can start
- [ ] MFA enforced for staff
- [ ] Reason + ticket stored
- [ ] TTL enforced server-side
- [ ] Stop clears state; `/v1/me` reflects it
- [ ] Blocked actions return 403 during impersonation
- [ ] Audit has actor + subject on start/stop and mutations
- [ ] Cannot impersonate other staff
- [ ] UI banner + stop control (product acceptance)
- [ ] Rate-limit start endpoint

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Compliance** | Log retention for impersonation events; legal basis for access |
| **PII** | Staff training; minimize data accessed |
| **Break-glass** | Separate procedure for true emergencies with dual control |
| **Notifications** | Optional email to tenant owner when support joins (product choice) |
| **Exports** | Block bulk export during impersonation or flag heavily |

---

## Related

- Sessions: [`auth-server-sessions.md`](./auth-server-sessions.md)
- RBAC: [`rbac-server.md`](./rbac-server.md)
- RLS: [`rls-postgres.md`](./rls-postgres.md)
- Multi-tenancy research: [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md)
