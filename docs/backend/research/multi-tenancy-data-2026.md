# Multi-tenancy data isolation (2026 research)

**Purpose:** Implement **deep data isolation** for multi-tenant backends — **RLS vs schema-per-tenant vs database-per-tenant**, **tenant context propagation**, and prevention of **cross-tenant bugs** that UI chrome cannot catch.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Database and request-path tenancy for APIs, jobs, webhooks, and admin tooling. Product/UI tenancy (org switcher, invites) lives in the companion research doc.  
**Default:** **Shared database + shared schema + `tenant_id` on every business row + Postgres RLS (or equivalent) + server-set tenant context.** Schema/DB-per-tenant only when compliance, residency, or isolation contracts require the ops cost.

**Last research pass:** 2026-07-17

**Companion (product/UI):** [`../../research/top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) — org switcher, invites, chrome. **This doc owns data-plane isolation.**

Sources: Postgres RLS guides; AWS/Azure multi-tenant SaaS whitepapers; Citus/sharding notes; Prisma/Drizzle multi-tenant patterns; OWASP access control; Stripe Connect platform analogies; SOC2 isolation narratives 2025–2026.

**Companions:**  
[`../../research/top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`../../research/top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · [`../../research/top-permissions-rbac-ui-2026.md`](../../research/top-permissions-rbac-ui-2026.md) · [`../../research/top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) · [`../../research/top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md) · [`../../research/top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`./integrations-2026.md`](./integrations-2026.md) · [`./graphql-grpc-internal-2026.md`](./graphql-grpc-internal-2026.md) · [`./ops-deploy-2026.md`](./ops-deploy-2026.md) · [`./server-time-scheduling-2026.md`](./server-time-scheduling-2026.md)

---

## Core problems (data plane)

| Problem | Failure | Prefer |
|---------|---------|--------|
| **Missing WHERE tenant_id** | Cross-tenant read/write | RLS + tests |
| **Client-supplied tenant trusted** | Spoof header | Membership-checked server context |
| **Job without tenant** | Wrong customer email/PDF | Tenant on every job payload |
| **Webhook routed wrong** | Credit wrong org | Connection → tenant map |
| **Superuser bypass forgotten** | Support tool leaks | Explicit break-glass + audit |
| **Cache key without tenant** | Wrong org flash / leak | Tenant in every cache key |
| **Search index global** | Result bleed | Tenant-partitioned index |

**Hard rule:** **UI filters are not isolation.** Isolation is **server + database** (and every async worker).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Tenant column (or stronger) on every business table** | No orphan global rows of customer data |
| **Server resolves tenant from session/membership** | Never trust body/header alone |
| **RLS enabled for app DB role** | Defense in depth |
| **App role ≠ table owner / superuser** | RLS bypass footgun |
| **Propagate tenant to jobs, emails, webhooks** | Async is where leaks hide |
| **Cache/search/storage keys include tenant** | Shared infra still isolates |
| **Cross-tenant tests in CI** | Prevent regressions |
| **Break-glass is loud + audited** | Support impersonation |
| **Migrations preserve policies** | New table without RLS = hole |
| **Deny by default** | Unknown tenant → empty / 403 |

---

## 1. Isolation strategies (deep dive)

| # | Strategy | Isolation | Ops cost | Blast radius | Stance |
|---|----------|-----------|----------|--------------|--------|
| **1** | **Shared DB + shared schema + `tenant_id` + RLS** | Strong (if complete) | Low–Med | App bug mitigated by RLS | ⭐ **Default** |
| **2** | **Shared schema + `tenant_id` + app filters only** | Good if perfect code | Low | **One bug = breach** | ⚠️ Early only |
| **3** | **Schema per tenant** | Stronger | High (migrate N schemas) | Schema-limited | Compliance / noisy neighbor |
| **4** | **Database per tenant** | Strongest logical | **Very high** | DB-limited | Enterprise regulated |
| **5** | **Cell / shard (tenant cohort)** | Scale + partial isolation | High platform | Cell-limited | Hypergrowth |
| **6** | **Hybrid** (pool + dedicated silos) | Variable | High | Per tier | Enterprise upsell |

### 1.1 Decision signals

| Signal | Lean shared + RLS ⭐ | Lean schema/DB per tenant |
|--------|---------------------|---------------------------|
| B2B SaaS startup → growth | Yes | Rarely |
| Contractual “dedicated DB” | Pool + silo tier | Yes for that tier |
| Data residency per customer | Cells by region first | Sometimes dedicated |
| Per-tenant extensions / custom DDL | Hard | Easier |
| Thousands of tenants | Yes (shared) | Schema-per may collapse |
| Millions of noisy tenants | Shard/cell | Not one-schema-each naively |

### 1.2 Shared schema + RLS ⭐ (canonical)

**Schema sketch:**

```text
tenants(id, slug, status, ...)
users(id, ...)                          -- global identity
memberships(user_id, tenant_id, role)   -- link
projects(id, tenant_id, ...)            -- EVERY business table
...
```

**RLS sketch (Postgres):**

```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects FORCE ROW LEVEL SECURITY; -- even for table owner if desired policy

CREATE POLICY projects_tenant_isolation ON projects
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
```

**Session setup (per request transaction):**

```sql
SELECT set_config('app.tenant_id', $1, true);  -- true = local to transaction
```

| Practice | Detail |
|----------|--------|
| **Transaction-local config** | Avoid leaking tenant across pooled connections |
| **App DB role** | No `BYPASSRLS`; not superuser |
| **Migrations role** | Separate; may bypass with care |
| **FORCE ROW LEVEL SECURITY** | Prevents owner bypass surprises |
| **Policies on all tables** | Checklist in migrate CI |
| **NULL tenant_id** | Forbid on business tables (`NOT NULL`) |

### 1.3 App-layer only (honest limits)

```text
everyQuery.where({ tenantId: ctx.tenantId })
```

| Pros | Cons |
|------|------|
| Fast to start | One raw SQL / admin script / new hire mistake |
| ORM global filters help | Easy to forget on aggregates, exports, jobs |
| — | Auditors prefer RLS |

**Graduate path:** Keep app filters **and** add RLS — belt and suspenders ⭐.

### 1.4 Schema-per-tenant

```text
tenant_acme.projects
tenant_beta.projects
```

| Pros | Cons |
|------|------|
| Clear dump/restore per tenant | Migrate × N schemas |
| Some extension freedom | Connection `search_path` bugs |
| Easier physical export | Pool explosion / catalog bloat |

**Automation required:** provision, migrate, backup, delete — or do not choose this.

### 1.5 Database-per-tenant

| Pros | Cons |
|------|------|
| Strongest isolation / residency story | Connection routing, cost, ops |
| Custom upgrade windows | Cross-tenant analytics hard |
| Compliance narrative | N× backups, N× monitoring |

Use for **enterprise silo tier**, not default path for all tenants.

### 1.6 Cells / shards

```text
cell-eu-1 → many tenants
cell-us-2 → many tenants
router: tenant_id → cell
```

Isolation unit becomes **cell** (shared schema inside). Pair with regional compliance.

---

## 2. Tenant context propagation

### 2.1 Request path

```text
HTTP request
  → authenticate user
  → resolve active tenant (session / path slug / JWT claim)
  → authorize membership (user ∈ tenant)
  → bind ctx = { userId, tenantId, roles, requestId }
  → set DB config app.tenant_id (transaction)
  → run handler
  → clear / end transaction (pool safe)
```

| Source of tenant | Trust level | Use |
|------------------|-------------|-----|
| **Server session / signed JWT claim** | High after verify | ⭐ Active tenant |
| **Path slug `/o/:slug`** | Hint → lookup → membership check | ⭐ UX + shareable URLs |
| **`X-Tenant-Id` header** | **Untrusted** alone | Only after membership verify |
| **Body `tenantId`** | **Untrusted** | Ignore for scope; maybe admin only |
| **Subdomain** | Hint → same as slug | Enterprise vanity |

**Rule:** Client may **suggest** tenant; server **decides** after membership.

### 2.2 Async jobs

```text
enqueue({
  type: 'export.csv',
  tenantId,          // required
  actorUserId,       // required for audit
  payload: { ... }   // no ambient globals
})
worker:
  assert tenantId
  set_config app.tenant_id
  run
```

| Job anti-pattern | Fix |
|------------------|-----|
| Job reads “current tenant” from Redis global | Pass explicit id |
| Cron fan-out without tenant per child | Child jobs carry tenantId |
| Email worker uses user.email without tenant brand/data check | Load entities under RLS |

### 2.3 Webhooks & integrations

```text
provider event
  → verify signature
  → map external account id → tenant_id (connections table)
  → set tenant context
  → apply
```

Never process Stripe/customer events without **immutable connection → tenant** mapping.

### 2.4 Internal RPC / GraphQL

| Transport | Propagation |
|-----------|-------------|
| **tRPC** | `ctx.tenantId` from session middleware |
| **REST** | Same middleware |
| **GraphQL** | Context + field checks; DataLoader keys include tenant |
| **gRPC** | Metadata tenant **+** service auth; re-validate |

### 2.5 Storage & cache keys

```text
cache: tenant:{tenantId}:project:{id}
s3:    s3://bucket/{tenantId}/uploads/{objectId}
search: index doc { tenantId, ... } + filter tenantId mandatory
```

### 2.6 AsyncLocalStorage / context libs

| Approach | Notes |
|----------|-------|
| **Explicit `ctx` param ⭐** | Clearest; testable |
| **AsyncLocalStorage** | Convenient; still set from middleware only |
| **Globals** | ❌ |

If ALS is used: set once at boundary; never mutate mid-flight to another tenant without new scope.

---

## 3. Dangerous cross-tenant bugs (catalog)

| # | Bug class | Example | Mitigation |
|---|-----------|---------|------------|
| **1** | **Missing tenant filter** | `findById(id)` global PK | RLS + `findById(tenant, id)` API |
| **2** | **IDOR** | Guess UUID/serial of other tenant | Authz + RLS; prefer non-enum IDs |
| **3** | **Header spoof** | `X-Tenant-Id: victim` | Membership verify |
| **4** | **JWT tenant claim stale** | Removed from org, claim still works | Check membership server-side each request or short TTL + revoke |
| **5** | **Pooled connection leak** | `set_config` without transaction local | `set_config(..., true)` + one TX |
| **6** | **Owner BYPASSRLS** | App uses table owner role | Non-owner app role |
| **7** | **New table no policy** | Feature ships open | Migration linter / test |
| **8** | **Admin raw SQL** | Support script omits tenant | Break-glass role + audit |
| **9** | **Search without filter** | Typesense empty filter | Mandatory tenant filter in client wrapper |
| **10** | **Cache key collision** | `project:{id}` only | Prefix tenant |
| **11** | **Presigned URL** | Object key without tenant check | Authz before sign; key prefix |
| **12** | **Export job** | Dump all projects | Query under tenant context |
| **13** | **Analytics warehouse** | ETL drops tenant column | Column required + access views |
| **14** | **Webhook dual account** | Connect account mapped wrong | Unique external_id → tenant |
| **15** | **Impersonation without banner/audit** | Staff reads all | Explicit mode + logs |
| **16** | **Secondary DB** | Read replica session without config | Set config on every connection checkout |
| **17** | **GraphQL node interface** | Global id resolver | Authz in node loader |
| **18** | **FK to global resource** | Shared template OK; shared *customer* doc not | Classify shared vs tenant-owned |
| **19** | **Soft delete unique** | Email unique global vs per tenant | `(tenant_id, email)` unique |
| **20** | **Race on switch** | In-flight request old tenant | Per-request context immutable |

### 3.1 Serial IDs

| Issue | Prefer |
|-------|--------|
| Sequential ids leak volume + enable guessing | UUID/ULID; still **always** authz |
| “Security through unguessable id” alone | **Insufficient** without tenant check |

### 3.2 Unique constraints

```text
Good: UNIQUE (tenant_id, slug)
Bad:  UNIQUE (slug) globally when slug should be per-tenant
Bad:  UNIQUE (email) on memberships when email is per-user global — put email on users
```

### 3.3 Shared reference data

| Data | Tenancy |
|------|---------|
| **Countries, system enum** | Global read-only |
| **Product catalog (platform)** | Global or per-tenant override table |
| **Customer projects, files, messages** | **Tenant-owned** |
| **Feature flags** | Global defaults + per-tenant overrides |

Document **global vs tenant** tables; RLS policies differ (`USING (true)` for pure global read).

---

## 4. Testing isolation

| Test type | What |
|-----------|------|
| **Unit** | Policy helpers deny cross-tenant |
| **Integration ⭐** | Two tenants seeded; A cannot read B’s rows via API |
| **RLS DB tests** | Set config to A; `SELECT` B’s PK returns 0 |
| **Job tests** | Worker with tenant A cannot load B |
| **Webhook tests** | Event for connection A never mutates B |
| **Cache tests** | Key separation |
| **Negative CI gate** | New table list must appear in policies inventory |

```text
assert:
  login As Alice@Acme
  GET /projects/{betaProjectId} → 404 or 403
  never 200 with beta payload
```

**Prefer 404 vs 403:** Product choice (existence leak). Be consistent; still no data return.

---

## 5. Super-admin / break-glass

| Concern | Practice |
|---------|----------|
| **Separate path** | Not the same as tenant user role “admin” |
| **DB** | Optional `BYPASSRLS` role used only by controlled tools |
| **API** | Impersonation sets tenant context **and** `actorStaffId` |
| **Audit** | Every read/write logged with staff id |
| **Time-box** | Session expires |
| **Prod access** | SSO + MFA + reason code |

```text
// Dangerous
SET ROLE bypass; SELECT * FROM projects;

// Better
impersonation session → set tenant → RLS still on → staff actor in audit
true bypass only for rare migrations/repairs with ticket id
```

---

## 6. Migrations & RLS operations

| Practice | Detail |
|----------|--------|
| **Policy-as-code** | SQL migrations or declarative tool |
| **Checklist** | New tenant table → NOT NULL tenant_id → index → RLS → policy → test |
| **Indexes** | Composite `(tenant_id, …)` for hot paths |
| **Backfill** | Never leave NULL tenant_id |
| **Drop policy** | Treat as security change in review |

```sql
CREATE INDEX projects_tenant_id_idx ON projects (tenant_id);
CREATE INDEX projects_tenant_created_idx ON projects (tenant_id, created_at DESC);
```

---

## 7. ORM patterns

| ORM | Tenancy approach |
|-----|------------------|
| **Drizzle** | Explicit `eq(table.tenantId, ctx.tenantId)` helpers; RLS still on |
| **Prisma** | Middleware/extension client scoped; **don’t rely alone** |
| **SQL raw** | Most dangerous — always include tenant or use RLS |
| **Query builder helper** | `tenantDb(ctx)` wrapping session config |

**Anti-pattern:** Prisma middleware that *sometimes* skips for “admin” without audit.

---

## 8. Comparison matrix — isolation cost

| Strategy | Migrate complexity | Connection routing | Cross-tenant reporting | Compliance story | Default? |
|----------|-------------------|--------------------|------------------------|------------------|----------|
| **Shared + RLS ⭐** | 1× | Simple | Easy | Strong with evidence | **Yes** |
| **App filter only** | 1× | Simple | Easy | Weak | Early |
| **Schema/tenant** | N× | search_path | Harder | Stronger | Niche |
| **DB/tenant** | N× | Router | Hard | Strongest | Enterprise silo |
| **Cell** | Per cell | Router | Per cell then rollup | Regional + scale | Platform stage |

---

## Pattern index (ranked defaults)

| # | Pattern | Stance |
|---|---------|--------|
| **1** | Shared schema + `tenant_id` NOT NULL | ⭐ |
| **2** | Postgres RLS + transaction `set_config` | ⭐ |
| **3** | Membership-checked server context | ⭐ |
| **4** | Tenant on jobs, webhooks, cache, storage keys | ⭐ |
| **5** | Cross-tenant integration tests in CI | ⭐ |
| **6** | App role without BYPASSRLS | ⭐ |
| **7** | Composite indexes starting with tenant_id | ⭐ |
| **8** | Break-glass audited impersonation | ⭐ |
| **9** | Schema/DB per tenant for silo tier only | Situational |
| **10** | Cells for residency/scale | Platform stage |

---

## Decision tree

```text
Multi-tenant product?
  → Shared DB + tenant_id on business rows ⭐

Need defense in depth / B2B SaaS?
  → Postgres RLS + non-bypass app role ⭐
  → Keep app-level filters too

Enterprise dedicated isolation sold?
  → DB- or schema-per-tenant for that tier only
  → Automate provision/migrate/backup first

Request arrives:
  → Auth user → verify membership → set ctx.tenantId
  → set_config local → handler
  → never trust client tenant alone

Async:
  → tenantId on every job ⭐

New table PR:
  → tenant_id + RLS policy + test or fail CI

Support staff:
  → Impersonation with audit, not silent super SELECT *
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Shared Postgres schema + tenant_id + RLS (transaction-local set_config); membership-checked ctx; tenant on all jobs; CI cross-tenant tests |
| **Domain** | Backend data architecture |
| **Why** | Strong isolation without N× migrate ops; defense in depth |
| **Rejected** | App-only filters long-term; client-trusted X-Tenant-Id; schema-per-tenant for all |
| **Debt risk** | Med — policy completeness on new tables |
| **Source** | docs/backend/research/multi-tenancy-data-2026.md |
```

---

## Recommended stack

| Layer | Pick |
|-------|------|
| **DB** | Postgres |
| **Isolation** | `tenant_id` + RLS ⭐ |
| **ORM** | Drizzle/Prisma + explicit tenant helpers |
| **Auth** | Session/JWT + memberships table |
| **Jobs** | Payload carries `tenantId` |
| **Object storage** | Key prefix per tenant |
| **Search** | Mandatory tenant filter wrapper |
| **Tests** | Dual-tenant fixtures in API integration suite |
| **UI companion** | Org switcher / invites per product research |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| `WHERE id = ?` without tenant | Composite lookup + RLS |
| Superuser app credentials | Least-privilege role |
| `set_config` on pooled conn without TX local | Transaction-scoped config |
| Global Redis keys for tenant data | Prefixed keys |
| “We’ll add RLS later” after launch | Harder; do early |
| Soft UI hide of other orgs’ data | Server deny |
| Shared staging DB with real multi-tenant prod dump | Anonymized seed |
| One search index query without filter | Wrapper enforces tenant |
| Webhook handler uses customer email as tenant key | Stable external account map |
| Skipping tests for “internal admin routes” | Highest risk routes |

```text
findUnique({ where: { id } })  // global PK
  + no RLS
  = classic SaaS breach class bug
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| RLS + app filters | App filters alone as forever plan |
| Membership verify | Trust tenant header |
| Tenant on async work | Ambient “current tenant” globals |
| CI cross-tenant cases | Happy-path only |
| Audit break-glass | Silent god-mode SQL |
| Index `(tenant_id, …)` | Only index `id` |
| Read product UI companion | Assume switcher = isolation |

---

## Mapping to product companion

| Product doc concern | Data doc enforcement |
|---------------------|----------------------|
| Org switcher | New session tenant + cache invalidate; server ctx changes |
| Invites | Membership rows; accept under target tenant |
| RBAC within tenant | Role checks **after** tenant bind |
| Suspended tenant | Status check before binding ctx |
| Impersonation banner | Staff actor + tenant set + audit |
| Billing on tenant | Ledger/subscription rows carry tenant_id |

---

## References

- PostgreSQL ROW LEVEL SECURITY documentation  
- AWS SaaS Factory multi-tenant storage strategies  
- Azure Architecture Center: multi-tenant SaaS patterns  
- OWASP Broken Access Control  
- Prisma/Drizzle multi-tenant community patterns  
- Citus / sharding for multi-tenant Postgres  
- Stripe Connect account vs platform data boundaries (analogy)  

**Last research pass:** 2026-07-17
