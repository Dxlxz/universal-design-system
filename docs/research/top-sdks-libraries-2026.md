# Top SDKs & libraries apps import (2026 research)

**Purpose:** Rank the **runtime dependencies product apps import** — AI, app data/forms, backend services, and FE runtime — so agents pick **one path per concern**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Libraries in `package.json` / app code. **Not** UI kits as a category (see companions), **not** MCP, **not** CLIs.  
**Companions:** [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) · [`top-api-2026.md`](./top-api-2026.md) · [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) · [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) · [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) · [`top-cli-tools-2026.md`](./top-cli-tools-2026.md)

Sources: Vercel AI SDK, OpenAI/Anthropic SDKs, Zod/TanStack/RHF, tRPC, Stripe/Resend, Drizzle/Prisma, Hono/Fastify, Sentry, BullMQ/Redis, React 19 + Tailwind v4 + Recharts, UDS package contracts.

---

## Core principle (read this first)

| Preference | Why |
|------------|-----|
| **One AI orchestration path** | Vercel AI SDK *or* thin client — not SDK + LangChain + custom graph |
| **One ORM** | Drizzle **or** Prisma per service |
| **One payment SDK** | Stripe (or one MoR) — not Stripe + Adyen + PayPal dual for MVP |
| **Facade not raw Radix** | Screens import `@uds/react` / `.uds-*`, never kit sprawl |
| **JSON not UI from APIs** | SDKs return data; UDS paints loading/empty/error |

**Anti-pattern:** `ai` + LangChain + LlamaIndex + raw `openai` + `anthropic` all calling models from feature folders, plus Prisma *and* Drizzle, plus MUI beside `@uds/react`.

---

## Four lists in one doc

| List | Question |
|------|----------|
| **A — AI SDKs** | How does the app talk to models? |
| **B — App / client libs** | Forms, validation, server state, optional tRPC |
| **C — Backend SDKs** | Money, email, DB, HTTP, jobs, errors |
| **D — Frontend runtime** | UDS + React + Tailwind + charts |

Don’t treat UI kits, MCP servers, or CLIs as substitutes for these runtime imports.

---

# A — Top AI SDKs

| # | Library | Role | Best for | Stance |
|---|---------|------|----------|--------|
| **1** | **[Vercel AI SDK](https://sdk.vercel.ai)** (`ai`) | Stream, tools, UI helpers | Next/React chat & object generation | ⭐ **Default orchestration** |
| **2** | **[OpenAI](https://platform.openai.com)** official SDK | Hosted frontier + embeddings | Default capable provider | ⭐ Provider |
| **3** | **[Anthropic](https://www.anthropic.com)** SDK | Claude models | Coding/long-context products | ⭐ Co-primary provider |
| **4** | **OpenAI-compatible clients** | `baseURL` + key portability | Groq, Together, Fireworks, gateways | ⭐ Swap layer |
| **5** | Thin `fetch` / server-only wrapper | Minimal | Non-Next, few calls | Valid simple path |
| **6** | **LangChain / LlamaIndex** | Heavy chains/agents | Complex multi-source *when justified* | ⚠️ **Caution — not default** |
| **7** | Provider-specific extras | Realtime audio, batch APIs | Niche product needs | Opt-in |
| **8** | Embeddings helpers | Vectorize content | RAG ingest | Pair with pgvector |
| **9** | Eval SDKs (Langfuse SDK, etc.) | Traces in app | Prod AI observability | When AI is core |
| **10** | Local bridges | Ollama OpenAI-compat | Dev parity | Dev-time |

**Details & RAG:** full landscape in [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) · vectors in [`top-vector-db-rag-infra-2026.md`](./top-vector-db-rag-infra-2026.md).

### A — Comparison

| Approach | Streaming UX | Multi-provider | Debug | Debt if misused |
|----------|--------------|----------------|-------|-----------------|
| **Vercel AI SDK** | ⭐ | ⭐ | Good | Low–Med |
| **Official provider SDK only** | Manual | Per vendor | Best | Low |
| **OpenAI-compatible abstraction** | Via AI SDK/fetch | ⭐⭐ | Good | Low |
| **LangChain agents** | Varies | Varies | Hard | **High** |
| **Multiple orchestration libs** | Chaotic | Illusory | Worst | **Very high** |

---

# B — Top app / client libraries

| # | Library | Role | Stance |
|---|---------|------|--------|
| **1** | **[Zod](https://zod.dev)** | Runtime schemas + TS inference | ⭐ **Default validation** |
| **2** | **[TanStack Query](https://tanstack.com/query)** | Server/async state | ⭐ **Default data cache** |
| **3** | **[React Hook Form](https://react-hook-form.com)** | Forms + Zod resolver | ⭐ **Default forms** |
| **4** | **[tRPC](https://trpc.io)** | End-to-end types | ⭐ Optional internal API |
| **5** | **Zustand** | Client UI state | When React state isn’t enough |
| **6** | **TanStack Table / Virtual** | Dense data UIs | When grids are real |
| **7** | **next-intl** / **react-i18next** | i18n | When multi-locale |
| **8** | **Sonner** (via facade patterns) | Toasts | One toast system |
| **9** | **MSW** | API mock in tests | Quality |
| **10** | **Valibot / ArkType** | Alt schemas | Only if team standard — **not** dual with Zod |

**Broader ecosystem ranking:** [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) · forms: [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) · API layer: [`top-api-2026.md`](./top-api-2026.md).

### B — Hard duals to refuse

| Dual | Prefer |
|------|--------|
| Zod + Yup | Zod |
| Query + Redux-for-server | Query |
| RHF + Formik | RHF |
| tRPC + Apollo for same product surface | One API style |
| Two toast libraries | One |

---

# C — Top backend SDKs / server libraries

| # | Library | Role | Stance |
|---|---------|------|--------|
| **1** | **[Stripe](https://stripe.com)** SDK | Payments, billing portal, webhooks | ⭐ **Payments** |
| **2** | **[Resend](https://resend.com)** SDK | Transactional email | ⭐ **Email** |
| **3** | **[Drizzle](https://orm.drizzle.team)** *or* **[Prisma](https://www.prisma.io)** | ORM + migrations | ⭐ **One ORM** |
| **4** | **[Hono](https://hono.dev)** / **[Fastify](https://fastify.dev)** | HTTP server | ⭐ Portable / Node |
| **5** | **[Sentry](https://sentry.io)** SDK | Errors + performance | ⭐ Observability |
| **6** | **Redis client** + **[BullMQ](https://docs.bullmq.io)** (or **Inngest**) | Cache / jobs | ⭐ One jobs path |
| **7** | Auth library server | Better Auth / Clerk server / Supabase | See auth research |
| **8** | Storage SDK | S3/R2 AWS SDK or platform | Signed URLs |
| **9** | **OpenTelemetry** API | Traces when ready | Growing default |
| **10** | Webhook helpers | Svix or thin HMAC verify | Customer-critical delivery |

**HTTP/API context:** [`top-backend-http-frameworks-2026.md`](./top-backend-http-frameworks-2026.md) · [`top-api-2026.md`](./top-api-2026.md) · jobs: [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) · pay: [`top-payments-2026.md`](./top-payments-2026.md).

### C — Comparison (ORM & jobs)

| Pick | Simplicity | Perf control | Debt if dual |
|------|------------|--------------|--------------|
| **Drizzle** | High (SQL-ish) | ⭐ | Dual ORM = schema chaos |
| **Prisma** | High (DX) | Good | Same |
| **BullMQ** | High on Redis | ⭐ | Dual with Inngest without split |
| **Inngest** | High (managed steps) | Managed | Same |

---

# D — Frontend runtime (UDS product UI)

| # | Package / lib | Role | Stance |
|---|----------------|------|--------|
| **1** | **`@uds/tokens`** | OKLCH token SSOT | ⭐ Foundation |
| **2** | **`@uds/css`** | Foundation + `.uds-*` kit | ⭐ Always for web |
| **3** | **`@uds/tailwind`** | TW v4 `@theme` bridge | ⭐ React+TW apps |
| **4** | **`@uds/react`** | Owned facade (Radix + CVA) | ⭐ React product UI |
| **5** | **react** / **react-dom** | UI runtime | Peer of facade |
| **6** | **tailwindcss v4** | Utility CSS | ⭐ With `@uds/react` |
| **7** | **recharts** | Product charts | ⭐ Default charts |
| **8** | **lucide-react** (or one set) | Icons via slots | One icon set |
| **9** | **motion** (`motion/react`) | Motion tiers | When animation needed |
| **10** | Meta-framework | Next or Vite app shell | Pick per SEO need |

**UI kit landscape (when *not* to dual):** [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) · charts guide: [`../guides/charts-with-uds.md`](../guides/charts-with-uds.md).

### D — Import rules

| Do | Don’t |
|----|-------|
| `import { Button } from '@uds/react'` | `import * as Dialog from '@radix-ui/react-dialog'` in features |
| Semantic tokens (`bg-background`, `--primary`) | Hardcoded hex / raw `--gray-700` |
| `@uds/css` only for Vue/Svelte/HTML | Assume `@uds/react` without React+TW |
| Recharts + `--chart-*` | Random chart kit per dashboard |

---

## Combined recommended import stack (UDS product)

| Layer | Default imports |
|-------|-----------------|
| **UI** | `@uds/css` + `@uds/tailwind` + `@uds/react` + React + TW v4 |
| **Data client** | TanStack Query + Zod |
| **Forms** | RHF + Zod |
| **Internal API** | tRPC + Zod (TS monorepo) **or** REST client + OpenAPI types |
| **AI** | `ai` (Vercel AI SDK) + OpenAI-compatible provider |
| **DB** | drizzle-orm **or** @prisma/client |
| **HTTP** | hono **or** fastify |
| **Pay** | stripe |
| **Email** | resend |
| **Jobs** | bullmq **or** inngest |
| **Errors** | @sentry/* |
| **Charts** | recharts |

---

## Comparison matrix (orchestration & facades)

| Concern | ⭐ Default | Acceptable alt | Reject dual |
|---------|-----------|----------------|-------------|
| AI orchestration | Vercel AI SDK | Thin fetch | AI SDK + LangChain graphs |
| Schema | Zod | Valibot (team-wide) | Zod + Yup |
| Server state | TanStack Query | — | Redux as server cache |
| Forms | RHF | TanStack Form (rising) | RHF + Formik |
| ORM | Drizzle *or* Prisma | — | Both in one service |
| Payments | Stripe | Paddle/Polar MoR | Two processors “for flexibility” |
| UI components | `@uds/react` | `.uds-*` CSS only | UDS + MUI/Ant/Chakra |
| Charts | Recharts | ECharts (huge data) | Three chart libs |
| Email | Resend | SES | Resend + Postmark + SendGrid all live |

---

## Decision tree

```text
Need LLM features?
  → Vercel AI SDK + OpenAI-compatible providers
  → LangChain only if simple stack collapses (rare)
  → See top-ai-llm-2026.md

Need forms + API validation?
  → Zod everywhere + RHF on client

Need async server data in UI?
  → TanStack Query

TS monorepo only our web app?
  → tRPC optional ⭐
  → Public/partners? REST + OpenAPI

Database?
  → Postgres + (Drizzle XOR Prisma)

Payments / email / errors?
  → stripe · resend · sentry

UI?
  → @uds/react + TW v4 (+ tokens/css)
  → Never raw Radix in features
  → Charts: recharts

Tempted to add second kit/ORM/AI framework?
  → No. Emit Decision block; pick one.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vercel AI SDK + Zod + Query + RHF; Drizzle; Stripe + Resend; @uds/react + Recharts |
| **Domain** | Stack |
| **Why** | One path per concern; matches UDS facade and full-stack decisions |
| **Rejected** | LangChain default; Prisma+Drizzle; MUI beside UDS; raw Radix in screens |
| **Debt risk** | Low if AI keys stay server-side and ORM stays singular |
| **Source** | docs/research/top-sdks-libraries-2026.md |
```

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **One AI orchestration path** | Don’t dual-run LangChain + AI SDK agent graphs |
| **One ORM** | drizzle **or** prisma per service |
| **One payment SDK** | Stripe (or one MoR) for MVP |
| **Facade not raw Radix** | `@uds/react` or local re-exports only |
| **Semantic tokens only** | No hex fashion in features |
| **Keys server-side** | Provider/Stripe secrets never in client bundles |
| **Authz on server** | SDKs don’t replace tenancy checks |
| **Jobs: one system** | BullMQ **or** Inngest for the product core |
| **Version peers** | Respect `frontend-version-matrix` + `uds-peer-compatibility` |
| **JSON not UI** | APIs/SDK responses are data — UDS owns chrome |

---

## Anti-patterns

| Smell | Why | Prefer |
|-------|-----|--------|
| LangChain “for later agents” | Framework fog | AI SDK + explicit tools |
| Raw `@radix-ui/*` in features | Dual kit / drift | `@uds/react` |
| MUI + UDS | Two design systems | Migrate or isolate legacy |
| Prisma + Drizzle | Two migration truths | One ORM |
| Stripe + second processor early | Accounting/support hell | One rails |
| `fetch` spaghetti without Query | Cache bugs | TanStack Query |
| Yup on client, Zod on server | Schema drift | Zod shared |
| Chart library per page | Visual chaos | Recharts + tokens |
| Email HTML from random builder + React Email | Dual templates | React Email + Resend |
| Importing MCP client into the product browser app | Wrong layer | Server SDKs / host agents only |

---

## UDS / full-stack stance

| Layer | Authority |
|-------|-----------|
| **What to import for UI** | `@uds/*` contracts · [`Agents.md`](../../Agents.md) |
| **What to import for API style** | [`top-api-2026.md`](./top-api-2026.md) · backend decisions |
| **What to import for AI** | [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) |
| **Ecosystem beyond this list** | [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) |
| **UI kit comparisons** | [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) — research only; product still facades |
| **Install / run tools** | [`top-cli-tools-2026.md`](./top-cli-tools-2026.md) |
| **Agent-time integrations** | [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) — not runtime deps |

**Full-stack rule:** SDKs implement **capabilities**; UDS implements **presentation**. Backend decisions enforce **truth** (authz, money, tenancy). Agents must not invent a parallel import stack.

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| AI SDK + OpenAI-compatible | LangChain by default |
| Zod at every boundary | Trust client JSON |
| `@uds/react` facade | Raw Radix / second kit |
| One ORM + one pay + one email | “Flexible” dual vendors day one |
| Query for server state | Redux as fetch cache |
| Recharts + chart tokens | Ad-hoc chart colors |
| Sentry in prod | `console.log` as observability |

---

## See also (research index)

| Doc | Why |
|-----|-----|
| [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) | Providers, RAG, evals, hard AI rules |
| [`top-api-2026.md`](./top-api-2026.md) | tRPC vs REST + vendor APIs |
| [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) | Query/RHF/Zustand/Motion deep list |
| [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) | Kits landscape; still use UDS facade |
| [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) | Postgres + ORM detail |
| [`top-payments-2026.md`](./top-payments-2026.md) | Stripe/MoR detail |
| [`top-cli-tools-2026.md`](./top-cli-tools-2026.md) | Toolchain around these libs |
| [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) | Agent tooling — not app imports |

---

## References

- Vercel AI SDK, OpenAI, Anthropic documentation  
- Zod, TanStack Query, React Hook Form, tRPC  
- Stripe, Resend, Sentry SDKs  
- Drizzle ORM, Prisma, Hono, Fastify, BullMQ  
- React, Tailwind CSS v4, Recharts  
- UDS package READMEs and `docs/design/frontend-decisions.md`  

**Last research pass:** 2026-07-17
