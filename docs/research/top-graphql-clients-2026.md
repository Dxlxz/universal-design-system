# Top GraphQL clients & when to use GraphQL at all (2026 research)

**Purpose:** Decide **whether GraphQL belongs in a UDS product**, and if yes, pick a **client** without dual data layers, cache hell, or security debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** UDS owns look (tokens, radius **2 / 6 / 8**, empty / skeleton / error). GraphQL clients own **fetch + cache + types** — not chrome. Loading/error/empty around every operation use `@uds/react` / `.uds-*` status patterns (**icon + label + color**). Never dual design systems.  
**Default for UDS products:** **REST or tRPC** unless GraphQL **already exists** at the org or multi-client product graph clearly demands it.

Sources: Apollo Client / urql / Relay / gql.tada docs, graphql-request, TanStack Query GraphQL guides, GraphQL Security (persisted queries, auth), tRPC vs GraphQL comparisons 2025–2026.

**Companions:** [`top-api-2026.md`](./top-api-2026.md) · [`top-state-management-2026.md`](./top-state-management-2026.md) · [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) · [`top-typescript-tooling-2026.md`](./top-typescript-tooling-2026.md)

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **API style for *our* app** | Single TS monorepo React app | **tRPC + Zod + TanStack Query** ⭐ |
| **Public / multi-language clients** | Partners, mobile non-TS, open API | **REST + OpenAPI** ⭐ |
| **Org already runs GraphQL** | Existing schema, BFF, federation | Adopt a **thin** client; don’t rewrite the world |
| **Client-shaped reads** | Many consumers, nested graphs, BFF | GraphQL with discipline |
| **Client data cache** | Lists, detail, optimistic UI | One cache model — not Apollo *and* Query as twin SSOT |
| **Type safety** | Op names, variables, result shape | codegen **or** gql.tada / typed documents |

**Hard rule:** Do **not** introduce GraphQL because “it’s modern.” Complexity is justified only by multi-client flexibility, existing org schema, or a product graph that REST/tRPC would fragment.

---

## Hard rules

| Rule | Why |
|------|-----|
| **REST/tRPC default** | Lower cache, tooling, and hiring tax for single-team TS products |
| **One primary API style** | tRPC *and* GraphQL *and* ad-hoc REST without a boundary = hidden debt |
| **Thin client first** | Full Apollo normalization only when cache complexity is real |
| **No secrets in the client** | Tokens via httpOnly/session; never ship API keys or admin secrets |
| **Auth on every operation** | Server enforces authz; client only sends session |
| **Persisted queries optional** | Good for production hardening / allowlists — not day-one MVP required |
| **N+1 is a server problem** | DataLoader / batching / schema design — not “fix in the UI” |
| **UDS for all UI states** | Skeleton / empty / error / retry — never bare `null` or raw GraphQL errors in chrome |
| **Don’t dual-cache** | Pick Apollo *or* urql *or* Query-as-transport — one mental model |

---

## First decision: GraphQL vs not

| Situation | Stance |
|-----------|--------|
| Greenfield TS monorepo, one React/Next app | ❌ **Skip GraphQL** → tRPC ([`top-api-2026.md`](./top-api-2026.md)) |
| Public API / multi-language clients | ❌ Prefer **REST + OpenAPI**; GraphQL only if partners demand it |
| Org already has GraphQL schema / gateway | ✅ Use GraphQL; pick client below |
| Multiple product clients (web + native + partner) need flexible reads | ✅ GraphQL can be optimal |
| “We might need flexible queries someday” | ❌ Wait — YAGNI |
| Migrating off GraphQL to tRPC for one app | ✅ Allowed if schema is app-private and team owns backend |

```text
Does GraphQL already exist at the org / BFF?
  → YES: adopt client; don’t invent a second API style for the same domain
  → NO:
       Single TS web app?
         → tRPC + Zod + TanStack Query ⭐
       Public / multi-lang API?
         → REST + OpenAPI ⭐
       Truly multi-client complex product graph + team will staff schema/N+1?
         → GraphQL with thin client ⭐
```

---

## Top clients & patterns (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **Skip GraphQL** → **tRPC / REST** | Boundary choice | Most UDS products | ⭐ **Default** |
| **2** | **[urql](https://formidable.com/open-source/urql/)** | Lightweight client | React apps needing GraphQL without Apollo weight | ⭐ **Prefer when GraphQL** |
| **3** | **[gql.tada](https://gql-tada.0no.co/)** | Type-safe GraphQL documents | End-to-end TS inference, editor feedback | ⭐ **Types layer** |
| **4** | **[graphql-request](https://github.com/graffle-js/graffle)** / thin fetch | Minimal client | Scripts, simple apps, BFF-side calls | ⭐ **Simplest transport** |
| **5** | **TanStack Query + GraphQL** | Query as cache | Teams already on Query; GraphQL as transport only | ⭐ When Query is already SSOT |
| **6** | **[Apollo Client](https://www.apollographql.com/docs/react)** | Full-featured normalized cache | Complex client cache, optimistic, enterprise Apollo stack | Only when **cache complexity justified** |
| **7** | **[Relay](https://relay.dev)** | Compiler + fragments | Large FB-style apps, fragment colocation | Usually avoid unless org standard |
| **8** | **GraphQL Code Generator** | Types / hooks from schema | OpenAPI-like codegen for ops | Strong with any thin client |
| **9** | **Apollo Server / Yoga / etc.** | Server (not client) | Schema hosting | Server choice separate from UI client |
| **10** | **tRPC vs GraphQL hybrid** | Dual style | “Internal tRPC + public GraphQL” | Only with **clear boundary** |

**Honorable:** Graffle (graphql-request lineage), graphql-hooks, AWS AppSync clients (vendor lock), Hasura/PostGraphile as instant GraphQL (great for prototypes; own N+1 and auth carefully), Federation/Supergraph (platform teams only).

---

## Comparison matrix

| Option | Bundle / weight | Normalized cache | TS DX | Learning | Debt if misused |
|--------|-----------------|------------------|-------|----------|-----------------|
| **tRPC / REST (no GQL)** | Low | N/A (use Query) | **Best** (tRPC) | Low | Low for single app |
| **urql** | **Low–Med** | Optional exchanges | Good | Low–Med | Low |
| **gql.tada** | Thin (types) | N/A (pairs with client) | **Excellent** | Med | Low |
| **graphql-request** | **Tiny** | None | Manual / codegen | Lowest | High if app grows no cache plan |
| **TanStack Query + GQL** | Med (you already have Query) | Query cache | Good | Low if Query known | Dual Apollo+Query |
| **Apollo Client** | **High** | **Yes (default culture)** | Good | High | **High** if “just REST with extra steps” |
| **Relay** | High + compiler | Yes (opinionated) | Strong | **Highest** | High outside Relay shops |
| **Codegen only** | N/A | N/A | Strong | Low–Med | Stale schema in CI if not gated |

---

## Deep dives

### 1. Default: don’t use GraphQL ⭐ UDS products

| | |
|--|--|
| **What** | tRPC (internal TS) or REST + OpenAPI (public/multi-client) |
| **Pros** | Simpler caching (TanStack Query), clearer HTTP semantics, less schema ops |
| **Cons** | Less flexible client-shaped trees than GraphQL |
| **Debt** | **Low** |
| **Choose when** | Greenfield UDS app; one web client; team owns backend |
| **Avoid** | Adding GraphQL “for resume-driven development” |

See full API layer ranking: [`top-api-2026.md`](./top-api-2026.md).

---

### 2. urql ⭐ preferred full client when GraphQL exists

| | |
|--|--|
| **What** | Modular GraphQL client; exchanges for cache, auth, retry |
| **Pros** | Lighter than Apollo; good React bindings; you opt into complexity |
| **Cons** | Smaller ecosystem/mindshare than Apollo; normalized cache is opt-in work |
| **Debt** | **Low–Med** |
| **Choose when** | Org GraphQL + React; you don’t need Apollo’s full cache culture |
| **Pair with** | gql.tada or codegen; UDS for all query UI states |
| **Avoid** | Running urql **and** Apollo in one app |

```text
Document → urql useQuery/useMutation → map error to UDS Alert
Document → loading → UDS skeleton; empty → explicit empty state
```

---

### 3. gql.tada ⭐ type layer

| | |
|--|--|
| **What** | Type-safe GraphQL documents with editor inference (0no.co lineage) |
| **Pros** | Catches field/variable mistakes early; pairs with thin clients |
| **Cons** | Schema setup / TS plugin discipline required |
| **Debt** | **Low** |
| **Choose when** | GraphQL is real and TS safety matters |
| **Pair with** | urql, graphql-request, or fetch + Query |
| **Usually avoid** | Hand-written `any` result types “to move faster” |

---

### 4. graphql-request / thin fetch ⭐ simplest transport

| | |
|--|--|
| **What** | Minimal GraphQL over HTTP; or `fetch` + typed documents |
| **Pros** | Tiny; great for scripts, SSR one-shots, simple pages |
| **Cons** | No cache/dedup — you own that (often via TanStack Query) |
| **Debt** | Low if scoped; **Med** if every component invents its own fetch |
| **Choose when** | Few operations; BFF already aggregates; or Query wraps all calls |
| **UDS** | Still mandatory loading/error/empty at call sites or route boundaries |

---

### 5. TanStack Query + GraphQL ⭐ when Query is already SSOT

| | |
|--|--|
| **What** | GraphQL is just POST body; Query owns cache, retries, keys |
| **Pros** | One server-state model with REST/tRPC siblings; no second cache brain |
| **Cons** | No GraphQL-normalized entity cache out of the box |
| **Debt** | **Low** if you never add Apollo “for one screen” |
| **Choose when** | App already standardized on TanStack Query |
| **Avoid** | Apollo normalized cache *plus* Query for the same entities |

```text
queryKey: ['gql', operationName, variables]
queryFn: () => graphqlClient.request(doc, variables)
// UI: isPending → skeleton; isError → UDS danger status; data empty → empty state
```

---

### 6. Apollo Client — only when justified

| | |
|--|--|
| **What** | Industry default “full” client: normalized cache, links, devtools, optimistic UI |
| **Pros** | Mature; excellent when many screens share entities and need fine cache control |
| **Cons** | Weight, cache debugging, learning curve; easy to over-normalize |
| **Debt** | **High** if used as a REST replacement for 10 queries |
| **Choose when** | Complex client-side graph, heavy optimistic updates, org already Apollo |
| **Usually avoid** | Greenfield UDS apps with simple CRUD |
| **UDS** | Apollo error/loading still map to UDS patterns — don’t invent Apollo-themed chrome |

**Justified when:**

- Multiple views mutate/read the same normalized entities often  
- Offline/optimistic requirements are product-critical  
- Platform team already standardizes on Apollo  

**Not justified when:**

- “Everyone uses Apollo” (bandwagon)  
- Single list + detail app  
- Backend is tRPC and someone wants GraphQL “anyway”

---

### 7. Relay — usually avoid

| | |
|--|--|
| **What** | Compiler-driven fragments, strict colocation, powerful at scale |
| **Pros** | Excellent data discipline for huge apps |
| **Cons** | Steep learning; compiler pipeline; hiring/docs tax |
| **Debt** | **High** outside Relay-native orgs |
| **Choose when** | Org mandate or FB-scale fragment architecture  
| **UDS products** | ❌ Default reject for greenfield |

---

### 8. Codegen & schema tooling

| Tool | Role | Stance |
|------|------|--------|
| **GraphQL Code Generator** | Types, React Query/urql/Apollo hooks | ⭐ Solid with thin clients |
| **gql.tada** | Inline typed documents | ⭐ Alternative to classic codegen |
| **Schema lint / breaking-change CI** | Protect consumers | ⭐ Required for multi-team schemas |
| **Persisted queries / APQ** | Allowlist ops; smaller payloads | Optional hardening |
| **Introspection in prod** | Dev convenience | ❌ Disable or lock down in production |

---

### 9. Server side (context only)

Clients don’t fix bad servers. When GraphQL is chosen:

| Concern | Practice |
|---------|----------|
| **N+1** | DataLoader / batch resolvers |
| **Authz** | Field/resolver checks; never “trust the query” |
| **Depth / cost limits** | Prevent abusive queries |
| **Pagination** | Cursor connections or consistent offset policy |
| **Errors** | Stable codes + safe messages for UI |
| **Hosting** | Yoga, Apollo Server, Mercurius, etc. — pick one |

UDS apps still treat the client as **one** consumer of a disciplined schema.

---

### 10. tRPC vs GraphQL boundary

| | tRPC | GraphQL |
|--|------|---------|
| **Best** | Internal TS monorepo | Multi-client flexible reads / existing org graph |
| **Types** | Inferred from procedures | Schema + codegen / gql.tada |
| **Public multi-lang** | Weak | Better (still often REST for partners) |
| **Cache culture** | TanStack Query | Client-specific + optional normalization |
| **UDS default** | ⭐ | Only when justified |

**Hybrid (only when justified):**

| Zone | Style |
|------|--------|
| App-private mutations/reads | tRPC |
| Partner / multi-app product graph | GraphQL **or** REST |
| Edge webhooks / uploads | Route handlers (not GraphQL) |

Document the boundary in the repo. Dual styles without a map = debt.

---

## Security (client + transport)

| Rule | Detail |
|------|--------|
| **No secrets in client bundles** | Never embed service-role keys, admin tokens, or schema admin secrets |
| **Session cookies / BFF** | Prefer httpOnly session; Bearer only with XSS discipline |
| **Authz is server-side** | Hide fields in schema **and** enforce in resolvers |
| **Persisted queries** | Optional: only allow known hashes in production |
| **Disable open introspection** | Prod lock-down |
| **CSRF** | Cookie-based GraphQL needs same CSRF story as REST |
| **PII in errors** | Don’t leak stack traces / internal IDs in client-facing GraphQL errors |
| **Rate limit** | Gateway / edge; cost analysis for expensive ops |

---

## UDS UI notes (data operations)

| State | Pattern |
|-------|---------|
| **Loading** | Skeleton on card/canvas surfaces — not blank white |
| **Error** | UDS status **danger** (icon + label + color); retry when safe |
| **Empty** | Explicit empty (“No results”) — not an empty table pretending to load |
| **Partial / network** | Distinguish offline vs 4xx vs 5xx when UX needs it |
| **Optimistic** | Revert + toast on failure; never silent desync |
| **Tokens** | Semantic only — no hex in feature UI |
| **No dual systems** | One client stack; one UI kit (`@uds/react`) |

---

## Decision tree

```text
Greenfield UDS product, TS monorepo, one web app?
  → tRPC + Zod + TanStack Query ⭐
  → Do NOT add GraphQL

Public API / non-TS clients?
  → REST + OpenAPI ⭐
  → GraphQL only if partners require it

GraphQL already exists at org?
  → Keep GraphQL
  → Prefer:
       Simple / few ops: graphql-request or fetch + TanStack Query ⭐
       Full React app, light client: urql ⭐
       Types: gql.tada or GraphQL Codegen ⭐
       Heavy normalized cache / org Apollo: Apollo Client (justified)
       Relay shop: Relay (org standard only)

Already on TanStack Query everywhere?
  → GraphQL as transport under Query — don’t introduce Apollo cache as twin SSOT

Need Apollo-level cache?
  → Only if multi-view entity normalization + optimistic complexity is proven
  → Otherwise urql / Query ⭐

Security checklist?
  → No secrets in client; server authz; consider persisted queries in prod
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | No GraphQL — tRPC + TanStack Query for app data |
| **Domain** | Tech stack / API client |
| **Why** | Single TS client; lower cache and schema tax; UDS default |
| **Rejected** | Apollo Client for greenfield CRUD — complexity without multi-client need |
| **Debt risk** | Low — can add REST/OpenAPI later for public API |
| **Source** | docs/research/top-graphql-clients-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | urql + gql.tada against existing org GraphQL gateway |
| **Domain** | Tech stack / API client |
| **Why** | Schema already GraphQL; thin client; strong TS; avoid Apollo weight |
| **Rejected** | Apollo normalized cache — no proven multi-entity optimistic need |
| **Debt risk** | Low–Med |
| **Source** | docs/research/top-graphql-clients-2026.md |
```

---

## Explicitly non-optimal (usually avoid / only when justified)

| Combo | Why | When justified |
|-------|-----|----------------|
| GraphQL for single small CRUD app | Ceremony without benefit | Almost never |
| Apollo + TanStack Query dual SSOT | Two caches, two invalidation stories | Never dual — pick one |
| Apollo “because default” | Bundle + complexity tax | Org standard + real cache needs |
| Relay outside Relay culture | Hiring and compiler tax | Org mandate |
| Client-stored admin GraphQL secrets | Security incident | **Never** |
| Introspection open in prod | Attack surface | Temporary break-glass only |
| tRPC + GraphQL for same domain | Dual API surface | Clear public-vs-private boundary only |
| Ignoring N+1 “UI will batch” | Perf debt | Never — fix server |
| Raw GraphQL errors in UI | Bad UX / leaks | Map to UDS status always |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Default REST/tRPC for UDS products | Adopt GraphQL for fashion |
| Thin client (urql / request + Query) when GQL exists | Full Apollo unless cache complexity proven |
| gql.tada or codegen for types | `any` result bags |
| One cache model | Apollo cache + Query for same entities |
| Server authz + no client secrets | Service keys in `NEXT_PUBLIC_*` |
| UDS skeleton/empty/error on every op | Silent fail or spinner-only |
| Document API boundary if hybrid | Three styles with no map |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-api-2026.md`](./top-api-2026.md) | API **layer** defaults (tRPC, REST, GraphQL slot) |
| [`top-state-management-2026.md`](./top-state-management-2026.md) | Server state → Query; URL before global store |
| [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) | Stack A/B slots for data fetching |
| [`top-typescript-tooling-2026.md`](./top-typescript-tooling-2026.md) | Strict TS, codegen pipelines |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Secrets, CSP, dependency scanning |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | Session gates; never GraphQL-only auth |

---

## References

- https://trpc.io — typed RPC default for TS monorepos  
- https://formidable.com/open-source/urql/ — lightweight GraphQL client  
- https://gql-tada.0no.co/ — type-safe GraphQL documents  
- https://www.apollographql.com/docs/react — Apollo Client  
- https://relay.dev — Relay compiler & fragments  
- https://tanstack.com/query — server state; GraphQL as transport  
- https://github.com/graffle-js/graffle / graphql-request lineage — minimal clients  
- GraphQL Foundation security guidance — auth, introspection, cost limits  
- Community 2025–2026 tRPC vs GraphQL comparisons  

**Last research pass:** 2026-07-17
