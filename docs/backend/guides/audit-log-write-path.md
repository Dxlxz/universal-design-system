# Audit log write path

**Purpose:** Record **who did what, when, to which resource** with an append-only write path that is hard to “forget” on sensitive mutations — without turning every SELECT into an audit event.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) · [`top-permissions-rbac-ui-2026.md`](../../research/top-permissions-rbac-ui-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Append-only audit rows for security-sensitive actions | Full event sourcing of the whole product |
| Actor, action, resource, metadata, timestamp | Logging passwords / secrets in metadata |
| Queryable by org for admin UI | Only stdout logs as compliance trail |
| Fail closed or alert when audit insert fails on critical paths | Silent drop of admin privilege changes |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Role changes, exports, billing overrides, deletes | **Audit log** ⭐ |
| High-volume page views | Product analytics — not audit |
| Debugging performance | APM/traces — not audit |

**Do not use:** audit table as a general activity feed for marketing.

---

## Prerequisites

- Authn that provides stable `actorId` (user) + `orgId`.
- Clock skew awareness (store server time).
- Admin UI RBAC to **read** logs ([permissions research](../../research/top-permissions-rbac-ui-2026.md)).
- Retention policy (days/years) agreed.

---

## Architecture sketch

```text
Mutation handler
  → authorize
  → perform business write (tx)
  → insert audit_log row (same tx when possible)
  → commit
```

```text
Prefer same transaction for critical actions:
  role change + audit row commit together
Async audit only for high-volume low-risk (and accept loss risk)
```

---

## Step-by-step

### 1. Schema

```sql
CREATE TABLE audit_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id       UUID NOT NULL,
  actor_id     UUID,              -- null = system
  actor_type   TEXT NOT NULL,     -- user | system | api_key
  action       TEXT NOT NULL,     -- 'member.role_changed'
  resource_type TEXT NOT NULL,    -- 'member'
  resource_id  TEXT,
  ip           INET,
  user_agent   TEXT,
  meta         JSONB NOT NULL DEFAULT '{}',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX audit_logs_org_created_idx ON audit_logs (org_id, created_at DESC);
CREATE INDEX audit_logs_action_idx ON audit_logs (org_id, action);
```

Optional: `request_id` / `trace_id` for join with OTel.

### 2. Action catalog

```ts
// sketch — keep allowlisted actions
export const auditActions = [
  "member.invited",
  "member.role_changed",
  "member.removed",
  "export.requested",
  "export.downloaded",
  "billing.plan_overridden",
  "webhook.endpoint_created",
  "api_key.created",
  "api_key.revoked",
] as const;
```

Avoid free-form action strings from clients.

### 3. Writer helper

```ts
// sketch
export async function writeAudit(
  tx: Db,
  input: {
    orgId: string;
    actorId: string | null;
    actorType: "user" | "system" | "api_key";
    action: typeof auditActions[number];
    resourceType: string;
    resourceId?: string;
    meta?: Record<string, unknown>;
    ip?: string;
    userAgent?: string;
  },
) {
  const meta = redact(input.meta ?? {});
  await tx.auditLog.create({ data: { ...input, meta } });
}
```

### 4. Same-transaction critical path

```ts
await db.$transaction(async (tx) => {
  await tx.membership.update({
    where: { id: membershipId },
    data: { role: newRole },
  });
  await writeAudit(tx, {
    orgId,
    actorId: user.id,
    actorType: "user",
    action: "member.role_changed",
    resourceType: "member",
    resourceId: membershipId,
    meta: { from: oldRole, to: newRole },
    ip,
    userAgent,
  });
});
```

### 5. Redaction

| Never store | Why |
|-------------|-----|
| Passwords, tokens, raw webhook secrets | Credential leak |
| Full card numbers | PCI |
| Unlimited request bodies | PII sprawl |

Store ids + before/after **safe** fields only.

### 6. System actor

Cron and workers use `actorType: "system"` and put `jobId` in meta. Still set `orgId` when tenant-scoped.

### 7. Read API

```ts
// admin only
assertRole(user, ["owner", "admin"]);
return listAudit({ orgId: user.orgId, cursor, action });
```

UI: table with time, actor, action label, resource link — empty/error states required.

### 8. Integrity options (later)

- Hash chain / WORM storage for strong compliance.  
- Ship to SIEM.  
- Start with append-only DB grants: app role `INSERT` only (no `UPDATE`/`DELETE`).

```sql
-- sketch privileges
GRANT INSERT, SELECT ON audit_logs TO app_user;
-- revoke update/delete from app_user
```

---

## Security notes

| Rule | Why |
|------|-----|
| Append-only app privileges | Tamper resistance |
| RBAC on read | Insider shopping |
| Redact meta | Self-compromising logs |
| Include IP/UA on auth-sensitive events | Forensics |
| Retention + legal hold policy | Compliance |

---

## Verify

- [ ] Role change produces audit row in same success path.
- [ ] Failed authz does not claim success audit.
- [ ] Secrets not present in `meta`.
- [ ] Non-admin cannot list other orgs.
- [ ] App DB user cannot DELETE audit rows (if enforced).
- [ ] Export download audited ([admin-export-job](./admin-export-job.md)).

```bash
pnpm tsx scripts/audit-smoke.ts --action member.role_changed
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`admin-export-job.md`](./admin-export-job.md) | Export audit |
| [`feature-flags-server.md`](./feature-flags-server.md) | Flag change audit |
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Manual billing overrides |
| [`webhook-sender.md`](./webhook-sender.md) | Endpoint changes |

---

## Decision block template

```text
Decision: Sensitive mutations write append-only audit_logs (same tx when critical)
Rejected: stdout-only audit; free-form client actions; secrets in meta
```
