# Fastify API starter

**Purpose:** Stand up a **Node long-running TypeScript API** with **Fastify + Zod (or TypeBox)**, plugin layout, stable errors, and env validation — no invented `@uds/*` backend packages.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-js-runtimes-2026.md`](../../research/top-js-runtimes-2026.md) · [`top-forms-validation-2026.md`](../../research/top-forms-validation-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/) · decisions: [`docs/backend/decisions/`](../decisions/)  
**Pair with:** [`backend-project-layout.md`](./backend-project-layout.md) · [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) · [`error-handling-api.md`](./error-handling-api.md) · [`health-readiness.md`](./health-readiness.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Fastify as **default Node API host** ⭐ | Nest DI for a small CRUD service |
| Schema-validated routes + stable errors | Trusting client-only types |
| Plugin encapsulation | One giant `server.ts` forever |
| Pino logs out of the box | `console.log` soup in prod |

---

## When to use

| Situation | Approach |
|-----------|----------|
| Long-running Node service, high throughput | **Fastify** ⭐ |
| Edge / multi-runtime portability | Prefer [`hono-api-starter.md`](./hono-api-starter.md) ⭐ |
| Existing Express app | Migrate gradually; don’t dual-host same domain |
| Internal TS monorepo RPC | tRPC adapter on Fastify OK — one contract style |

**Do not:** invent `@uds/fastify`. Use plain `fastify`, `zod`, and domain modules.

---

## Prerequisites

- Node 20+
- TypeScript + `tsx` (or build step)
- Decision: one primary HTTP framework for the domain

---

## Hard rules

1. **Validate inputs** (Zod/TypeBox) on every write and public read query.
2. **Stable error envelope** — same shape as Hono stack if both exist in monorepo.
3. **Plugins own concerns** — auth, db, routes are plugins, not globals without encapsulation.
4. **Close resources** on `onClose` (pool, redis).
5. **Don’t mix schema libraries** without a reason (pick Zod *or* TypeBox as primary).

---

## Architecture sketch

```text
apps/api
  src/
    index.ts
    app.ts              → buildApp()
    env.ts
    plugins/
      db.ts             → decorate fastify.db
      error-handler.ts
    routes/
      health.ts
      v1/items.ts
    lib/
      errors.ts
```

---

## Step-by-step

### 1. Install

```bash
mkdir -p apps/api/src/{plugins,routes/v1,lib}
cd apps/api
pnpm init
pnpm add fastify zod fastify-plugin
pnpm add -D typescript @types/node tsx
```

Scripts:

```json
{
  "name": "api",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "start": "tsx src/index.ts",
    "typecheck": "tsc --noEmit"
  }
}
```

### 2. Env

```ts
// src/env.ts
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  HOST: z.string().default("0.0.0.0"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    console.error(parsed.error.flatten().fieldErrors);
    throw new Error("Invalid environment configuration");
  }
  return parsed.data;
}
```

### 3. Errors

```ts
// src/lib/errors.ts
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL";

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly statusCode: number = 400,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}
```

### 4. Error handler plugin

```ts
// src/plugins/error-handler.ts
import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";
import { AppError } from "../lib/errors.js";
import { ZodError } from "zod";

const errorHandlerPlugin: FastifyPluginAsync = async (app) => {
  app.setErrorHandler((err, req, reply) => {
    const requestId = req.id;

    if (err instanceof ZodError) {
      return reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request",
          details: err.flatten(),
          requestId,
        },
      });
    }

    if (err instanceof AppError) {
      return reply.status(err.statusCode).send({
        error: {
          code: err.code,
          message: err.message,
          details: err.details,
          requestId,
        },
      });
    }

    // Fastify validation errors (if using JSON Schema)
    if ((err as { validation?: unknown }).validation) {
      return reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: err.message,
          requestId,
        },
      });
    }

    req.log.error({ err }, "unhandled error");
    return reply.status(500).send({
      error: {
        code: "INTERNAL",
        message: "Internal server error",
        requestId,
      },
    });
  });
};

export default fp(errorHandlerPlugin);
```

### 5. Health plugin

```ts
// src/routes/health.ts
import type { FastifyPluginAsync } from "fastify";

const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get("/healthz", async () => ({ status: "ok" }));

  app.get("/readyz", async (_req, reply) => {
    // later: await app.db.execute(sql`select 1`)
    const ready = true;
    if (!ready) {
      return reply.status(503).send({ status: "not_ready", checks: { db: "down" } });
    }
    return { status: "ready", checks: { db: "skipped" } };
  });
};

export default healthRoutes;
```

### 6. Resource routes with Zod

```ts
// src/routes/v1/items.ts
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { AppError } from "../../lib/errors.js";

const createItemBody = z.object({
  name: z.string().trim().min(1).max(120),
  qty: z.number().int().positive().max(10_000).default(1),
});

const idParam = z.object({ id: z.string().uuid() });

const items = new Map<string, { id: string; name: string; qty: number }>();

const itemsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", async () => ({ data: [...items.values()] }));

  app.get<{ Params: { id: string } }>("/:id", async (req) => {
    const { id } = idParam.parse(req.params);
    const item = items.get(id);
    if (!item) throw new AppError("NOT_FOUND", "Item not found", 404);
    return { data: item };
  });

  app.post("/", async (req, reply) => {
    const body = createItemBody.parse(req.body);
    const id = crypto.randomUUID();
    const row = { id, ...body };
    items.set(id, row);
    return reply.code(201).send({ data: row });
  });
};

export default itemsRoutes;
```

Boundary details: [`zod-on-the-boundary.md`](./zod-on-the-boundary.md).

### 7. Build app

```ts
// src/app.ts
import Fastify from "fastify";
import type { Env } from "./env.js";
import errorHandler from "./plugins/error-handler.js";
import healthRoutes from "./routes/health.js";
import itemsRoutes from "./routes/v1/items.js";

export async function buildApp(env: Env) {
  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
      // redact: ['req.headers.authorization', 'req.headers.cookie'],
    },
    genReqId: (req) =>
      (req.headers["x-request-id"] as string | undefined) ?? crypto.randomUUID(),
    requestIdHeader: "x-request-id",
  });

  await app.register(errorHandler);
  await app.register(healthRoutes);

  await app.register(itemsRoutes, { prefix: "/v1/items" });

  return app;
}
```

### 8. Listen

```ts
// src/index.ts
import { buildApp } from "./app.js";
import { loadEnv } from "./env.js";

const env = loadEnv();
const app = await buildApp(env);

try {
  await app.listen({ port: env.PORT, host: env.HOST });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
```

```bash
pnpm dev
```

### 9. Smoke

```bash
curl -s localhost:3001/healthz
curl -s -X POST localhost:3001/v1/items \
  -H 'content-type: application/json' \
  -d '{"name":"Widget","qty":2}'
```

---

## Optional: Zod type provider

For stronger route typing, `fastify-type-provider-zod` is fine. Keep **one** validation path — don’t double-validate with ad-hoc schemas *and* TypeBox *and* Zod on the same route.

---

## Verify checklist

- [ ] `pnpm typecheck` clean
- [ ] `GET /healthz` → 200
- [ ] Invalid body → 400 + `VALIDATION_ERROR` + `requestId` (= Fastify `req.id`)
- [ ] Unknown route → 404 JSON (configure `setNotFoundHandler` if you need the same envelope)
- [ ] Logs include request id; secrets redacted
- [ ] Graceful shutdown: `SIGINT` → `app.close()`
- [ ] No second HTTP framework for the same domain routes

---

## Security notes

| Topic | Practice |
|-------|----------|
| **CORS** | `@fastify/cors` with explicit origins — [`cors-cookies-csrf.md`](./cors-cookies-csrf.md) |
| **Helmet** | `@fastify/helmet` or proxy headers — [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) |
| **Rate limit** | `@fastify/rate-limit` + Redis in multi-instance — [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) |
| **Body limit** | `bodyLimit` on Fastify constructor |
| **Cookies** | `@fastify/cookie` + httpOnly — sessions guide |
| **Trust proxy** | `trustProxy: true` only behind known LB |

---

## Next steps

| Next | Guide |
|------|-------|
| Layout | [`backend-project-layout.md`](./backend-project-layout.md) |
| Drizzle | [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) |
| Auth sessions | [`auth-server-sessions.md`](./auth-server-sessions.md) |
| Testcontainers | [`testcontainers-api.md`](./testcontainers-api.md) |

---

## Related

- Hono alternative: [`hono-api-starter.md`](./hono-api-starter.md)
- Framework research: [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md)
