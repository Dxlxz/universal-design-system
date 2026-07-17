# GraphQL & gRPC internal APIs (2026 research)

**Purpose:** Decide **when** to run a GraphQL server, how to avoid **N+1** and auth holes, and when **Connect-RPC / gRPC** belong on the **internal mesh** — without abandoning the UDS product default of **REST or tRPC**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Server-side GraphQL (schema, resolvers, DataLoader, authz), gRPC/Connect for service-to-service, BFF boundaries. Client GraphQL libraries are covered in product research.  
**Default:** **Product-facing app API = tRPC (TS monorepo) or REST+OpenAPI (public/multi-lang).** GraphQL only for **multi-client flexible query** needs with budget for discipline. **gRPC/Connect for internal polyglot or high-QPS mesh** — not browser-first.

**Last research pass:** 2026-07-17

Sources: GraphQL Foundation best practices; Apollo/Yoga/GraphQL Helix notes; DataLoader patterns; Shopify/GitHub GraphQL lessons; Buf Connect & gRPC-Web docs; tRPC vs GraphQL 2026 comparisons; OWASP GraphQL cheatsheet; service mesh authZ notes 2025–2026.

**Companions:**  
[`../../research/top-api-2026.md`](../../research/top-api-2026.md) · [`../../research/top-graphql-clients-2026.md`](../../research/top-graphql-clients-2026.md) · [`../../research/top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`../../research/top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · [`../../research/top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md) · [`../../research/top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) · [`../../research/top-observability-2026.md`](../../research/top-observability-2026.md) · [`./ops-deploy-2026.md`](./ops-deploy-2026.md) · [`./multi-tenancy-data-2026.md`](./multi-tenancy-data-2026.md)

---

## Positioning (read this first)

| Surface | Default ⭐ | Optional | Rare |
|---------|------------|----------|------|
| **First-party web/mobile TS monorepo** | **tRPC** + Zod + TanStack Query | REST BFF | GraphQL |
| **Public partner HTTP API** | **REST + OpenAPI** | GraphQL public | gRPC-Web to partners |
| **Uploads / webhooks** | Route handlers / REST | — | GraphQL multipart only if already GraphQL |
| **Internal microservice mesh** | REST or **Connect-RPC/gRPC** | Message bus | GraphQL federation everywhere |
| **Multi-client product graph** (web + mobile + partners one schema) | **GraphQL** with discipline | — | — |

```text
UDS agent rule:
  Do NOT introduce GraphQL or gRPC because they are “modern.”
  Introduce when a concrete multi-client or polyglot mesh need exists.
  Emit a Decision block when chosen over tRPC/REST.
```

---

## Hard rules

| Rule | Why |
|------|-----|
| **One primary product API style** | Dual tRPC+GraphQL+REST without plan = debt |
| **Authz on every field/resolver or RPC** | GraphQL multiplies attack surface |
| **Never trust client-selected tenant** | Same as REST |
| **DataLoader / batching for GraphQL lists** | N+1 kills DB |
| **Query cost limits + depth limits** | DoS via nested queries |
| **Persisted queries / allowlists in prod** (when public) | Abuse & schema overexposure |
| **Protobuf/Connect contracts versioned** | Breaking changes are real |
| **mTLS or mesh identity internal** | gRPC without auth is an intranet myth |
| **Timeouts + retries with idempotency** | Mesh partial failures |
| **Don’t expose internal gRPC to browsers** | Use BFF; grpc-web only if deliberate |

---

## 1. When to run a GraphQL server

### 1.1 Choose GraphQL when

| Signal | Why GraphQL helps |
|--------|-------------------|
| **Multiple clients** need different shapes (iOS, Android, web, partners) | Avoid explosion of REST endpoints / BFF variants |
| **Graph-shaped domain** (social, CMS, commerce catalog) | Natural joins in query language |
| **Client teams ship independently** and need flexible fields | Schema as contract |
| **Aggregating many services** behind one product graph | BFF/federation use case |
| **Strong schema tooling demand** | Federation, schema registry |

### 1.2 Prefer tRPC/REST instead when

| Signal | Prefer |
|--------|--------|
| **Single TS web app** in monorepo | **tRPC ⭐** |
| **Public CRUD + webhooks** | **REST + OpenAPI ⭐** |
| **Team small, velocity first** | tRPC/REST |
| **Mostly RPC-style mutations** | tRPC or Connect |
| **No budget for GraphQL ops** (schema governance, cost analysis) | Don’t start |
| **File-heavy / streaming binary** | REST/presigned; gRPC streams internal |

### 1.3 GraphQL server options (Node/TS 2026)

| # | Server | Notes | Stance |
|---|--------|-------|--------|
| **1** | **GraphQL Yoga** | Simple, fetch-friendly, good defaults | ⭐ Strong default |
| **2** | **Apollo Server** | Ecosystem, federation path | ⭐ Enterprise/federation |
| **3** | **Mercurius** (Fastify) | Performance on Fastify | When Fastify-native |
| **4** | **NestJS GraphQL** | Structure for large Nest shops | If Nest already |
| **5** | **gql.tada / code-first TS** | Type-safe schema DX | Pair with any server |
| **6** | **Pothos / TypeGraphQL / Nexus** | Code-first builders | Team taste; pick one |
| **7** | **Hasura / PostGraphile** | Instant graph on Postgres | ⚠️ Authz discipline critical |

**Honorable:** Hive schema registry, Apollo Studio, GraphQL Armor (security plugins), Persisted operations.

### 1.4 Architecture shapes

```text
A. Single GraphQL monolith (with modules)     ⭐ start here if GraphQL at all
B. BFF GraphQL over REST/tRPC services        good for frontend-owned BFF
C. Apollo Federation / mesh of subgraphs      only with platform team
D. Hasura-style auto schema                   only with airtight permissions
```

---

## 2. GraphQL N+1

### 2.1 The problem

```text
query {
  posts {          # 1 query
    author {       # N queries if naive
      name
    }
    comments {     # N more
      author { name }  # N*M
    }
  }
}
```

### 2.2 Mitigations (ranked)

| # | Technique | How | Stance |
|---|-----------|-----|--------|
| **1** | **DataLoader ⭐** | Batch + cache per request | **Default** |
| **2** | **JOIN / SQL batch in parent** | Resolver returns nested in one query | When shape known |
| **3** | **Dataloader over RPC** | Batch internal GetUsers(ids) | Mesh |
| **4** | **Cursor pagination everywhere** | Bound list sizes | ⭐ Always |
| **5** | **Field-level complexity weights** | Reject expensive queries | ⭐ Public graphs |
| **6** | **Persisted queries** | Known plans, cacheable | ⭐ Prod clients |
| **7** | **APQ / CDN caching** GET queries | Public cacheable reads | When safe |

### 2.3 DataLoader rules

```text
- Create loaders per request (not global singleton cache across users)
- Batch function: max batch size + timeout
- Keys ordered; return array aligned to keys
- Clear cache at end of request (default)
- Never cache authorized data across tenants in process global
```

| Smell | Fix |
|-------|-----|
| Global DataLoader singleton | Per-request context |
| Loader without tenant in key | Include `tenantId` in cache key |
| Unlimited `posts` list | Pagination args mandatory |

### 2.4 ORM note

Prisma/Drizzle `include` can solve some trees **if** the query shape is known; GraphQL’s free-form fields make **DataLoader + explicit batch resolvers** safer than hoping ORM magic covers all paths.

---

## 3. GraphQL auth & security

### 3.1 Layers

| Layer | Responsibility |
|-------|----------------|
| **Transport** | HTTPS; cookie or bearer auth like REST |
| **Context** | Resolve `user`, `tenant`, `permissions` once per request |
| **Field authz** | Directive or guard on sensitive fields |
| **Business rules** | Same services as REST mutations use |
| **Data** | RLS / tenant filters (see multi-tenancy-data) |

**Hard rule:** Hiding a field from the schema explorer is **not** authz. Default-deny on mutations and PII fields.

### 3.2 Patterns

| Pattern | Use |
|---------|-----|
| **Context auth** | JWT/session → `ctx.user` |
| **Resolver guard** | `assertCan(ctx, 'project:read', id)` |
| **Schema directives** | `@auth(role: ADMIN)` — still implement in code |
| **Pre-resolver middleware** | Yoga plugins / Apollo shields (with care) |
| **Result filtering** | Never return other tenants’ nodes by id |

### 3.3 IDOR via GraphQL

```text
query { user(id: "other-tenant-user") { email } }
```

Must fail **authz**, not only “UI doesn’t show it.” Prefer **opaque IDs** + server-side membership checks; global object identification (Relay) needs **same checks**.

### 3.4 Abuse controls

| Control | Detail |
|---------|--------|
| **Depth limit** | e.g. max depth 7–10 |
| **Amount / complexity limit** | Weighted cost |
| **Rate limit** by user/IP | Stricter than REST sometimes |
| **Disable introspection** in prod (or protect) | Reduce recon |
| **Disable unused HTTP methods** | Prefer POST + persisted GET |
| **Timeout** | Per-request wall clock |
| **Batch/query alias limits** | Alias bombing |
| **Upload limits** | If multipart mutations |

### 3.5 Authz testing checklist

| Test | Expect |
|------|--------|
| Anonymous sensitive field | Error / null per policy |
| Cross-tenant node id | Not found or forbidden |
| Mutation without permission | Forbidden |
| Nested field escalation | Child field still checked |
| Subscriptions (if any) | Auth on connect + per event filter |

---

## 4. Connect-RPC / gRPC internal mesh

### 4.1 What belongs where

| Protocol | Browser | TS monorepo DX | Polyglot | Streaming | Ops |
|----------|---------|----------------|----------|-----------|-----|
| **tRPC** | Via HTTP | **Best** | Poor | Limited | Simple |
| **REST/JSON** | Excellent | Good + OpenAPI | Excellent | Limited | Simple |
| **GraphQL** | Excellent | Good with tooling | Good | Subs | Med–High |
| **gRPC** | Poor (need grpc-web) | Good with codegen | **Best** | **Excellent** | Med |
| **Connect-RPC ⭐** | HTTP/1.1+JSON or proto | Excellent | Strong | Good | **Lower than classic gRPC** |

### 4.2 Choose gRPC/Connect when

| Signal | Why |
|--------|-----|
| **Multiple languages** in services | Protobuf contracts |
| **Internal low-latency / high QPS** | Binary + HTTP/2 |
| **Bidirectional streaming** | Realtime internal, not product WS |
| **Strict codegen** | Breakages at compile time |
| **Service mesh already gRPC** | Consistency |

### 4.3 Prefer not when

| Signal | Prefer |
|--------|--------|
| **Only Node services + Next app** | tRPC or REST |
| **Public third parties** | REST OpenAPI (or GraphQL) |
| **Team has no proto discipline** | REST until ready |
| **Debugging with only browser tools** | REST/Connect JSON mode |

### 4.4 Connect-RPC vs classic gRPC

| | **Connect** | **gRPC classic** |
|--|-------------|------------------|
| **Browser** | First-class HTTP + JSON option | grpc-web proxy tax |
| **Proto** | Same `.proto` ecosystem | Same |
| **DX** | Often simpler for TS teams | Mature but heavier |
| **Interops** | Speaks gRPC/gRPC-Web/Connect | Native gRPC |
| **Stance** | ⭐ **Default for new TS-internal RPC** | When org standard is gRPC |

**Buf** ecosystem (lint, breaking change detection, registry) pairs well with either.

### 4.5 Internal mesh hard practices

```text
service A → service B:
  - identity: mTLS or mesh SPIFFE / cloud IAM
  - deadline propagation
  - retries only on idempotent RPCs
  - structured errors (Connect codes / gRPC status)
  - tracing headers (W3C tracecontext)
  - tenant/user context in metadata — validated, not trusted blindly
```

| Metadata anti-pattern | Prefer |
|-----------------------|--------|
| Trust `x-tenant-id` from any caller | Verify service identity + membership map |
| Infinite retries on CreatePayment | Idempotency keys |
| No deadlines | Every RPC has timeout |

### 4.6 BFF pattern (recommended with mesh)

```text
Browser
  → Next/BFF (tRPC or REST or GraphQL)  ⭐ product contract
      → Connect/gRPC internal services
      → Postgres
```

Do **not** expose raw internal proto services to the public internet.

---

## 5. Comparison matrices

### Product API choice

| Need | Pick ⭐ |
|------|--------|
| TS app only | **tRPC** |
| Public HTTP | **REST + OpenAPI** |
| Multi-client flexible reads + platform investment | **GraphQL** |
| Webhooks/uploads | **REST handlers** |
| Internal polyglot RPC | **Connect/gRPC** |

### GraphQL vs tRPC (honest)

| Dimension | tRPC | GraphQL |
|-----------|------|---------|
| **End-to-end types** | Excellent (TS) | Good with codegen |
| **Non-TS clients** | Weak | Strong |
| **Over/under fetch control** | Procedure design | Query language |
| **N+1 risk** | Lower (shaped procedures) | **High** without loaders |
| **Auth surface** | Procedure-level | Field-level complexity |
| **Caching** | HTTP/React Query | Normalized caches possible |
| **Ops complexity** | Low | Higher |
| **UDS default** | ⭐ Product | Situational |

### Transport for internal

| | REST JSON | Connect | gRPC |
|--|-----------|---------|------|
| **Contract** | OpenAPI | Proto | Proto |
| **Streaming** | Weak | Good | Best |
| **Load balancers** | Universal | Universal (Connect) | HTTP/2 aware |
| **Human debug** | curl easy | curl JSON mode | grpcurl |

---

## 6. Implementation checklists

### If you adopt GraphQL

- [ ] Written Decision block (why not tRPC/REST)  
- [ ] Per-request context auth + tenant  
- [ ] DataLoader standard for FK fields  
- [ ] Pagination required on lists  
- [ ] Depth + complexity limits  
- [ ] Authz tests for IDOR  
- [ ] Schema change process (lint, breaking checks)  
- [ ] Observability: resolver timing, error codes  
- [ ] No dual public GraphQL + unmanaged REST sprawl without map  

### If you adopt Connect/gRPC internal

- [ ] Proto in repo + Buf lint/breaking  
- [ ] Codegen in CI  
- [ ] mTLS or platform auth between services  
- [ ] Deadlines + metrics  
- [ ] BFF for browsers  
- [ ] Idempotency story for writes  
- [ ] Local dev story (docker compose + reflection or Connect)  

---

## Decision tree

```text
Who calls this API?
  Only our TS web/app monorepo?
    → tRPC ⭐
  External partners / multi-lang public?
    → REST + OpenAPI ⭐
  Many first-party clients needing flexible graphs + platform capacity?
    → GraphQL (Yoga/Apollo) with DataLoader + cost limits
  Internal services polyglot / streaming / high QPS?
    → Connect-RPC ⭐ (or org-standard gRPC)
  Webhooks / Stripe / uploads?
    → REST route handlers always

Tempted to add GraphQL for one React SPA?
  → No — tRPC ⭐

Tempted to expose gRPC to mobile directly?
  → Prefer BFF; reconsider Connect JSON if must
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | tRPC for product app API; REST OpenAPI if public; no GraphQL; Connect-RPC only if/when second language service appears |
| **Domain** | Backend API |
| **Why** | Single TS client; lowest complexity; matches UDS default |
| **Rejected** | GraphQL for SPA-only — N+1/auth/ops cost without multi-client gain |
| **Debt risk** | Low |
| **Source** | docs/backend/research/graphql-grpc-internal-2026.md |
```

```markdown
### Decision (when GraphQL is justified)
| Field | Value |
|-------|--------|
| **Pick** | GraphQL Yoga + Pothos/gql.tada; DataLoader; complexity limits; BFF over services |
| **Domain** | Backend API |
| **Why** | iOS + Android + web share one product graph |
| **Rejected** | tRPC-only (mobile non-TS); pure REST endpoint explosion |
| **Debt risk** | Med–High — schema governance required |
| **Source** | docs/backend/research/graphql-grpc-internal-2026.md |
```

---

## Recommended stacks

| Scenario | Stack |
|----------|-------|
| **UDS default product** | tRPC + Zod + TanStack Query |
| **Public API** | Hono/Fastify REST + OpenAPI |
| **GraphQL product graph** | Yoga + DataLoader + Armor-class limits + schema registry |
| **Internal TS→TS** | tRPC or Connect (avoid both without reason) |
| **Internal polyglot** | Connect-RPC or gRPC + Buf |
| **Authz** | Shared policy module used by all transports |
| **Obs** | OpenTelemetry instrumentation per transport |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| GraphQL + tRPC + REST all public without map | One external contract |
| No DataLoader on relations | Mandatory batching standard |
| Auth only on root Query type | Field/mutation checks |
| Introspection open + no cost limits on public net | Harden |
| Global DataLoader cache across requests | Per-request |
| gRPC to browser without BFF | BFF/Connect deliberate design |
| Trust mesh “private network” without auth | mTLS/IAM |
| Federation day one for 2 services | Modular monolith graph first |
| Hasura with admin secret in app | Row permissions or don’t use |
| Retries on non-idempotent RPC | At-most-once or idempotent keys |

```text
“We'll just add GraphQL later for mobile and keep tRPC for web”
  without a shared domain layer → dual business logic forever
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Default tRPC/REST for product | GraphQL by fashion |
| DataLoader + pagination if GraphQL | Naive nested resolvers |
| Authz every sensitive field/RPC | UI-only hiding |
| Connect/gRPC behind BFF | Public raw internal protos |
| Version contracts (OpenAPI/proto/schema) | Silent breaking field removes |
| Measure resolver/RPC latency | Fly blind on N+1 |

---

## References

- GraphQL best practices & OWASP GraphQL Cheat Sheet  
- GraphQL DataLoader documentation  
- GraphQL Yoga / Apollo Server docs  
- GraphQL Armor / query cost analysis patterns  
- Buf Connect-RPC documentation  
- gRPC status codes & deadline propagation  
- tRPC vs GraphQL comparative guides 2025–2026  
- Shopify/GitHub engineering notes on large GraphQL APIs  

**Last research pass:** 2026-07-17
