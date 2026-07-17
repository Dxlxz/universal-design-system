# Query performance & N+1

**Purpose:** Detect and fix **N+1 queries**, over-fetch, missing indexes, and unbounded lists so list endpoints stay fast under load — without guessing.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`../research/data-layer-2026.md`](../research/data-layer-2026.md) · [`../research/api-design-2026.md`](../research/api-design-2026.md) · [`../research/graphql-grpc-internal-2026.md`](../research/graphql-grpc-internal-2026.md) · [`../research/reliability-scale-2026.md`](../research/reliability-scale-2026.md) · [`../../research/top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`../../research/top-observability-2026.md`](../../research/top-observability-2026.md)  
**Guides:** [`database-features-matrix.md`](./database-features-matrix.md) · [`api-design-playbook.md`](./api-design-playbook.md) · [`pagination-filtering.md`](./pagination-filtering.md) · [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) · [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) · [`connection-pooling.md`](./connection-pooling.md) · [`otel-api-instrumentation.md`](./otel-api-instrumentation.md)  
**Tips:** [`../tips-and-tricks.md`](../tips-and-tricks.md)

**UDS rule:** APIs return **thin JSON DTOs**; clients paint loading/empty/error. Never “fix DB row + nested graph” as the default list shape.

---

## Goal

| Goal | Non-goal |
|------|----------|
| List endpoints with **bounded query count** | Premature sharding |
| Explicit **select lists** / DTOs | `SELECT *` forever |
| Indexes that match filter/sort | Index every column “just in case” |
| `EXPLAIN (ANALYZE)` on slow paths | Optimizing without a measurement |
| Batch/join/DataLoader where graphs fan out | Global cross-request query cache that leaks tenants |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| REST/tRPC list with per-row relation loads | **Join, `IN` batch, or DataLoader** ⭐ |
| GraphQL nested fields | **Per-request DataLoader** ⭐ |
| Slow page after product grows | Measure → EXPLAIN → index/query fix ⭐ |
| “DB CPU high, app looks fine” | Query log + pool wait ([`connection-pooling.md`](./connection-pooling.md)) |

**Do not use:** caching as the first fix for a correctable N+1; hiding latency with longer HTTP timeouts.

---

## Prerequisites

- Postgres as primary OLTP ([`database-features-matrix.md`](./database-features-matrix.md)).
- One ORM (Drizzle **or** Prisma).
- Ability to log SQL in dev and sample in staging.
- Optional: OpenTelemetry DB spans ([`otel-api-instrumentation.md`](./otel-api-instrumentation.md)).

---

## What N+1 looks like

```text
1 query:  SELECT * FROM projects WHERE tenant_id = $1 LIMIT 20
N queries: SELECT * FROM users WHERE id = $ownerId   × 20
N queries: SELECT count(*) FROM tasks WHERE project_id = $id  × 20
→ 1 + 20 + 20 = 41 round-trips per page
```

Under concurrency this multiplies into **pool exhaustion** and tail latency — not just “a bit slow.”

### Detection checklist

| Signal | How |
|--------|-----|
| Query count ≫ page size | ORM query log / Prisma middleware / `pg` logging |
| Same SQL shape with different ids | Pattern match in logs |
| Span waterfall of sequential DB calls | OTel traces |
| Latency linear with `limit` | Load test list endpoint |
| `SEQ SCAN` on large tables | `EXPLAIN (ANALYZE, BUFFERS)` |

```ts
// sketch — dev-only query counter (Prisma)
let count = 0;
prisma.$use(async (params, next) => {
  count++;
  return next(params);
});
// after request: if count > threshold → warn with route name
```

```ts
// sketch — Drizzle / pg: log duration
// wrap execute; emit metric db.queries_per_request
```

---

## Hard rules

1. **Measure before micro-optimizing** — fix the top offenders first.
2. **Bound every list** — default page size + max ([`pagination-filtering.md`](./pagination-filtering.md)).
3. **Select only what the DTO needs** — especially lists.
4. **Index the columns you filter/sort/join** — tenant-first composites.
5. **Batch or join relations** — no per-row awaits in a loop for the same table.
6. **DataLoader is per-request** — never a process-global cache of rows.
7. **Tenant scope on every query** — performance fixes must not weaken authz.

---

## Step-by-step fixes

### 1. Stop the loop (batch `IN`)

```ts
// ❌ N+1
const projects = await db.select().from(projects).where(eq(projects.tenantId, tenantId)).limit(20);
for (const p of projects) {
  p.owner = await db.select().from(users).where(eq(users.id, p.ownerId)).then((r) => r[0]);
}

// ✅ batch
const projects = await db
  .select({
    id: projects.id,
    name: projects.name,
    ownerId: projects.ownerId,
  })
  .from(projects)
  .where(eq(projects.tenantId, tenantId))
  .limit(20);

const ownerIds = [...new Set(projects.map((p) => p.ownerId))];
const owners = await db
  .select({ id: users.id, name: users.name })
  .from(users)
  .where(inArray(users.id, ownerIds));

const ownerById = new Map(owners.map((o) => [o.id, o]));
const dto = projects.map((p) => ({
  id: p.id,
  name: p.name,
  owner: ownerById.get(p.ownerId) ?? null,
}));
```

### 2. Join when the shape is known (REST/tRPC)

```ts
// sketch — Drizzle join for list DTO
const rows = await db
  .select({
    id: projects.id,
    name: projects.name,
    ownerName: users.name,
  })
  .from(projects)
  .innerJoin(users, eq(users.id, projects.ownerId))
  .where(eq(projects.tenantId, tenantId))
  .orderBy(desc(projects.createdAt), desc(projects.id))
  .limit(limit + 1);
```

Prefer **explicit select** over `select()` all columns from both tables.

### 3. Prisma: include vs separate queries

```ts
// ✅ one query with include when graph is fixed and small
const projects = await prisma.project.findMany({
  where: { tenantId },
  take: 20,
  select: {
    id: true,
    name: true,
    owner: { select: { id: true, name: true } },
    _count: { select: { tasks: true } },
  },
  orderBy: [{ createdAt: "desc" }, { id: "desc" }],
});
```

Watch for **deep nested includes** that explode row counts (parent × children cartesian). For large children, return counts or a separate paginated resource — not unbounded arrays.

### 4. DataLoader pattern (GraphQL or multi-resolver REST)

```ts
// sketch — per-request loader
import DataLoader from "dataloader";

function createLoaders(db: Db, tenantId: string) {
  return {
    userById: new DataLoader<string, User | null>(async (ids) => {
      const rows = await db
        .select()
        .from(users)
        .where(and(inArray(users.id, [...ids]), eq(users.tenantId, tenantId)));
      const map = new Map(rows.map((r) => [r.id, r]));
      return ids.map((id) => map.get(id) ?? null);
    }),
  };
}

// in request context:
const loaders = createLoaders(db, ctx.tenantId);
// in field resolver:
const owner = await ctx.loaders.userById.load(project.ownerId);
```

| DataLoader rule | Why |
|-----------------|-----|
| **Create per request** | No cross-tenant / cross-user cache bleed |
| **Batch key = id (+ tenant in query)** | Authz inside batch |
| **Clear cache if you mutate mid-request** | Stale reads |
| **Don’t use as global Redis** | Wrong tool; use explicit cache with TTL/invalidation |

GraphQL research: [`../research/graphql-grpc-internal-2026.md`](../research/graphql-grpc-internal-2026.md).

### 5. Select lists & DTO discipline

```ts
// wire DTO — only product fields
type ProjectListItem = {
  id: string;
  name: string;
  ownerName: string;
  taskCount: number;
  createdAt: string;
};
```

| Avoid | Prefer |
|-------|--------|
| `SELECT *` / full model | Column list matching DTO |
| Password hashes / internal flags | Never on public wire |
| Unbounded `tasks: Task[]` on list | `taskCount` or `?include=` allowlist |
| Sorting on unindexed expression | Persist/sort key + index |

### 6. Indexes that match access paths

```sql
-- sketch — tenant-scoped list
CREATE INDEX projects_tenant_created_id_idx
  ON projects (tenant_id, created_at DESC, id DESC);

-- filter + sort
CREATE INDEX tasks_tenant_status_created_idx
  ON tasks (tenant_id, status, created_at DESC)
  WHERE deleted_at IS NULL;
```

| Pattern | Notes |
|---------|-------|
| **`(tenant_id, …)` first** | Almost all SaaS queries are tenant-scoped |
| **Tie-break with `id`** | Stable keyset pagination |
| **Partial indexes** | Soft-delete filters |
| **Don’t over-index writes** | Each index costs insert/update |

Schema kit: [`../research/data-layer-2026.md`](../research/data-layer-2026.md) · matrix [`database-features-matrix.md`](./database-features-matrix.md).

### 7. `EXPLAIN` workflow

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT p.id, p.name, u.name AS owner_name
FROM projects p
JOIN users u ON u.id = p.owner_id
WHERE p.tenant_id = $1
ORDER BY p.created_at DESC, p.id DESC
LIMIT 21;
```

| Look for | Meaning |
|----------|---------|
| **Seq Scan** on large table + filter | Missing / unused index |
| **Nested Loop** with huge rows | Bad join order or missing index on inner |
| **Sort Method: external merge** | Work_mem / missing ordered index |
| **Rows removed by filter** high | Index not selective enough |
| **Buffers: read** huge | Cold cache or scanning too much |

Re-run after index changes. Prefer staging data volume close to prod.

### 8. Cursor pagination (perf + correctness)

Offset `LIMIT 20 OFFSET 100000` **sorts/skips** work that grows with depth. Use keyset:

```ts
// sketch — (created_at, id) cursor
const rows = await db
  .select()
  .from(projects)
  .where(
    and(
      eq(projects.tenantId, tenantId),
      // after cursor…
      or(
        lt(projects.createdAt, cursor.createdAt),
        and(eq(projects.createdAt, cursor.createdAt), lt(projects.id, cursor.id)),
      ),
    ),
  )
  .orderBy(desc(projects.createdAt), desc(projects.id))
  .limit(limit + 1);
```

Full recipe: [`pagination-filtering.md`](./pagination-filtering.md).

### 9. Aggregates without N counts

```sql
-- ❌ N COUNT queries
-- ✅ single grouped query or join lateral / window when needed
SELECT project_id, COUNT(*)::int AS task_count
FROM tasks
WHERE tenant_id = $1 AND project_id = ANY($2) AND deleted_at IS NULL
GROUP BY project_id;
```

Prisma `_count` on `findMany` is usually one query — still verify the SQL.

### 10. When to cache

| Cache after | Not before |
|-------------|------------|
| Correct query + index | N+1 still present |
| Stable hot keys with invalidation | Personalized pages with no key strategy |
| Read-heavy dashboards | Write-heavy counters without design |

Redis tips: [`../tips-and-tricks.md`](../tips-and-tricks.md) · reliability [`../research/reliability-scale-2026.md`](../research/reliability-scale-2026.md).

---

## Architecture sketch (healthy list)

```text
HTTP GET /v1/projects?cursor&limit
        │
        ▼
  Authz + tenant scope
        │
        ▼
  1–3 SQL statements total:
    • projects page (indexed keyset)
    • owners batch OR join
    • optional aggregates batch
        │
        ▼
  Map → ProjectListItem DTO[]
        │
        ▼
  JSON (no password hashes, no SELECT *)
```

---

## ORM footguns

| Footgun | Fix |
|---------|-----|
| `await` in `map`/`for` of relations | Batch / join / include |
| Prisma `include` entire graph | `select` + depth limit |
| Drizzle relational API misused in loops | Same as above |
| Logging off in staging | Sample slow queries |
| Connection pool too small **and** N+1 | Fix N+1 first; then size pool ([`connection-pooling.md`](./connection-pooling.md)) |
| Unbounded `findMany` export on request | Async job ([`admin-export-job.md`](./admin-export-job.md)) |

---

## Verify

- [ ] List endpoint query count stays **flat** as `limit` grows (not `1 + k×limit` relation queries).
- [ ] `EXPLAIN (ANALYZE)` for top routes uses expected indexes.
- [ ] Select lists match DTOs; secrets/PII columns absent.
- [ ] Cursor pagination + max page size enforced.
- [ ] DataLoaders (if any) are **request-scoped**.
- [ ] Staging load test on list endpoints before launch.

```bash
# sketch
# enable SQL log → hit GET /v1/projects?limit=50 → count statements
# EXPLAIN on the slow query in staging
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`pagination-filtering.md`](./pagination-filtering.md) | Keyset + allowlists |
| [`connection-pooling.md`](./connection-pooling.md) | Pool math when queries multiply |
| [`database-features-matrix.md`](./database-features-matrix.md) | Postgres capabilities |
| [`api-design-playbook.md`](./api-design-playbook.md) | No unbounded filters / N+1 ban |
| [`admin-export-job.md`](./admin-export-job.md) | Heavy reads off the request path |
| [`otel-api-instrumentation.md`](./otel-api-instrumentation.md) | Trace waterfalls |
| [`../research/data-layer-2026.md`](../research/data-layer-2026.md) | Indexes, replicas, pooling research |

---

## Decision block template

```text
Decision: List endpoints use explicit DTOs + join/batch (DataLoader only for free-form graphs)
Indexes: tenant-first composites matching filter/sort/keyset
Measure: SQL count + EXPLAIN (ANALYZE) on top routes; OTel spans in staging
Not chosen: SELECT * lists, offset-only deep pages, process-global DataLoader cache
```
