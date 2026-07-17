# Top in-app notifications (2026 research)

**Purpose:** Choose **toasts, notification centers (bell inbox), email/push**, and preference models so product feedback is clear without dual toaster systems or channel spam.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** **One toast library per app.** The notification **center** is a product feature built with UDS list / empty / loading / error — not a second design system. Status = **icon + label + color** (never emoji-only).  
**Default:** **Sonner** (or single UDS-wrapped toaster) for transient feedback; **in-app inbox** when users must recover history; **email/push** for out-of-session delivery. Pick channel by **urgency × persistence × consent**.

Sources: Sonner docs; Radix toast notes; Novu / Knock / MagicBell product patterns; inbox UX (Linear, GitHub, Slack); Web Push / FCM guides; preference-center best practices 2025–2026. Companion: [`top-email-notifications-2026.md`](./top-email-notifications-2026.md), [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md).

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Transient feedback** | Saved, copied, queued | Toast (no history required) |
| **Recoverable product events** | Mention, assign, export ready | Notification center (inbox) |
| **User away from app** | Invoice, security alert | Email and/or push |
| **Blocking errors** | Form validation, paywall | Inline UI — toast optional supplement |
| **Preferences** | Quiet hours, channel opt-out | Preference center + server truth |
| **Real-time delivery** | Live collab, ops alerts | SSE/WS/push into inbox + optional toast |
| **Dual chrome** | react-hot-toast + Sonner + custom | **One** toast system |

**Hard rule:** Toast ≠ inbox ≠ email. Same *event* may fan out to multiple channels; each channel has different UX and consent rules.

---

## Channel matrix (when to use which)

| Channel | Latency | Persistence | Interrupts | Consent | Best for |
|---------|---------|-------------|------------|---------|----------|
| **Toast / snackbar** | Immediate | Seconds | Low–med | Session UX | Action confirmation, light errors |
| **Inline / banner** | Immediate | Until dismiss | Med | Session UX | Page-level warnings, connection lost |
| **Notification center** | Immediate–near | Days–forever | Low (user opens) | Product feature | Mentions, system, async jobs |
| **Email** | Seconds–minutes | Forever (mail) | Med | Account / marketing rules | Receipts, digests, security |
| **Web/mobile push** | Near real-time | OS tray | **High** | OS permission + prefs | Time-sensitive re-engagement |
| **SMS** | Near real-time | Carrier | **Very high** | Strict opt-in | OTP, critical only |

| Event type | Toast | Inbox | Email | Push |
|------------|:-----:|:-----:|:-----:|:----:|
| Button “Saved” | ⭐ | — | — | — |
| Form field error | — (inline ⭐) | — | — | — |
| Export ready | Optional | ⭐ | Optional | Optional |
| @mention | Optional | ⭐ | Pref | Pref |
| Password changed | Optional | ⭐ security | ⭐ | Rare |
| Marketing promo | — | Rare | ⭐ opt-in | Pref |
| Payment failed | Optional | ⭐ | ⭐ | Pref |

---

## Hard rules

| Rule | Why |
|------|-----|
| **One toast system** | Two toasters = stacking wars, dual tokens, dual a11y |
| **Toast is not an inbox** | Users can’t browse history in Sonner |
| **Blocking work ≠ toast-only** | Validation and destructive confirms stay inline/modal |
| **Server owns notification records** | Client-only “notifications” die on refresh |
| **Read/unread is product state** | Persist; don’t fake with CSS only |
| **Preferences server-side** | Honor quiet hours / channel opts before send |
| **Status = icon + label + color** | Never emoji-only or color-only severity |
| **Empty/loading/error for center** | Required — not a blank popover |
| **Don’t dual design systems** | Center uses `@uds/react` / `.uds-*` |
| **Transactional ≠ marketing** | Separate streams and prefs (see email research) |
| **Reduced motion** | Toast enter/exit respect `prefers-reduced-motion` |

---

## Top options (2026)

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[Sonner](https://sonner.emilkowal.ski)** | Toast lib | Promise toasts, stack, modern DX | ⭐ **Default toast** |
| **2** | **In-app notification center** | Product feature | Bell + panel/page of events | ⭐ Build with UDS list primitives |
| **3** | **[Novu](https://novu.co)** | Multi-channel infra | Workflows + in-app + email/push | ⭐ When orchestration is real |
| **4** | **[Knock](https://knock.app)** / **[MagicBell](https://www.magicbell.com)** | Notification product | Managed inbox + preferences | Strong buy vs build |
| **5** | **Custom inbox + DB** | Homegrown | Simple event log + read state | ⭐ Fine early; schema carefully |
| **6** | **SSE / WebSocket / realtime** | Delivery pipe | Live badge + list updates | Pair with [`top-realtime-2026.md`](./top-realtime-2026.md) |
| **7** | **Email (Resend/SES/…)** | Out-of-app | Durable async | ⭐ Transactional default per email doc |
| **8** | **Web Push / FCM / OneSignal** | Push | Mobile/web re-engage | When OS interrupt justified |
| **9** | **Radix Toast / other toast** | Primitive | Only if not on Sonner | ❌ Don’t dual with Sonner |
| **10** | **react-hot-toast / notistack** | Legacy toast | Existing apps | Maintain → migrate to one system |

**Honorable:** Courier, Knock in-app components styled to tokens, Ably/Supabase realtime for fan-out, service worker push handlers, digest jobs (daily email of inbox items).

---

## Comparison matrix — toasts

| Tool | DX | Stacking | Promise API | Unstyled/tokens | a11y live region | Dual-risk |
|------|----|----------|-------------|-----------------|------------------|-----------|
| **Sonner** | **Excellent** | Strong | **Yes** | Easy with CSS vars | Good | Baseline ⭐ |
| **Radix Toast** | Good | DIY | DIY | Full control | Strong primitives | Don’t + Sonner |
| **react-hot-toast** | Good | OK | Yes | Customizable | OK | Migrate if mixed |
| **Custom div portal** | “Easy” | Broken often | DIY | DIY | Often wrong | **High** |

---

## Comparison matrix — inbox / orchestration

| Approach | Hosted inbox | Preferences | Multi-channel | Cost feel | Debt |
|----------|--------------|-------------|---------------|-----------|------|
| **UDS custom center + API** | You build | You build | You fan-out | Eng time | Low–Med |
| **Novu** | Yes patterns | Strong | **Strong** | Mid | Med if over-orchestrated |
| **Knock / MagicBell** | **Strong** | Strong | Strong | SaaS | Med lock-in |
| **Email-only “notifications”** | No | Unsub | Email | Low | **High** UX debt |
| **Toast-only product events** | No history | N/A | No | Low | **High** miss rate |

---

## Deep dives

### 1. Sonner ⭐ default toast

| | |
|--|--|
| **What** | Opinionated, accessible toast stack; promise helpers; rich content slots |
| **Pros** | One API; great DX; easy to theme with CSS variables / tokens |
| **Cons** | Not a notification history; don’t overload with 10 sticky toasts |
| **Debt** | **Low** if sole toaster |
| **Choose when** | Any UDS web app needing transient feedback |
| **Avoid when** | You already standardized on one other toaster — **migrate**, don’t dual |

**UDS styling:**

| Concern | Practice |
|---------|----------|
| Colors | Map success/danger/warning to **status tokens** — not raw green/red hex |
| Surface | Card-like elevated toast on canvas |
| Radius | `--radius-md` / kit defaults — no `rounded-2xl` slop |
| Motion | ≤150–300ms; honor reduced-motion |
| Content | Short title + optional description; action button sparingly |
| Icons | Pass icon slots — status = icon + text, not emoji-only |

```text
toast.success → status success (icon + label)
toast.error   → status danger
toast.message → neutral / info
promise()     → loading → success|error (one toast lifecycle)
```

**Don’t** use toast for:

- Multi-field validation (inline)
- Legal consent (dedicated UI)
- Primary reading of long messages (inbox or page)

---

### 2. Notification center (bell inbox) ⭐ product feature

| | |
|--|--|
| **What** | Header bell → popover or page listing notifications; badge for unread |
| **Pros** | Recoverable; batchable; supports mark read / archive |
| **Cons** | You own schema, fan-out, retention, empty states |
| **Debt** | Low if scoped; high if rebuild email product inside bell |
| **UDS** | Popover/Sheet from `@uds/react`; list rows; empty/loading/error mandatory |

**Anatomy:**

```text
[Bell] badge(unreadCount)
  → Panel
      Header: Notifications · Mark all read · Preferences link
      Filters: All | Unread (optional)
      List: icon · title · body · relative time · unread dot
      Empty: “You’re all caught up”
      Footer: “View all” → full page if volume high
```

| State | UI |
|-------|-----|
| **Loading** | Skeleton rows on card surface |
| **Empty** | Illustration optional; title + short copy; no fake rows |
| **Error** | Status danger + retry |
| **Unread** | Visual + `aria` distinction; not color alone |
| **Read** | Muted title weight / background |
| **Pagination** | Infinite scroll or “Load more” — virtualize if huge |

**Row content rules:**

- **Icon + title + color** for type (mention, billing, system)
- Relative time + absolute on hover/title
- Click → deep link entity + mark read
- Overflow menu: mark unread, archive, unsubscribe this type (if product supports)

---

### 3. Read / unread model

| Field | Notes |
|-------|-------|
| `id`, `userId`, `tenantId` | Multi-tenant isolation |
| `type` | Stable enum (`mention`, `export_ready`, …) |
| `title`, `body`, `href` | Render + navigate |
| `readAt` | null = unread |
| `createdAt` | Sort desc |
| `actorId` / `entityRef` | Optional graph |

| Operation | Behavior |
|-----------|----------|
| **Open panel** | Optional: mark visible as read *or* require explicit (product choice — document it) |
| **Click item** | Navigate + mark read |
| **Mark all read** | Bulk update; clear badge |
| **Badge count** | Server count or accurate client cache; revalidate on focus |

**Anti-pattern:** Badge that never clears; unread only in localStorage.

---

### 4. Preferences

| Preference | Default stance |
|------------|----------------|
| **In-app** | On for product events |
| **Email** | On for security + transactional; opt-in for marketing/digests |
| **Push** | Off until OS permission + explicit opt-in categories |
| **Per category** | Mentions, assignments, billing, product updates |
| **Quiet hours** | Optional; still deliver security-critical |

**UI:** Settings → Notifications. Use UDS form controls on **card** surfaces. Save → one toast “Preferences saved.” Fail → inline error + toast optional.

**Hard rule:** Preference checks run **before send** on the server/worker — not only hide UI toggles.

---

### 5. Real-time delivery

| Transport | Use |
|-----------|-----|
| **SSE** | ⭐ Simple server→client notify stream |
| **WebSocket** | Bi-di; overkill if only server push |
| **Realtime vendor** | Ably / Supabase / Pusher when infra justifies |
| **Poll** | Fallback; 30–60s for low urgency |
| **Push** | OS when app closed |

**Pattern:**

```text
Event committed → write notification row → publish to user channel
Client: invalidate inbox query + optional toast if urgency high
```

| Urgency | Toast + inbox | Inbox only |
|---------|---------------|------------|
| User-caused confirm | Toast only | — |
| Someone mentioned you (focused) | Both optional | ⭐ at least inbox |
| Background job done | Optional toast | ⭐ inbox |
| Security | Toast if session + email | ⭐ |

---

### 6. Novu / Knock / MagicBell (buy orchestration)

| | |
|--|--|
| **When** | Many channels, preference engine, non-trivial workflows |
| **Pros** | Faster than building Knock-like internals |
| **Cons** | Cost, lock-in, still must **skin** to UDS |
| **UDS rule** | Use headless/data APIs; render center with your components — don’t ship vendor default purple chrome as brand |

---

### 7. Email & push (out-of-app)

| | |
|--|--|
| **Email** | Follow [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) — Resend ⭐ transactional |
| **Push** | Request permission in context (not on first paint); explain value |
| **Deep links** | Every push/email → authenticated deep link; handle expired entities with empty/error |
| **Don’t** | Email every toast-worthy “Saved” |

---

## Decision tree

```text
Is the message transient confirmation of a user action?
  → Toast only (Sonner ⭐) — one system

Must the user find it later or act from a list?
  → Notification center (UDS list) + optional toast if urgent

Is the user possibly offline / away?
  → Email and/or push per prefs + still write inbox if in-product matters

Is it form validation or blocking?
  → Inline / dialog — not toast-only

Many channels + complex prefs/workflows?
  → Novu/Knock-class orchestration
  → Else custom inbox table + workers

Already have a toast library?
  → Keep one; migrate stragglers; never add Sonner beside hot-toast
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Sonner for toasts + custom UDS notification center for durable events |
| **Domain** | In-app notifications |
| **Why** | One toaster; recoverable history; channels chosen by urgency; server-owned rows |
| **Rejected** | Dual toasters; toast-only for mentions; vendor inbox skin as brand |
| **Debt risk** | Low |
| **Source** | docs/research/top-in-app-notifications-2026.md |
```

---

## UDS UI notes

| Concern | Practice |
|---------|----------|
| **Toasts** | Single `<Toaster />` at app root; token-mapped status colors |
| **Center** | Popover/Sheet + full page route for “all” |
| **Badge** | Numeric or dot; `aria-label` with count |
| **Empty** | “You’re all caught up” — not blank white |
| **Error** | Icon + label + retry |
| **Loading** | Skeleton list rows |
| **Tokens** | `bg-card`, `text-muted-foreground` for meta; no hard-coded hex |
| **Radius / type** | Kit defaults; no second “notification theme” |
| **No emoji-only** | Type icons from one icon set (e.g. Lucide) + text |
| **Focus** | Panel focus trap if modal; restore focus to bell on close |
| **Motion** | Overlay/popover tiers; reduced-motion |

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Sonner + react-hot-toast | Dual systems |
| Toast for every server event | Fatigue; misses offline users |
| Inbox with no empty/error | Broken product feel |
| Unread only in memory | Lies after refresh |
| Marketing push without opt-in | Trust + legal risk |
| Vendor default styles as brand | Dual design system |
| Color-only unread | a11y fail |
| Sticky toast stack of 10 | Noise |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One toast library | “Admin uses hot-toast, app uses Sonner” |
| Persist durable notifications | Fake history in the toast stack |
| Preference-aware fan-out | Email + push + toast for low-value noise |
| Deep link from item | Dead “notification” with no target |
| Mark-read policy documented | Badge that never clears |
| Icon + label + color | Emoji-only severity |
| Skeleton/empty/error | Infinite spinner in the bell panel |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| Toasts | `role="status"` / live region; don’t steal focus |
| Critical alerts | Prefer inline/banner; caution with `assertive` spam |
| Bell button | Name includes unread count |
| Panel | Keyboard nav list; Escape closes; focus restore |
| Unread | Not color alone — dot + weight + sr text |
| Reduced motion | Disable slide/bounce when preferred |
| Time | Provide machine-readable + human relative |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md) | Sonner + overlay stacking |
| [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) | Email/SMS/push platforms |
| [`top-realtime-2026.md`](./top-realtime-2026.md) | SSE/WS delivery into inbox |
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | Who can receive admin-only alerts |
| [`top-animation-2026.md`](./top-animation-2026.md) | Motion tiers for toast/panel |

---

## References

- https://sonner.emilkowal.ski — Sonner  
- Radix UI Toast primitives  
- Novu, Knock, MagicBell product docs — notification infrastructure  
- MDN — Notifications API / Push API  
- WCAG — status messages & live regions  
- Linear / GitHub / Slack inbox UX patterns (industry reference)  
- Companion channel research: `top-email-notifications-2026.md`

**Last research pass:** 2026-07-17
