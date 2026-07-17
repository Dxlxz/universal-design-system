# Top routing libraries & patterns (2026 research)

**Purpose:** Pick **client/server routing** for UDS apps — file-based vs code-based, loaders vs RSC, protected routes, deep links — without dual routers or ad-hoc history hacks.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Routes own **structure and data boundaries**. Screens still use `@uds/react` / `.uds-*` for chrome. Loading/error/empty are **route-level** concerns (Suspense, error boundaries, empty states) — not afterthoughts. Never ship a second router “for the admin area.”  
**Default:** **Next.js App Router** if the app is Next; **TanStack Router** or **React Router 7** for Vite SPA. **Never two routers.**

Sources: Next.js App Router docs, React Router 7 / Remix merger notes, TanStack Router type-safety guides, parallel routes / intercepting routes patterns, deep-linking and protected-route cookbooks 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **URL as product state** | Filters, tabs, entity id, wizard step | Router params + search params as SSOT |
| **Code split & navigation** | Lazy pages, back/forward | Framework router, not manual `history.push` soup |
| **Data before paint** | Detail page needs entity | Loaders **or** RSC/fetch — pick one model per app |
| **Auth gates** | `/settings` requires session | Layout/middleware guard + redirect, not scattered `if (!user)` only |
| **Nested chrome** | Shell + outlet | Nested layouts / route trees |
| **Modals that own URL** | Shareable dialogs | Intercepting / parallel routes *or* search-param modals |
| **SEO / SSR** | Marketing + product | Framework with document/meta story |

**Hard rule:** **One routing system per app.** Next App Router + React Router in the same product shell is hidden debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One router** | Dual history stacks break back button, auth, and analytics |
| **URL is a feature** | Shareable, refresh-safe state belongs in the route |
| **Match stack to host** | Next → App Router; Vite SPA → RR7 or TanStack Router |
| **Don’t reinvent loaders** | If framework has data APIs, use them — or TanStack Query — not both as twin SSOT |
| **Protected routes at the edge of the tree** | Layouts / middleware; not every leaf re-implements auth |
| **Loading / error at route boundaries** | `loading.tsx` / `error.tsx` / RR `HydrateFallback` / errorElement |
| **Deep links first-class** | Entity URLs, not only `state` bags that die on refresh |
| **No custom history polyfill** | Unless you are a framework |

---

## Top options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **[Next.js App Router](https://nextjs.org/docs/app)** | Framework file-based + RSC | Product sites, SEO, full-stack React | ⭐ **Default if Next** |
| **2** | **[TanStack Router](https://tanstack.com/router)** | Code-based, type-safe | Vite SPA, TS-heavy route trees | ⭐ **SPA default (typed)** |
| **3** | **[React Router 7](https://reactrouter.com)** | SPA + framework mode | Vite dashboards; Remix-lineage apps | ⭐ **SPA default (ecosystem)** |
| **4** | **Remix patterns** (via RR7 / Remix) | Nested routes + loaders | Progressive enhancement, form actions | ⭐ When loaders/actions fit |
| **5** | **Next Pages Router** | Legacy Next | Existing pages/ codebases | Maintain only; no greenfield |
| **6** | **File-based (convention)** | Next / RR framework | Fast scaffolding, team convention | ⭐ When framework owns it |
| **7** | **Code-based trees** | TanStack / RR createBrowserRouter | Explicit graphs, full TS inference | ⭐ Complex SPA graphs |
| **8** | **Parallel / intercepting routes** | Next App patterns | Modal-over-page, multi-slot layouts | Use sparingly; document UX |
| **9** | **Search-param state** | Any router + nuqs/etc. | Filters, drawers, non-SEO state | ⭐ Pair with UDS filters |
| **10** | **Wouter / reach-router / custom** | Minimal / legacy | Tiny widgets, not products | ❌ Avoid for product shells |

**Honorable:** Expo Router (mobile), Solid Start / other meta-frameworks (out of UDS web default), `nuqs` for typed search params, Next middleware auth, RR `loader`/`action`/`shouldRevalidate`.

---

## Comparison matrix

| Option | Type safety | SSR/RSC | Data model | Learning curve | Bundle/framework | Debt risk |
|--------|-------------|---------|------------|----------------|------------------|-----------|
| **Next App Router** | Good (file+types) | **RSC first** | Server Components + fetch | Med–High | Framework | **Low** if stay on Next |
| **TanStack Router** | **Best** (routes/search) | SPA-first (SSR optional) | Loaders + Query-friendly | Med | Lib | **Low** for SPA |
| **React Router 7** | Good | SPA or framework | Loaders/actions | Low–Med | Lib / FW mode | **Low** |
| **Remix patterns** | Good | SSR strong | Loaders/actions SSOT | Med | Framework lineage | Low if consistent |
| **Pages Router** | OK | SSR/CSR mix | getServerSideProps era | Low legacy | Next legacy | **Med** dual with App |
| **Parallel routes** | OK | Next-only | Slot composition | High | Next | Med if overused |
| **Search params** | With nuqs: high | Any | URL filters | Low | Small | Low if disciplined |
| **Wouter / custom** | DIY | DIY | DIY | “Easy” then hard | Tiny | **High** product debt |

---

## Deep dives

### 1. Next.js App Router ⭐ default when on Next

| | |
|--|--|
| **What** | File-based `app/` routes, layouts, Server Components, streaming, metadata API |
| **Pros** | One framework for routing + document + deploy story; nested layouts; loading/error files |
| **Cons** | Mental model (client boundaries, caching) is non-trivial; not a drop-in SPA lib |
| **Debt** | **Low** inside Next; **High** if you bolt RR on top |
| **Choose when** | Product is Next (marketing + app, SEO, RSC) |
| **Avoid when** | Pure Vite SPA — don’t force Next just for routes |
| **UDS** | Route segments own skeletons (`loading`) and errors; pages compose `@uds/react` |

**Key patterns:**

| Pattern | Use |
|---------|-----|
| **Layouts** | Shell, nav, auth gate for a segment |
| **`loading.tsx` / `error.tsx`** | Skeleton + recovery UI with UDS status patterns |
| **Server fetch in RSC** | Default data path; pair Query only for client interactivity |
| **Middleware** | Auth redirect, locale, headers — not business UI |
| **Parallel routes** | Multi-slot dashboards, modal `@modal` intercept |
| **Route handlers** | BFF/API alongside UI — not a second “router” |

---

### 2. TanStack Router ⭐ typed SPA default

| | |
|--|--|
| **What** | Fully type-safe route tree, search params, path params, loaders; first-class TS |
| **Pros** | Autocomplete for `to`, params, search; validated search; integrates cleanly with TanStack Query |
| **Cons** | Smaller mindshare than RR; code-based setup discipline required |
| **Debt** | **Low** |
| **Choose when** | Vite + React SPA, team values end-to-end route types |
| **Pair with** | TanStack Query for server cache; UDS for all chrome |
| **Avoid** | Using it *inside* Next App Router as a second history |

```text
Route tree → path + validateSearch → loader (optional) → component
URL search is typed — filters/tabs don’t become stringly bags
```

---

### 3. React Router 7 ⭐ ecosystem SPA / framework mode

| | |
|--|--|
| **What** | Evolution of React Router + Remix ideas: data routers, loaders/actions, optional framework mode |
| **Pros** | Huge ecosystem; familiar API; nested routes; form actions when progressive enhancement matters |
| **Cons** | Type safety good but not as “search-param complete” as TanStack out of the box |
| **Debt** | **Low** |
| **Choose when** | Vite SPA with RR muscle memory; Remix-style apps on RR7 |
| **UDS** | `errorElement` / pending UI use UDS Alert + skeleton — not bare text |

---

### 4. Remix patterns (loaders, actions, nested UI)

| | |
|--|--|
| **What** | Nested routes + server loaders/actions as the data boundary; forms post to actions |
| **Pros** | Progressive enhancement; clear server/client split; fewer client fetch waterfalls |
| **Cons** | Model differs from pure client SPA + Query-only apps |
| **Debt** | Low if **one** data philosophy |
| **Choose when** | Multi-page app feel, forms that work without JS first-class |
| **Conflict risk** | Don’t also treat TanStack Query as SSOT for the same loader data without a policy |

**Loaders vs RSC (mental model):**

| Model | Where data runs | Typical host |
|-------|-----------------|--------------|
| **RSC + fetch** | Server Components, stream UI | Next App Router |
| **Loaders/actions** | Route-level server/data functions | Remix / RR7 framework |
| **Client Query** | Browser cache after mount/hydration | Any SPA; also Next client islands |

**UDS rule:** Pick **one primary** for initial page data. Query can still own mutations, polling, and client-only interactive panels.

---

### 5. File-based vs code-based

| Style | Pros | Cons | Stance |
|-------|------|------|--------|
| **File-based** (Next `app/`, RR FW) | Convention, co-located loading/error, easy onboarding | Magic filenames; hard to see full graph | ⭐ Framework apps |
| **Code-based** (TanStack, `createBrowserRouter`) | Explicit tree, greppable, max TS | Boilerplate; need folder discipline | ⭐ Complex SPA |
| **Hybrid** | Rarely worth it | Two conventions | ❌ Debt |

---

### 6. Parallel routes, intercepting routes, modals

| Pattern | Good for | Risk |
|---------|----------|------|
| **Parallel routes** (`@slot`) | Dashboard multi-pane, conditional chrome | Complexity; debugging slot matching |
| **Intercepting routes** | Modal that deep-links and still has full page | Team must understand soft vs hard nav |
| **Search-param modal** (`?drawer=id`) | Simpler shareable overlays | Easy to forget a11y focus trap |

**UDS:** Modal chrome = `@uds/react` Dialog; URL decides *whether* open. Honor focus restore and Esc. Motion ≤200–300ms tiers.

---

### 7. Protected routes

| Layer | Mechanism | Notes |
|-------|-----------|-------|
| **Edge / middleware** | Cookie session → redirect | Fast fail; no flash of protected shell if done right |
| **Layout guard** | Server layout or client auth boundary | Nested segment protection |
| **Loader check** | 401 → redirect/throw | RR/Remix style |
| **Component `if (!user)` only** | Last resort UI | ❌ Insufficient alone (flash, deep link leaks) |

**Never** rely only on hiding nav links. Deep links must hit the same gate.

---

### 8. Deep linking checklist

| Requirement | Implementation |
|-------------|----------------|
| Entity openable via URL | `/orders/:id` not only global store selection |
| Filters shareable | Search params (typed) |
| Wizard resume | Step in path or search; validate range |
| Modal shareable | Intercept route or `?modal=` + full-page fallback |
| Auth return URL | `callbackUrl` / `redirectTo` allowlist (open-redirect safe) |

---

## UDS UI notes (route-level)

| State | Pattern |
|-------|---------|
| **Loading** | Route skeleton using UDS surfaces (`bg-background` / card); not blank white |
| **Error** | UDS status **icon + label + color** (`danger`); retry action |
| **Empty** | Explicit empty for list routes (“No projects yet”) — not a silent table |
| **Unauthorized** | Dedicated screen or redirect + toast; no dead-end flash |
| **Tokens** | Nav active states via semantic primary/muted — no hard-coded hex |
| **A11y** | Landmark regions in layout; focus management on client navigations where needed |
| **No dual systems** | One router; one nav component kit (`@uds/react`) |

---

## Decision tree

```text
Is the app Next.js?
  → YES: Next.js App Router only
       RSC for initial data; Query for client interactive server state
       loading.tsx / error.tsx / layout auth gates
  → NO (Vite SPA / CSR product):
       Need max route+search type safety?
         → YES: TanStack Router ⭐
         → NO / team knows RR: React Router 7 ⭐
       Server-centric forms + loaders without Next?
         → RR7 framework mode / Remix patterns

Need shareable filters?
  → Search params (consider nuqs) — not only Zustand

Need modal deep links?
  → Prefer simple search-param modal + UDS Dialog
  → Next parallel/intercept only if team owns the complexity

Protected routes?
  → Middleware or root/segment layout guard + redirect
  → Never “hide the link” only

Already have a router?
  → Do not add a second one for “admin” or “marketing”
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | TanStack Router for Vite SPA (typed paths + search) |
| **Domain** | Tech stack / routing |
| **Why** | Single history; type-safe deep links; pairs with Query; no Next lock-in |
| **Rejected** | React Router + TanStack Router dual — two navigators |
| **Debt risk** | Low |
| **Source** | docs/research/top-routing-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Next App Router + React Router BrowserRouter | Dual history / nested routers |
| Pages Router + App Router without migration plan | Dual conventions forever |
| All nav state only in Zustand | Refresh/share broken |
| Auth only in button `onClick` | Deep link leak |
| Custom `window.history` wrapper | Framework already solved this |
| Parallel routes for every dialog | Complexity debt |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One router per app | “Admin uses RR, marketing uses Next client router hacks” |
| Put shareable state in the URL | Critical filters only in memory |
| Route-level loading/error UI | Infinite spinner with no error path |
| Typed search params for filters | Stringly `location.search` soup |
| Layout-level auth | Copy-paste `useUser` gate in 40 pages |
| Document modal URL strategy | Unshareable modals for primary entities |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| Focus on navigation | Manage focus to main content when route changes (esp. SPAs) |
| Skip links | Layout provides skip to main |
| Titles | Per-route document title (Next metadata / RR handle) |
| Live regions | Announce major route errors carefully — don’t spam |
| Modals from routes | Focus trap + restore; Esc; labelled dialog |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) | Routing is one slot in Stack A/B |
| [`top-state-management-2026.md`](./top-state-management-2026.md) | URL before global store |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | Session gates at route boundaries |
| [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) | RR/Remix actions + progressive forms |

---

## References

- https://nextjs.org/docs/app — App Router, layouts, parallel/intercepting routes  
- https://tanstack.com/router — Type-safe routing  
- https://reactrouter.com — React Router 7  
- Remix docs / RR framework mode — loaders & actions  
- https://nuqs.47ng.com — Type-safe search params (companion)  
- Community 2025–2026 SPA vs RSC routing comparisons  

**Last research pass:** 2026-07-17
