# Top server-driven UI (2026 research)

**Purpose:** Decide when **HTML-over-the-wire**, **server components**, or **JSON UI protocols** own the UI — and how UDS participates (`@uds/css` / progressive enhancement) without a second client design system.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Server-driven does **not** excuse missing empty/loading/error. Prefer **semantic tokens + `.uds-*` kit** on the wire. Status = icon + label + color. Motion tiers still apply where CSS animates.  
**Default:** **Reject heavy JSON-UI protocols by default.** Prefer **React + `@uds/react` SPA/RSC** for app UX; **htmx / LiveView / Hotwire** when multi-page HTML productivity wins; **RSC** as *SDUI-ish* within React. **`@uds/css` path** for non-React servers.  
**Companions:** [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) · [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) · [`guides/plain-html-css.md`](../guides/plain-html-css.md)

Sources: htmx essays, Phoenix LiveView, Hotwire (Turbo/Stimulus), React Server Components model, JSON-driven UI systems (Draft.js-era lessons, Zendesk/Airbnb-style remote UI caution), progressive enhancement 2025–2026.

---

## What “server-driven UI” means (disambiguate)

| Meaning | Description | Examples |
|---------|-------------|----------|
| **A. HTML over the wire** | Server returns HTML fragments; browser swaps | **htmx**, **Hotwire Turbo**, **LiveView** diffs |
| **B. Server-owned React tree** | Components render on server; payload is RSC flight / HTML | **RSC** (Next App Router) |
| **C. JSON UI protocol** | Server sends component trees as data; client renderer maps types → widgets | Custom SDUI, some mobile BFF UIs |
| **D. Form posts + redirects** | Classic multi-page app | Rails/Laravel/Django templates |

UDS cares most about **keeping one visual system** regardless of who renders.

---

## Decide first: who should own UI?

| Situation | Prefer |
|-----------|--------|
| Highly interactive app chrome, design-system facade | **React + `@uds/react`** ⭐ |
| CRUD admin, forms, moderate interactivity, small JS budget | **htmx / Hotwire / LiveView** + `@uds/css` |
| SEO content + islands | **Astro / Next** hybrid |
| Native mobile screens driven by backend | JSON SDUI *maybe* — high discipline |
| Marketing site | Templates or RSC — not a JSON widget protocol |
| “Change UI without app release” as primary goal | SDUI/JSON — **only with strict schema governance** |

**Rule of thumb:** If your team already ships React well, **don’t rewrite to htmx for fashion.** If your team ships Rails/Phoenix well and UI is document/form-shaped, **don’t force SPA.** Reject inventing a custom JSON component protocol for a web-only SaaS.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One visual system** | `@uds/css` / `@uds/react` — not ad-hoc Bootstrap islands |
| **Reject free-form JSON UI** | Unbounded component types = unbounded debt |
| **Schema allowlist if JSON SDUI** | Unknown `type` → safe fallback, never `eval` |
| **Progressive enhancement default for HTML path** | Forms work without JS when possible |
| **Loading / empty / error** | Server and client both responsible |
| **Authz on server** | Hidden fields are not security |
| **CSP-friendly** | Avoid inline script soup |
| **No dual kits** | Don’t Turbo-Frame a MUI page inside UDS |
| **Semantic tokens in CSS** | Even server HTML uses variables |
| **Motion** | Honor `prefers-reduced-motion` in CSS |
| **Don’t fake SPA with 15 overlapping libraries** | htmx + React + LiveView fragments = chaos |

---

## Top options (2026)

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **React client + `@uds/react`** | Client/SPA facade | Rich app UX | ⭐ **Default app UI** |
| **2** | **RSC (e.g. Next App Router)** | Server React tree | Server data + composition, less client JS | ⭐ **Default React SDUI-ish** |
| **3** | **`@uds/css` + `.uds-*` HTML** | CSS kit | Any server template | ⭐ **Default non-React path** |
| **4** | **[htmx](https://htmx.org)** | HTML-over-wire | Partial swaps, progressive enhancement | ⭐ HTML app productivity |
| **5** | **[Hotwire](https://hotwired.dev)** (Turbo + Stimulus) | HTML-over-wire | Rails/Laravel ecosystems | ⭐ If already Hotwire stack |
| **6** | **[Phoenix LiveView](https://hexdocs.pm/phoenix_live_view)** | Server-rendered live diffs | Elixir real-time forms/UIs | ⭐ If Elixir stack |
| **7** | **Livewire / Laravel** | PHP live components | Laravel apps | Stack-default when on Laravel |
| **8** | **Turbo Native / hybrid** | Mobile shell + HTML | Cautious hybrid | Limited; not UDS mobile default |
| **9** | **JSON UI protocol (custom)** | Data-driven widgets | Multi-client controlled layouts | ⚠️ **Only when product needs** |
| **10** | **AST/block CMS renderers** | Structured content | CMS pages | Content model ≠ general SDUI |

**Honorable:** Unpoly, Alpine + server fragments, Inertia.js (JS SPA *with* server routes — hybrid), Remix/React Router frameworks, Datastar, HTMX + hyperscript (keep small), Server-Driven UI mobile papers (Airbnb/Lyft historical), SwiftUI remote UI experiments.

---

## Comparison matrix

| Option | Language home | Interactivity ceiling | JS payload | Design system fit | Debt if misused |
|--------|---------------|----------------------|------------|-------------------|-----------------|
| **React + UDS** | TS/JS | **Highest** | Med–High | **Best facade** | SPA sprawl |
| **RSC** | TS/JS | High (with client islands) | Lower server parts | **Best in React** | Boundary confusion |
| **`@uds/css` HTML** | Any | Low–Med | Low | **Best non-React** | One-off CSS drift |
| **htmx** | Any backend | Med | **Low** | Via `@uds/css` | Spaghetti partials |
| **Hotwire** | Rails et al. | Med | Low | Via `@uds/css` | Stimulus sprawl |
| **LiveView** | Elixir | Med–High (server) | Low client | Via `@uds/css` | Server socket cost |
| **JSON SDUI** | BFF + all clients | High if mapped | Client runtime | Hard — mapper must be UDS | **Unbounded types** |
| **Inertia** | Laravel/Rails+JS | High | SPA-like | Use `@uds/react` | Dual mental model |

---

## Deep dives

### 1. React + `@uds/react` ⭐ default application UI

| | |
|--|--|
| **What** | Owned facade components; client or hybrid rendering |
| **Pros** | Best match to UDS 0.x architecture; a11y primitives; design tokens wired |
| **Cons** | Not “zero JS” |
| **Choose when** | Product is an application, not a document site |
| **SDUI angle** | Server still drives *data*; UI composition stays in typed components |

---

### 2. React Server Components ⭐ React-native “SDUI-ish”

| | |
|--|--|
| **What** | Server components render as part of React tree; client components for interactivity islands |
| **Pros** | Data fetching collocation; smaller client bundles for static parts; still React composition |
| **Cons** | Serialization boundaries; misuse of `"use client"` everywhere; caching complexity |
| **Debt** | **Med** if boundaries ignored |
| **Choose when** | Next (or compatible) App Router stack already chosen |
| **UDS** | Server components can output UDS markup classes; interactive pieces import `@uds/react` client components |
| **vs JSON SDUI** | RSC keeps **typed components in repo** — safer than free-form remote trees |

**Pattern:** Server page composes layout + data; client islands for combobox, dialog, grid editors.

---

### 3. `@uds/css` path ⭐ non-React servers

| | |
|--|--|
| **What** | Foundation CSS + `.uds-*` component classes; CSS variables for themes |
| **Pros** | Backend-agnostic; progressive enhancement; Vue/Svelte/HTML templates share look |
| **Cons** | No React behavior primitives — pair with light JS or server interactions |
| **Choose when** | htmx/LiveView/Hotwire/Django templates |
| **Docs** | `guides/plain-html-css.md`, `guides/non-tailwind.md`, `guides/vue-tokens.md` |

```html
<button class="uds-btn uds-btn--primary" type="submit">Save</button>
```

**Rule:** Semantic tokens (`--primary`, `--background`) — no raw hex in templates.

---

### 4. htmx ⭐ HTML-over-wire default (polyglot)

| | |
|--|--|
| **What** | Attributes declare AJAX, swaps, websockets; server returns HTML |
| **Pros** | Huge productivity for CRUD; tiny mental model; any backend |
| **Cons** | Complex client state (canvas, multiplayer) poorly suited; partial sprawl without conventions |
| **Debt** | **Low–Med** with folder discipline for partials |
| **Choose when** | Form-centric apps, admin, internal tools on non-React stacks |
| **Avoid when** | Building Figma-like or heavy client grid products |
| **UDS** | All fragments use `@uds/css`; errors return HTML alert partials |

```text
button[hx-post][hx-target][hx-swap]
  → server renders .uds-* fragment
  → swap into DOM
```

| Convention | Practice |
|------------|----------|
| **Partials** | One folder; named by feature |
| **Errors** | 4xx/422 return form-with-errors fragment |
| **Auth** | Cookie sessions natural |
| **JS** | Sparse — not a secret SPA |

---

### 5. Hotwire (Turbo + Stimulus)

| | |
|--|--|
| **What** | Turbo Drive/Frames/Streams + Stimulus controllers |
| **Pros** | Excellent Rails story; morphing/streams for live updates |
| **Cons** | Ecosystem gravity in Ruby; Stimulus can become mini-framework |
| **Choose when** | Already Rails/Hotwire shop |
| **UDS** | Layout + components as ERB/Blade with `@uds/css` |

---

### 6. Phoenix LiveView

| | |
|--|--|
| **What** | Server process holds UI state; pushes efficient diffs over WS |
| **Pros** | Realtime forms, validations, presence-ish patterns without SPA |
| **Cons** | Server memory per connection; Elixir team required |
| **Choose when** | Elixir is stack default |
| **UDS** | HEEx templates + `@uds/css`; careful with class string helpers |

---

### 7. JSON UI protocols ⚠️ only when product needs

| | |
|--|--|
| **What** | Backend sends `{ "type": "Button", "props": … }` trees; client maps to native/web widgets |
| **Pros** | Cross-client layout control; release UI without store review (mobile) |
| **Cons** | **Unbounded schema = unbounded debt**; versioning nightmare; a11y easy to regress; second design language risk |
| **Debt** | **High** without strict governance |
| **Choose when** | Multiple clients (iOS/Android/Web) must share layout experiments **and** team can staff schema + renderer like a product |
| **Reject when** | Web-only SaaS with weekly deploys — use code |

**If you must:**

| Rule | Detail |
|------|--------|
| **Allowlisted types only** | Unknown → `UnknownBlock` fallback UI |
| **Versioned schema** | `schemaVersion`; migrations |
| **Map to UDS only** | `Button` → `@uds/react` Button variants — never raw HTML string from server |
| **No scripts in JSON** | Never |
| **Design tokens not raw colors** | `"tone": "primary"` not `"#7c3aed"` |
| **Evals / screenshots** | Visual regression on renderer |
| **Server authz** | Actions are intents checked server-side |

---

## Loading, empty, error (server-driven)

| State | HTML-over-wire | RSC / React | JSON SDUI |
|-------|----------------|-------------|-----------|
| **Loading** | `hx-indicator` / skeleton partial | `Suspense` fallback UDS skeleton | Client skeleton by screen id |
| **Empty** | Server renders empty state partial | Empty component | `EmptyState` type only from allowlist |
| **Error** | Error fragment / 4xx body | error.tsx / boundary | `ErrorState` + retry action |
| **Offline** | Honest banner | Same | Same |

Never color-only status in any path.

---

## `@uds/css` integration checklist (HTML paths)

| Item | Practice |
|------|----------|
| **Import once** | Layout head: foundation + themes |
| **Themes** | `data-theme` / class on `<html>` |
| **Components** | Prefer documented `.uds-*` over one-off BEM |
| **Forms** | Elevated card surface fills |
| **Radius** | sm/md/lg tokens only |
| **Icons** | Inline SVG or server sprite — not emoji status |
| **JS enhance** | Stimulus/htmx only where needed |
| **No MUI CDN** | Dual system ban |

---

## Decision tree

```text
Primary stack React and app-like UX?
  → YES: @uds/react ⭐
       Using Next App Router / RSC-capable?
         → RSC for server parts + client islands ⭐
  → NO

Backend-centric HTML team (Rails/Phoenix/Django/Go templates)?
  → @uds/css ⭐ + progressive enhancement
       Elixir?
         → LiveView ⭐
       Rails/Hotwire already?
         → Hotwire ⭐
       Polyglot / simple partials?
         → htmx ⭐

Need one JSON schema driving iOS + Android + Web layouts without releases?
  → JSON SDUI only with allowlist + UDS mappers ⚠️
  → else reject

Tempted to mix htmx fragments inside React root randomly?
  → NO — pick one ownership model per app (or strict island boundaries)
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Phoenix LiveView + @uds/css for internal admin; no JSON SDUI |
| **Domain** | Tech stack / UI architecture |
| **Why** | Team is Elixir-native; form-heavy UI; low JS budget; UDS CSS kit covers chrome |
| **Rejected** | React rewrite — staffing; custom JSON UI — governance cost |
| **Debt risk** | Low–Med (LiveView connection ops) |
| **Source** | docs/research/top-server-driven-ui-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Free-form JSON component types weekly | Unbounded renderer debt |
| htmx + full React app same screens | Two ownership models |
| Server sends raw CSS colors / inline styles soup | Token drift |
| RSC + `"use client"` on everything | No benefit, all cost |
| LiveView for collaborative canvas core | Wrong abstraction |
| Bootstrap templates beside UDS | Dual system |
| Security via `display:none` fields | Authz fail |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Pick one UI ownership model | Fashion-driven rewrites |
| `@uds/css` on HTML-over-wire | Ad-hoc CSS per partial |
| RSC for React server composition | Invent JSON SDUI for web-only |
| Allowlist JSON types if SDUI | Map arbitrary trees to `dangerouslySetInnerHTML` |
| Empty/error partials | Silent failed swaps |
| Progressive enhancement for forms | JS-only critical checkout without reason |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) | Next/Vite/Astro defaults |
| [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) | Tailwind vs CSS kit |
| [`top-realtime-2026.md`](./top-realtime-2026.md) | LiveView/Turbo streams transport |
| [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) | Server validation UX |
| [`top-micro-frontends-2026.md`](./top-micro-frontends-2026.md) | Reject composition chaos |
| [`guides/plain-html-css.md`](../guides/plain-html-css.md) | Consume `@uds/css` |

---

## References

- https://htmx.org — htmx  
- https://hotwired.dev — Hotwire  
- https://hexdocs.pm/phoenix_live_view — LiveView  
- React Server Components specification / Next.js App Router docs  
- UDS guides: plain HTML, non-Tailwind, Vue tokens  
- Progressive enhancement & JSON-SDUI cautionary industry writeups  

**Last research pass:** 2026-07-17
