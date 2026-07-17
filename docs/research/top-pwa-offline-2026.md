# Top PWA & offline tooling (2026 research)

**Purpose:** Decide whether to add installability, service workers, caching, sync, and push — and pick **one** offline strategy that matches the product, not a cargo-cult “make it a PWA.”  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Default:** **Don’t add PWA** unless offline and/or install is a **real** requirement (field apps, mobile-ish tools, unreliable networks). Prefer **online-first** product design with honest loading / empty / error states.  
**Companions:** [`top-mobile-2026.md`](./top-mobile-2026.md) (shell choice: PWA vs Capacitor vs Expo) · [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) · [`top-media-tools-2026.md`](./top-media-tools-2026.md) · [`top-realtime-2026.md`](./top-realtime-2026.md) · [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) · [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md)

Sources: web.dev / MDN service worker & Cache API guides; Workbox docs; Serwist (Workbox successor lineage); vite-plugin-pwa; next-pwa / @ducanh2912/next-pwa notes; Web Push & Background Sync capability matrices; iOS Safari PWA limitations 2025–2026.

---

## Decide first: do you need a PWA?

| You need… | Ship PWA layer? |
|-----------|-----------------|
| Responsive web, auth, dashboards, forms | **No** — online-first is enough |
| “Works when Wi‑Fi drops mid-form” for field staff | **Yes** — offline shell + data strategy |
| Home-screen install without App Store | **Yes** — manifest + installability |
| Push notifications (Android / desktop Chromium) | **Often** — Web Push; iOS constraints remain |
| App Store discovery / IAP | **No alone** — see Capacitor / Expo in mobile doc |
| Background geolocation, BLE, HealthKit | **No** — not a SW feature |
| Marketing site “feels app-like” | **Usually no** — SW debt without product gain |
| Team already struggles with cache invalidation | **No** until process exists |

**Rule of thumb:** If the product is a good online SaaS and users always have connectivity for core tasks, **skip service workers**. Add PWA when a concrete offline/install/push requirement is written into the product, not as a prestige checkbox.

---

## Online-first vs offline-first (product decision)

| Strategy | Meaning | When | Debt |
|----------|---------|------|------|
| **Online-first ⭐ default** | Network is source of truth; UI shows loading/error; optional cache for shell/static only | Most SaaS, admin, content CMS | **Lowest** |
| **Offline-capable (cache-first shell)** | App chrome + assets load offline; data still needs network | “Installable” B2B tools, flaky mobile browsers | Low–Med |
| **Offline-first data** | Local DB (IndexedDB) is primary; sync when online | Field inspection, notes, inventory, maps offline | **High** |
| **Optimistic + queue** | Mutations queue offline; Background Sync / custom flush | Forms that must not lose input | Med–High |

**UDS honesty rule:** Never claim “works offline” in UX copy unless you have designed **sync conflict, offline banner, retry, and empty** states. Color alone is not status — use **icon + label + color** (`info` for offline, `warning` for stale, `danger` for sync failed).

---

## Layers of a PWA stack

| Layer | Job | Examples |
|-------|-----|----------|
| **Web App Manifest** | Name, icons, `display`, theme color, install UI | `manifest.webmanifest` |
| **Service worker** | Intercept fetch, cache, push events | Workbox, Serwist, hand-written SW |
| **Cache API** | Versioned asset/data caches | Precache + runtime strategies |
| **IndexedDB / local store** | Structured offline data | idb, Dexie, TanStack DB patterns |
| **Background Sync / Periodic Sync** | Retry mutations when online | Workbox Background Sync; limited browser support |
| **Web Push** | Server-triggered notifications | VAPID + push service; FCM as relay optional |
| **Install UX** | `beforeinstallprompt`, iOS “Add to Home Screen” education | Custom install button + docs |
| **Update UX** | New SW waiting → “Refresh to update” | Skip-waiting only with user consent for data apps |

Pick **one** SW toolkit and **one** data offline story. Do not run two SW generators in one app.

---

## Hard rules

| Rule | Why |
|------|-----|
| **No PWA by default** | SW + cache invalidation is permanent ops surface |
| **One caching strategy per resource class** | Mixing random `cache-first` on APIs = ghost bugs |
| **Never cache-first HTML for authenticated apps without plan** | Stale shells, wrong tenant, security footguns |
| **Version everything** | Precache revision hashes; bust on deploy |
| **User-owned updates** | Don’t `skipWaiting` silently if mid-form data can corrupt |
| **HTTPS only** | SW requires secure context (localhost exception) |
| **Offline UI is product UI** | Banner, retry, last-synced; UDS empty/error/loading |
| **Auth tokens out of Cache API for APIs** | Prefer network for private JSON; careful with storage |
| **Test real offline** | DevTools offline + airplane mode on iOS/Android |
| **iOS is not Android** | Push, install, storage eviction differ — design for both |
| **No emoji-only offline status** | Icon + text + semantic token |
| **Scope SW narrowly** | Wrong `scope` breaks multi-app hosts |

---

## Top tools & building blocks

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **No PWA / online-first** | Product default | Most SaaS | ⭐ **Default** |
| **2** | **Web App Manifest** | Install metadata | Icons, name, standalone display | ⭐ When install required |
| **3** | **[Workbox](https://developer.chrome.com/docs/workbox)** | SW toolkit | Strategies, precache, recipes | ⭐ Mature SW layer |
| **4** | **[Serwist](https://serwist.pages.dev)** | Workbox-lineage toolkit | Modern TS-first SW apps | ⭐ Strong 2026 option |
| **5** | **[vite-plugin-pwa](https://vite-pwa-org.netlify.app)** | Vite integration | Vite SPA/SSG PWA | ⭐ Default Vite path |
| **6** | **Next PWA plugins** (`@ducanh2912/next-pwa`, historical `next-pwa`) | Next integration | App Router caution zone | ⚠️ Use carefully |
| **7** | **Cache API + strategies** | Browser primitive | Precache static; runtime for fonts/images | ⭐ Core concept |
| **8** | **Background Sync** (Workbox plugin / native) | Mutation retry | Offline form posts | When support matrix OK |
| **9** | **Web Push** (VAPID) | Notifications | Re-engagement, alerts | Android/desktop first |
| **10** | **IndexedDB** (idb / Dexie) | Offline data | Offline-first entities | When data offline is real |

**Honorable:** Hand-written SW (tiny static sites only), `workbox-window` client helpers, Periodic Background Sync (Chromium, permissioned), Content Indexing API (niche), Cloudflare/other edge + SW combo, Capacitor Push when store shell supersedes pure PWA push, Firebase Cloud Messaging as push relay, `navigator.onLine` (**unreliable alone** — pair with real request failures).

---

## Comparison matrix

| Option | Framework fit | Offline data | Push | Next App Router | Ops/debt | When |
|--------|---------------|--------------|------|-----------------|----------|------|
| **No SW** | Any | None | No | Perfect | **Lowest** | Default SaaS |
| **Manifest only** | Any | None | No | Easy | Low | Soft install branding |
| **Workbox (manual/vite)** | Vite, custom | You build | Yes | DIY | Med | Full control |
| **Serwist** | Vite/Next-oriented | You build | Yes | Better modern path | Med | New greenfield PWA |
| **vite-plugin-pwa** | **Vite** | Recipes | Yes | N/A | Low–Med | ⭐ Vite apps |
| **next-pwa lineage** | Next | Recipes | Yes | **Caveats** | Med–High | Only with tested config |
| **Custom SW** | Any | DIY | DIY | DIY | High if large | Micro static only |

---

## Deep dives

### 1. Online-first (no PWA) ⭐ default

| | |
|--|--|
| **What** | Ship reliable online app: skeleton loading, error boundaries, retry, empty states |
| **Pros** | Zero cache ghosts; simplest deploys; no SW update UX |
| **Cons** | No offline shell; no install prompt (browser may still offer limited install on some platforms) |
| **Choose when** | Connectivity is assumed for core workflows |
| **UDS** | Loading / empty / error on every data view; `danger` for hard fail, `info` for reconnecting |

---

### 2. Web App Manifest ⭐ install surface

| | |
|--|--|
| **What** | JSON: `name`, `short_name`, `start_url`, `display`, `icons` (192/512), `theme_color`, `background_color` |
| **Pros** | Installability criteria; branded standalone window |
| **Cons** | Icons/asset pipeline; iOS uses Apple-specific meta in places |
| **UDS** | `theme_color` / `background_color` map to semantic surfaces (`--background`, brand) carefully — test light/dark |
| **Rule** | Maskable icons + safe zone; don’t ship only one size |

---

### 3. Workbox ⭐ strategy toolkit

| | |
|--|--|
| **What** | Google’s libraries: precaching, routing, expiration, Background Sync plugins |
| **Pros** | Battle-tested strategies; good docs; composable |
| **Cons** | Easy to over-cache; still need product decisions |
| **Debt** | Med if many runtime routes without ownership |
| **Choose when** | You need explicit control of cache names and strategies |
| **Common strategies** | See matrix below |

| Strategy | Use for | Avoid for |
|----------|---------|-----------|
| **CacheFirst** | Hashed static assets, fonts, immutable CDN | HTML app shell of multi-tenant apps without versioning |
| **NetworkFirst** | HTML, API GETs that must be fresh | Huge assets on bad networks (slow fallback) |
| **StaleWhileRevalidate** | CSS/JS with revision, semi-fresh images | Auth-sensitive personalized API |
| **NetworkOnly** | Mutations, auth, payments | — |
| **CacheOnly** | Precache-only offline shell pieces | Anything that updates often |

---

### 4. Serwist ⭐ modern Workbox lineage

| | |
|--|--|
| **What** | Actively maintained toolkit building on Workbox concepts; strong TypeScript / modern bundler story |
| **Pros** | Fresher maintenance narrative for 2025–2026; frameworks integrations |
| **Cons** | Team must learn its config surface; ecosystem mindshare still catching Workbox brand |
| **Choose when** | New PWA on Vite/Next and you want a maintained integration path |
| **Avoid when** | You already have stable Workbox and no pain |

---

### 5. vite-plugin-pwa ⭐ default Vite path

| | |
|--|--|
| **What** | Zero/low-config PWA for Vite: manifest inject, Workbox generateSW / injectManifest |
| **Pros** | Excellent DX with Vite SPA; `virtual:pwa-register` update prompts |
| **Cons** | Defaults can cache too aggressively if you don’t read options |
| **Pattern** | `generateSW` for standard; `injectManifest` when custom SW logic (push, complex routing) |
| **UDS** | Register update toast via `@uds/react` (icon + label), not browser `alert` |
| **Pair with** | Same app’s online-first data; don’t pretend IndexedDB exists because SW does |

---

### 6. Next.js PWA plugins ⚠️ caveats

| | |
|--|--|
| **History** | Classic `next-pwa` (shadowalker) → community forks; **`@ducanh2912/next-pwa`** commonly cited for App Router era |
| **Pain** | App Router, RSC, streaming, middleware, and multi-zone hosts complicate SW generation and caching of HTML/RSC payloads |
| **Risks** | Stale full-page caches; caching `next/image` or auth routes wrong; dev vs prod SW confusion |
| **Rule** | Treat Next PWA as **expert mode**: pin plugin version, test deploy previews, prefer caching **static assets** over document/RSC |
| **Prefer when** | Static export / simple marketing+app hybrid with proven config |
| **Prefer instead** | Online-first Next; or Vite SPA PWA if offline is product-critical and Next SW cost is high |
| **Serwist + Next** | Evaluate current official Serwist Next recipe before inventing a fourth plugin |

**Never** enable a PWA plugin “to make Lighthouse green” on a multi-tenant authenticated App Router product without an offline product spec.

---

### 7. Cache API (mental model)

| | |
|--|--|
| **What** | Request→Response storage in the browser; SW is the usual writer |
| **Pros** | Offline assets; faster repeat visits |
| **Cons** | Quota; eviction on iOS; debugging harder than HTTP CDN cache |
| **Rules** | Name caches with versions (`uds-static-v3`); delete old on activate; don’t store secrets in cache |
| **Perf** | Precache critical shell only — see [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md); SW is not a substitute for good LCP |

---

### 8. Background Sync

| | |
|--|--|
| **What** | Queue failed POSTs; replay when browser believes network is back |
| **Pros** | Great for “submit inspection form in the field” |
| **Cons** | **Not universal**; privacy permissions; replay must be idempotent |
| **Pattern** | Workbox `BackgroundSyncPlugin` on mutation routes **or** app-level outbox in IndexedDB (more portable) |
| **UDS** | Queue length badge with `info`/`warning`; never silent fail |
| **Prefer portable outbox** when iOS support and control matter more than native Background Sync |

---

### 9. Web Push

| | |
|--|--|
| **What** | Push service → SW `push` event → show notification |
| **Pros** | Re-open engagement; ops alerts |
| **Cons** | Permission UX easy to abuse; iOS supports web push only under **install + version constraints** — verify current Safari matrix |
| **Stack** | VAPID keys; server stores subscriptions; payload encryption; optional FCM |
| **UDS / product** | Soft ask after value moment; settings toggle; never first-paint permission spam |
| **Vs native** | Store apps via Capacitor/Expo often win for reliable push — [`top-mobile-2026.md`](./top-mobile-2026.md) |
| **Pair** | Transactional email still primary for critical receipts — [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) |

---

### 10. IndexedDB for offline data

| | |
|--|--|
| **What** | Structured client persistence beyond Cache API |
| **Libs** | `idb` (thin), Dexie (richer), larger sync engines when needed |
| **Pros** | Real offline-first entities, outbox pattern |
| **Cons** | Schema migrations, conflict resolution, multi-tab, security of at-rest data |
| **Choose when** | Product requires offline reads/writes of domain objects |
| **Avoid when** | You only needed offline logo + CSS |
| **Debt** | **High** without a sync design (last-write-wins vs CRDT vs server authority) |

---

## Installability checklist

| Item | Detail |
|------|--------|
| **Manifest linked** | Valid icons, `start_url`, `display: standalone` or `minimal-ui` |
| **SW controlling** | Served from correct scope; no errors in console |
| **HTTPS** | Production secure context |
| **Engagement heuristics** | Chromium may gate `beforeinstallprompt` |
| **iOS UX** | Share → Add to Home Screen instructions (no identical prompt API) |
| **Icons** | Any-purpose + maskable; test Android adaptive |
| **Offline fallback** | Optional `/offline` page for navigations — must be UDS-styled, not blank |

---

## Update & release UX

| Pattern | Use |
|---------|-----|
| **Prompt refresh** | New content waiting → toast “Update available” → user confirms → `skipWaiting` + reload |
| **Hard reload on next navigation** | Lower friction for content sites |
| **Force on auth boundary** | After logout / tenant switch clear caches if needed |
| **Never** | Infinite reload loops from SW activate bugs |

---

## UDS UI patterns (offline / PWA)

| State | Pattern |
|-------|---------|
| **Loading** | Skeleton with reserved height (CLS); not full-page blank |
| **Empty** | “No cached data yet” + primary action when online |
| **Error / offline** | Banner: icon + “You’re offline” + retry; use `info` or `warning` |
| **Stale** | “Last updated 12:04” — don’t pretend fresh |
| **Syncing** | Progress or subtle `info` status; not emoji spinner only |
| **Sync failed** | `danger` + retry + keep local draft |
| **Update available** | Non-blocking toast; respect reduced motion |
| **A11y** | Live region for connectivity changes; focus not stolen every reconnect |
| **Motion** | Offline banner: ≤150ms chrome; honor `prefers-reduced-motion` |
| **Tokens** | Surfaces via semantic tokens; status via fixed `--status-*` |

---

## Decision tree

```text
Is offline or install a written product requirement?
  No → Online-first. No service worker. Invest in error/retry UI.
  Yes → continue

Need store distribution or deep device APIs?
  Yes → See top-mobile-2026 (Capacitor / Expo). PWA optional inside shell.
  No → continue

Only need “Add to Home Screen” + fast static shell?
  → Manifest + precache static assets (vite-plugin-pwa or Serwist/Workbox)
     Data stays network-first / network-only

Need offline forms / mutations?
  → App outbox (IndexedDB) + replay when online
     Background Sync plugin only if support matrix accepted

Need offline domain database (field app)?
  → Offline-first design: local DB, sync protocol, conflict UI
     This is a product subsystem — not a plugin checkbox

Need push?
  → Web Push where platform allows; settings opt-in
     Critical alerts: also email/SMS path

On Next App Router?
  → Prefer minimal SW (assets only) or Serwist with current recipe
     Avoid naive full-document cache-first
  → Or reconsider Vite SPA if offline-first is the product

Unsure?
  → Don’t add PWA. Ship online-first excellence first.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Online-first; no service worker for v1 SaaS dashboard |
| **Domain** | Stack |
| **Why** | No offline field requirement; SW cache risk > install vanity |
| **Rejected** | vite-plugin-pwa “for Lighthouse” — debt without user value |
| **Debt risk** | Low |
| **Source** | docs/research/top-pwa-offline-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | vite-plugin-pwa (injectManifest) + IndexedDB outbox for field forms |
| **Domain** | Stack |
| **Why** | Field network loss is core; Vite SPA; portable outbox over Background Sync-only |
| **Rejected** | Cache-first API GETs — stale multi-tenant risk |
| **Debt risk** | Med — sync UX owned by product |
| **Source** | docs/research/top-pwa-offline-2026.md |
```

---

## Security & privacy notes

| Topic | Guidance |
|-------|----------|
| **Cached private data** | Prefer not to put auth API responses in long-lived Cache API |
| **Logout** | Clear app caches / IDB keys that hold PII when session ends |
| **XSS** | SW increases impact surface — strict CSP still matters |
| **Push payloads** | Minimize PII in notification body |
| **Third-party** | Don’t let analytics SW hijack your control |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Default to online-first | Add SW for a marketing vanity score |
| One SW toolchain | Workbox + random custom SW + two plugins |
| Network-only for auth & payments | Cache-first checkout HTML |
| Versioned precache | Unversioned `cache.addAll(['/'])` forever |
| Offline banner with icon + label | Emoji-only “offline” |
| Test iOS + Android real devices | Chrome DevTools offline only |
| Idempotent replay | Blindly re-POST non-idempotent charges |
| Document update UX | Silent `skipWaiting` on data-heavy apps |

---

## Recommended with UDS

| Product shape | Pick |
|---------------|------|
| **Standard SaaS dashboard** | **No PWA** — online-first + UDS error states |
| **Vite SPA, installable internal tool** | **vite-plugin-pwa** + manifest; network-first data |
| **Field data collection** | Offline-first IDB + outbox + explicit sync UI |
| **Next marketing + app** | Manifest maybe; SW only with App Router-safe asset caching |
| **Must have reliable mobile push + store** | Capacitor/Expo — not pure PWA alone |
| **Push for Chromium desktop ops** | Web Push + settings opt-in |

---

## References

- MDN: Service Worker API, Cache API, Web App Manifest, Push API  
- web.dev: Offline / Workbox / installability criteria  
- Workbox documentation (strategies, precaching, background sync)  
- Serwist documentation  
- vite-plugin-pwa / Vite PWA.org  
- Next.js community PWA plugins and App Router discussions  
- WebKit / Safari release notes for home screen web apps & push  
- [`top-mobile-2026.md`](./top-mobile-2026.md) for shell promotion path  

**Last research pass:** 2026-07-17
