---
name: uds-api
description: >
  Adds or changes API endpoints the UDS way — Zod on the boundary, AppError
  codes from @uds/validation, JSON not UI, modular handlers. Use when adding
  routes, procedures, error shapes, or wiring the reference Hono API.
---

# UDS API skill

**Motto:** *Simple. Optimal. No hidden debt.*  
**No `@uds/server` package** — patterns live in docs + `@uds/validation` + `apps/api`.

## Steps

1. Read `docs/backend/decisions/CHEATSHEET.md`  
2. Error codes: `docs/backend/guides/error-code-registry.md` + `@uds/validation`  
3. Validate input with **Zod** at the edge  
4. Throw `AppError` / `Errors.*` — never leak stacks  
5. Return JSON data envelopes only (**JSON not UI**)  
6. Lists: prefer cursor pagination  
7. Full-stack PR: `agents/PR-CHECKLIST-FULLSTACK.md`  
8. Optional: Decision block if choosing Hono vs Fastify vs tRPC  

## Reference

| Piece | Path |
|-------|------|
| Hono app | `apps/api` |
| Items CRUD demo | `apps/api/src/routes/v1/items.ts` |
| Validation | `packages/validation` |
| Playbook | `docs/backend/guides/api-design-playbook.md` |
| Hono starter | `docs/backend/guides/hono-api-starter.md` |
| Zod boundary | `docs/backend/guides/zod-on-the-boundary.md` |

## Skeleton (Hono)

```ts
import { z } from "zod";
import { AppError, Errors } from "@uds/validation";

const bodySchema = z.object({ name: z.string().trim().min(1) });

// parse → domain → c.json({ data }, status)
// on failure: throw Errors.validation(...) or new AppError(...)
```

## Forbidden

- HTML / CSS class maps in JSON  
- Trusting `orgId` from body without membership check  
- Dual ORM or dual job systems for the same work  
- Microservices for a 3-route CRUD without force  

## Verify

```bash
pnpm --filter @uds/validation build
pnpm --filter @uds/api typecheck   # if available
pnpm run verify
```

Skill companion: `uds-verify`.
