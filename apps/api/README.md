# `@uds/api` — reference Hono API skeleton

**Purpose:** Minimal **Hono + Zod** HTTP API that demonstrates UDS backend patterns (request id, stable error envelope, boundary validation).  
**Not production:** data is an **in-memory** map. No auth, no Postgres, no secrets.

**Motto:** *Simple. Optimal. No hidden debt.*

---

## Run

```bash
# from monorepo root
pnpm install
pnpm --filter @uds/validation build
pnpm --filter @uds/api dev
```

Default: **http://127.0.0.1:8787** (`PORT` overrides).

| Method | Path | Notes |
|--------|------|--------|
| `GET` | `/health` | Liveness JSON |
| `GET` | `/v1/items` | List in-memory items |
| `POST` | `/v1/items` | Body `{ "name": string }` → 201 |

Errors return a flat envelope:

```json
{ "code": "VALIDATION_ERROR", "message": "…", "requestId": "…", "details": {} }
```

Response header: `x-request-id` (echoes client header or generates a UUID).

---

## Layout

```text
src/
  index.ts              → Node serve
  app.ts                → Hono + middleware + onError
  middleware/request-id.ts
  routes/health.ts
  routes/v1/items.ts
  store/items.ts        → in-memory demo only
```

Shared types/errors: **`@uds/validation`**.

---

## Day one with UI

```bash
# repo root — API + Vite playground together
pnpm day1
# UI: http://127.0.0.1:5173  (proxies /api → this server)
```

Smoke (API running): `pnpm smoke:api` · CI one-shot: `pnpm smoke:api:ci`

## Pair with docs

| Topic | Guide |
|-------|--------|
| Greenfield Hono | [`docs/backend/guides/hono-api-starter.md`](../../docs/backend/guides/hono-api-starter.md) |
| Errors | [`docs/backend/guides/error-handling-api.md`](../../docs/backend/guides/error-handling-api.md) |
| Zod boundary | [`docs/backend/guides/zod-on-the-boundary.md`](../../docs/backend/guides/zod-on-the-boundary.md) |
| Health | [`docs/backend/guides/health-readiness.md`](../../docs/backend/guides/health-readiness.md) |
| Decisions | [`docs/backend/decisions/CHEATSHEET.md`](../../docs/backend/decisions/CHEATSHEET.md) |
| Naming · API dialect | [`docs/guides/naming-standardization-versioning-playbook.md`](../../docs/guides/naming-standardization-versioning-playbook.md) · [`docs/backend/guides/api-design-playbook.md`](../../docs/backend/guides/api-design-playbook.md) |

**Hard rules:** JSON not UI · authz on the server (add when you leave demo) · validate every input · camelCase JSON · stable error codes.

---

## Scripts

| Script | |
|--------|--|
| `dev` | `tsx watch` |
| `build` | `tsup` → `dist/` |
| `start` | `node dist/index.js` |
| `typecheck` | `tsc --noEmit` |

License: MIT.
