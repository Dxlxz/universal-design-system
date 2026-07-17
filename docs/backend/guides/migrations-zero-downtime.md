# Migrations with zero (or low) downtime

**Purpose:** Change Postgres schema **without locking out production** — expand/contract, safe backfills, and deploy ordering.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-cicd-2026.md`](../../research/top-cicd-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) · [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) · [`transactions-consistency.md`](./transactions-consistency.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Rolling deploys survive mid-migration | “Take the site down every Friday” as process |
| Expand → migrate data → contract | One giant migration that rewrites 100M rows under exclusive lock |
| Reversible *when practical* | Guaranteeing instant rollback for every data rewrite |
| CI applies migrations deliberately | Engineers hand-editing prod in a GUI |

---

## Core idea: expand / contract

```text
1. EXPAND   Add new column/table/index (nullable or with default that is safe)
2. DEPLOY A Code writes BOTH old + new (or dual-read)
3. BACKFILL Fill new column/table in batches
4. DEPLOY B Code reads new path only
5. CONTRACT Drop old column/index in a later release
```

Never combine “rename column + deploy code that only knows new name” in one atomic step across a fleet.

---

## Hard rules

1. **Migrate before or with deploy** in a defined order — document which.
2. **No long locks** on hot tables during peak without a plan (`ACCESS EXCLUSIVE` is dangerous).
3. **Batch backfills** with sleeps/limits; observe replication lag if any.
4. **Prefer additive migrations** in the first PR.
5. **Backup / PITR** exists before destructive contracts — [`top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md).

---

## Safe vs unsafe patterns

| Change | Safer approach |
|--------|----------------|
| Add nullable column | Direct `ADD COLUMN` |
| Add column with constant default (PG 11+) | Often OK; verify version & rewrite behavior |
| Add NOT NULL column | Add nullable → backfill → set NOT NULL |
| Rename column | Add new → dual-write → backfill → switch → drop old |
| Drop column | Stop reading/writing in code **first** → drop next release |
| Add index on large table | `CREATE INDEX CONCURRENTLY` (not in a transaction block) |
| Change enum / type | New column or new enum value carefully; avoid rewrite |
| Drop table | Multi-release deprecate |

---

## Step-by-step

### 1. Example: rename `title` → `name` (zero downtime)

**Migration 1 — expand**

```sql
ALTER TABLE items ADD COLUMN name text;
-- optional: CREATE INDEX CONCURRENTLY ... later
```

**App deploy A — dual-write**

```ts
await db.update(items).set({
  title: input.name, // old
  name: input.name,  // new
}).where(eq(items.id, id));

// reads: prefer name ?? title
```

**Backfill job**

```ts
// scripts/backfill-item-name.ts
const BATCH = 500;
for (;;) {
  const rows = await db.execute(sql`
    SELECT id FROM items
    WHERE name IS NULL AND title IS NOT NULL
    LIMIT ${BATCH}
  `);
  if (rows.length === 0) break;
  await db.execute(sql`
    UPDATE items SET name = title
    WHERE id IN (${sql.join(rows.map(r => sql`${r.id}`), sql`, `)})
  `);
  await sleep(200);
}
```

**Migration 2 — constrain**

```sql
ALTER TABLE items ALTER COLUMN name SET NOT NULL;
-- once traffic no longer needs title:
-- ALTER TABLE items DROP COLUMN title;  -- release C only after code drop
```

**App deploy B** — read/write `name` only.  
**App deploy C** — remove dual-write.  
**Migration 3 — contract** — `DROP COLUMN title`.

### 2. Indexes concurrently (Postgres)

```sql
-- Outside a multi-statement transaction when required:
CREATE INDEX CONCURRENTLY IF NOT EXISTS items_tenant_created_id_idx
  ON items (tenant_id, created_at DESC, id DESC);
```

**Drizzle/Prisma note:** Some migration runners wrap SQL in a transaction. For `CONCURRENTLY`, use a dedicated step/tooling that allows non-transactional migrations.

### 3. Prisma workflow

```bash
# dev
pnpm exec prisma migrate dev --name add_items_name

# prod / CI
pnpm exec prisma migrate deploy
```

Order in pipeline:

```text
build → migrate deploy → roll out new pods/tasks
```

Or:

```text
migrate deploy (job) → deploy app
```

Both OK if expand/contract discipline holds. **Never** start pods that require a column that isn’t migrated yet.

### 4. Drizzle workflow

```bash
pnpm drizzle-kit generate
# review SQL in drizzle/
pnpm drizzle-kit migrate
```

Treat generated SQL as **code review surface** — edit for `CONCURRENTLY` / split files when needed.

### 5. NOT NULL without downtime

```sql
ALTER TABLE items ADD COLUMN color text;           -- nullable
-- backfill
ALTER TABLE items ALTER COLUMN color SET DEFAULT 'none';
UPDATE items SET color = 'none' WHERE color IS NULL; -- batched in app if large
ALTER TABLE items ALTER COLUMN color SET NOT NULL;
```

### 6. Multi-instance dual-write checklist

- [ ] Old code can ignore new column (nullable or default)
- [ ] New code tolerates old rows (backfill incomplete) during rollout
- [ ] Feature flag optional for read path switch
- [ ] Metrics on null rate of new column

### 7. Lock awareness

```sql
-- See blockers (ops)
SELECT * FROM pg_stat_activity WHERE state = 'active';
```

Avoid:

```sql
ALTER TABLE huge_table ALTER COLUMN x TYPE newtype; -- may rewrite table
```

Prefer add column + cast backfill.

### 8. Rollback reality

| Migration type | Rollback |
|----------------|----------|
| Additive column | Deploy previous app; leave column |
| Destructive drop | **Restore** or replay — don’t “un-drop” casually |
| Data backfill | Often irreversible without backup |

Prefer forward-fix migrations over true reverse for data rewrites.

---

## CI sketch

```yaml
# conceptual
jobs:
  migrate:
    steps:
      - run: pnpm exec prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
  deploy:
    needs: migrate
    # roll out api
```

Gate migrate on:

- Reviewed SQL
- Backup recent
- Maintenance window only if unavoidable

---

## Verify checklist

- [ ] Migration SQL reviewed (locks, full table rewrites)
- [ ] Expand migration deployed **before** code that requires NOT NULL new col
- [ ] Backfill script is idempotent and batched
- [ ] Staging dry-run with prod-like data volume (or sampled)
- [ ] `/readyz` stays green during additive migrate
- [ ] Old app version still works during rolling deploy (expand phase)
- [ ] Contract drop happens only after code no longer references column
- [ ] On-call knows rollback = redeploy previous app + leave schema, or restore

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Migrator credentials** | Separate role with DDL; app role DML only when mature |
| **CI secrets** | `DATABASE_URL` from secret store — [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) |
| **PII in backfill logs** | Don’t print row contents |
| **Destructive SQL** | Two-person review for `DROP` |

---

## Related

- Transactions: [`transactions-consistency.md`](./transactions-consistency.md)
- Seeds (non-prod): [`seed-and-fixtures.md`](./seed-and-fixtures.md)
- Backup research: [`top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md)
