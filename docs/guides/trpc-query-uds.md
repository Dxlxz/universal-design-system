# tRPC + TanStack Query + UDS states

**Purpose:** Wire **tRPC** as the internal API, **TanStack Query** on the client, **Zod** at boundaries, and **UDS loading / empty / error** on every surface — with notes for **Next.js** and **Vite**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-api-2026.md`](../research/top-api-2026.md) · [`top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md) · [`top-forms-validation-2026.md`](../research/top-forms-validation-2026.md) · [`top-state-management-2026.md`](../research/top-state-management-2026.md) · [`top-typescript-tooling-2026.md`](../research/top-typescript-tooling-2026.md) · [`top-meta-frameworks-2026.md`](../research/top-meta-frameworks-2026.md) · [`top-testing-2026.md`](../research/top-testing-2026.md)  
**Entry:** APIs don’t paint pixels — UDS styles every async client call ([`AGENTS.md`](../../AGENTS.md)).

---

## Goal

| Goal | Non-goal |
|------|----------|
| End-to-end types: router → React | Public multi-language API (use REST/OpenAPI instead) |
| One Query cache for server state | Redux for every server list |
| Zod inputs shared / co-located | Trusting client-only validation |
| Loading + empty + error on lists/pages | Spinner-only or blank panels |

---

## When to use

| Situation | Approach |
|-----------|----------|
| TS monorepo, web (and maybe RN) only | **tRPC** ⭐ + TanStack Query ⭐ |
| Public / partner / multi-lang clients | **REST + OpenAPI** ([API research](../research/top-api-2026.md)) |
| Webhooks, OAuth callbacks, file presign | Route Handlers OK **alongside** tRPC |
| Super-simple one-off form | Server Action optional — don’t invent a second API style for everything |

**Do not use tRPC as:** the public partner API without a bridge plan; or dual tRPC + ad-hoc `fetch('/api')` for the same domain resources.

---

## Prerequisites

- TypeScript strict-ish monorepo or app.
- React 18/19 + Query already in stack decisions.
- Session/auth available in tRPC context ([`auth-ui-uds.md`](./auth-ui-uds.md)).
- UDS consumer packages for UI states (Button, Alert, Card / `.uds-*`).
- Zod as schema SSOT ([forms research](../research/top-forms-validation-2026.md)).

---

## Architecture sketch

```text
packages/api (or server/trpc)
  context.ts      → session, db, headers
  trpc.ts         → initTRPC + procedures (public / protected)
  routers/*.ts    → Zod input + resolve
  root.ts         → appRouter + AppRouter type export

Next App Router                         Vite SPA
  app/api/trpc/[trpc]/route.ts           server (Node/Hono) /trpc
  client: httpBatchLink + url             client: httpBatchLink → API origin
  optional RSC helpers                    cookies/CORS explicit

packages/app or apps/web
  trpc/client.ts  → createTRPCReact<AppRouter>()
  providers.tsx   → QueryClientProvider + trpc.Provider
  features/*      → useQuery / useMutation + UDS states
```

```text
Component
  isPending → skeleton / Button pending
  isError   → Alert + retry
  data[] length 0 → empty + CTA
  data      → render
```

---

## Step-by-step

### 1. Router & Zod (server)

```ts
// illustrative shape — follow current tRPC v11 docs for imports
import { z } from "zod";
// export const listProjectsInput = z.object({
//   q: z.string().max(100).optional(),
// });
// export const projectsRouter = router({
//   list: protectedProcedure
//     .input(listProjectsInput)
//     .query(async ({ ctx, input }) => { /* db */ }),
//   create: protectedProcedure
//     .input(z.object({ name: z.string().min(1).max(80) }))
//     .mutation(async ({ ctx, input }) => { /* db */ }),
// });
```

- **publicProcedure** vs **protectedProcedure** (throw `UNAUTHORIZED` if no session).
- Prefer **shared** Zod modules imported by forms and routers when shapes match.
- Map domain errors to stable codes/messages for the UI (not raw DB dumps).

### 2. Context

```ts
// context: { db, session, userId }
// Create per request from cookies / headers / Better Auth session
```

Never put secrets into procedure **outputs**.

### 3. Client setup (shared ideas)

```ts
// QueryClient: default staleTime tuned per app; mutations invalidateQueries
// trpc client: httpBatchLink({ url: "/api/trpc" })  // Next same-origin
// Vite: url: "http://localhost:4000/trpc" + credentials: "include" if cookies
```

Provider tree:

```text
QueryClientProvider
  trpc.Provider
    App
```

### 4. Next.js notes

| Topic | Practice |
|-------|----------|
| Route handler | App Router `app/api/trpc/[trpc]/route.ts` fetch adapter |
| Cookies / auth | Read session in `createContext` from request headers |
| RSC | Prefer client hooks for interactive lists; or server callers for first paint — pick one pattern per surface and document it |
| Server Actions | OK for isolated forms; **don’t** fork all CRUD away from tRPC without reason |
| CORS | Same-origin default — simplest |
| Env | `DATABASE_URL` etc. server-only |

### 5. Vite notes

| Topic | Practice |
|-------|----------|
| API host | Separate server (Hono/Fastify/Node) or fullstack framework |
| CORS | Explicit origin allowlist + `credentials` if cookie sessions |
| Proxy | Vite `server.proxy` `/trpc` → API in dev |
| Types | Export `AppRouter` type from API package; client depends on **type-only** import |
| Auth | Cookie SameSite + secure in prod; or bearer token storage policy (prefer httpOnly cookies) |

### 6. Query UI trio (UDS)

```tsx
// Illustrative — Button / Alert from @uds/react or .uds-btn / .uds-alert
function ProjectList() {
  const q = trpc.projects.list.useQuery({});

  if (q.isPending) {
    return /* skeleton rows matching list layout — not full-page spinner only */;
  }
  if (q.isError) {
    return (
      /* Alert status danger: icon + label + short why */
      /* Button onClick={() => q.refetch()}>Retry</Button> */
    );
  }
  if (q.data.length === 0) {
    return (
      /* Empty: message + one primary CTA → create project */
    );
  }
  return /* list of cards/rows */;
}
```

**Rules from empty/loading/error research:**

- Skeleton &gt; full-page spinner for content regions.
- Empty has **one** primary next action.
- Error has recovery (retry / support / navigate).
- Filtered-to-zero ≠ hard error — “No matches” + clear filters.
- Partial failure: section Alert; rest of page usable.

### 7. Mutations

```tsx
// const create = trpc.projects.create.useMutation({
//   onSuccess: async () => {
//     await utils.projects.list.invalidate();
//   },
// });
// Button disabled={create.isPending}
// on error: Alert or field errors from Zod flatten
```

- Pending on **control**, not whole app freeze.
- Dialog forms: disable submit while pending; keep Dialog open on error.
- Optimistic updates: optional; always reconcile on error.

### 8. Forms + Zod

- React Hook Form + `zodResolver(sameSchema)` for non-trivial forms.
- Server procedure uses the **same** schema (import shared).
- Field errors: `aria-invalid` + `aria-describedby`; labels always.
- Inputs on **card** surface.

### 9. Error shape for UI

| Kind | HTTP / tRPC | UI |
|------|-------------|-----|
| Validation | `BAD_REQUEST` + Zod flatten | Field errors |
| Auth | `UNAUTHORIZED` | Redirect login or Alert |
| Forbidden | `FORBIDDEN` | No-access empty |
| Not found | `NOT_FOUND` | Empty or 404 panel |
| Conflict | `CONFLICT` | Alert + refresh |
| Server | `INTERNAL_SERVER_ERROR` | Generic + retry; log id |

Expose a **request/correlation id** in logs for support; optional display in error detail.

### 10. Testing

- Router unit tests with mocked ctx ([`top-testing-2026.md`](../research/top-testing-2026.md)).
- Component tests: mock tRPC hooks or MSW — assert empty/error/loading branches exist.
- Don’t only test happy path.

---

## UDS UI states (checklist per surface)

| Surface | Pending | Empty | Error |
|---------|---------|-------|-------|
| List / table | Skeleton | CTA | Alert + retry |
| Detail page | Skeleton | Not found empty | Alert |
| Mutation button | `disabled` + pending label | — | Inline/form Alert |
| Infinite scroll | Bottom row skeleton | End message | Retry chunk |
| Settings load | Skeleton form | — | Alert |

Status tokens for semantic badges on entities (active/archived) — **icon + label + color**.  
Motion: chrome ≤150ms; honor reduced motion on skeletons.

---

## Security notes

| Rule | Why |
|------|-----|
| Auth in context + protected procedures | IDOR if you only hide buttons |
| Zod on every input | Injection / junk payloads |
| No secrets in outputs | Token leak |
| Cookie security / CSRF strategy | Session theft |
| Rate-limit expensive procedures | Abuse |
| Authorize **row-level** in resolver | tenant isolation |
| Don’t trust client `orgId` without membership check | Cross-tenant reads |
| Public procedures minimal | Attack surface |

---

## Verify

- [ ] `AppRouter` type flows to client (compile error if procedure renamed).
- [ ] Each primary list: pending / empty / error manually tested.
- [ ] Mutation invalidates the right queries.
- [ ] Unauthorized procedure → login path, not white screen.
- [ ] Vite CORS/cookie path works in dev and prod config.
- [ ] Next route handler mounted; batch link URL correct.
- [ ] No dual data layer (tRPC list + raw fetch same resource).
- [ ] Banned patterns: no emoji status; semantic tokens only.

```bash
pnpm run typecheck
pnpm run test
pnpm run verify   # when monorepo scripts exist
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`auth-ui-uds.md`](./auth-ui-uds.md) | Session in context |
| [`file-upload-presigned.md`](./file-upload-presigned.md) | Sign/complete as procedures or routes |
| [`billing-stripe-shell.md`](./billing-stripe-shell.md) | Billing queries + portal mutations |
| [`compose-fullstack-local.md`](./compose-fullstack-local.md) | Local API + DB + Redis |
| [`greenfield-app.md`](./greenfield-app.md) | Scaffold consumer |

---

## Decision block template

```text
Decision: Internal API = tRPC + TanStack Query + Zod
Public API later = REST/OpenAPI (if needed)
Why: TS monorepo, single web client
Rejected: GraphQL for simple CRUD; dual fetch styles
```
