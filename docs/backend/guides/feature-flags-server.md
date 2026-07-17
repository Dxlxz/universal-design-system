# Feature flags (server) — evaluate safely, ship dark

**Purpose:** Implement **server-side feature flags** for gradual rollout and kill switches without dual-sourcing **billing entitlements** or leaking half-built APIs.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-feature-flags-2026.md`](../../research/top-feature-flags-2026.md) · [`top-app-env-config-2026.md`](../../research/top-app-env-config-2026.md) · [`top-analytics-telemetry-2026.md`](../../research/top-analytics-telemetry-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-billing-subscription-ux-2026.md`](../../research/top-billing-subscription-ux-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One flag evaluation path on the **server** | Flags as paid plan SSOT |
| Boolean/multivariate flags with targeting | Infinite env vars for every experiment |
| Kill switch for bad deploys | Client-only flags that protect sensitive APIs |
| Clean removal after GA | Permanent flag debt forever |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Rollout new API behavior / UI surface | **Flags** ⭐ (PostHog / GrowthBook / LaunchDarkly / homegrown) |
| Paid Pro features | **Billing entitlements** ([stripe ledger](./stripe-webhooks-ledger.md)) |
| Build-time config (API URLs) | Env config — not flags |
| Permissions (admin vs member) | RBAC — not flags |

**Hard rule:** Feature flags **≠** entitlements **≠** authz ([research](../../research/top-feature-flags-2026.md)).

---

## Prerequisites

- Chosen provider or small DB-backed flag table.
- Stable `userId` / `orgId` / `key` traits for targeting.
- Server evaluation for any security-sensitive path.
- Naming convention + cleanup owner.

---

## Architecture sketch

```text
Request → auth → traits { userId, orgId, plan }
                → flags.evaluate('new-checkout', traits)
                → branch server logic / include flag bootstrap for UI
```

```text
Client may read non-sensitive flags for UX
Sensitive capabilities must re-check on server
```

---

## Step-by-step

### 1. Naming

```text
feat.new_checkout          # temporary rollout
perm.kill.email_sending    # operational kill switch
exp.onboarding_v2          # experiment
```

Document owner + removal issue in the flag description.

### 2. Minimal homegrown table (early)

```sql
CREATE TABLE feature_flags (
  key         TEXT PRIMARY KEY,
  description TEXT,
  enabled     BOOLEAN NOT NULL DEFAULT false,
  rules       JSONB NOT NULL DEFAULT '[]', -- optional targeting
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE feature_flag_overrides (
  key     TEXT NOT NULL,
  org_id  UUID NOT NULL,
  enabled BOOLEAN NOT NULL,
  PRIMARY KEY (key, org_id)
);
```

Graduate to PostHog/GrowthBook when targeting/experiments grow.

### 3. Evaluate helper

```ts
// sketch
export async function isEnabled(
  key: string,
  ctx: { userId: string; orgId: string },
): Promise<boolean> {
  const override = await db.flagOverride.findUnique({
    where: { key_orgId: { key, orgId: ctx.orgId } },
  });
  if (override) return override.enabled;

  const flag = await db.flag.findUnique({ where: { key } });
  if (!flag) return false;
  // apply percentage rollout from rules using hash(userId+key)
  return flag.enabled && matchRules(flag.rules, ctx);
}
```

Cache flags in memory/Redis with short TTL; invalidate on admin change.

### 4. Server enforcement

```ts
// sketch — API route
if (!(await isEnabled("feat.new_checkout", ctx))) {
  return Response.json({ error: "not_available" }, { status: 404 });
}
// ... new path
```

Never rely on hiding a button alone.

### 5. UI bootstrap

```ts
// sketch — send safe flags to client
const bootstrap = {
  newCheckout: await isEnabled("feat.new_checkout", ctx),
};
```

Use for navigation/empty states; still enforce on mutations.

### 6. Entitlement interaction

```ts
// sketch
const entitled = canUsePro(org); // billing SSOT
const flagged = await isEnabled("feat.pro_reports_ui", ctx);
if (entitled && flagged) showReports();
```

Flags gate **rollout**; plan gates **license**.

### 7. Kill switches

Operational flags (`perm.kill.*`) checked in workers (email, webhooks) for instant stop without redeploy.

### 8. Lifecycle

| Stage | Action |
|-------|--------|
| Create | Default off; PR links flag key |
| Rollout | % → cohorts → 100% |
| GA | Remove branches; delete flag |
| Stale audit | Quarterly kill list |

---

## Security notes

| Rule | Why |
|------|-----|
| Server check on sensitive actions | Client tampering |
| Admin flag UI RBAC + audit | Privilege change |
| Don’t put secrets in flag payloads | Leak to bootstrap |
| Separate prod/staging projects | Wrong targeting |

---

## Verify

- [ ] Disabled flag blocks API, not only UI.
- [ ] Override per org works.
- [ ] Kill switch stops worker path.
- [ ] Flag inventory has owners; no year-old `feat.tmp`.
- [ ] Billing still enforced without flags.

```bash
pnpm tsx scripts/flag-eval-smoke.ts --key feat.new_checkout --org demo
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Entitlements SSOT |
| [`audit-log-write-path.md`](./audit-log-write-path.md) | Flag admin changes |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Abuse unrelated but often co-deployed |

---

## Decision block template

```text
Decision: Rollouts = server-evaluated flags; plans = billing entitlements; admin = RBAC
Rejected: flags as licensing; client-only enforcement for sensitive APIs
Cleanup: remove flag after GA
```
