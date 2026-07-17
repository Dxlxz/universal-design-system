# Error handling for APIs

**Purpose:** One **stable error envelope**, typed `AppError`, correct HTTP status mapping, and safe logging — so UDS UI and clients can show honest states.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-empty-loading-error-2026.md`](../../research/top-empty-loading-error-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) · UI: [`async-states-empty-error.md`](../../guides/async-states-empty-error.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Predictable `{ error: { code, message, requestId } }` | Framework-default HTML error pages for APIs |
| Domain throws `AppError`; HTTP layer maps | `try/catch` copy-paste in every route |
| 4xx for client, 5xx for server | Returning 200 with `{ success: false }` for everything |
| Logs have stack + requestId | Stacks in production JSON bodies |

---

## Canonical envelope

```ts
type ApiErrorBody = {
  error: {
    code: string;          // stable machine code
    message: string;       // safe for humans / UI
    requestId: string;     // correlation
    details?: unknown;     // field errors, optional
  };
};
```

**Success** stays simple:

```ts
// single
{ data: T }
// list
{ data: T[], page: { nextCursor?: string, limit: number } }
```

Don’t nest three styles (`result`, `payload`, `items`) without a migration plan.

---

## Status ↔ code map (default)

| HTTP | `code` | When |
|------|--------|------|
| 400 | `VALIDATION_ERROR` | Zod / bad input |
| 401 | `UNAUTHORIZED` | Missing/invalid session or API key |
| 403 | `FORBIDDEN` | Authenticated but not allowed |
| 404 | `NOT_FOUND` | Resource missing **or** hide existence (same as 403 when needed) |
| 409 | `CONFLICT` | Unique violation, version conflict |
| 422 | `UNPROCESSABLE` | Semantically invalid (optional; or fold into 400) |
| 429 | `RATE_LIMITED` | Throttle — include `Retry-After` |
| 500 | `INTERNAL` | Unexpected |
| 503 | `NOT_READY` / `DEPENDENCY_UNAVAILABLE` | Readiness / dependency down |

---

## Step-by-step

### 1. AppError

```ts
// lib/errors.ts
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL";

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly status: number = 400,
    public readonly details?: unknown,
    public readonly expose = true,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const Errors = {
  validation: (message: string, details?: unknown) =>
    new AppError("VALIDATION_ERROR", message, 400, details),
  unauthorized: (message = "Authentication required") =>
    new AppError("UNAUTHORIZED", message, 401),
  forbidden: (message = "Forbidden") =>
    new AppError("FORBIDDEN", message, 403),
  notFound: (message = "Not found") =>
    new AppError("NOT_FOUND", message, 404),
  conflict: (message: string, details?: unknown) =>
    new AppError("CONFLICT", message, 409, details),
  rateLimited: (message = "Too many requests") =>
    new AppError("RATE_LIMITED", message, 429),
  internal: (message = "Internal server error") =>
    new AppError("INTERNAL", message, 500, undefined, false),
};
```

### 2. Map unknown → response

```ts
// lib/to-error-body.ts
import { AppError } from "./errors.js";
import { ZodError } from "zod";

export function toErrorResponse(err: unknown, requestId: string) {
  if (err instanceof AppError) {
    return {
      status: err.status,
      body: {
        error: {
          code: err.code,
          message: err.expose ? err.message : "Internal server error",
          requestId,
          details: err.details,
        },
      },
      logLevel: err.status >= 500 ? "error" : "warn",
    } as const;
  }

  if (err instanceof ZodError) {
    return {
      status: 400,
      body: {
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request",
          requestId,
          details: err.flatten(),
        },
      },
      logLevel: "warn" as const,
    };
  }

  // Postgres unique violation example (pg / drizzle)
  const code = (err as { code?: string })?.code;
  if (code === "23505") {
    return {
      status: 409,
      body: {
        error: {
          code: "CONFLICT",
          message: "Resource already exists",
          requestId,
        },
      },
      logLevel: "warn" as const,
    };
  }

  return {
    status: 500,
    body: {
      error: {
        code: "INTERNAL",
        message: "Internal server error",
        requestId,
      },
    },
    logLevel: "error" as const,
  };
}
```

### 3. Hono `onError`

```ts
app.onError((err, c) => {
  const requestId = c.get("requestId") ?? "unknown";
  const { status, body, logLevel } = toErrorResponse(err, requestId);
  if (logLevel === "error") console.error({ err, requestId });
  else console.warn({ err: err instanceof Error ? err.message : err, requestId });
  if (status === 429) c.header("Retry-After", "60");
  return c.json(body, status as 400);
});
```

### 4. Fastify `setErrorHandler`

```ts
app.setErrorHandler((err, req, reply) => {
  const { status, body, logLevel } = toErrorResponse(err, req.id);
  if (logLevel === "error") req.log.error({ err });
  else req.log.warn({ err: err.message });
  if (status === 429) reply.header("Retry-After", "60");
  return reply.status(status).send(body);
});
```

### 5. Throw in domain

```ts
// service
if (!project) throw Errors.notFound("Project not found");
if (project.ownerId !== user.id) throw Errors.forbidden();
if (await nameTaken(input.name)) throw Errors.conflict("Name already in use");
```

Routes stay thin — no status arithmetic.

### 6. Client / UDS mapping (product)

| API | UI |
|-----|-----|
| 401 | Sign-in redirect / session expired alert |
| 403 | Forbidden empty state + support path |
| 404 | Not found empty state |
| 400 + field details | Field errors on form |
| 429 | Wait / retry messaging |
| 500 | Generic error + retry + requestId for support |

UI patterns: [`async-states-empty-error.md`](../../guides/async-states-empty-error.md). Status always **icon + label + color** on the client.

---

## Not-found vs forbidden (existence)

For private resources, prefer **404** (or uniform 404) so IDs are not enumerable:

```ts
const row = await repo.find(id);
if (!row || row.tenantId !== ctx.tenantId) throw Errors.notFound();
```

Log the real reason server-side if needed for audit.

---

## Verify checklist

- [ ] All error responses share the same JSON shape
- [ ] Every response includes `requestId` (echo `x-request-id`)
- [ ] Production 500 bodies never include stack / SQL / env
- [ ] Zod failures are 400, not 500
- [ ] Unique violations → 409 (or domain conflict message)
- [ ] Rate limits set `Retry-After` when applicable
- [ ] Domain code throws `AppError`, not `reply.code()` from services
- [ ] UI can display `message` safely (no raw HTML from server)

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Info leak** | Generic message for auth failures on login (“Invalid credentials”) |
| **Enumeration** | Same timing/message for unknown user vs bad password where feasible |
| **details** | Field paths OK; never dump whole request or row |
| **Logging** | Redact Authorization, cookies, tokens, PII as policy requires |
| **CORS errors** | Don’t confuse browser CORS failures with API 500s — client network error |

---

## Related

- Boundary validation: [`zod-on-the-boundary.md`](./zod-on-the-boundary.md)
- Health: [`health-readiness.md`](./health-readiness.md)
- Rate limits: [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md)
