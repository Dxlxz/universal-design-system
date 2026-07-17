# Top client state management (2026 research)

**Purpose:** Pick **client UI state** for UDS apps — local React state, URL, and minimal global stores — without Redux-as-server-cache or dual global libraries.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** State drives **chrome and flows** (sidebar, wizard step, map mode). Server lists, detail caches, and mutations belong in **TanStack Query**, not Redux/Zustand. Loading/empty/error remain Query + route UI concerns with UDS status patterns.  
**Default:** **local state → URL → Zustand** for chrome/wizard only. **No dual global stores.** Server state = **TanStack Query**, not Redux.

Sources: TanStack Query docs, Zustand / Jotai / Redux Toolkit comparisons, React 19 state guidance, URL-as-state (nuqs) patterns, XState and Signals discussions 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Server/async cache** | Lists, detail, pagination | **TanStack Query ⭐** |
| **Ephemeral UI** | Hover, open/closed, local tab | `useState` / `useReducer` |
| **Shareable UI state** | Filters, selected id, step | **URL** (router search/path) |
| **Cross-route chrome** | Sidebar collapsed, tool mode | Zustand (scoped store) |
| **Long-lived machine** | Multi-step payment with cancel | XState if truly formal |
| **Form field state** | Inputs | RHF — not global store |
| **Theme / locale** | Dark mode, language | Dedicated small store or next-themes / i18n lib |

**Hard rule:** **Server state ≠ client global state.** Putting API lists in Redux/Zustand duplicates cache, race logic, and loading flags Query already solved.

---

## Hard rules

| Rule | Why |
|------|-----|
| **React state first** | Least debt; easiest test |
| **URL before global** | Share, refresh, back button |
| **Query for server** | One cache layer |
| **One global store lib** | Zustand *or* Jotai *or* RTK — not two |
| **Scope stores by domain** | `useUiStore` ≠ god object |
| **No form data in Zustand** | Use RHF |
| **No dual loading flags** | Query `isPending` / `isError` is SSOT |
| **Selectors / shallow** | Avoid whole-store subscriptions |
| **Serializable where persisted** | Persist only what you must |

---

## Top options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **React `useState` / `useReducer`** | Local | Component & short trees | ⭐ **Always first** |
| **2** | **URL state** (router + nuqs) | Address bar | Filters, tabs, entity focus | ⭐ **Second** |
| **3** | **[Zustand](https://zustand-demo.pmnd.rs)** | Flux-ish minimal | Chrome, wizard, tool modes | ⭐ **Default global** |
| **4** | **[TanStack Query](https://tanstack.com/query)** | Server state | All remote data | ⭐ **Server default** (not “Redux”) |
| **5** | **[Jotai](https://jotai.org)** | Atomic | Fine-grained derived UI graph | Alternative atomic style |
| **6** | **[Redux Toolkit](https://redux-toolkit.js.org)** | Opinionated Redux | Huge legacy / strict enterprise | Only if org-mandated or huge |
| **7** | **[XState](https://xstate.js.org)** / store | State machines | Complex formal flows | When graph complexity demands |
| **8** | **Signals** (`@preact/signals-react`) | Fine-grained | Perf-sensitive islands | Opt-in; don’t dual with Zustand casually |
| **9** | **[Valtio](https://valtio.pmnd.rs)** | Proxy mutable | Mutable-style global | Niche PMNDRS |
| **10** | **Context-only global** | React Context | Truly rare theme/DI | ❌ Anti-pattern for high-freq state |

**Honorable:** Recoil (stale trajectory — don’t start), MobX (legacy OOP reactive), Legend State, nanostores, jotai-tanstack-query bridges, `useSyncExternalStore` wrappers.

---

## Comparison matrix

| Option | Boilerplate | Perf defaults | DevTools | Server data fit | Bundle | Debt risk |
|--------|-------------|---------------|----------|-----------------|--------|-----------|
| **useState/Reducer** | **Lowest** | Excellent local | React | N/A | 0 | **Lowest** |
| **URL** | Low | Excellent | Router | N/A | 0–small | **Low** |
| **Zustand** | **Low** | Excellent w/ selectors | Available | ❌ wrong tool | Tiny | **Low** if scoped |
| **TanStack Query** | Low–Med | Excellent | **Best** | ⭐ **Correct** | Small | **Low** |
| **Jotai** | Low | Excellent atomic | Good | Via integrations | Tiny | Low if not dual |
| **Redux Toolkit** | Med | Good with discipline | **Excellent** | ❌ often misused | Med | Med (culture) |
| **XState** | Higher | Good | Visualizer | N/A | Med | Low when justified |
| **Signals** | Low | **Excellent** | Varies | N/A | Small | Med dual-model |
| **Valtio** | Low | Good | Limited | ❌ | Tiny | Med mental model |
| **Context high-freq** | Low | **Poor** | Weak | ❌ | 0 | **High** |

---

## Deep dives

### 1. Local React state ⭐ first

| | |
|--|--|
| **What** | `useState`, `useReducer`, colocation |
| **Pros** | Zero deps; clear ownership; GC with unmount |
| **Cons** | Prop drilling if lifted too high |
| **Debt** | **Lowest** |
| **Choose when** | Default for almost all UI |
| **Lift when** | ≥2 distant consumers **and** not shareable via URL |

---

### 2. URL as source of truth ⭐ second

| | |
|--|--|
| **What** | Path params, search params; typed helpers (e.g. nuqs) |
| **Pros** | Shareable, refresh-safe, back/forward works |
| **Cons** | Don’t put secrets or huge blobs in URL |
| **Debt** | **Low** |
| **Choose when** | Filters, selected entity, wizard step, view mode |
| **Pair with** | Routing research — one router owns the URL |

```text
User changes filter
  → write search param
  → Query key includes param
  → UI reads URL, not a mirrored Zustand copy
```

**Anti-pattern:** Zustand copy of the same filter *and* URL without a single writer.

---

### 3. Zustand ⭐ default minimal global

| | |
|--|--|
| **What** | Tiny store with hooks; optional persist/middleware |
| **Pros** | No provider hell; simple API; slices possible |
| **Cons** | Easy to grow a god store; easy to stash server data wrongly |
| **Debt** | **Low** if chrome/wizard only |
| **Choose when** | Sidebar, command palette open, multi-step draft *non-shareable* bits, map tool mode |
| **Avoid** | `orders[]` from API, user session cache (session lib / Query), form fields |

**Scoped stores pattern:**

```text
useChromeStore   → nav density, panel open
useWizardStore   → ephemeral step data (or prefer URL step + RHF)
useMapToolStore  → active tool, local overlays
```

Not: `useAppStore` with everything.

---

### 4. TanStack Query ⭐ server state (mandatory mental slot)

| | |
|--|--|
| **What** | Async cache: fetch, dedupe, stale, retry, mutations, invalidation |
| **Pros** | Eliminates `useEffect` fetch soup; standard isError/isPending |
| **Cons** | Key design discipline |
| **Debt** | **Low** |
| **Choose when** | Any remote data |
| **UDS** | Wire Query status to skeleton / empty / error Alert (icon+label+color) |

**This is not optional “if you like Redux.”** In 2026 UDS stacks, Query **is** the server state layer.

---

### 5. Jotai — atomic alternative

| | |
|--|--|
| **What** | Atoms + derived atoms; bottom-up state |
| **Pros** | Fine-grained re-renders; elegant derived graph |
| **Cons** | Atom sprawl; another mental model if team is Zustand-native |
| **Debt** | Low alone; **High** if Zustand + Jotai + RTK |
| **Choose when** | Team standard is atomic; heavy derived UI state |
| **Avoid when** | Adding “just one atom lib” beside Zustand |

---

### 6. Redux Toolkit — enterprise / legacy

| | |
|--|--|
| **What** | Modern Redux: slices, RTK Query optional |
| **Pros** | DevTools time-travel; strict patterns; large enterprise familiarity |
| **Cons** | Boilerplate vs Zustand; **RTK Query + TanStack Query dual is debt** |
| **Debt** | Med unless org-wide standard |
| **Choose when** | Existing RTK codebase or mandated architecture |
| **UDS greenfield** | Prefer Zustand + TanStack Query, not RTK |
| **If RTK Query exists** | Don’t also add TanStack Query without migration plan |

---

### 7. XState / formal machines

| | |
|--|--|
| **What** | Explicit states, events, guards, parallel regions |
| **Pros** | Impossible states impossible; visualizable; great for fragile flows |
| **Cons** | Learning curve; overkill for toggles |
| **Debt** | Low when complexity is real; high ceremony when not |
| **Choose when** | Onboarding/payment/machine-control flows with many cancel paths |
| **Avoid when** | `isOpen` boolean territory |

---

### 8. Signals (Preact/React)

| | |
|--|--|
| **What** | Fine-grained reactive cells |
| **Pros** | Excellent update locality |
| **Cons** | Dual reactivity model with React useState if mixed carelessly |
| **Debt** | Med without team rules |
| **Choose when** | Isolated high-frequency widgets after a spike |

---

### 9. Valtio

| | |
|--|--|
| **What** | Proxy-based mutable store (PMNDRS) |
| **Pros** | Ergonomic mutations |
| **Cons** | Proxy pitfalls; smaller “default” mindshare than Zustand |
| **Choose when** | Team already invested — not UDS default |

---

### 10. Context anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|--------------|--------------|------------|
| **One giant AppContext** | Any setState re-renders the world | Zustand slices / local state |
| **Context for server lists** | No cache semantics | TanStack Query |
| **Context for form** | Re-render storms | RHF |
| **DI-only context** | OK | Theme/config infrequently changing |
| **Memo spaghetti to fix Context** | Hides structure problem | Wrong tool — change layer |

**Valid Context uses:** dependency injection (theme class, i18n), low-frequency config, tree-bound feature flags reader — **not** high-frequency pointer state.

---

## Layering recipe (UDS Stack A)

```text
┌─────────────────────────────────────────┐
│  URL (router)     shareable UI state    │
├─────────────────────────────────────────┤
│  TanStack Query   server / async cache  │
├─────────────────────────────────────────┤
│  Zustand (optional) chrome / tools      │
├─────────────────────────────────────────┤
│  RHF              form fields           │
├─────────────────────────────────────────┤
│  useState         local ephemeral UI    │
└─────────────────────────────────────────┘
         UI painted by @uds/react
```

---

## UDS UI notes

| State kind | Loading | Empty | Error |
|------------|---------|-------|-------|
| **Query list** | Skeleton table/list | Empty state + CTA | Alert danger + retry |
| **Mutation** | Button pending | — | Toast/inline status |
| **Wizard (Zustand/URL)** | Step skeleton if fetching | Guard invalid step | Step-level error |
| **Chrome store** | N/A | N/A | N/A |

| Concern | Guidance |
|---------|----------|
| **Tokens** | Don’t store colors in state — use semantic tokens in UI |
| **A11y** | Announce async errors; don’t trap focus in stale overlays from global flags |
| **No dual systems** | One global lib; Query owns server |
| **Status** | `danger \| warning \| success \| neutral \| info` with icon+label |

---

## Decision tree

```text
Is it remote/async data?
  → TanStack Query ⭐
  → NEVER Redux/Zustand as primary server cache

Is it form fields?
  → React Hook Form (+ Zod)
  → NEVER global store

Is it shareable / refresh-sensitive UI?
  → URL (path or search) ⭐

Is it local to one component/tree?
  → useState / useReducer ⭐

Is it cross-route chrome or tool mode?
  → Zustand ⭐ (scoped store)
  → Need atomic derived graph instead? Jotai (alone)

Is it a complex multi-state formal flow?
  → Consider XState
  → Else reducer + URL step

Org mandates Redux?
  → RTK + clear policy: Query vs RTK Query one cache only

Tempted to add second global lib?
  → STOP — migrate or refuse
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Local React state + URL filters + Zustand for chrome; TanStack Query for server |
| **Domain** | Tech stack / state |
| **Why** | Simple layering; shareable URL; no dual cache; low debt |
| **Rejected** | Redux Toolkit for server lists — wrong layer; dual with Query |
| **Debt risk** | Low |
| **Source** | docs/research/top-state-management-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Redux + Zustand + Jotai | Dual/triple global |
| Redux *for* server cache + no Query | Reinvention |
| Query + RTK Query same entities | Dual cache |
| Zustand mirror of URL filters | Two writers |
| Form state in Redux/Zustand | Wrong tool |
| Giant Context for mouse position | Perf death |
| Session user only in Zustand | Auth lib / server session SSOT |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Colocate state | Globalize by default |
| URL for shareable UI | Memory-only critical filters |
| Query keys include URL inputs | Fetch in Zustand thunks by default |
| Scoped Zustand stores | `useGodStore` |
| Selectors / shallow compare | Subscribe to entire store blindly |
| Delete unused persisted keys | Persist everything forever |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) | Query + Zustand defaults |
| [`top-routing-2026.md`](./top-routing-2026.md) | URL ownership |
| [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) | RHF owns fields |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | Session SSOT outside UI stores |

---

## References

- https://tanstack.com/query — server state  
- https://zustand-demo.pmnd.rs — Zustand  
- https://jotai.org — Jotai  
- https://redux-toolkit.js.org — RTK  
- https://xstate.js.org — XState  
- https://nuqs.47ng.com — URL state  
- PMNDRS Valtio / Signals ecosystem notes  
- Robin Wieruch / community React state 2026 roundups  

**Last research pass:** 2026-07-17
