# Top backend HTTP frameworks (2026 research)

**Purpose:** Pick the **HTTP server / API framework** that hosts your product backend — not the client data layer (that’s Query) and not the RPC style alone (that’s tRPC/OpenAPI).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Frameworks don’t style UI; UDS still owns loading/error/empty around every client call. Pick a server that keeps latency, validation, and error shapes predictable.  
**Scope:** TypeScript/Node (and Bun/edge) HTTP frameworks; when Next route handlers are enough; tRPC as procedure layer *on top of* a host, not as a substitute for “which server.”

**Companions:** [`top-api-2026.md`](./top-api-2026.md) · [`top-js-runtimes-2026.md`](./top-js-runtimes-2026.md) · [`top-hosting-2026.md`](./top-hosting-2026.md) · [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) · [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-realtime-2026.md`](./top-realtime-2026.md)

Sources: Hono / Fastify / NestJS / Express 2026 roundups; Elysia + Bun docs; h3 / Nitro (Nuxt / unjs) patterns; tRPC adapter guides; Next.js Route Handlers best practices; “framework vs library” ops-debt writeups.

---

## Layers (don’t confuse them)

| Layer | Job | Examples |
|-------|-----|----------|
| **HTTP framework** | Routes, middleware, body parse, status codes | Hono, Fastify, Nest, Express, Elysia, h3 |
| **Procedure / contract** | Typed procedures, OpenAPI, RPC | tRPC, ts-rest, oRPC, OpenAPI codegen |
| **Validation** | Input/output schemas | Zod, Valibot, TypeBox, Fastify schema |
| **Host / runtime** | Where it runs | Node, Bun, Workers, Deno, Next runtime |
| **Deploy unit** | How it ships | Container, serverless function, edge isolate |

**Rule:** Choose **one HTTP host** + **one primary contract style** (tRPC *or* REST/OpenAPI). Stacking Express + Nest + ad-hoc Next handlers for the same domain = hidden debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One primary HTTP framework** | Dual servers for the same domain API drift errors and auth |
| **Validate every input on the server** | Client types are not trust |
| **Stable error shape** | UI needs codes + human messages — not raw stack dumps |
| **Authz on every mutation** | Middleware ≠ “we checked once at login” |
| **Idempotency for money / webhooks** | Retries will happen — see webhooks research |
| **Don’t Nest a CRUD MVP** | Structure tax without team size to pay it |
| **Edge ≠ full Node** | Know runtime limits before you pick Hono-on-Workers for native modules |
| **Next handlers are a host, not a platform** | Fine for webhooks/uploads/BFF; not automatic multi-client API home |

---

## Top 10

| # | Name | Style | Best for | UDS / product stance |
|---|------|-------|----------|----------------------|
| **1** | **[Hono](https://hono.dev)** | Ultra-light multi-runtime HTTP | Edge, Workers, thin REST/BFF, portable TS APIs | ⭐ **Default portable / edge API** |
| **2** | **[Fastify](https://fastify.dev)** | High-perf Node HTTP + schema culture | Throughput Node services, plugins, traditional APIs | ⭐ **Default Node long-running API** |
| **3** | **[NestJS](https://nestjs.com)** | Opinionated full framework (DI, modules) | Large teams, enterprise structure, multi-service Node | Only if team wants full framework |
| **4** | **[Express](https://expressjs.com)** | Minimal middleware host | Legacy codebases, simplest glue, widest tutorials | Legacy-ok; not greenfield ideal |
| **5** | **[Elysia](https://elysiajs.com)** | Bun-first typed framework | Bun-native APIs, end-to-end types, speed | ⭐ When **Bun** is intentional runtime |
| **6** | **[h3](https://github.com/unjs/h3) / [Nitro](https://nitro.build)** | unjs HTTP + deploy runtime | Nuxt/Nitro servers, multi-deploy presets | ⭐ Nuxt / unjs ecosystem |
| **7** | **[Koa](https://koajs.com)** | Async middleware (Express lineage) | Cleaner middleware than classic Express | Niche; team preference |
| **8** | **tRPC** (procedure layer) | Typed RPC over HTTP/WS adapters | TS monorepo internal APIs | ⭐ **Default internal contract** — not “the server” |
| **9** | **Next.js Route Handlers** / Server Actions | Framework-native HTTP | Uploads, webhooks, cookie mutations, small BFF | ⭐ When **enough**; not everything |
| **10** | **oRPC / ts-rest / OpenAPI-first** | Typed + public docs | Want RPC DX *and* REST surface | Rising 2026 hybrid path |

**Honorable:** Encore.ts, AdonisJS, Feathers, Restify (legacy), Node native `http` only for tiny tools, Cloudflare Workers “raw” router, AWS Lambda Function URLs + thin router, GraphQL Yoga as *query* host (see API doc — different contract).

---

## Comparison matrix

| Framework | Runtime fit | Throughput feel | Structure | Edge | Learning | Debt if misused |
|-----------|-------------|-----------------|-----------|------|----------|-----------------|
| **Hono** | Node / Bun / Workers / Deno | Excellent | You compose | **Best** | Low | Reinvent auth/validation sprawl |
| **Fastify** | **Node** (primary) | **Excellent** | Plugins + schemas | Weak | Low–Med | Plugin zoo; ignore schemas |
| **NestJS** | Node (main) | Good | **Highest** | Heavier | High | Over-architecture small apps |
| **Express** | Node | OK (not top) | Minimal | Weak | **Lowest** | Unstructured mega-apps |
| **Elysia** | **Bun** | Excellent | Typed routes | Bun path | Low–Med | Bun lock-in without need |
| **h3/Nitro** | Multi via Nitro | Good | File routes / presets | Good | Med | Fighting Nuxt assumptions outside Nuxt |
| **Koa** | Node | Good | Middleware-centric | Weak | Low | Smaller ecosystem than Express |
| **tRPC host** | Any adapter | Good | Procedures | Adapter-dep. | Low | Using as public multi-lang API |
| **Next handlers** | Next runtime | Good enough | File routes | Edge option | Low | Entire domain API trapped in Next |
| **oRPC/ts-rest** | On Hono/Fastify/etc. | Good | Contract-first | Host-dep. | Med | Dual contracts without plan |

---

## Deep dives

### 1. Hono ⭐ default portable / edge HTTP

| | |
|--|--|
| **Pros** | Tiny, multi-runtime (Node, Bun, Deno, Workers), great DX, middleware model, pairs cleanly with Zod + OpenAPI helpers |
| **Cons** | “Batteries” are opt-in — you compose auth, jobs, structure |
| **Choose when** | Edge APIs, webhooks, BFF, want one codebase across hosts |
| **Avoid when** | Team needs Nest-scale enforced architecture on day one |
| **Pair with** | Zod, OpenAPI (public), optional tRPC adapter, Cloudflare/Node deploy |

**UDS product:** Ideal companion API for a Vercel/CF frontend when the API must stay portable and small.

---

### 2. Fastify ⭐ default Node long-running API

| | |
|--|--|
| **Pros** | Speed, JSON schema / TypeBox culture, mature plugins, logging (Pino), solid for high RPS Node services |
| **Cons** | Node-centric; edge story weaker than Hono |
| **Choose when** | Traditional container/VM Node service, throughput matters, schema-first validation |
| **Avoid when** | Workers-only deployment model |
| **Pair with** | Postgres/Drizzle, BullMQ/Inngest workers, OpenAPI generation |

---

### 3. NestJS — full framework only when justified

| | |
|--|--|
| **Pros** | Modules, DI, guards, interceptors, first-class OpenAPI, CQRS/microservices patterns, large enterprise hiring pool |
| **Cons** | Ceremony; steeper ramp; easy to over-layer services for simple CRUD |
| **Choose when** | Large team, multiple bounded contexts, org standardizes on Nest |
| **Avoid when** | Solo/small team MVP — Hono/Fastify + clear folders win |
| **Debt** | Med–High if used as “enterprise cosplay” without domain complexity |

---

### 4. Express — legacy-ok

| | |
|--|--|
| **Pros** | Universal knowledge, middleware ecosystem, fine for glue and maintenance |
| **Cons** | Weaker defaults (async errors historically messy), performance not class-leading, easy spaghetti |
| **Choose when** | Existing Express estate; tiny internal tools; framework migration not funded |
| **Avoid when** | Greenfield product API with choice — prefer Hono or Fastify |
| **Migration path** | New services Hono/Fastify; strangler-fig old Express |

---

### 5. Elysia ⭐ Bun-intentional

| | |
|--|--|
| **Pros** | Excellent TypeScript inference, Bun performance, modern ergonomics |
| **Cons** | Ecosystem smaller than Node’s; team must commit to Bun ops |
| **Choose when** | Runtime decision is Bun (see js-runtimes research) |
| **Avoid when** | Host only supports Node LTS and Bun isn’t approved |

---

### 6. h3 / Nitro ⭐ Nuxt & unjs path

| | |
|--|--|
| **What** | **h3** = composable HTTP; **Nitro** = server engine with deploy presets (Node, serverless, edge) |
| **Pros** | First-class Nuxt; portable deploy targets; clean handler model |
| **Cons** | Outside Nuxt/unjs, team may prefer Hono for mindshare |
| **Choose when** | Nuxt app backend, or Nitro as universal server for JS full-stack |
| **Avoid when** | Pure React/Next shop with no unjs investment |

---

### 7. Koa

| | |
|--|--|
| **Pros** | Clean async middleware, smaller core than Express |
| **Cons** | Less default gravity than Express/Fastify in 2026 hiring/docs |
| **Choose when** | Team already standardizes on Koa |
| **Debt** | Low–Med — ecosystem smaller |

---

### 8. tRPC — procedure layer, not HTTP server ⭐ internal API

| | |
|--|--|
| **Role** | Typed procedures + client inference; **mounts on** Fastify/Hono/Next/etc. |
| **Pros** | Best internal monorepo DX with React + TanStack Query |
| **Cons** | Weak as sole public multi-language API |
| **Choose when** | TS-only consumers (web, maybe RN) |
| **Don’t** | Call tRPC “our framework” and skip choosing a host for non-tRPC routes (webhooks, health, OpenAPI) |

See [`top-api-2026.md`](./top-api-2026.md) for contract-level ranking.

---

### 9. Next.js Route Handlers / Server Actions ⭐ when enough

| | |
|--|--|
| **Use for** | File uploads, inbound webhooks, cookie/session mutations, thin BFF, form actions |
| **Don’t use for** | Entire public multi-client domain API; long-running workers; multi-service backends |
| **Pattern** | Next UI (UDS) + handlers for edge-of-app concerns; separate Hono/Fastify when API grows |

---

### 10. oRPC / ts-rest / OpenAPI-first hybrids

| | |
|--|--|
| **Pros** | Type-safe *and* REST/OpenAPI docs for partners |
| **Cons** | Newer mindshare than tRPC; still need a solid HTTP host |
| **Choose when** | Need public HTTP + TS clients without dual hand-written stacks |
| **Pair with** | Hono or Fastify as the actual server |

---

## Decision tree

```text
TS monorepo, only our React/Next app talks to us?
  → tRPC procedures + Zod
  → Host: Next handlers (small) OR Hono/Fastify (dedicated API)

Public API or non-TS clients?
  → REST + OpenAPI
  → Server: Hono ⭐ (portable/edge) or Fastify ⭐ (Node RPS)

Edge / Workers first?
  → Hono on Workers (or Nitro preset)

Bun is the org runtime?
  → Elysia ⭐ (or Hono on Bun)

Nuxt / unjs stack?
  → Nitro + h3 ⭐

Large enterprise team, wants DI/modules/enforced structure?
  → NestJS
  → else Hono/Fastify + clear folders

Existing Express only, no rewrite budget?
  → Express legacy-ok; freeze new greenfield on Express

Uploads / Stripe webhooks / cookie forms on Next only?
  → Route Handlers / Server Actions alongside main API

Tempted to run Nest + Express + three Next handlers for same domain?
  → No — one primary host + clear boundaries
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Hono + Zod (+ tRPC adapter for internal app); Next handlers for webhooks/uploads |
| **Domain** | Stack |
| **Why** | Portable TS API, low ceremony, edge-capable; matches monorepo DX |
| **Rejected** | NestJS day one — team size doesn’t justify DI/module tax |
| **Debt risk** | Low — add OpenAPI routes when partners appear |
| **Source** | docs/research/top-backend-http-frameworks-2026.md |
```

---

## Recommended stacks with UDS

| App shape | HTTP / API pick |
|-----------|-----------------|
| **Next + UDS product, internal only** | tRPC on Next or Hono; Query on client |
| **Next UI + separate API** | Vercel UI + **Hono** or **Fastify** API |
| **Edge-first API** | **Hono** on Cloudflare Workers |
| **High-RPS Node in containers** | **Fastify** on Fly / Cloud Run / ECS |
| **Public partner API** | OpenAPI on Hono/Fastify (optional oRPC/ts-rest) |
| **Enterprise Node monorepo** | Nest only if org standard; else Fastify modules-by-folder |
| **Nuxt product** | Nitro / h3 |
| **Bun-native shop** | Elysia |
| **Legacy Express** | Maintain; new services Hono/Fastify |

---

## Framework vs procedure vs UI (who owns what)

| Concern | Owner |
|---------|--------|
| Tokens, components, states | **UDS** (`@uds/react` / `@uds/css`) |
| HTTP routes, middleware | **Framework** (Hono/Fastify/…) |
| End-to-end TS procedures | **tRPC / oRPC** |
| Public docs & multi-lang | **OpenAPI** |
| Loading / error / empty | **UDS UI** around Query/mutations |
| Secrets for API keys | [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) |
| Deploy target | [`top-hosting-2026.md`](./top-hosting-2026.md) |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Nest for a 5-endpoint CRUD MVP | Hono or Fastify |
| Express greenfield “because tutorials” | Hono/Fastify |
| Three API styles (tRPC + ad-hoc REST + GraphQL) for one app | One primary contract |
| All domain logic in Next Server Actions forever | Extract API when mobile/partners/workers appear |
| Raw `http.createServer` product API | Use a maintained framework |
| Skip validation “we only call from our UI” | Zod/schema on server always |
| Framework-specific session hacks in the design system | Auth in app/backend — not `@uds/*` |
| Copy-pasting Express middleware into Workers | Runtime-aware Hono middleware |

```text
“We’ll use Nest so we can scale later”
  → ship Hono/Fastify + clear modules; re-evaluate at multi-team pain
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Hono or Fastify for new TS APIs | Nest by default for every repo |
| tRPC for internal TS clients | tRPC as only public multi-lang API |
| Next handlers for webhooks/uploads | Entire enterprise domain stuck in `app/api` |
| One error contract for UI | Stack traces in production toasts |
| Schema validation on input | Trust body because TypeScript compiled |
| Document host + contract in Decision block | “We’ll standardize later” with 4 servers |

---

## Related research

| Doc | Why |
|-----|-----|
| [`top-api-2026.md`](./top-api-2026.md) | Contract styles + third-party APIs |
| [`top-js-runtimes-2026.md`](./top-js-runtimes-2026.md) | Node vs Bun vs edge |
| [`top-hosting-2026.md`](./top-hosting-2026.md) | Where the framework runs |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | Inbound/outbound webhook patterns on any host |
| [`top-realtime-2026.md`](./top-realtime-2026.md) | WS/SSE beyond request/response |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | Session/JWT on the server |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Headers, scanning, supply chain |
| [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) | Persistence beside the HTTP layer |
| [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) | Jobs that shouldn’t block HTTP |

---

## References

- Hono multi-runtime documentation and 2026 framework comparisons  
- Fastify performance & schema validation guides  
- NestJS “when to use” enterprise vs startup writeups  
- Express maintenance vs greenfield guidance  
- Elysia + Bun official docs  
- Nitro / h3 unjs server engine docs  
- tRPC adapters (Fastify, Fetch/Hono, Next)  
- Next.js Route Handlers & Server Actions boundaries  

**Last research pass:** 2026-07-17
