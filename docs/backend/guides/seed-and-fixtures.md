# Seeds and fixtures

**Purpose:** **Repeatable** database seeds for local/dev/demo and **test fixtures** that don’t poison production.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-testing-2026.md`](../../research/top-testing-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-app-env-config-2026.md`](../../research/top-app-env-config-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) · [`postgres-prisma-starter.md`](./postgres-prisma-starter.md) · [`testcontainers-api.md`](./testcontainers-api.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One command local data | Running seeds against prod by default |
| Idempotent seeds | Random unrepeatable demos every boot |
| Fixtures for tests isolated per suite | Shared mutable global DB for all tests without cleanup |
| Realistic-enough demo tenants | Copying real PII into laptop dumps |

---

## Hard rules

1. **Seeds never run in production** unless a tightly controlled break-glass job.
2. **Idempotent** — re-run safe (`upsert` / fixed UUIDs).
3. **No real customer PII** in repo seeds.
4. **Passwords** are well-known test secrets only in non-prod (`Password123!` style) and documented.
5. **Migrations first**, then seed.

---

## Layers

| Layer | Purpose | Tooling |
|-------|---------|---------|
| **Migrations** | Schema | Drizzle-kit / Prisma migrate |
| **Seed** | Dev/demo baseline rows | `tsx prisma/seed.ts` or `scripts/seed.ts` |
| **Fixtures** | Test-owned data | Factories in test code + Testcontainers |
| **Anonymized dump** | Staging realism | Ops pipeline — not git |

---

## Step-by-step

### 1. Fixed IDs for stable demos

```ts
// scripts/seed/ids.ts
export const SEED = {
  tenantAcme: "11111111-1111-4111-8111-111111111111",
  tenantBeta: "22222222-2222-4222-8222-222222222222",
  userAdmin: "33333333-3333-4333-8333-333333333333",
  userMember: "44444444-4444-4444-8444-444444444444",
} as const;
```

### 2. Drizzle seed script

```ts
// scripts/seed.ts
import { loadEnv } from "../src/env.js";
import { createDb } from "../src/db/client.js";
import { tenants, users, memberships, items } from "../src/db/schema/index.js";
import { SEED } from "./seed/ids.js";
import { hashPassword } from "../src/modules/auth/password.js";

async function main() {
  const env = loadEnv();
  if (env.NODE_ENV === "production") {
    throw new Error("Refusing to seed production");
  }

  const { db, client } = createDb(env.DATABASE_URL);

  await db
    .insert(tenants)
    .values([
      { id: SEED.tenantAcme, name: "Acme", slug: "acme" },
      { id: SEED.tenantBeta, name: "Beta", slug: "beta" },
    ])
    .onConflictDoNothing();

  const passwordHash = await hashPassword("Password123!");

  await db
    .insert(users)
    .values([
      {
        id: SEED.userAdmin,
        email: "admin@acme.test",
        name: "Acme Admin",
        passwordHash,
      },
      {
        id: SEED.userMember,
        email: "member@acme.test",
        name: "Acme Member",
        passwordHash,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(memberships)
    .values([
      { userId: SEED.userAdmin, tenantId: SEED.tenantAcme, role: "owner" },
      { userId: SEED.userMember, tenantId: SEED.tenantAcme, role: "member" },
    ])
    .onConflictDoNothing();

  await db
    .insert(items)
    .values([
      { tenantId: SEED.tenantAcme, name: "Widget", qty: 3 },
      { tenantId: SEED.tenantAcme, name: "Gadget", qty: 1 },
    ])
    .onConflictDoNothing();

  await client.end();
  console.log("seed ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
```

```json
{ "scripts": { "db:seed": "tsx scripts/seed.ts" } }
```

### 3. Prisma seed

```ts
// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("no prod seed");

  await prisma.tenant.upsert({
    where: { slug: "acme" },
    update: {},
    create: { id: SEED.tenantAcme, name: "Acme", slug: "acme" },
  });
  // ...
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
```

```json
// package.json
{
  "prisma": { "seed": "tsx prisma/seed.ts" }
}
```

```bash
pnpm exec prisma db seed
```

### 4. Factories for tests (not seeds)

```ts
// test/factories/item.ts
import type { Db } from "../../src/db/client.js";
import { items } from "../../src/db/schema/items.js";

export async function createItemFixture(
  db: Db,
  overrides: Partial<typeof items.$inferInsert> & { tenantId: string },
) {
  const [row] = await db
    .insert(items)
    .values({
      name: overrides.name ?? `Item ${crypto.randomUUID().slice(0, 8)}`,
      qty: overrides.qty ?? 1,
      tenantId: overrides.tenantId,
      ...overrides,
    })
    .returning();
  return row;
}
```

Prefer **factories + Testcontainers** over depending on full demo seed in unit tests.

### 5. Seed profiles

```bash
SEED_PROFILE=minimal pnpm db:seed   # users + one tenant
SEED_PROFILE=demo pnpm db:seed      # richer catalog
```

```ts
const profile = process.env.SEED_PROFILE ?? "minimal";
if (profile === "demo") await seedDemoCatalog(db);
```

### 6. Reset local DB

```bash
# destructive local only
docker compose down -v
docker compose up -d db
pnpm db:migrate
pnpm db:seed
```

Document in app README — never as a prod runbook step without backups.

### 7. What belongs in seed vs migration

| Data | Where |
|------|-------|
| Tables, indexes, RLS policies | **Migrations** |
| System roles enum reference | Migration or seed (prefer migration for required roles) |
| Demo users | **Seed** |
| Feature flags defaults | Migration/config service — not random seed |

---

## Verify checklist

- [ ] `pnpm db:seed` is idempotent (run twice → still OK)
- [ ] Refuses `NODE_ENV=production` (or requires explicit `ALLOW_PROD_SEED=1` + guardrails)
- [ ] Documented logins for local (`admin@acme.test` / `Password123!`)
- [ ] No production credentials in seed files
- [ ] CI integration tests use fixtures/Testcontainers, not prod dump
- [ ] Seed runs after migrate in onboarding docs
- [ ] Fixed UUIDs stable for screenshot/e2e selectors if needed

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Prod protection** | Hard fail seed without multi-factor ops procedure |
| **Password hashes** | Use same hasher as app; don’t store plaintext in DB |
| **Emails** | Use `.test` / `.example` domains |
| **Git** | Never commit `dump.sql` with real users |
| **Staging** | Anonymize; rotate credentials after refresh |

---

## Related

- Testcontainers: [`testcontainers-api.md`](./testcontainers-api.md)
- Auth sessions: [`auth-server-sessions.md`](./auth-server-sessions.md)
- Local compose: [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md)
