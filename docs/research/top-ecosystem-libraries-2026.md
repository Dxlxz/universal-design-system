# Top 10 *ecosystem* libraries (2026) — not UI kits

**Purpose:** Second top-10 list for apps built **on top of UDS** — data, state, forms, validation, routing, motion, testing, types.  
**Different from:** [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) (component kits).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Companion:** [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md)

Sources: Robin Wieruch *React Libraries for 2026*, Strapi / community stack guides, TanStack docs ecosystem, industry form/state comparisons.

---

## Why this list exists

UI kits alone don’t ship products. 2026 consensus stack pieces:

| Concern | 2026 default | Avoid dual |
|---------|--------------|------------|
| Server/async data | TanStack Query | Redux *for* server cache |
| Client UI state | React state → Zustand if needed | Redux + Zustand + Jotai |
| Forms | React Hook Form | Formik (legacy) + RHF |
| Schema | Zod | Yup *and* Zod |
| Routing | Next built-in / React Router / TanStack Router | Two routers |
| Motion | Motion (`motion/react`) | Framer + GSAP for same chrome |
| Unit test | Vitest + Testing Library | Jest + Vitest dual |
| E2E | Playwright | Cypress + Playwright dual |

---

## Top 10 (product app layer)

| # | Library | Category | Role | UDS app stance |
|---|---------|----------|------|----------------|
| 1 | **TanStack Query** | Server state | Fetch, cache, retry, mutations | ⭐ Default for async UI |
| 2 | **Zod** | Validation / types | Shared client+server schemas | ⭐ Default |
| 3 | **React Hook Form** | Forms | Performant forms + Zod resolver | ⭐ Default |
| 4 | **Zustand** | Client state | Wizard, chrome, map mode | ⭐ When React state isn’t enough |
| 5 | **Motion** (`motion/react`) | Animation | UI motion (ex–Framer Motion) | ⭐ Align with UDS motion tiers |
| 6 | **TanStack Table** | Data tables | Headless table logic | ⭐ Pair with UDS table chrome |
| 7 | **React Router** *or* **Next.js** | Routing | SPA routes / full framework | Pick **one** model |
| 8 | **Vitest** + **Testing Library** | Unit/component test | Fast TS tests, user-centric | ⭐ Default |
| 9 | **Playwright** | E2E + a11y | Critical flows, axe | ⭐ When flows matter |
| 10 | **tRPC** *(optional)* | API types | E2E types with Query | Full-stack TS monorepos |

**Honorable:** TanStack Form (rising), TanStack Router, Jotai (atomic state), next-intl / i18n, next-themes (class dark), cmdk (command palette), Sonner (toasts), CVA + tailwind-merge (already in `@uds/react`).

---

## Deep dives

### 1. TanStack Query — https://tanstack.com/query

| | |
|--|--|
| **Pros** | Cache, background refetch, mutations, devtools; kills `useEffect` fetch spaghetti |
| **Cons** | Learning keys/invalidation |
| **Feel** | Production-grade |
| **Debt** | Low |
| **Choose when** | Any non-trivial remote data |
| **Avoid** | Using Redux solely as a server cache |

---

### 2. Zod — https://zod.dev

| | |
|--|--|
| **Pros** | Runtime + TS inference; share with server |
| **Cons** | Bundle if abused on client |
| **Debt** | Low |
| **Choose when** | Forms, API boundaries, UDS-consuming apps |
| **Pair with** | RHF resolvers, tRPC, OpenAPI codegen |

---

### 3. React Hook Form — https://react-hook-form.com

| | |
|--|--|
| **Pros** | Perf (uncontrolled-first), tiny API, Zod integration |
| **Cons** | Complex dynamic forms need care |
| **Debt** | Low |
| **Choose when** | Most product forms |
| **Alternatives** | TanStack Form (type-heavy complex forms); avoid Formik for new work |

---

### 4. Zustand — https://zustand-demo.pmnd.rs

| | |
|--|--|
| **Pros** | Tiny, no provider hell, simple mental model |
| **Cons** | Easy to over-globalize |
| **Debt** | Low if scoped |
| **Choose when** | UI chrome, wizards, tool modes |
| **Avoid** | Putting server lists in Zustand (use Query) |

---

### 5. Motion (`motion` / `motion/react`) — https://motion.dev

| | |
|--|--|
| **Pros** | De facto React motion; React 19; `reducedMotion` |
| **Cons** | Over-animation temptation |
| **Debt** | Low if UDS tiers enforced |
| **Choose when** | Overlays, layout transitions |
| **UDS** | Tier 0 instant for safety; ≤150/200/300 for chrome |

---

### 6. TanStack Table — https://tanstack.com/table

| | |
|--|--|
| **Pros** | Headless; sort/filter/pagination without look lock-in |
| **Cons** | You build the UI |
| **Debt** | Low |
| **Choose when** | Data-dense admin tables |
| **UDS** | Style with `@uds/react` + tokens (not Ant Table) |

---

### 7. Routing: React Router vs Next.js

| Option | Pros | Cons | Choose when |
|--------|------|------|-------------|
| **Next.js App Router** | SSR/RSC, file routes, deploy story | Framework gravity | SEO + app, product sites |
| **React Router** (SPA) | Simple mental model | SEO DIY | Vite dashboards, internal tools |
| **TanStack Router** | Type-safe routes | Smaller mindshare | TS-heavy SPA preference |

**Debt:** High if you invent a third custom router.

---

### 8. Vitest + Testing Library

| | |
|--|--|
| **Pros** | Vite-native, fast; RTL = test as users use |
| **Cons** | Need discipline on what to test |
| **Debt** | Low |
| **UDS monorepo** | Already used for `@uds/react` |

---

### 9. Playwright

| | |
|--|--|
| **Pros** | Reliable E2E multi-browser; axe pairing |
| **Cons** | CI time cost |
| **Debt** | Low if focused on critical paths only |
| **Choose when** | Auth, checkout, compliance wizards |

---

### 10. tRPC (optional)

| | |
|--|--|
| **Pros** | End-to-end types with Query; no OpenAPI boilerplate |
| **Cons** | Couples TS full-stack; not for public polyglot APIs |
| **Debt** | Med if API must serve non-TS clients |
| **Choose when** | Monorepo TypeScript product (NDOS-style) |
| **Avoid when** | Multi-language backends / public REST only |

---

## Optimal stack recipes (with UDS)

### Stack A — Vite dashboard (default)

| Layer | Library |
|-------|---------|
| UI | `@uds/css` + `@uds/tailwind` + `@uds/react` |
| Data | **TanStack Query** |
| Forms | **RHF + Zod** |
| Client state | React → **Zustand** if needed |
| Motion | **Motion** (tiers) |
| Tables | **TanStack Table** |
| Test | **Vitest + RTL**; **Playwright** for flows |

### Stack B — Next product

Same UI/data/forms + **Next.js** routing/RSC; optional **tRPC**.

### Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Redux + Query for same server data | Dual cache |
| Formik + RHF | Dual form libs |
| Jest + Vitest in one monorepo without reason | Dual runners |
| GSAP + Motion for every button | Motion debt |
| No Query, all data in Zustand | Wrong tool |

---

## Decision tree

```text
Remote data?
  → TanStack Query
Forms?
  → RHF + Zod (TanStack Form only if complex typed forms team standard)
Global UI state?
  → React first; else Zustand
Tables?
  → TanStack Table + UDS chrome
Motion?
  → Motion + UDS tiers
Full-stack TS monorepo?
  → consider tRPC
E2E?
  → Playwright on critical paths only
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | TanStack Query + RHF + Zod + Zustand (as needed) |
| **Domain** | Stack |
| **Why** | 2026 defaults; low debt; matches UDS Stack A |
| **Rejected** | Redux Toolkit for server cache — wrong layer |
| **Debt risk** | Low |
| **Source** | docs/research/top-ecosystem-libraries-2026.md |
```

---

## How this pairs with “Top 10 UI libraries”

| List | Question it answers |
|------|---------------------|
| [UI kits](./top-ui-libraries-2026.md) | What paints buttons/dialogs? → **UDS / Radix facade** |
| **This list** | How does the app fetch, form, route, animate, test? |

---

## References

- https://www.robinwieruch.de/react-libraries/ — React Libraries for 2026  
- https://tanstack.com/ — Query, Table, Form, Router  
- https://react-hook-form.com/ · https://zod.dev · https://zustand-demo.pmnd.rs  
- https://motion.dev · https://playwright.dev · https://vitest.dev  
- Community stack articles (Strapi, Plain English) 2025–2026  

**Last research pass:** 2026-07-17
