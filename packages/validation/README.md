# `@uds/validation`

Shared **Zod** schemas and **`AppError`** helpers for Full-Stack UDS APIs — not a UI package.

**Motto:** *Simple. Optimal. No hidden debt.*

## Install

```bash
pnpm add @uds/validation zod
```

## Error codes

```ts
import { AppError, Errors, type ErrorCode } from "@uds/validation";

throw Errors.validation("Invalid body", details);
throw Errors.notFound("Item not found");
```

Registry (HTTP map + UI hints):  
[`docs/backend/guides/error-code-registry.md`](../../docs/backend/guides/error-code-registry.md)

## Envelope shape (client-safe)

```ts
type ApiErrorBody = {
  code: string;
  message: string;
  requestId: string;
  details?: unknown;
};
```

Never put stacks or secrets in `message` / `details` for clients.

## Health schemas

`healthResponseSchema` / `readinessResponseSchema` — used by reference `@uds/api`.

## Docs

- [`docs/backend/guides/error-handling-api.md`](../../docs/backend/guides/error-handling-api.md)  
- [`docs/backend/guides/zod-on-the-boundary.md`](../../docs/backend/guides/zod-on-the-boundary.md)  
- Reference API: `apps/api`
