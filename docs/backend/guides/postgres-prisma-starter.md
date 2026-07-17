# Postgres + Prisma starter

**Purpose:** Wire **PostgreSQL + Prisma** (schema-first, migrate, client) as the batteries-included ORM path — still no dual ORMs and no invented `@uds` DB packages.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · [`top-typescript-tooling-2026.md`](../../research/top-typescript-tooling-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) · [`migrations-zero-downtime.md`](./migrations-zero-downtime.md) · [`transactions-consistency.md`](./transactions-consistency.md) · [`seed-and-fixtures.md`](./seed-and-fixtures.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Prisma schema + Migrate as SSOT for many teams ⭐ | Drizzle + Prisma on one schema |
| Typed client, predictable DX | N+1 ignored forever |
| Deploy migrations in CI/CD | `db push` as production process |
| Clear client lifecycle | New `PrismaClient()` per request without care |

---

## When to use

| Situation | Approach |
|-----------|----------|
| Team wants schema-first + migrate UX | **Prisma** ⭐ |
| Thin SQL / edge-leaning | Prefer [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) |
| Existing Prisma codebase | Stay; don’t rewrite for fashion |

---

## Hard rules

1. **One ORM.**
2. **`prisma migrate` in prod** — not only `db push`.
3. **Avoid N+1** — `include` / `select` deliberately; load loaders if needed.
4. **Don’t use Prisma in the browser.**
5. **Serverless:** driver adapters / pooler as required by host.

---

## Step-by-step

### 1. Install

```bash
pnpm add @prisma/client
pnpm add -D prisma typescript tsx
pnpm exec prisma init
```

### 2. Env

```bash
# .env
DATABASE_URL="postgresql://app:app@localhost:5432/app?schema=public"
# shadow DB optional for migrate dev:
# SHADOW_DATABASE_URL=...
```

Validate in app boot with Zod (same as other env).

### 3. Schema

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Item {
  id        String   @id @default(uuid()) @db.Uuid
  tenantId  String   @map("tenant_id") @db.Uuid
  name      String
  qty       Int      @default(1)
  status    String   @default("active")
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  @@unique([tenantId, name])
  @@index([tenantId, createdAt(sort: Desc), id(sort: Desc)])
  @@map("items")
}
```

### 4. Migrate

```bash
pnpm exec prisma migrate dev --name init_items
pnpm exec prisma generate
```

CI / prod:

```bash
pnpm exec prisma migrate deploy
```

### 5. Client singleton

```ts
// src/db/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

Hot-reload friendly in dev; one client per process in prod.

### 6. Repository sketch

```ts
// modules/items/repo.ts
import type { PrismaClient } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { Errors } from "../../lib/errors.js";

export function createItemsRepo(db: PrismaClient) {
  return {
    async findById(tenantId: string, id: string) {
      return db.item.findFirst({ where: { id, tenantId } });
    },

    async create(input: { tenantId: string; name: string; qty: number }) {
      try {
        return await db.item.create({ data: input });
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
          throw Errors.conflict("Item name already exists");
        }
        throw e;
      }
    },

    async list(tenantId: string, take: number) {
      return db.item.findMany({
        where: { tenantId },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take,
      });
    },
  };
}
```

### 7. Transactions

```ts
await prisma.$transaction(async (tx) => {
  await tx.item.create({ data: { ... } });
  await tx.item.update({ where: { id }, data: { qty: 0 } });
});
```

Interactive transactions: keep short; see [`transactions-consistency.md`](./transactions-consistency.md).

### 8. Select only what you need

```ts
const user = await prisma.user.findUnique({
  where: { id },
  select: { id: true, email: true, name: true }, // never passwordHash by accident
});
```

### 9. Scripts

```json
{
  "scripts": {
    "db:migrate:dev": "prisma migrate dev",
    "db:migrate:deploy": "prisma migrate deploy",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio",
    "db:seed": "tsx prisma/seed.ts"
  }
}
```

Seeds: [`seed-and-fixtures.md`](./seed-and-fixtures.md).

### 10. Shutdown

```ts
process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
```

---

## N+1 guard

```ts
// BAD
const projects = await prisma.project.findMany({ where: { tenantId } });
for (const p of projects) {
  p.owner = await prisma.user.findUnique({ where: { id: p.ownerId } });
}

// GOOD
const projects = await prisma.project.findMany({
  where: { tenantId },
  include: { owner: { select: { id: true, name: true } } },
});
```

Enable query logging in dev when hunting N+1.

---

## Verify checklist

- [ ] `prisma migrate dev` creates SQL under `prisma/migrations`
- [ ] `migrate deploy` is what CI/prod runs
- [ ] Client singleton used (no connection explosion)
- [ ] P2002 mapped to 409 conflict
- [ ] Tenant filters on every multi-tenant query (or RLS)
- [ ] `select` omits secrets on user-facing DTOs
- [ ] Fresh clone: migrate → seed → API smoke
- [ ] Not also running Drizzle against the same models

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Mass assignment** | Never `data: req.body`; explicit fields |
| **Raw SQL** | `$queryRaw` tagged template only; never string concat |
| **Privileges** | Migrator vs runtime role separation when mature |
| **RLS** | Prisma works with RLS if connection sets `app.tenant_id` — [`rls-postgres.md`](./rls-postgres.md) |
| **Studio** | Don’t expose Prisma Studio to the public internet |

---

## Related

- Drizzle path: [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md)
- Zero-downtime: [`migrations-zero-downtime.md`](./migrations-zero-downtime.md)
- Research: [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md)
