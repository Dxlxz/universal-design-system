# Top chat & messaging UI (2026 research)

**Purpose:** Design **in-product chat, threads, inbox, and presence** for UDS apps — composer a11y, realtime delivery, Stream vs custom, without a second chat chrome system or emoji-only status.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Messaging is a **product surface** built with `@uds/react` / `.uds-*` (lists, avatars, inputs, dialogs, empty/loading/error). Vendor SDKs may supply transport + models; **visual system stays UDS**. Presence and delivery status = **icon + label + color** (or quiet text), never color alone.  
**Default:** **Inbox + thread** for support/async collab; **channel list + stream** for team chat. **Custom UI + managed realtime** (or Stream Chat UI kit restyled) for most SaaS; full custom stack only when messaging *is* the product.

Sources: Stream Chat / Sendbird / Ably Chat product guides; Slack / Linear / Intercom inbox patterns; ARIA live regions & combobox notes; WCAG keyboard & focus; WebSocket/SSE delivery; presence & typing indicators research 2025–2026. Companions: [`top-realtime-2026.md`](./top-realtime-2026.md) · [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) · [`top-support-help-center-2026.md`](./top-support-help-center-2026.md) · [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md).

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Async support inbox** | Ticket-like threads, assign, SLA | Inbox + thread detail |
| **Real-time team chat** | Channels, @mentions, presence | Channel list + message stream |
| **1:1 DM / sales** | Customer ↔ rep | Conversation list + composer |
| **Comments on objects** | “Comment on this invoice” | Thread anchored to entity (not full chat app) |
| **Presence** | Online / away / offline | Quiet indicator + accessible name |
| **Delivery reliability** | Offline, retries, ordering | Optimistic UI + server truth + reconnect |
| **Composer a11y** | Keyboard, SR, attachments | Semantic form controls + live regions |
| **Vendor dual chrome** | Stream default theme + app theme | Tokenize / facade wrap ⭐ |

**Hard rule:** Chat transport ≠ chat chrome. Pick a **delivery model** once; render with UDS. Don’t ship Intercom widget + Stream kit + custom toasts as three parallel messaging UIs for the same product surface.

---

## Product shapes

| Shape | Structure | Best for | Complexity |
|-------|-----------|----------|------------|
| **Object comments** | Entity → thread | Docs, CRM rows, tasks | ⭐ Lowest |
| **Support inbox** | Queue → conversation → messages | CS, success, ops | ⭐ **Default B2B support** |
| **Team channels** | Workspace → channel → stream | Internal collab | High |
| **Marketplace messaging** | Buyer ↔ seller threads | Two-sided markets | Med |
| **Embedded widget** | Bubble → panel | Marketing sites, light support | Med (dual chrome risk) |

**UDS stance:** Start with **object comments** or **support inbox**. Full Slack-clone is a product, not a “quick feature.”

---

## Hard rules

| Rule | Why |
|------|-----|
| **One messaging chrome system** | Dual kits = token drift and a11y gaps |
| **Server is message truth** | Optimistic UI must reconcile / rollback |
| **Empty / loading / error on every pane** | List, thread, composer attachments |
| **Status ≠ emoji-only** | Delivery, presence, failed send = icon + label |
| **Composer is a form** | Labels, errors, focus order, disabled reasons |
| **Live regions sparingly** | New message announce polite; avoid spam |
| **Keyboard complete path** | List → thread → composer → send without mouse |
| **Attachments = upload pattern** | Progress, fail, retry (see dnd/upload research) |
| **Tenant isolation** | Messages scoped like any multi-tenant data |
| **Authz on read/write** | Membership / role before channel content |
| **Reduced motion** | No infinite typing bounce if user prefers reduced |
| **Don’t put secrets in client SDK keys carelessly** | User tokens short-lived; secret keys server-only |

---

## Top patterns & tools (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **Inbox + thread (custom UI)** | Product pattern | Support, async B2B | ⭐ **Default product shape** |
| **2** | **Object-anchored comments** | Product pattern | Contextual discussion | ⭐ **Simplest messaging** |
| **3** | **[Stream Chat](https://getstream.io/chat/)** | Managed chat API + SDKs | Fast full chat features | ⭐ Buy when chat is core/time-critical |
| **4** | **[Sendbird](https://sendbird.com)** | Managed chat | Mobile-heavy, rich chat products | Strong alternative to Stream |
| **5** | **Custom + Ably / Supabase RT / Partykit** | Transport + your UI | Control UX; less chat product surface | ⭐ When features are narrow |
| **6** | **[CometChat](https://www.cometchat.com)** / **[PubNub](https://www.pubnub.com)** | Managed | Chat + presence at scale | Evaluate lock-in & pricing |
| **7** | **SSE / WebSocket first-party** | Homegrown pipe | Simple presence + message push | ⭐ Fine early; own fan-out cost |
| **8** | **Email/SMS bridge** | Channel | Out-of-app continuity | Pair notifications research |
| **9** | **Vendor UI kit restyled** | UI | Ship faster with Stream/Sendbird components | Only if themed to UDS tokens |
| **10** | **Full custom message store** | Backend | Messaging *is* the product | Highest debt — justify |

**Honorable:** Rocket.Chat / Mattermost (self-host team chat), Matrix/Element (federation), Twilio Conversations, Firebase RTDB/Firestore chat tutorials (prototype only), TalkJS, Cord, Liveblocks Comments (collab-adjacent), Novu in-app (notifications ≠ full chat).

**Not this doc:** Marketing site live-chat *vendor* bake-off for support widgets alone — see [`top-support-help-center-2026.md`](./top-support-help-center-2026.md). Here: **in-app messaging UX + architecture**.

---

## Comparison matrix — Stream / vendor vs custom

| Approach | Time-to-ship | Feature depth | UI control | Ops | Cost curve | Debt risk |
|----------|--------------|---------------|------------|-----|------------|-----------|
| **Custom UI + first-party RT** | Med | You build | **Best** | You own | Infra + eng | Med if scope creeps |
| **Custom UI + Ably/Supabase** | Med-fast | You build | **Best** | Lower pipe ops | Usage | Med |
| **Stream/Sendbird API + custom UI** | Fast | High (moderation, reactions…) | High | Low chat ops | MAU/usage | **Low–Med** ⭐ pragmatic |
| **Vendor UI kit default theme** | **Fastest** | High | Poor | Low | Usage | **High** dual chrome |
| **Full self-host chat stack** | Slow | Variable | High | **High** | Infra | High unless core product |

| Signal | Lean **vendor chat API** | Lean **custom** |
|--------|--------------------------|-----------------|
| Chat is primary product value | Often vendor or heavy custom | Only if differentiating |
| Reactions, threads, moderation, search | Vendor accelerates | Expensive to rebuild |
| 1 entity comment thread | Overkill | ⭐ Custom |
| Strict brand / a11y bar | Custom UI on vendor API | Custom UI |
| Offline-first mobile chat | Vendor SDKs strong | Hard |

---

## Information architecture

### Panes (canonical)

```text
[Conversation list / inbox]  |  [Message stream]  |  [Optional context: customer, order]
         filter/search       |   header + status  |   CRM / ticket fields
                             |   composer         |
```

| Pane | Must-have states |
|------|------------------|
| **List** | Loading skeleton · empty (no convos) · filtered empty · error · row statuses |
| **Stream** | Loading history · empty thread · error · “new messages” affordance · failed bubble |
| **Composer** | Idle · sending · disabled (no permission / closed) · validation · attachment progress |
| **Presence** | Online · offline · away · unknown (loading) |

### Message model (minimum)

| Field | Notes |
|-------|-------|
| `id`, `threadId`, `authorId` | Stable ids |
| `body` | Plain or structured (mentions) |
| `createdAt` / `editedAt` | Server timestamps |
| `status` | `sending` · `sent` · `delivered` · `failed` (client + server) |
| `attachments[]` | Type, url, size, scan status |
| `meta` | system flags, bot, internal-note |

**Ordering:** Server sequence or `(createdAt, id)`. Don’t trust client clock alone.

---

## Deep dives

### 1. Inbox + thread ⭐ default B2B

| | |
|--|--|
| **What** | Queued conversations; open one thread at a time; assignment/status |
| **Pros** | Matches support mental model; works async; clear empty states |
| **Cons** | Not “live lobby” chat; presence less central |
| **UI** | List density med; unread badge; status chips (open/pending/resolved) |
| **UDS** | Status chips = info/warning/success/neutral + icon + label |

**List row anatomy:** avatar · title · preview snippet · time · unread · optional assignee.

---

### 2. Object-anchored comments ⭐ simplest

| | |
|--|--|
| **What** | Thread lives on a domain object (project, invoice, file) |
| **Pros** | Context free; smaller scope; easier authz (`can comment on X`) |
| **Cons** | Cross-object inbox harder later |
| **Choose when** | Collaboration is secondary to the object |
| **Avoid when** | Users live in a global messaging home all day |

---

### 3. Stream Chat (or Sendbird) ⭐ buy features, own chrome

| | |
|--|--|
| **What** | Hosted channels, messages, reactions, moderation APIs + SDKs |
| **Pros** | Years of edge cases; mobile SDKs; scale |
| **Cons** | Pricing; model constraints; default UI ≠ UDS |
| **Rule** | Use for **API + events**; prefer **custom React** with UDS components |
| **Debt** | **High** if you ship stock Stream theme inside a UDS app |

---

### 4. Custom + realtime pipe ⭐ narrow feature set

| | |
|--|--|
| **What** | Your tables + SSE/WS/Ably; render with UDS |
| **Pros** | Full a11y/brand control; no chat MAU tax |
| **Cons** | You own history pagination, fan-out, push, moderation |
| **Choose when** | Comments, simple 1:1, low volume |
| **Pair** | [`top-realtime-2026.md`](./top-realtime-2026.md), [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) for fan-out workers |

---

### 5. Presence & typing

| Signal | UI | A11y |
|--------|-----|------|
| **Online** | Dot + “Online” in accessible name | Not color alone |
| **Away / idle** | Quiet secondary text | Same |
| **Offline** | No fake green | “Last seen” if product allows |
| **Typing** | “Name is typing” text under stream | `aria-live="polite"`; debounce; clear on stop |
| **Multiple typers** | “A and B are typing” / “Several people…” | Cap verbosity |

**Hard rule:** Presence is **best-effort**. Never block send on presence. Honor privacy (hide last-seen when required).

---

### 6. Composer accessibility ⭐ non-negotiable

| Concern | Practice |
|---------|----------|
| **Role** | `form` or labeled region; textarea with visible label or `aria-label` |
| **Send** | Button with name “Send”; `Ctrl/Cmd+Enter` *and* click; document shortcut |
| **Disabled** | Closed ticket / no permission → disabled + reason (`aria-describedby`) |
| **Errors** | Failed send on bubble + optional toast; retry action focusable |
| **Attachments** | File input labeled; list of pending files with remove; progress not color-only |
| **Mentions** | Combobox pattern (listbox + active descendant) — not div soup |
| **Emoji picker** | Optional; keyboard trap-free; don’t make emoji the only status language |
| **Max length** | Announce remaining when near limit (polite) |
| **Focus** | After send, keep focus in composer; don’t steal focus on every remote message |

```text
Composer keyboard (default recommendation)
  Enter          → send (channels) OR newline (support notes) — pick one product-wide
  Mod+Enter      → always send if Enter is newline
  Escape         → close mention/emoji overlay first; else blur per page rules
  Arrow up empty → edit last own message (optional power UX)
```

**Pick one Enter policy** and stick to it across the app. Dual “sometimes send, sometimes newline” without discoverability is debt.

---

### 7. Message stream UX

| Pattern | When |
|---------|------|
| **Reverse infinite scroll** | Load older at top; stick to bottom when at end ⭐ |
| **Jump to present** | Fab when scrolled up and new messages arrive |
| **Group by day** | Sticky day separators |
| **Cluster by author** | Collapse repeated avatars (visual only) |
| **System messages** | Distinct neutral styling — still UDS tokens |
| **Failed message** | Danger status on bubble + Retry / Delete |
| **Optimistic send** | Show `sending` → reconcile id/status |

**Scroll hard rule:** Don’t force-scroll to bottom if user is reading history. “New messages” control instead.

---

### 8. Notifications bridge

| Event | In-thread | Toast | Inbox bell | Email/push |
|-------|-----------|-------|------------|------------|
| Message while viewing thread | Stream update | Rare | Optional | No |
| Message while elsewhere in app | — | Optional quiet | ⭐ | Pref |
| Mention | Highlight | Optional | ⭐ | Pref |
| Assign to me | — | Optional | ⭐ | Pref |

Pair [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md). Don’t invent a second toaster for chat only.

---

## Delivery: poll vs push

| Mode | Use | Notes |
|------|-----|-------|
| **WebSocket / SSE push** | Active chat session | ⭐ Default while thread open |
| **Reconnect + gap fill** | After offline | Fetch since cursor/seq |
| **Polling** | Fallback / hard networks | Backoff; not primary on desktop |
| **Push notification** | Background / mobile | Consent + prefs |

```text
Connect → subscribe thread → receive events
Offline → queue outgoing (optional) → on reconnect: flush + fetch gap
Conflict → server wins; mark failed client messages
```

---

## Security & abuse (UI-visible)

| Topic | UI / product |
|-------|----------------|
| **Blocked user** | Empty or “unavailable”; no leak of existence if required |
| **Report / moderate** | Menu actions; confirm dialogs |
| **Internal notes** | Visually distinct; never send to customer channel by mistake (confirm) |
| **PII in composer** | Warn on paste patterns only if product needs — don’t false-positive spam |
| **Link previews** | Proxy; don’t execute; loading/error states |
| **File types** | Allowlist; virus scan status chip on attachment |

---

## Decision tree

```text
Is messaging the core product (Slack-class)?
  → YES: vendor chat API or purpose-built backend; custom UDS UI
  → NO: continue

Need only comments on an entity?
  → YES: object-anchored thread ⭐ custom
  → NO: support/async inbox?

Support / sales inbox?
  → YES: inbox + thread ⭐; vendor if volume/moderation high
  → Team channels / reactions / 1:1 at scale?
       → Stream/Sendbird API + UDS UI ⭐
       → Narrow realtime notes only?
            → Custom + SSE/WS/Ably

UI kit from vendor?
  → Only if themed to UDS tokens within a sprint
  → Else custom React facade components

Enter key policy chosen and documented?
  → Must be yes before ship
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Support inbox + thread; custom UDS UI; Ably/SSE for live; server message store |
| **Domain** | Chat / messaging UI |
| **Why** | Async B2B fit; full a11y/brand control; avoid Stream theme dual chrome |
| **Rejected** | Stock Stream UI kit; emoji-only presence; third toast system for chat |
| **Debt risk** | Low–Med (own pagination + reconnect) |
| **Source** | docs/research/top-chat-messaging-ui-2026.md |
```

---

## UDS UI notes

| Concern | Practice |
|---------|----------|
| **Tokens** | `background` / `card` for panes; bubbles use elevated surfaces — not random hex |
| **Radius** | 2/6/8 — message bubbles `md`/`lg`; no `rounded-2xl` chat fad |
| **Typography** | Body in `--font-sans`; code blocks `--font-mono` |
| **Composer** | Elevated **card** fill on canvas — not transparent wash |
| **Status** | Failed send, resolved ticket, online — icon + label + color |
| **Empty** | “No conversations yet” + primary CTA (start / invite) |
| **Loading** | Skeleton list rows + stream placeholders |
| **Error** | Pane-level retry; don’t blank entire app shell |
| **Motion** | ≤150ms chrome; typing indicators honor reduced motion |
| **Icons** | `icon?: ReactNode` slots — no mandatory chat icon pack peer |
| **No dual kit** | Don’t mount Intercom messenger *and* full in-app Stream kit for the same job |

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Vendor default theme inside UDS app | Dual design system |
| Color-only online green | Fails a11y / status rules |
| Infinite auto-scroll while reading history | Loses place |
| Composer without failed-send recovery | Silent data loss UX |
| Client-only message store | Refresh / multi-device lie |
| Emoji as sole “success” receipt | Banned status pattern |
| Polling every 500ms always | Battery and cost abuse |
| One giant WebSocket god-object with no gap fill | Corruption after sleep |
| Chat in iframe with different fonts/radius | Visual debt |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Reconcile optimistic messages | Assume send always succeeded |
| Paginate history | Load entire thread into DOM unbounded |
| Announce new messages politely when useful | `aria-live` every keystroke / every presence blip |
| Scope by tenant + membership | Global message ids without authz |
| One Enter-to-send policy | Random shortcuts per screen |
| Retry failed sends | Drop failed bubbles with no action |
| Match list/stream skeletons | Spinner-only chat boot |
| Theme vendor to tokens if used | Ship purple demo chat skin |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| **Structure** | Lists as lists; messages in log/region with labels |
| **Live regions** | Polite for incoming when tab not focused on stream; avoid assertive flood |
| **Focus** | Opening a thread moves focus to heading or stream region consistently |
| **Keyboard** | Roaming tabindex or arrows in message list — document pattern |
| **Contrast** | Bubble text on bubble surface meets AA |
| **Timestamps** | Absolute in accessible text; relative visual OK |
| **Images** | Alt text; decorative separators hidden |
| **Modals** | Emoji/mention overlays: focus trap + Escape |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-realtime-2026.md`](./top-realtime-2026.md) | Transport (SSE/WS/Ably) under the UI |
| [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) | Bell inbox vs in-thread; one toast system |
| [`top-support-help-center-2026.md`](./top-support-help-center-2026.md) | Intercom/Crisp widgets vs first-party inbox |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Pane states |
| [`top-dnd-file-upload-2026.md`](./top-dnd-file-upload-2026.md) | Attachments |
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | Who can read/write/moderate |
| [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) | Push fan-out, email bridge jobs |
| [`top-rich-text-editors-2026.md`](./top-rich-text-editors-2026.md) | When composer needs rich body (rare for chat) |

---

## References

- Stream Chat, Sendbird, Ably Chat documentation — product capabilities & SDKs  
- ARIA APG: combobox, listbox, feed/log patterns for messages  
- WCAG 2.2 — status messages, keyboard, contrast  
- Slack / Linear / Intercom — inbox and thread UX reference (patterns, not chrome copy)  
- WebSocket reconnection & cursor gap-fill practices 2025–2026  
- Presence privacy and “last seen” product norms  

**Last research pass:** 2026-07-17
