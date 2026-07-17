# Top frontend architectures (2026 research)

**Purpose:** Choose **how the client is structured** — SPA vs meta-framework, islands, BFF, FE modularity — when building on UDS, without dual routers, dual kits, or micro-frontend debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass / updated:** 2026-07-17  
**Status:** Evidence + ranked defaults. **Not** a visual SSOT override.  
**UI note:** **UDS owns look.** Frameworks own routing/data/deploy shape — never override radius **2 / 6 / 8**, status semantics, or motion tiers.

**Companions:**  
[`docs/architecture/README.md`](../architecture/README.md) · [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) · [`top-system-architectures-2026.md`](./top-system-architectures-2026.md) · [`top-fullstack-reference-architectures-2026.md`](./top-fullstack-reference-architectures-2026.md) · [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md) · [`full-stack-design-system-2026.md`](./full-stack-design-system-2026.md) · [`DESIGN.md`](../../DESIGN.md) · [`top-micro-frontends-2026.md`](./top-micro-frontends-2026.md)

Sources: State of JS 2025–2026, Next App Router/RSC guidance, Vite SPA practice, Astro islands, BFF lineage, Feature-Sliced Design community, hexagonal/ports-and-adapters FE notes, micro-frontend cautionary production writeups.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One app framework per product surface** | Dual Next+Vite for same domain without boundary = dual deploy debt |
| **Pick by rendering needs, not hype** | SEO/RSC ≠ every dashboard |
| **UDS on top, not under** | `@uds/css` / `@uds/react` / `@uds/tailwind` — no framework UI kit |
| **Facade only (React)** | No raw Radix/MUI/Ant in features |
| **Tailwind v4 with `@uds/react`** | TW3 + facade unsupported |
| **Empty / loading / error required** | Suspense ≠ product states |
| **Micro-frontends reject default** | Monorepo packages first |
| **JSON from API; presentation on client** | No server-driven chrome maps |
| **Server truth for authz** | UI hide/disable is convenience only |

---

## Ranked options

| # | Architecture | Best for | UDS stance |
|---|--------------|----------|------------|
| **1** | **SPA (Vite + React)** ⭐ tools | Auth dashboards, admin, internal tools | ⭐ **Default for tools** |
| **2** | **Next.js App Router** (SSR/RSC hybrid) | Marketing + product, SEO, hybrid | ⭐ **Default for SEO/RSC** |
| **3** | **MPA / multi-page progressive** | Simple multi-page, low JS | Tokens + `@uds/css`; rare for dense apps |
| **4** | **Islands (Astro + sparse React)** | Docs, marketing, content | ⭐ Content shells |
| **5** | **BFF-backed client** | Multi-client aggregates, mobile+web | ⭐ When aggregates diverge |
| **6** | **Feature-sliced / vertical FE modules** | Growing SPA/Next codebases | ⭐ Structure pattern (not a framework) |
| **7** | **Hexagonal / ports-and-adapters FE** | Testable domain on client | Optional for complex client domain |
| **8** | **React Router 7 / TanStack Start full-stack FE** | Non-Next SSR React | Strong alternatives |
| **9** | **PWA / offline-first shell** | Field / offline force | Opt-in only |
| **10** | **Micro-frontends** | Multi-org independent deploy of UI | ❌ **Reject default** |

---

## Comparison matrix

| Shape | SEO | Auth tool UX | Complexity | Deploy | Debt if misused |
|-------|-----|--------------|------------|--------|-----------------|
| **Vite SPA ⭐ tools** | DIY | **Best** | Low | Static + API | SEO bolted late |
| **Next App Router ⭐ SEO** | **Excellent** | Good | Med–High | Vercel-class / Node | Over-RSC admin |
| **MPA** | Good | Weak for apps | Low | Static/SSR simple | Rebuilding SPA poorly |
| **Astro islands** | **Excellent** | Sparse widgets | Low–Med | Static/edge | Heavy SPA in Astro |
| **BFF client** | N/A (pattern) | Strong | Med | Extra hop | BFF as second domain |
| **Feature-sliced** | N/A | N/A | Med learn | Same | Over-folder ceremony |
| **Hexagonal FE** | N/A | N/A | Med | Same | Ports for every button |
| **RR7 / Start** | Strong | Strong | Med | Flexible | Config soup |
| **PWA shell** | Weak–Med | Offline hard | High | SW complexity | PWA without offline need |
| **MFE** | Hard | Hard | **Highest** | Multi-deploy | Dual kits, version hell |

---

## SPA vs Next data flow (mermaid)

### Vite SPA ⭐ (tools / dashboards)

```mermaid
sequenceDiagram
  participant B as Browser
  participant V as Vite SPA<br/>React + UDS
  participant Q as TanStack Query
  participant A as API<br/>JSON only

  B->>V: Load JS/CSS (CDN/static)
  V->>V: Client router
  V->>Q: useQuery / mutation
  Q->>A: HTTPS JSON + auth
  A-->>Q: { data } | { error }
  Q-->>V: status: pending|success|error
  V->>V: UDS loading / empty / error / success UI
```

```mermaid
flowchart LR
  subgraph Client["Browser"]
    RR[Router]
    UI["@uds/react screens"]
    TQ[TanStack Query cache]
    Z[Zod parse optional]
    RR --> UI --> TQ --> Z
  end
  API[API modular monolith]
  TQ -->|fetch/tRPC| API
```

| Wire | Notes |
|------|--------|
| Packages | `@uds/css` + `@uds/tailwind` + `@uds/react` + TW v4 |
| Router | React Router or TanStack Router |
| Server state | TanStack Query ⭐ |
| Hosting | Static/CDN; API separate ([`top-hosting-2026.md`](./top-hosting-2026.md)) |
| Guide | [`docs/guides/vite-react-uds.md`](../guides/vite-react-uds.md) |

---

### Next.js App Router ⭐ (SEO / RSC / hybrid)

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next server<br/>RSC / route handlers
  participant SC as Server Components
  participant CC as Client Components<br/>UDS interactive
  participant A as Origin API / DB

  B->>N: Document request
  N->>SC: Render server tree
  SC->>A: Server-side data (optional)
  A-->>SC: JSON / DB rows
  N-->>B: HTML stream + RSC payload
  B->>CC: Hydrate islands (Button, Dialog…)
  CC->>A: Client fetch for mutations / live data
  A-->>CC: JSON envelope
  CC->>CC: UDS empty / error / loading
```

```mermaid
flowchart TB
  subgraph Next["Next.js container"]
    RSC[Server Components<br/>layout · data · static chrome]
    CC["Client Components<br/>@uds/react facade"]
    RH[Route Handlers<br/>thin BFF optional]
    RSC --> CC
    CC --> RH
  end
  API[External/origin API or same monolith modules]
  DB[(DB)]
  RSC --> DB
  RH --> API
  RH --> DB
```

| Wire | Notes |
|------|--------|
| Interactive UDS | `"use client"` on facade leaves as needed |
| Do not | Import MUI/Chakra beside UDS; restyle tokens via ad-hoc CSS |
| Guide | [`docs/guides/nextjs-uds.md`](../guides/nextjs-uds.md) |
| Versions | [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) |

**Rule of thumb:** Auth’d **tool** → **Vite SPA**. Public **SEO / marketing+app** → **Next App Router**. Don’t adopt RSC “because modern” for private admin.

---

## Deep dives

### 1. SPA Vite + React ⭐ tools

| | |
|--|--|
| **What** | Client-only React app; API is separate modular monolith |
| **Pros** | Fast DX, simple mental model, cheap static host |
| **Cons** | SEO/prerender is your problem |
| **Debt** | **Low** for tools |
| **UDS** | Full `@uds/react` stack |
| **Pair** | Hono/Fastify API, tRPC optional, TanStack Query |

---

### 2. Next App Router ⭐ SEO / RSC

| | |
|--|--|
| **What** | Hybrid React meta-framework; server components + client islands |
| **Pros** | SEO, streaming, one repo marketing+app |
| **Cons** | Caching literacy; easy over-serverization |
| **Debt** | Med if everything becomes `"use client"` soup *or* uncached chaos |
| **UDS** | Same tokens; client components for interactive facade |
| **Avoid** | Pure internal admin with zero SEO need *if* team prefers thinner stack |

---

### 3. MPA (multi-page)

| | |
|--|--|
| **What** | Full page loads; progressive enhancement; minimal SPA |
| **Pros** | Simple; great for docs-like flows |
| **Cons** | Dense app UX suffers |
| **UDS** | `@uds/css` + `.uds-*` |
| **Choose when** | Content-ish multi-page, not dashboard OS |

---

### 4. Islands / Astro ⭐ content

| | |
|--|--|
| **What** | Static/SSR pages; hydrate only interactive islands |
| **Pros** | Outstanding default performance for content |
| **Cons** | Not a dense app shell |
| **UDS** | `@uds/css` on pages; sparse `@uds/react` islands |
| **Pair** | [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md), [`top-seo-2026.md`](./top-seo-2026.md) |

```mermaid
flowchart LR
  PAGE[Astro page HTML] --> I1[Island: search]
  PAGE --> I2[Island: theme toggle]
  I1 --> UDS["@uds/react or .uds-*"]
  I2 --> UDS
```

---

### 5. BFF-backed frontend

| | |
|--|--|
| **What** | Client talks to a **composition** layer shaped for that UI; domain stays behind |
| **Forms** | In-process (Next route handlers / tRPC routers) ⭐ · dedicated BFF deployable |
| **Pros** | Aggregates without N+1 waterfalls on the client |
| **Cons** | BFF that reimplements domain = dual bugs |
| **Hard rule** | BFF **composes**; modules **decide** authz |

```mermaid
flowchart LR
  WEB[UDS Web] --> BFF[BFF / tRPC aggregation]
  BFF --> M1[identity]
  BFF --> M2[billing]
  BFF --> M3[domain]
```

Backend detail: [`architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md) § BFF.

---

### 6. Feature-sliced / vertical modules (FE structure)

| | |
|--|--|
| **What** | Organize by **feature/business vertical** (`features/billing`, `entities/user`) rather than only `components/` + `hooks/` soup |
| **Pros** | Clear ownership; matches backend modules |
| **Cons** | Ceremony if cargo-culted on tiny apps |
| **UDS stance** | ⭐ Prefer vertical folders **inside** SPA/Next; still **one** `@uds/react` import path |
| **Avoid** | Each feature shipping its own UI kit |

```mermaid
flowchart TB
  subgraph App["Web app"]
    APP[app / pages shell]
    F1[feature: projects]
    F2[feature: billing]
    ENT[entities]
    SHARED[shared/ui → re-export @uds/react]
    APP --> F1 & F2
    F1 --> ENT
    F2 --> ENT
    F1 & F2 --> SHARED
  end
```

---

### 7. Hexagonal FE (ports & adapters)

| | |
|--|--|
| **What** | Client **domain** (rules, parsing) isolated from React and from HTTP adapters |
| **Pros** | Test domain without DOM; swap API transport |
| **Cons** | Overkill for thin CRUD screens |
| **Choose when** | Complex client-side workflows, offline merge, calculators |
| **Avoid when** | Every presentational list page |

```mermaid
flowchart TB
  UI[React + UDS adapters] --> APP[Application use-cases]
  APP --> DOM[Client domain]
  APP --> PORT[Ports]
  PORT --> HTTP[HTTP adapter]
  PORT --> LS[Local storage adapter]
```

---

### 8. React Router 7 / TanStack Start

| | |
|--|--|
| **What** | Full-stack-capable React without Next lock-in (loaders/actions or Start) |
| **Pros** | Host flexibility; strong routing DNA |
| **Cons** | Fewer batteries than Next |
| **UDS** | Full React+TW path |
| **See** | [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) |

---

### 9. PWA / offline-first

| | |
|--|--|
| **What** | Service worker, cache strategies, installability |
| **Pros** | Field apps, flaky network |
| **Cons** | Cache invalidation hell |
| **UDS stance** | **Opt-in** when offline is a real requirement ([`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md)) |

---

### 10. Micro-frontends ❌ reject default

| | |
|--|--|
| **What** | Independently deployed UI fragments composed at runtime |
| **Pros** | Org-scale independent deploy *when platform is real* |
| **Cons** | Dual kits, shared dep hell, a11y regressions, perf tax |
| **UDS stance** | ❌ **Reject default** — prefer monorepo + `@uds/*` packages |
| **Deep dive** | [`top-micro-frontends-2026.md`](./top-micro-frontends-2026.md) |

```mermaid
flowchart LR
  HOST[Host] --> MFE1[Team A bundle]
  HOST --> MFE2[Team B bundle]
  MFE1 -.->|risk| KIT1[UI kit A]
  MFE2 -.->|risk| KIT2[UI kit B]
```

---

## Pairing with UDS packages

| Consumer | Install | Architecture fit |
|----------|---------|------------------|
| React + TW v4 SPA/Next | `@uds/css` + `@uds/tailwind` + `@uds/react` | #1, #2, #5–#8 |
| HTML / Vue / Svelte / Astro static | `@uds/css` + `.uds-*` | #3, #4, non-React |
| CSS-in-JS host | `@uds/css` vars only | No facade in v1 |
| Feature code | Import facade / re-exports only | Never raw Radix in features |

```mermaid
flowchart TB
  T["@uds/tokens"] --> C["@uds/css"]
  C --> TW["@uds/tailwind"]
  C --> R["@uds/react"]
  TW --> R
  R --> SCR[Feature screens]
  C --> HTML[.uds-* HTML / Vue / Svelte]
```

Pipeline explainer: [`docs/design/how-it-works.md`](../design/how-it-works.md).

---

## Decision tree

```text
Primary surface behind auth, tool/dashboard shaped?
  → Vite + React SPA ⭐ + TanStack Query + UDS

Public SEO / marketing + app hybrid?
  → Next App Router ⭐ + UDS client islands

Mostly content/docs?
  → Astro islands ⭐ + @uds/css

Web + mobile need different aggregates?
  → BFF composition ⭐ (in-process first)

Codebase growing messy?
  → Feature-sliced vertical modules (still one UDS kit)

Offline field requirement proven?
  → PWA shell (opt-in)

Multi-team wants runtime MFE?
  → No by default — monorepo packages + UDS
  → MFE only with platform + single design system enforcement
```

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vite + React SPA; feature-sliced folders; TanStack Query; @uds/react |
| **Domain** | Stack \| DX |
| **Why** | Auth-only ops tool; no SEO force; team wants fast DX |
| **Rejected** | Next App Router — RSC complexity without SEO benefit |
| **Debt risk** | Low |
| **Source table** | docs/research/top-frontend-architectures-2026.md § SPA Vite |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Vite for tools, Next for SEO | Next+Vite dual without boundary |
| One UDS facade | MUI + UDS dual kit |
| Query for server state | Redux for every GET |
| Vertical features | Infinite `components/misc` |
| BFF compose only | Domain rules only in BFF |
| Reject MFE default | Runtime federation for one squad |

**Last research pass / updated:** 2026-07-17
