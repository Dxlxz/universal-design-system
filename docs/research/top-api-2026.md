# Top 10 APIs to use (2026 research)

**Purpose:** Decide **how you expose/consume APIs** and **which third-party APIs** belong in a UDS-era product stack.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** APIs don’t paint pixels — UDS styles loading/error/empty around every client call.  
**NDOS path:** tRPC + Zod + TanStack Query is a proven monorepo pattern.

Sources: tRPC vs REST/GraphQL 2026 guides, Hono/Fastify/Nest roundups, SaaS stack 2026 (Stripe, Resend, etc.).

---

## Two lists in one doc

| List | Question |
|------|----------|
| **A — API layer** | How does the frontend talk to *your* backend? |
| **B — Third-party APIs** | Which external services should most products wire? |

Don’t install five styles of “your API” and five overlapping vendors for the same job.

---

# A — Top 10 API **layers / libraries** (your backend)

| # | Name | Style | Best for | UDS / product stance |
|---|------|-------|----------|----------------------|
| **1** | **[tRPC](https://trpc.io)** | RPC + TS inference | TS monorepo, React + Query | ⭐ **Default internal API** |
| **2** | **REST + OpenAPI** (+ **[ts-rest](https://ts-rest.com)** / Zod) | HTTP resources | Public APIs, multi-language clients | ⭐ Public / multi-client |
| **3** | **[Hono](https://hono.dev)** | Fast HTTP framework | Edge, Workers, thin REST servers | ⭐ Edge / portable server |
| **4** | **[Fastify](https://fastify.dev)** | Node HTTP framework | High-throughput Node APIs | Strong Node default |
| **5** | **GraphQL** (Apollo / Yoga / gql.tada) | Query language | Multi-client flexible reads | When clients vary a lot |
| **6** | **Next.js Route Handlers / Server Actions** | Framework-native | Uploads, webhooks, simple mutations | Use for those jobs; not everything |
| **7** | **[oRPC](https://orpc.dev)** / OpenAPI-RPC hybrids | Typed + OpenAPI | Type-safe *and* REST docs | Rising 2026 option |
| **8** | **gRPC** | Binary RPC | Internal microservices, high QPS | Service-to-service, not browsers first |
| **9** | **NestJS** | Opinionated Node framework | Large enterprise teams, structure | Heavy; only if org needs it |
| **10** | **Express** | Minimal Node | Legacy / simplest middleware world | Maintenance / not greenfield ideal |

**Honorable:** Elysia (Bun), Encore.ts, ts-rest, Trpc-OpenAPI bridges, AsyncAPI/webhooks for events.

---

## A — Comparison matrix

| Layer | End-to-end TS types | Public API friendly | Edge-friendly | Learning | Debt if misused |
|-------|---------------------|---------------------|---------------|----------|-----------------|
| **tRPC** | **Best** | Weak (TS-only) | OK via adapters | Low | High if public multi-lang needed later |
| **REST + OpenAPI** | Good (codegen) | **Best** | Depends on host | Low | Dual REST+tRPC without plan |
| **Hono** | Manual / RPC addon | Good | **Best** | Low | Reinventing validation |
| **Fastify** | Schema plugins | Good | Node-centric | Low–Med | Plugin sprawl |
| **GraphQL** | Good | Good (with care) | Varies | Med–High | N+1, over-fetch culture |
| **Server Actions** | Coupled to Next | No | Vercel/Next | Low | Using for all APIs |
| **oRPC** | Strong | Strong | Good | Med | New ecosystem |
| **gRPC** | Strong (proto) | Poor for browsers | N/A | Med | Browser clients via grpc-web tax |
| **NestJS** | Strong | Good | Heavier | High | Over-architecture for small apps |
| **Express** | Manual | Good | Cold starts worse | Lowest | Unstructured mega-apps |

---

## A — Deep dives (short)

### 1. tRPC ⭐ internal monorepo

| | |
|--|--|
| **Pros** | Zero schema drift with React + TanStack Query; NDOS-style |
| **Cons** | Not for public multi-language consumers |
| **Choose when** | One TS team, web (and maybe RN) only |
| **Pair with** | Zod input schemas, Query on client |

### 2. REST + OpenAPI ⭐ public / multi-client

| | |
|--|--|
| **Pros** | Universal; docs; Postman/SDK generation |
| **Cons** | More boilerplate than tRPC |
| **Choose when** | Mobile, partners, public API, non-TS clients |
| **Pair with** | Zod/OpenAPI, versioning (`/v1`) |

### 3. Hono ⭐ edge HTTP

| | |
|--|--|
| **Pros** | Tiny, multi-runtime (Node/Bun/Workers), fast |
| **Cons** | You compose auth/validation |
| **Choose when** | Edge APIs, webhooks, BFF |

### 4. Fastify

| | |
|--|--|
| **Pros** | Speed, schema validation culture, plugins |
| **Choose when** | Traditional Node service, high RPS |

### 5. GraphQL

| | |
|--|--|
| **Pros** | Client-shaped queries; multi-team schema |
| **Cons** | Complexity, caching harder than REST |
| **Choose when** | Many clients, product graph is complex |

### 6. Next Route Handlers / Server Actions

| | |
|--|--|
| **Use for** | File uploads, webhooks, cookie mutations, simple forms |
| **Don’t use for** | Entire domain API if you need mobile/public clients |

### 7–10 (when)

| Pick | When |
|------|------|
| **oRPC** | Want tRPC-like DX + OpenAPI surface |
| **gRPC** | Internal polyglot microservices |
| **NestJS** | Large team needs enforced structure |
| **Express** | Legacy or tiny glue only |

---

## A — Decision tree

```text
TS monorepo, only our React/Next app?
  → tRPC + Zod + TanStack Query

Public API or non-TS clients?
  → REST + OpenAPI (Hono or Fastify server)

Edge / Workers first?
  → Hono (+ optional tRPC adapter or REST)

Complex multi-client product graph?
  → GraphQL (with discipline)

Uploads / webhooks / Next-only mutations?
  → Route Handlers / Server Actions (alongside main API)
```

---

# B — Top 10 **third-party APIs** (integrate, don’t rebuild)

| # | Service | Job | Default? |
|---|---------|-----|----------|
| **1** | **[Stripe](https://stripe.com)** | Payments, subscriptions, billing portal | ⭐ Payments |
| **2** | **[Resend](https://resend.com)** (or SES) | Transactional email | ⭐ Email |
| **3** | **Auth provider API** | Clerk / Better Auth IdP / Supabase Auth | See auth research |
| **4** | **Object storage** | S3 / R2 / Supabase Storage / Vercel Blob | ⭐ Files |
| **5** | **LLM / AI API** | OpenAI-compatible / SpaceXAI / etc. | When product needs AI |
| **6** | **Maps / geo** | Mapbox / Google / MapLibre + tiles | Map products only |
| **7** | **Analytics** | PostHog / Plausible / GA4 | Product metrics |
| **8** | **Error / APM** | Sentry / OpenTelemetry backend | Production |
| **9** | **SMS / phone** | Twilio / MessageBird | OTP, notifications |
| **10** | **Search** | Typesense / Algolia / Meilisearch | When SQL `LIKE` dies |

**Also common:** Inngest/Trigger for jobs, Cloudflare Turnstile/hCaptcha, tax MoR (Paddle/Polar) instead of raw Stripe Tax when solo.

**Gold standard DX to emulate when *you* design APIs:** Stripe (clear errors, versioning, docs).

---

## B — When *not* to add a vendor API

| Smell | Prefer |
|-------|--------|
| “We might need SMS someday” | Wait until requirement is real |
| Two analytics tools | One |
| Custom payment rails for MVP | Stripe |
| DIY email SMTP for prod | Resend/SES |
| Building your own auth IdP | Better Auth / Clerk / Supabase |

---

## Combined recommended stack (UDS product)

| Layer | Pick |
|-------|------|
| **Internal API** | **tRPC** + Zod |
| **Client data** | TanStack Query |
| **Public/partner API** (if needed) | REST + OpenAPI on **Hono** or Fastify |
| **Webhooks / uploads** | Next Route Handlers |
| **Payments** | Stripe |
| **Email** | Resend |
| **Auth** | Better Auth or Supabase/Clerk (see auth doc) |
| **UI states** | UDS skeleton / empty / error around every query |

---

## Hard rules (API + UI)

| Rule | Detail |
|------|--------|
| **Validate on server** | Zod (or equivalent) is source of truth |
| **Never trust client** | Authz on every mutation |
| **Idempotent webhooks** | Stripe/Resend retries |
| **Version public APIs** | `/v1` from day one if external |
| **Errors** | Stable codes + human message for UI |
| **Loading/error UI** | Mandatory (UDS) — no silent fail |
| **One primary style** | tRPC *or* REST core — not three |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | tRPC + Zod for app API; Stripe + Resend for vendors |
| **Domain** | Stack |
| **Why** | TS monorepo DX; industry default; low schema drift |
| **Rejected** | GraphQL for single React client — complexity without multi-client need |
| **Debt risk** | Low — add REST/OpenAPI later if public API appears |
| **Source** | docs/research/top-api-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| tRPC for internal TS | tRPC as only public multi-lang API |
| OpenAPI for partners | Hand-written undated PDF “specs” |
| Stripe for money | Custom card vault on day one |
| Typed errors → UI copy | Raw stack traces in production UI |
| Query for server state | Fetch-in-useEffect spaghetti |

---

## References

- PkgPulse / DEV — tRPC vs REST vs GraphQL vs gRPC 2026  
- Hono vs tRPC vs oRPC SaaS comparisons  
- Fastify / Hono / Nest 2026 backend roundups  
- MakerKit SaaS stack 2026 (Stripe, auth, email patterns)  
- Stripe API design as industry DX benchmark  

**Last research pass:** 2026-07-17
