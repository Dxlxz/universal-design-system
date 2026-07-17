# Zod on the boundary

**Purpose:** Use **Zod as the trust boundary** for every external input (body, query, params, headers, webhooks, env) — and optionally for outbound DTO shaping — without dual schema systems.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-forms-validation-2026.md`](../../research/top-forms-validation-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-typescript-tooling-2026.md`](../../research/top-typescript-tooling-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`error-handling-api.md`](./error-handling-api.md) · [`hono-api-starter.md`](./hono-api-starter.md) · [`fastify-api-starter.md`](./fastify-api-starter.md) · UI forms: [`forms-rhf-zod.md`](../../guides/forms-rhf-zod.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Server never trusts client types | Zod for every internal function argument |
| Shared schemas where monorepo helps | Shipping server secrets in client bundles |
| Stable validation errors for UI | Yup + Zod + class-validator together |
| Env & webhooks validated too | “It’s TypeScript so it’s safe” |

---

## Hard rules

1. **Every HTTP input path parses with Zod** (or one chosen schema lib — not three).
2. **Client Zod is UX; server Zod is security** — re-validate always.
3. **Parse, don’t cast** — avoid `as CreateUser` on `req.body`.
4. **Prefer `safeParse` at edges** when you map to `AppError`; `parse` is OK if a global handler maps `ZodError`.
5. **Don’t put DB row types on the wire unchanged** — explicit output schemas when shape stability matters.
6. **Coercion is intentional** — `z.coerce.number()` for query strings only where you mean it.

---

## What is “the boundary”?

```text
                    ┌──────────────────────────────────────┐
  Browser / partner │  body · query · params · headers     │
  Webhooks / queues │  env · files meta · JWT claims*      │
                    └──────────────────┬───────────────────┘
                                       │  Zod safeParse
                                       ▼
                               Trusted domain types
                                       │
                                       ▼
                               DB / services / jobs

* Prefer verifying JWT with a library, then Zod the claims payload.
```

Internal service-to-service calls inside one process do **not** need Zod on every hop.

---

## Step-by-step

### 1. Single schema module per resource

```ts
// modules/projects/schemas.ts
import { z } from "zod";

export const projectId = z.string().uuid();

export const createProjectBody = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(2000).optional(),
});

export const listProjectsQuery = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(200).optional(),
});

export const projectDto = z.object({
  id: projectId,
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.string().datetime(),
});

export type CreateProjectBody = z.infer<typeof createProjectBody>;
export type ListProjectsQuery = z.infer<typeof listProjectsQuery>;
export type ProjectDto = z.infer<typeof projectDto>;
```

### 2. Parse helper → AppError

```ts
// lib/parse.ts
import type { z } from "zod";
import { AppError } from "./errors.js";

export function parseOrThrow<T extends z.ZodTypeAny>(
  schema: T,
  data: unknown,
  message = "Invalid request",
): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new AppError("VALIDATION_ERROR", message, 400, result.error.flatten());
  }
  return result.data;
}
```

### 3. Hono route

```ts
import { Hono } from "hono";
import { createProjectBody, listProjectsQuery, projectDto } from "./schemas.js";
import { parseOrThrow } from "../../lib/parse.js";

export const projectsRoutes = new Hono()
  .get("/", async (c) => {
    const query = parseOrThrow(listProjectsQuery, c.req.query());
    const rows = await listProjects(query);
    // optional output gate:
    const data = rows.map((r) => projectDto.parse(toDto(r)));
    return c.json({ data, ...pageMeta });
  })
  .post("/", async (c) => {
    const body = parseOrThrow(createProjectBody, await c.req.json());
    const created = await createProject(body);
    return c.json({ data: projectDto.parse(toDto(created)) }, 201);
  });
```

### 4. Fastify route

```ts
app.post("/v1/projects", async (req, reply) => {
  const body = parseOrThrow(createProjectBody, req.body);
  const created = await createProject(body);
  return reply.code(201).send({ data: projectDto.parse(toDto(created)) });
});
```

### 5. Env is a boundary

```ts
// env.ts — boot only
const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(32),
  NODE_ENV: z.enum(["development", "test", "production"]),
});
export const env = envSchema.parse(process.env);
```

### 6. Webhooks

```ts
// After signature verification (Stripe/Resend/etc.):
const event = stripeEventSchema.safeParse(rawJson);
if (!event.success) {
  throw new AppError("VALIDATION_ERROR", "Unknown webhook shape", 400, event.error.flatten());
}
// switch (event.data.type) ...
```

Never process webhooks on shape alone without **signature** checks.

### 7. Sharing schemas with the client (monorepo)

| Approach | When |
|----------|------|
| `packages/api-contracts` with Zod | Same TS monorepo; forms + API |
| OpenAPI generate | Multi-lang / public API |
| Duplicate slim client schema | Only if package boundary is painful — keep server stricter |

```ts
// packages/api-contracts/src/project.ts
export { createProjectBody, projectDto } from "./schemas/project.js";
```

**UI still re-validates for UX** ([`forms-rhf-zod.md`](../../guides/forms-rhf-zod.md)); server remains source of truth for acceptance.

### 8. Query string pitfalls

```ts
// BAD: z.number() on query — query values are strings
// GOOD:
z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  active: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});
```

### 9. Strip unknown keys

```ts
// Prefer default strip on objects for bodies
z.object({ name: z.string() }); // unknown keys stripped

// Use .strict() when you want to reject unknown keys (public APIs, webhooks)
z.object({ name: z.string() }).strict();
```

---

## Output schemas (when worth it)

| Use output Zod | Skip |
|----------------|------|
| Public/versioned API stability | Internal-only throwaway prototype |
| Hiding internal columns (`passwordHash`, flags) | Trusted SSR same package |
| Contract tests | Logging-only DTOs |

```ts
function toDto(row: ProjectRow): ProjectDto {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
  };
}
```

---

## Verify checklist

- [ ] No `req.body as T` / `as any` on inputs
- [ ] Params (`:id`) parsed (uuid/cuid/ulid as appropriate)
- [ ] List query has **max limit** (DoS)
- [ ] Validation failures → `400` + stable `VALIDATION_ERROR` — [`error-handling-api.md`](./error-handling-api.md)
- [ ] Env fails boot on missing secrets
- [ ] Webhooks: signature **then** Zod
- [ ] Client bundle does not include server-only schemas with secrets/logic
- [ ] One schema library in the API (Zod ⭐ unless Fastify TypeBox is intentional)

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Mass assignment** | Explicit allowlists via Zod object keys — never bind full `req.body` to DB update |
| **Prototype pollution** | Don’t merge raw JSON into objects blindly; Zod parse returns plain data |
| **ReDoS** | Avoid pathological unbounded regex in schemas; prefer length caps |
| **File uploads** | Validate meta (size/mime) separately; content scan as needed — not only Zod |
| **Error details** | `flatten()` is OK for field errors; never include stack or SQL in `details` |

---

## Related

- Pagination inputs: [`pagination-filtering.md`](./pagination-filtering.md)
- API keys headers: [`api-keys.md`](./api-keys.md)
- Research: [`top-forms-validation-2026.md`](../../research/top-forms-validation-2026.md)
