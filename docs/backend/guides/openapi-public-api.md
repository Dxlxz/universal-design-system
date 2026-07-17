# Public REST + OpenAPI workflow

**Purpose:** Ship a **versioned public REST API** with an **OpenAPI 3.1 contract**, Zod-backed validation, a generated docs portal, and **contract tests** — without dual undocumented endpoints.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`../research/api-design-2026.md`](../research/api-design-2026.md) · [`../research/error-taxonomy-2026.md`](../research/error-taxonomy-2026.md) · [`../research/testing-backend-2026.md`](../research/testing-backend-2026.md) · [`../../research/top-api-2026.md`](../../research/top-api-2026.md) · [`../../research/top-api-docs-portals-2026.md`](../../research/top-api-docs-portals-2026.md) · [`../../research/top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md) · [`../../research/top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md)  
**Guides:** [`api-design-playbook.md`](./api-design-playbook.md) · [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) · [`error-handling-api.md`](./error-handling-api.md) · [`pagination-filtering.md`](./pagination-filtering.md) · [`hono-api-starter.md`](./hono-api-starter.md) · [`idempotency-store.md`](./idempotency-store.md) · [`api-keys.md`](./api-keys.md)  
**Decisions:** [`../decisions/CHEATSHEET.md`](../decisions/CHEATSHEET.md) · version pins [`../version-matrix-2026.md`](../version-matrix-2026.md)

**Hard product rule:** Public APIs return **JSON contracts**, not HTML/CSS/UDS class maps. Loading/empty/error **presentation** stays on the client.

---

## Goal

| Goal | Non-goal |
|------|----------|
| One **OpenAPI SSOT** (or generated from Zod/routes) for `/v1` | Hand-written Markdown-only partner docs that drift |
| Zod validate every public input | Trusting TypeScript types alone |
| Portal partners can browse + try | Shipping three competing public styles (REST + ad-hoc RPC + GraphQL) |
| Contract tests that fail on break | “We’ll document it later” |
| Path version `/v1` ⭐ | Query `?version=` as the only scheme |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Partners, mobile, multi-language clients | **REST + OpenAPI** ⭐ |
| Internal TS monorepo only | tRPC + Zod — still reuse error/pagination rules ([`trpc-query-uds.md`](../../guides/trpc-query-uds.md)) |
| Need OpenAPI **from** Zod | `@hono/zod-openapi` or `@asteasolutions/zod-to-openapi` ⭐ |
| Already Fastify + plugin culture | `@fastify/swagger` + Zod/typebox — same versioning rules |

**Do not use:** OpenAPI as a post-hoc export of broken routes; dual public REST and GraphQL for the same domain without a written plan.

---

## Prerequisites

- Hono or Fastify API starter ([`hono-api-starter.md`](./hono-api-starter.md) / [`fastify-api-starter.md`](./fastify-api-starter.md)).
- Stable error envelope ([`error-handling-api.md`](./error-handling-api.md)).
- Auth model for machines ([`api-keys.md`](./api-keys.md)) and/or OAuth/session as documented.
- CI that can run tests + optionally regenerate the OpenAPI artifact.

---

## Defaults (copy this)

| Concern | Pick |
|---------|------|
| Style | **REST + OpenAPI 3.1** ⭐ |
| Version | **URL path `/v1/...`** ⭐ |
| Schema source | **Zod on the boundary** → OpenAPI ⭐ |
| Hono path | **`@hono/zod-openapi`** ⭐ |
| Fastify path | `@fastify/swagger` + Zod/typebox |
| Portal | Scalar / Redoc / Stoplight — one ⭐ |
| Client types (optional) | `openapi-typescript` / Orval |
| Contract tests | Schemathesis / Dredd / Pact as needed ⭐ |
| Idempotent creates | `Idempotency-Key` — [`idempotency-store.md`](./idempotency-store.md) |
| Lists | Cursor pagination — [`pagination-filtering.md`](./pagination-filtering.md) |

---

## Architecture sketch

```text
Zod schemas (boundary)
        │
        ▼
  Route registry (Hono OpenAPIHono / Fastify)
        │
        ├── runtime validation (reject bad input)
        ├── OpenAPI document (JSON/YAML artifact)
        │         │
        │         ├── Docs portal (Scalar/Redoc)
        │         ├── Client codegen (optional)
        │         └── Contract tests in CI
        │
        ▼
  Domain services → Postgres (JSON DTO out, not DB rows)
```

```text
/v1/projects          public contract
/v1/openapi.json      machine-readable SSOT export
/docs                 human portal (auth gate optional)
```

---

## Step-by-step

### 1. Mount under `/v1`

```ts
// sketch — composition root
import { OpenAPIHono } from "@hono/zod-openapi";

const app = new OpenAPIHono();
const v1 = new OpenAPIHono();

// register routes on v1
app.route("/v1", v1);

// never mix unversioned breaking public routes alongside /v1 without a plan
```

**Rules:**

| Rule | Why |
|------|-----|
| All partner routes under `/v1` | Obvious, gateway-friendly |
| Additive fields stay on `/v1` | Avoid version churn |
| Breaking rename/type change → `/v2` or long deprecation | Mobile clients freeze |
| Internal-only routes not in public OpenAPI | Don’t leak admin surface |

### 2. Zod + OpenAPI route (Hono)

```ts
// sketch — modules/projects/routes.ts
import { createRoute, z } from "@hono/zod-openapi";
import { OpenAPIHono } from "@hono/zod-openapi";

const ProjectDto = z
  .object({
    id: z.string().uuid().openapi({ example: "…" }),
    name: z.string().min(1).max(80),
    createdAt: z.string().datetime(),
  })
  .openapi("Project");

const CreateProjectBody = z
  .object({
    name: z.string().trim().min(1).max(80),
  })
  .openapi("CreateProjectBody");

const ErrorBody = z
  .object({
    code: z.string(),
    message: z.string(),
    requestId: z.string().optional(),
    details: z.unknown().optional(),
  })
  .openapi("Error");

const createProjectRoute = createRoute({
  method: "post",
  path: "/projects",
  tags: ["Projects"],
  summary: "Create a project",
  security: [{ ApiKeyAuth: [] }],
  request: {
    body: {
      content: {
        "application/json": { schema: CreateProjectBody },
      },
      required: true,
    },
    headers: z.object({
      "Idempotency-Key": z.string().min(8).max(128).optional(),
    }),
  },
  responses: {
    201: {
      description: "Created",
      content: { "application/json": { schema: ProjectDto } },
    },
    400: {
      description: "Validation error",
      content: { "application/json": { schema: ErrorBody } },
    },
    401: {
      description: "Unauthorized",
      content: { "application/json": { schema: ErrorBody } },
    },
    409: {
      description: "Idempotency conflict",
      content: { "application/json": { schema: ErrorBody } },
    },
  },
});

export const projectsApp = new OpenAPIHono();

projectsApp.openapi(createProjectRoute, async (c) => {
  const body = c.req.valid("json");
  // authz + domain…
  const project = await createProject(c.get("tenantId"), body);
  return c.json(project, 201);
});
```

### 3. Alternative: Fastify + swagger

```ts
// sketch — register once
await app.register(import("@fastify/swagger"), {
  openapi: {
    openapi: "3.1.0",
    info: { title: "Acme Public API", version: "1.0.0" },
    servers: [{ url: "https://api.example.com/v1" }],
  },
});
// routes declare schema; export JSON in CI
```

Same rules: `/v1`, Zod/typebox on boundary, stable error codes.

### 4. Export the OpenAPI document

```ts
// sketch — Hono
v1.doc("/openapi.json", {
  openapi: "3.1.0",
  info: {
    title: "Acme Public API",
    version: "1.0.0",
    description: "Partner-facing REST. JSON only.",
  },
  servers: [{ url: "https://api.example.com/v1" }],
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: "apiKey",
        in: "header",
        name: "X-Api-Key",
      },
    },
  },
});
```

**CI artifact (recommended):**

```bash
# sketch — fail build if contract drifts from golden file
curl -sf http://localhost:3000/v1/openapi.json -o openapi.json
# or generate offline from route registry
git diff --exit-code openapi/openapi.json
```

Commit `openapi/openapi.json` (or generate deterministically in CI) so review diffs show contract changes.

### 5. Generate the portal

| Option | Role |
|--------|------|
| **Scalar** ⭐ | Modern try-it UX |
| **Redoc** | Read-focused reference |
| **Stoplight Elements** | Productized docs |
| **Swagger UI** | Familiar; heavier |

```ts
// sketch — mount Scalar against your doc URL
// @scalar/hono-api-reference or static host of openapi.json
app.get("/docs", scalar({ url: "/v1/openapi.json" }));
```

**Portal rules:**

| Rule | Why |
|------|-----|
| Prod portal may require auth | Don’t advertise admin ops publicly |
| Examples use realistic UUIDs / dates | Copy-paste works |
| Document rate limits + idempotency | Partners retry correctly |
| Link error `code` catalog | UDS and partners map codes, not English alone |

### 6. Optional client codegen

```bash
# sketch
pnpm dlx openapi-typescript ./openapi/openapi.json -o packages/api-client/schema.d.ts
# or Orval → fetch client + React Query hooks (server types only on server)
```

Never ship server secrets or internal admin routes into public codegen packages.

### 7. Contract tests (pointer)

Treat OpenAPI as **executable**:

| Layer | Tool class | What it catches |
|-------|------------|-----------------|
| **Schema conformance** | Schemathesis / Dredd / Prism | Response shape drift, missing status |
| **Consumer-driven** | Pact | Breaking partner expectations |
| **Golden OpenAPI** | `git diff --exit-code` | Unreviewed contract edits |
| **Integration** | Testcontainers + real HTTP | Authz + DB together |

```ts
// sketch — minimal smoke: response matches response schema
// Prefer a dedicated contract suite over asserting every field in unit tests
import { validateResponse } from "./openapi-assert"; // your helper

const res = await app.request("/v1/projects", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "x-api-key": testKey,
    "idempotency-key": "test-1",
  },
  body: JSON.stringify({ name: "Alpha" }),
});
expect(res.status).toBe(201);
await validateResponse("post", "/projects", 201, await res.json());
```

Deep research: [`../../research/top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md) · patterns [`../research/testing-backend-2026.md`](../research/testing-backend-2026.md).

### 8. Versioning & deprecation

| Change | Action |
|--------|--------|
| Add optional field / endpoint | Same `/v1`; document |
| Soft enum expand | Document; clients tolerate unknown |
| Rename/remove/change meaning | `/v2` **or** long deprecation + `Sunset` header |
| Security scheme change | Major version + migration guide |

```http
Deprecation: true
Sunset: Sat, 01 Nov 2026 00:00:00 GMT
Link: </v2/projects>; rel="successor-version"
```

### 9. Public surface checklist (musts from playbook)

| Must | Guide |
|------|-------|
| Validate all input | [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) |
| Stable error `code` | [`error-handling-api.md`](./error-handling-api.md) |
| Cursor lists | [`pagination-filtering.md`](./pagination-filtering.md) |
| Idempotency on money/create | [`idempotency-store.md`](./idempotency-store.md) |
| Authz every method | [`rbac-server.md`](./rbac-server.md) · [`api-keys.md`](./api-keys.md) |
| Rate limit abuse routes | [`rate-limit-redis.md`](./rate-limit-redis.md) |
| No raw DB rows on the wire | Explicit DTOs |

Full must/avoid list: [`api-design-playbook.md`](./api-design-playbook.md).

---

## Security notes

| Rule | Why |
|------|-----|
| Don’t publish internal admin OpenAPI as public | Attack surface |
| API keys hashed at rest | [`api-keys.md`](./api-keys.md) |
| No stack/SQL in error bodies | [`error-handling-api.md`](./error-handling-api.md) |
| HTTPS only in servers list for prod | MITM |
| Portal try-it against sandbox, not prod secrets | Key leak |
| PII examples scrubbed | Docs are a data path |

---

## Verify

- [ ] Every public route lives under `/v1` and appears in OpenAPI **or** is explicitly internal-only.
- [ ] `GET /v1/openapi.json` (or committed artifact) is **3.1** and validates.
- [ ] Invalid body → **400** with stable `code` + field errors; not 500.
- [ ] Portal renders from the same artifact CI tests.
- [ ] Contract test fails if a required response field is removed.
- [ ] Breaking change either stays additive or lands as `/v2` with migration notes.
- [ ] Idempotency + pagination documented for create/list endpoints.

```bash
# sketch local
pnpm --filter api dev
curl -s localhost:3000/v1/openapi.json | head
# open /docs
pnpm --filter api test:contract
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`api-design-playbook.md`](./api-design-playbook.md) | Must / avoid / tips |
| [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) | Parse at the edge |
| [`error-handling-api.md`](./error-handling-api.md) | Envelope partners map |
| [`pagination-filtering.md`](./pagination-filtering.md) | Cursor + allowlists |
| [`idempotency-store.md`](./idempotency-store.md) | Idempotency-Key store |
| [`hono-api-starter.md`](./hono-api-starter.md) | Greenfield host |
| [`api-keys.md`](./api-keys.md) | Machine auth |
| [`../research/api-design-2026.md`](../research/api-design-2026.md) | Versioning & LRO research |

---

## Decision block template

```text
Decision: Public API = REST + OpenAPI 3.1 under /v1
Schema source: Zod → @hono/zod-openapi (or Fastify swagger)
Artifact: committed openapi/openapi.json + CI golden check
Portal: Scalar (or Redoc) from same artifact
Contract tests: Schemathesis/Pact as needed
Not chosen: unversioned REST, dual GraphQL public surface, Markdown-only SSOT
```
