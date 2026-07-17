# Testcontainers for API tests

**Purpose:** Run **integration tests** against real **Postgres** (and Redis) via **Testcontainers** — not flaky shared DBs or pure mocks for SQL correctness.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-testing-2026.md`](../../research/top-testing-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-containers-k8s-wsl-2026.md`](../../research/top-containers-k8s-wsl-2026.md) · [`top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md) · [`top-cicd-2026.md`](../../research/top-cicd-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) · [`seed-and-fixtures.md`](./seed-and-fixtures.md) · [`hono-api-starter.md`](./hono-api-starter.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Real Postgres for repo/API tests ⭐ | Docker required for every unit test |
| Isolated DB per file or suite | One shared dev DB mutated by parallel CI jobs |
| Migrate once per container | Hand-written SQL mocks as SSOT |
| Vitest ⭐ runner | Replacing Playwright E2E |

---

## When to use

| Layer | Tool |
|-------|------|
| Pure functions / Zod | Vitest, no container |
| Repo + SQL + constraints | **Testcontainers Postgres** ⭐ |
| HTTP routes + auth cookies | Supertest/app.fetch + container DB |
| Full browser | Playwright + compose/services |

---

## Prerequisites

- Docker available to the test process (Desktop + WSL integration on Windows)
- Vitest (or equivalent)
- Migrations runnable from test setup

---

## Hard rules

1. **Don’t point integration tests at prod/staging.**
2. **Migrate the container** in setup — schema must match app.
3. **Parallelism:** isolate DB (one container per worker or schema-per-worker).
4. **Clean up** containers (Testcontainers Ryuk helps).
5. **Keep unit tests container-free** so `pnpm test` locally stays fast by default (split projects).

---

## Step-by-step

### 1. Install

```bash
pnpm add -D vitest testcontainers @testcontainers/postgresql
# optional redis: @testcontainers/redis
```

### 2. Vitest projects (unit vs integration)

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "unit",
          include: ["src/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        test: {
          name: "integration",
          include: ["src/**/*.int.test.ts"],
          environment: "node",
          fileParallelism: false, // simplify first; refine later
          hookTimeout: 120_000,
          testTimeout: 60_000,
        },
      },
    ],
  },
});
```

```json
{
  "scripts": {
    "test": "vitest run --project unit",
    "test:int": "vitest run --project integration",
    "test:all": "vitest run"
  }
}
```

### 3. Global Postgres setup

```ts
// test/setup/pg.ts
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { createDb } from "../../src/db/client.js";
import { execSync } from "node:child_process";

let container: StartedPostgreSqlContainer;
let databaseUrl: string;

export async function startPg() {
  container = await new PostgreSqlContainer("postgres:16-alpine")
    .withDatabase("testdb")
    .withUsername("test")
    .withPassword("test")
    .start();

  databaseUrl = container.getConnectionUri();
  process.env.DATABASE_URL = databaseUrl;
  process.env.NODE_ENV = "test";

  // Drizzle example — adjust to your migrate command
  execSync("pnpm drizzle-kit migrate", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: databaseUrl },
  });

  // Prisma alternative:
  // execSync("pnpm exec prisma migrate deploy", { env: { ...process.env, DATABASE_URL: databaseUrl }, stdio: "inherit" });

  return { databaseUrl, container };
}

export function getDatabaseUrl() {
  if (!databaseUrl) throw new Error("PG not started");
  return databaseUrl;
}

export async function stopPg() {
  await container?.stop();
}
```

### 4. Vitest global setup (optional)

```ts
// test/global-setup.ts
import { startPg, stopPg } from "./setup/pg.js";

export async function setup() {
  await startPg();
}

export async function teardown() {
  await stopPg();
}
```

Wire `globalSetup: ['./test/global-setup.ts']` on the integration project.

### 5. Repository integration test

```ts
// src/modules/items/repo.int.test.ts
import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";
import { startPg, stopPg, getDatabaseUrl } from "../../../test/setup/pg.js";
import { createDb, type Db } from "../../db/client.js";
import { createItemsRepo } from "./repo.js";
import { sql } from "drizzle-orm";

describe("items repo", () => {
  let db: Db;
  let client: { end: (opts?: { timeout?: number }) => Promise<void> };

  beforeAll(async () => {
    // if not using globalSetup:
    await startPg();
    const created = createDb(getDatabaseUrl());
    db = created.db;
    client = created.client;
  }, 120_000);

  afterAll(async () => {
    await client.end({ timeout: 5 });
    await stopPg();
  });

  beforeEach(async () => {
    await db.execute(sql`TRUNCATE items RESTART IDENTITY CASCADE`);
  });

  it("enforces tenant isolation on find", async () => {
    const repo = createItemsRepo(db);
    const tenantA = crypto.randomUUID();
    const tenantB = crypto.randomUUID();
    const created = await repo.insert({ tenantId: tenantA, name: "A", qty: 1 });

    expect(await repo.findById(tenantA, created.id)).toBeTruthy();
    expect(await repo.findById(tenantB, created.id)).toBeNull();
  });
});
```

### 6. HTTP-level test (Hono)

```ts
// src/app.int.test.ts
import { describe, it, expect, beforeAll } from "vitest";
import { createApp } from "./app.js";
import { startPg, getDatabaseUrl } from "../test/setup/pg.js";

describe("API", () => {
  beforeAll(async () => {
    await startPg();
    process.env.DATABASE_URL = getDatabaseUrl();
  }, 120_000);

  it("POST /v1/items validates body", async () => {
    const app = createApp(); // reads env/db
    const res = await app.request("/v1/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "" }),
    });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });
});
```

Fastify: `await app.inject({ method, url, payload })`.

### 7. Redis container (sessions/rate-limit)

```ts
import { RedisContainer } from "@testcontainers/redis";

const redis = await new RedisContainer("redis:7-alpine").start();
process.env.REDIS_URL = redis.getConnectionUrl();
```

### 8. CI notes

| Topic | Practice |
|-------|----------|
| Docker-in-Docker / socket | GitHub Actions `services` **or** Testcontainers with privileged Docker |
| Timeouts | Raise hook timeouts; cache images when possible |
| Parallel jobs | One PG service per job, or Testcontainers per shard |
| Windows runners | Prefer Linux CI for containers |

```yaml
# sketch: native service instead of Testcontainers if simpler
services:
  postgres:
    image: postgres:16-alpine
    env:
      POSTGRES_PASSWORD: test
      POSTGRES_USER: test
      POSTGRES_DB: testdb
    ports: ["5432:5432"]
```

Testcontainers still wins for **version flexibility** and less shared state.

### 9. Speed tactics

- Reuse one container per Vitest worker
- `TRUNCATE` between tests instead of new container
- Transaction rollback per test when feasible (watch sequence/identity)
- Don’t boot full app for pure repo tests

---

## Verify checklist

- [ ] `pnpm test` (unit) runs without Docker
- [ ] `pnpm test:int` starts Postgres and applies migrations
- [ ] Unique constraints / FK failures asserted
- [ ] Tenant isolation test exists for multi-tenant repos
- [ ] Containers stop after suite (no leak on dev machines)
- [ ] CI has Docker or equivalent Postgres service
- [ ] No secrets from personal `.env` required for int tests (container generates URL)

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Images** | Pin majors (`postgres:16-alpine`); scan in CD if building app images — [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) |
| **Network** | Default bridge is fine; don’t publish test ports publicly |
| **Data** | Only synthetic fixtures — [`seed-and-fixtures.md`](./seed-and-fixtures.md) |
| **Env** | Tests must not load production `.env` over container URL |

---

## Related

- Testing research: [`top-testing-2026.md`](../../research/top-testing-2026.md)
- Contract tests: [`top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md)
- WSL/Docker: [`docker-kubernetes-wsl.md`](../../guides/docker-kubernetes-wsl.md)
