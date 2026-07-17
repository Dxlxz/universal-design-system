# Hono API starter

**Purpose:** Stand up a **portable TypeScript HTTP API** with **Hono + Zod**, stable errors, health routes, and env validation — no invented `@uds/*` backend packages.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-js-runtimes-2026.md`](../../research/top-js-runtimes-2026.md) · [`top-forms-validation-2026.md`](../../research/top-forms-validation-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-app-env-config-2026.md`](../../research/top-app-env-config-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/) · decisions: [`docs/backend/decisions/`](../decisions/)  
**Pair with:** [`backend-project-layout.md`](./backend-project-layout.md) · [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) · [`error-handling-api.md`](./error-handling-api.md) · [`health-readiness.md`](./health-readiness.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One Hono app with typed routes + Zod | Nest modules for a CRUD MVP |
| Works on Node (and portable to edge later) | Dual Express + Hono for the same domain |
| Stable JSON error envelope | Leaking stack traces to clients |
| Env validated at boot | Scattered `process.env.X!` |

---

## When to use

| Situation | Approach |
|-----------|----------|
| Portable / edge-friendly REST or BFF | **Hono** ⭐ |
| Long-running Node API, plugin culture | Prefer [`fastify-api-starter.md`](./fastify-api-starter.md) ⭐ |
| TS monorepo internal RPC only | tRPC on Hono/Next — see [`trpc-query-uds.md`](../../guides/trpc-query-uds.md) |
| Public multi-lang clients | REST + OpenAPI on Hono |

**Do not:** invent `@uds/hono` / `@uds/server`. Compose plain `hono`, `zod`, and your domain packages.

---

## Prerequisites

- Node 20+ (or Bun if intentional) + TypeScript
- Package manager (`pnpm` preferred in monorepos)
- Decision: **one** HTTP host for the domain API

---

## Hard rules

1. **Validate every input** on the server (Zod) — client types are not trust.
2. **One error shape** — code + message (+ optional fields); never raw stacks in prod.
3. **Secrets only in env** — validated at startup.
4. **Health ≠ readiness** — liveness cheap; readiness checks dependencies.
5. **Authz on every mutation** — middleware ≠ “checked at login once.”

---

## Architecture sketch

```text
apps/api (or packages/api)
  src/
    index.ts          → serve(app)
    app.ts            → new Hono + middleware + routes
    env.ts            → Zod env parse
    lib/
      errors.ts       → AppError + onError mapper
      logger.ts       → structured log helper
    routes/
      health.ts
      v1/
        items.ts
    middleware/
      request-id.ts
      auth.ts         → later
```

---

## Step-by-step

### 1. Scaffold package

```bash
mkdir -p apps/api/src/{routes/v1,lib,middleware}
cd apps/api
pnpm init
pnpm add hono zod
pnpm add -D typescript @types/node tsx
```

`package.json` scripts (sketch):

```json
{
  "name": "api",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "start": "node --import tsx src/index.ts",
    "typecheck": "tsc --noEmit"
  }
}
```

Minimal `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["node"]
  },
  "include": ["src"]
}
```

### 2. Env validation

```ts
// src/env.ts
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(8787),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  // DATABASE_URL: z.string().url(), // add when you wire DB
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    console.error(parsed.error.flatten().fieldErrors);
    throw new Error("Invalid environment configuration");
  }
  return parsed.data;
}
```

### 3. Error types + mapper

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
    public readonly status: number = 400,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function toErrorBody(err: unknown, requestId: string) {
  if (err instanceof AppError) {
    return {
      status: err.status,
      body: {
        error: {
          code: err.code,
          message: err.message,
          details: err.details,
          requestId,
        },
      },
    };
  }
  return {
    status: 500,
    body: {
      error: {
        code: "INTERNAL" as const,
        message: "Internal server error",
        requestId,
      },
    },
  };
}
```

Full pattern: [`error-handling-api.md`](./error-handling-api.md).

### 4. Request id middleware

```ts
// src/middleware/request-id.ts
import { createMiddleware } from "hono/factory";
import { randomUUID } from "node:crypto";

export const requestId = createMiddleware(async (c, next) => {
  const id = c.req.header("x-request-id") ?? randomUUID();
  c.set("requestId", id);
  c.header("x-request-id", id);
  await next();
});
```

Extend Hono types once:

```ts
// src/types.ts
import "hono";

declare module "hono" {
  interface ContextVariableMap {
    requestId: string;
    // user?: SessionUser;
  }
}
```

### 5. Health routes

```ts
// src/routes/health.ts
import { Hono } from "hono";

export const healthRoutes = new Hono()
  .get("/healthz", (c) => c.json({ status: "ok" }))
  .get("/readyz", async (c) => {
    // later: await db.execute(sql`select 1`)
    return c.json({ status: "ready", checks: { db: "skipped" } });
  });
```

Details: [`health-readiness.md`](./health-readiness.md).

### 6. Versioned resource with Zod

```ts
// src/routes/v1/items.ts
import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator"; // optional helper; or parse manually
import { AppError } from "../../lib/errors.js";

// If you prefer zero extra deps, parse with Zod yourself:
const createItemBody = z.object({
  name: z.string().trim().min(1).max(120),
  qty: z.number().int().positive().max(10_000).default(1),
});

const idParam = z.object({
  id: z.string().uuid(),
});

// in-memory for starter only — replace with Drizzle
const items = new Map<string, { id: string; name: string; qty: number }>();

export const itemsRoutes = new Hono()
  .get("/", (c) => c.json({ data: [...items.values()] }))
  .get("/:id", async (c) => {
    const { id } = idParam.parse({ id: c.req.param("id") });
    const item = items.get(id);
    if (!item) throw new AppError("NOT_FOUND", "Item not found", 404);
    return c.json({ data: item });
  })
  .post("/", async (c) => {
    const json = await c.req.json().catch(() => {
      throw new AppError("VALIDATION_ERROR", "Invalid JSON body", 400);
    });
    const body = createItemBody.safeParse(json);
    if (!body.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid body", 400, body.error.flatten());
    }
    const id = crypto.randomUUID();
    const row = { id, ...body.data };
    items.set(id, row);
    return c.json({ data: row }, 201);
  });
```

Boundary discipline: [`zod-on-the-boundary.md`](./zod-on-the-boundary.md).

> **Note:** `@hono/zod-validator` is optional convenience. Manual `safeParse` keeps the surface smaller and makes error mapping explicit.

### 7. Compose app

```ts
// src/app.ts
import { Hono } from "hono";
import { requestId } from "./middleware/request-id.js";
import { toErrorBody } from "./lib/errors.js";
import { healthRoutes } from "./routes/health.js";
import { itemsRoutes } from "./routes/v1/items.js";

export function createApp() {
  const app = new Hono();

  app.use("*", requestId);

  app.route("/", healthRoutes);
  app.route("/v1/items", itemsRoutes);

  app.notFound((c) =>
    c.json(
      {
        error: {
          code: "NOT_FOUND",
          message: "Route not found",
          requestId: c.get("requestId"),
        },
      },
      404,
    ),
  );

  app.onError((err, c) => {
    const { status, body } = toErrorBody(err, c.get("requestId") ?? "unknown");
    if (status >= 500) {
      console.error({ err, requestId: body.error.requestId });
    }
    return c.json(body, status as 400);
  });

  return app;
}

export type AppType = ReturnType<typeof createApp>;
```

### 8. Node entry

```ts
// src/index.ts
import { serve } from "@hono/node-server"; // pnpm add @hono/node-server
import { createApp } from "./app.js";
import { loadEnv } from "./env.js";

const env = loadEnv();
const app = createApp();

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.log(`api listening on http://localhost:${info.port}`);
});
```

```bash
pnpm add @hono/node-server
pnpm dev
```

### 9. Smoke curl

```bash
curl -s localhost:8787/healthz
curl -s -X POST localhost:8787/v1/items \
  -H 'content-type: application/json' \
  -d '{"name":"Widget","qty":2}'
curl -s localhost:8787/v1/items
```

---

## Verify checklist

- [ ] `pnpm typecheck` clean
- [ ] `GET /healthz` → `200` `{ status: "ok" }`
- [ ] `GET /readyz` → `200` (or `503` when deps fail — by design)
- [ ] Invalid body → `400` with `error.code === "VALIDATION_ERROR"` + `requestId`
- [ ] Unknown route → `404` envelope, not HTML
- [ ] Missing env fails **at boot**, not mid-request
- [ ] No stack traces in JSON responses when `NODE_ENV=production`
- [ ] One framework only for this API (no parallel Express app)

---

## Security notes

| Topic | Practice |
|-------|----------|
| **CORS** | Deny-by-default; allow explicit origins — [`cors-cookies-csrf.md`](./cors-cookies-csrf.md) |
| **Body size** | Cap JSON body size at reverse proxy + app |
| **Headers** | Secure headers via proxy or small middleware (Helmet-class) — research: [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) |
| **Rate limits** | Auth + write routes — [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) |
| **Secrets** | Never log `Authorization`, cookies, or env dumps |
| **Trust proxy** | Only if you sit behind a known reverse proxy |

---

## Next steps

| Next | Guide |
|------|-------|
| Project layout | [`backend-project-layout.md`](./backend-project-layout.md) |
| Postgres + Drizzle | [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) |
| Sessions | [`auth-server-sessions.md`](./auth-server-sessions.md) |
| Pagination | [`pagination-filtering.md`](./pagination-filtering.md) |
| Integration tests | [`testcontainers-api.md`](./testcontainers-api.md) |

---

## Related

- Framework pick: [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md)
- API style: [`top-api-2026.md`](../../research/top-api-2026.md)
- Local stack: [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md)
