# Postgres + Drizzle starter

**Purpose:** Wire **PostgreSQL + Drizzle ORM** (schema-in-TS, migrations, pool) as the lean default data layer — no dual ORMs, no invented `@uds` DB packages.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · [`top-app-env-config-2026.md`](../../research/top-app-env-config-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) · [`migrations-zero-downtime.md`](./migrations-zero-downtime.md) · [`transactions-consistency.md`](./transactions-consistency.md) · [`seed-and-fixtures.md`](./seed-and-fixtures.md) · [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One Postgres + **Drizzle** ⭐ lean TS access | Prisma *and* Drizzle on same DB |
| Migrations in repo, repeatable | Hand-edit prod schema via GUI only |
| Typed queries close to SQL | Magical dual SSOT schemas |
| Pool-friendly serverless story | Raw connection-per-request without pooler |

---

## When to use

| Situation | Approach |
|-----------|----------|
| Greenfield TS API, SQL comfort | **Drizzle** ⭐ |
| Schema-first DX, broad generators | [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) ⭐ safe ORM |
| Serverless Postgres (Neon/Supabase) | Drizzle + **pooler URL** |
| Edge isolate | Prefer HTTP drivers / neon serverless where required |

---

## Prerequisites

- Postgres 15+ locally (Compose) or hosted
- Node 20+
- `DATABASE_URL` in env

---

## Hard rules

1. **One access layer** for OLTP.
2. **Migrations are required** before prod data.
3. **Semantic constraints in DB** (FK, unique, check) — not only TS.
4. **UI never opens a DB connection.**
5. **Serverless:** use pooler (`-pooler` / PgBouncer); know transaction vs session mode.

---

## Step-by-step

### 1. Install

```bash
# from packages/db or apps/api
pnpm add drizzle-orm postgres
pnpm add -D drizzle-kit dotenv typescript tsx
# alternative driver: pnpm add pg @types/pg
```

| Driver | Notes |
|--------|-------|
| `postgres` (postgres.js) | Common with Drizzle |
| `pg` | Classic node-postgres |
| `@neondatabase/serverless` | Neon serverless / edge |

### 2. Env

```ts
// env fragment
DATABASE_URL: z.string().min(1),
```

```bash
# local
DATABASE_URL=postgres://app:app@localhost:5432/app
```

### 3. Schema

```ts
// src/db/schema/items.ts  (or packages/db/src/schema/items.ts)
import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const items = pgTable(
  "items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id").notNull(),
    name: text("name").notNull(),
    qty: integer("qty").notNull().default(1),
    status: text("status").notNull().default("active"), // or pgEnum
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("items_tenant_name_uidx").on(t.tenantId, t.name),
  ],
);

export type Item = typeof items.$inferSelect;
export type NewItem = typeof items.$inferInsert;
```

```ts
// src/db/schema/index.ts
export * from "./items.js";
```

### 4. Client

```ts
// src/db/client.ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index.js";

export function createDb(url: string) {
  const client = postgres(url, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  const db = drizzle(client, { schema });
  return { db, client };
}

export type Db = ReturnType<typeof createDb>["db"];
```

Close on shutdown:

```ts
process.on("SIGINT", async () => {
  await client.end({ timeout: 5 });
  process.exit(0);
});
```

### 5. drizzle.config.ts

```ts
// drizzle.config.ts
import { defineConfig } from "drizzle-kit";
import "dotenv/config";

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  strict: true,
  verbose: true,
});
```

### 6. Migrations

```bash
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
# or: drizzle-kit push  (dev only — not prod discipline)
```

`package.json`:

```json
{
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio"
  }
}
```

Zero-downtime habits: [`migrations-zero-downtime.md`](./migrations-zero-downtime.md).

### 7. Query examples

```ts
import { eq, and } from "drizzle-orm";
import { items } from "./schema/items.js";

export async function getItem(db: Db, tenantId: string, id: string) {
  const [row] = await db
    .select()
    .from(items)
    .where(and(eq(items.tenantId, tenantId), eq(items.id, id)))
    .limit(1);
  return row ?? null;
}

export async function createItem(
  db: Db,
  input: { tenantId: string; name: string; qty: number },
) {
  const [row] = await db.insert(items).values(input).returning();
  return row;
}
```

### 8. Transactions

```ts
await db.transaction(async (tx) => {
  await tx.insert(items).values({ ... });
  await tx.update(items).set({ qty: 0 }).where(...);
});
```

See [`transactions-consistency.md`](./transactions-consistency.md).

### 9. Wire into Hono/Fastify

```ts
const { db, client } = createDb(env.DATABASE_URL);
// pass db into repos/services — not global mutable if you can avoid it
```

Layout: [`backend-project-layout.md`](./backend-project-layout.md).

### 10. Local Compose

Use [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md) for `postgres:16` + volume. Match major version to prod when possible.

---

## Verify checklist

- [ ] `DATABASE_URL` required at boot (Zod env)
- [ ] `drizzle-kit generate` produces SQL under `drizzle/`
- [ ] Fresh DB: migrate → app boots → `/readyz` db up
- [ ] Unique constraint enforced (duplicate name → conflict mapping)
- [ ] All queries that touch tenant data include tenant predicate (or RLS)
- [ ] Pool size sane for deployment (and serverless uses pooler)
- [ ] No second ORM client for the same tables
- [ ] Seeds documented — [`seed-and-fixtures.md`](./seed-and-fixtures.md)

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Credentials** | Never commit `.env`; rotate DB passwords |
| **SQL injection** | Parameterized Drizzle builders; careful with `sql.raw` |
| **Least privilege** | App role ≠ superuser; separate migrator role optional |
| **RLS** | For multi-tenant high assurance — [`rls-postgres.md`](./rls-postgres.md) |
| **SSL** | Require TLS to hosted Postgres in prod |

---

## Related

- Prisma alternative: [`postgres-prisma-starter.md`](./postgres-prisma-starter.md)
- Pagination: [`pagination-filtering.md`](./pagination-filtering.md)
- Testcontainers: [`testcontainers-api.md`](./testcontainers-api.md)
- DB research: [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md)
