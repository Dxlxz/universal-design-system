# Preview environment databases

**Purpose:** Give each **PR / preview deploy** an isolated **database** (and optional Redis) with safe data, migrations, and teardown — without pointing previews at **production**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-iac-preview-envs-2026.md`](../../research/top-iac-preview-envs-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-cicd-2026.md`](../../research/top-cicd-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Ephemeral DB per preview (or shared staging with namespace) | Preview apps using prod `DATABASE_URL` |
| Migrations applied automatically | Hand-waving schema drift |
| Anonymized / seed data only | Full prod clone with real PII by default |
| Teardown on PR close | Orphan DBs forever |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Vercel/Netlify/Fly preview apps needing API+DB | **Ephemeral DB branch** ⭐ (Neon branch, PlanetScale, etc.) |
| Rare previews | Shared staging + feature flags |
| Mobile long-lived QA | Dedicated QA DB not per-commit |

**Do not use:** production read replicas as “preview write” targets; copying prod dumps into public preview URLs.

---

## Prerequisites

- Hosting that supports preview env vars per deployment.
- DB provider with cheap branches/clones **or** scriptable create/drop.
- Seed script idempotent.
- CI permissions to mint preview credentials.

---

## Architecture sketch

```text
PR opened
  → create DB branch / schema (Neon branch, etc.)
  → run migrations
  → seed anonymized data
  → set DATABASE_URL on preview deploy
  → run API/web preview
PR closed
  → delete branch / drop schema
```

```text
Data policy:
  seed synthetic  ⭐ default
  anonymized subset  when needed
  full prod clone  rare + access-controlled + never public
```

---

## Step-by-step

### 1. Pick isolation model

| Model | Pros | Cons |
|-------|------|------|
| **DB branch per PR** ⭐ | Strong isolation | Provider cost/limits |
| Schema per PR on one DB | Cheap | Weaker isolation, migration pain |
| Shared staging | Simple | Queueing, flaky data |

Default recommendation: **Neon-style database branching** (or equivalent) when on Postgres.

### 2. CI create hook (sketch)

```bash
# on pull_request opened/synchronize
BRANCH="pr-${PR_NUMBER}"
# provider CLI: create branch from main/staging parent
export PREVIEW_DATABASE_URL="$(create_db_branch "$BRANCH")"
pnpm db:migrate --url "$PREVIEW_DATABASE_URL"
pnpm db:seed --url "$PREVIEW_DATABASE_URL"
# push PREVIEW_DATABASE_URL to hosting preview env for this deployment
```

### 3. Migrations

- Same migration tool as prod (Drizzle/Prisma/Flyway).  
- Preview must fail deploy if migrate fails.  
- Never “push schema” unversioned only on preview.

### 4. Seed data

```ts
// sketch — synthetic
await seed({
  users: [demoAdmin, demoMember],
  plans: ["free", "pro"],
  sampleOrders: 20,
});
```

| Rule | Why |
|------|-----|
| No real emails that can be contacted | Accidental spam |
| No prod secrets | Leak via logs |
| Stable demo passwords only in private previews | Abuse if public |

### 5. Env matrix

| Var | Preview |
|-----|---------|
| `DATABASE_URL` | Branch URL |
| `REDIS_URL` | Isolated DB index / Upstash per preview / shared with prefix |
| `STRIPE_SECRET_KEY` | **Test** mode only |
| `SENTRY_ENVIRONMENT` | `preview-pr-N` |
| Feature flags | Prefer safe defaults |

### 6. Redis & jobs

- Prefer separate Redis logical DB or key prefix `pr:N:`.  
- Workers: either run in preview or disable heavy workers and run sync paths carefully — document which.  
- Don’t drain **prod** queues from preview workers (separate Redis).

### 7. Teardown

```bash
# on pull_request closed
delete_db_branch "pr-${PR_NUMBER}"
# revoke preview secrets if needed
```

Alert on failed teardown weekly (orphan cost).

### 8. Auth & public previews

- Password-protect previews if seed has anything semi-sensitive.  
- OAuth redirect URLs: use provider multi-URL or preview-specific app.  
- Webhooks: Stripe CLI / test endpoint per preview is hard — often disable webhooks in preview or use a shared tunnel strategy documented explicitly.

---

## Security notes

| Rule | Why |
|------|-----|
| No prod PII in public previews | Data breach |
| Test Stripe keys only | Live charges |
| Unique secrets per preview when possible | Cross-PR access |
| Destroy branches on close | Lingering data |
| Restrict who can trigger full prod anonymized clones | Insider + cost |

---

## Verify

- [ ] Preview never prints prod host in logs for `DATABASE_URL`.
- [ ] Migrate+seed green on fresh PR.
- [ ] Second PR doesn’t see first PR’s rows.
- [ ] Closed PR deletes branch (spot-check provider UI).
- [ ] Stripe test mode forced.
- [ ] Redis prefix/instance not prod.

```bash
# local simulation
createdb app_pr_123
DATABASE_URL=postgres://.../app_pr_123 pnpm db:migrate
DATABASE_URL=... pnpm db:seed
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`backup-restore-drill.md`](./backup-restore-drill.md) | Prod data safety |
| [`deploy-api-fly.md`](./deploy-api-fly.md) | Deploy patterns |
| [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md) | Local analog |
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Test mode webhooks |
| [`feature-flags-server.md`](./feature-flags-server.md) | Preview toggles |

---

## Decision block template

```text
Decision: Preview DB = ephemeral branch/schema per PR + migrate + synthetic seed; never prod URL
Rejected: shared writable prod; unmigrated preview schemas; prod Stripe in previews
Teardown: on PR close
```
