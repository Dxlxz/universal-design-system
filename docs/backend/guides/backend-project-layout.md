# Backend project layout

**Purpose:** A **simple, scalable TypeScript API layout** for monorepos and single apps — routes, domain, db, config — without Nest tax or dual frameworks.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-monorepo-package-managers-2026.md`](../../research/top-monorepo-package-managers-2026.md) · [`top-typescript-tooling-2026.md`](../../research/top-typescript-tooling-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`hono-api-starter.md`](./hono-api-starter.md) · [`fastify-api-starter.md`](./fastify-api-starter.md) · [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Clear boundaries: HTTP ↔ domain ↔ data | Premature microservices |
| One place for env, errors, logging | Copy-paste helpers per route |
| Works for Hono *or* Fastify | Framework-specific god folders only |
| Easy tests (domain without HTTP) | 100% coverage theater |

---

## Hard rules

1. **HTTP layer is thin** — parse, auth context, call use-case, map errors.
2. **Domain does not import Hono/Fastify** — pure TS (+ maybe types).
3. **One DB access style** — Drizzle *or* Prisma, not both on the same schema.
4. **No `@uds/*` backend packages** — UI is UDS; API is plain TS libraries.
5. **Config validated once** at process start.

---

## Recommended monorepo shape

```text
repo/
  apps/
    web/                 → Vite/Next + UDS UI
    api/                 → Hono or Fastify host
  packages/
    db/                  → schema, client, migrations (Drizzle/Prisma)
    domain/              → pure use-cases, entities, ports (optional early)
    api-contracts/       → shared Zod schemas / OpenAPI types (optional)
    config/              → shared env schema pieces (optional)
  docs/
  docker-compose.yml     → postgres (+ redis) local
```

**Start smaller if needed:**

```text
apps/api/
  src/
    app.ts
    index.ts
    env.ts
    db/           → client + schema (until packages/db)
    modules/
      items/
        routes.ts
        service.ts
        repo.ts
        schemas.ts
    lib/
      errors.ts
      logger.ts
    middleware/
```

Promote `db/` → `packages/db` when a second app (worker, scripts) needs the same schema.

---

## Layer responsibilities

| Layer | Owns | Must not |
|-------|------|----------|
| **routes / controllers** | HTTP method, status, Zod parse, cookies | SQL, business rules |
| **service / use-case** | Rules, transactions orchestration | `c.req` / `reply` types |
| **repo** | Queries, mapping rows ↔ domain | Auth policy (beyond tenant filter helpers) |
| **db package** | Schema, migrations, pool | HTTP |
| **middleware** | requestId, auth session load, CORS | Business “if paid plan…” |

---

## Module sketch (vertical slice)

```ts
// modules/items/schemas.ts
import { z } from "zod";

export const createItemInput = z.object({
  name: z.string().trim().min(1).max(120),
  qty: z.number().int().positive().max(10_000),
});
export type CreateItemInput = z.infer<typeof createItemInput>;

export const itemDto = z.object({
  id: z.string().uuid(),
  name: z.string(),
  qty: z.number().int(),
  createdAt: z.string().datetime(),
});
```

```ts
// modules/items/repo.ts
import type { Db } from "../../db/client.js";

export function createItemsRepo(db: Db) {
  return {
    async list(limit: number) {
      // drizzle/prisma query
      return [] as { id: string; name: string; qty: number; createdAt: Date }[];
    },
    async insert(input: { name: string; qty: number }) {
      return { id: crypto.randomUUID(), ...input, createdAt: new Date() };
    },
  };
}
export type ItemsRepo = ReturnType<typeof createItemsRepo>;
```

```ts
// modules/items/service.ts
import type { ItemsRepo } from "./repo.js";
import type { CreateItemInput } from "./schemas.js";
import { AppError } from "../../lib/errors.js";

export function createItemsService(repo: ItemsRepo) {
  return {
    async list(limit = 50) {
      if (limit > 100) throw new AppError("VALIDATION_ERROR", "limit max 100", 400);
      return repo.list(limit);
    },
    async create(input: CreateItemInput) {
      return repo.insert(input);
    },
  };
}
```

```ts
// modules/items/routes.ts — Hono example (Fastify is analogous)
import { Hono } from "hono";
import { createItemInput } from "./schemas.js";
import type { createItemsService } from "./service.js";
import { AppError } from "../../lib/errors.js";

export function itemsRoutes(service: ReturnType<typeof createItemsService>) {
  return new Hono()
    .get("/", async (c) => {
      const data = await service.list();
      return c.json({ data });
    })
    .post("/", async (c) => {
      const json = await c.req.json().catch(() => {
        throw new AppError("VALIDATION_ERROR", "Invalid JSON", 400);
      });
      const parsed = createItemInput.safeParse(json);
      if (!parsed.success) {
        throw new AppError("VALIDATION_ERROR", "Invalid body", 400, parsed.error.flatten());
      }
      const data = await service.create(parsed.data);
      return c.json({ data }, 201);
    });
}
```

Wire in `app.ts` with a single composition root (DI-lite: construct once).

---

## Composition root

```ts
// src/app-context.ts
import { loadEnv } from "./env.js";
import { createDb } from "./db/client.js";
import { createItemsRepo } from "./modules/items/repo.js";
import { createItemsService } from "./modules/items/service.js";

export function createAppContext() {
  const env = loadEnv();
  const db = createDb(env.DATABASE_URL);
  const itemsRepo = createItemsRepo(db);
  const items = createItemsService(itemsRepo);
  return { env, db, services: { items } };
}

export type AppContext = ReturnType<typeof createAppContext>;
```

Avoid service locators and global mutable `db` without tests in mind.

---

## Naming conventions

| Thing | Convention |
|-------|------------|
| Routes | `/v1/...` version prefix for public/stable APIs |
| Files | `kebab-case.ts` or `camelCase.ts` — pick one repo-wide |
| Errors | `AppError` + stable `code` strings |
| Tables | `snake_case` in SQL; map to camelCase in TS DTOs |
| Env | `SCREAMING_SNAKE` |

---

## What goes where (quick map)

| Concern | Path |
|---------|------|
| Zod body/query schemas | `modules/*/schemas.ts` or `packages/api-contracts` |
| SQL schema | `packages/db` / `src/db/schema` |
| Migrations | next to db package |
| Seeds | `packages/db/seed` — [`seed-and-fixtures.md`](./seed-and-fixtures.md) |
| Auth session | `modules/auth` + middleware — [`auth-server-sessions.md`](./auth-server-sessions.md) |
| RBAC checks | service or small `policy.ts` — [`rbac-server.md`](./rbac-server.md) |
| Workers / jobs | `apps/worker` sharing `packages/db` — not inside route handlers |

---

## Anti-patterns (banned)

| Pattern | Why debt |
|---------|----------|
| `utils/helpers.ts` mega-file | Undiscoverable, cyclic imports |
| Importing `db` from 40 files without repo | Un//testable queries everywhere |
| Business rules in middleware | Hard to reuse from jobs/CLI |
| Dual Hono + Fastify for same resources | Drift |
| Sharing Prisma *and* Drizzle clients | Two migration stories |
| UI packages importing server secrets | Leak class |

---

## Verify checklist

- [ ] `app` / `index` only bootstrap; logic lives in modules
- [ ] Domain/service tests run without opening a port
- [ ] Env schema is the only way secrets enter the process
- [ ] DB package (or folder) owns migrations
- [ ] Route files do not embed raw SQL strings (except intentional escape hatches in repo)
- [ ] README or this layout doc matches the tree (no ghost folders)
- [ ] CI runs `typecheck` + unit + (optional) testcontainers for modules that touch DB

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Boundary** | All external input enters via route schemas — [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) |
| **Tenant** | `tenant_id` enforced in repo/RLS — [`rls-postgres.md`](./rls-postgres.md) · [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) |
| **Secrets** | `.env` gitignored; example only in `.env.example` — [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) |
| **Admin tools** | Separate routes + stronger authz; never reuse public DTOs for admin dump |

---

## Related

- Starters: [`hono-api-starter.md`](./hono-api-starter.md) · [`fastify-api-starter.md`](./fastify-api-starter.md)
- Errors: [`error-handling-api.md`](./error-handling-api.md)
- Local deps: [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md)
