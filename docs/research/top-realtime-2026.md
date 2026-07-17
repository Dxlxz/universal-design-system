# Top realtime transports & platforms (2026 research)

**Purpose:** Choose **how live updates move** between server and clients in UDS-era products — presence, collaborative cursors, live dashboards, notifications — without stacking five pub/sub systems.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Realtime is invisible plumbing until it fails. UDS must show **connection status**, reconnect, and optimistic/conflict states (icon + label + color — never color alone). Motion tiers: live ticks ≤150ms chrome; don’t animate every event.  
**NDOS path:** Prefer simple SSE or Supabase Realtime when already on that stack; WebSockets/PartyKit/Durable Objects when presence or multiplayer is core.

Sources: MDN SSE/WebSocket, Socket.io docs, PartyKit/PartySocket, Liveblocks collab, Ably/Pusher comparisons, Supabase Realtime, Cloudflare Durable Objects, Redis pub/sub patterns 2025–2026.

---

## Realtime problem shapes

| Shape | Examples | Typical fit |
|-------|----------|-------------|
| **Server → client stream** | Live scores, job progress, notifications feed | **SSE** or WS |
| **Bidirectional messages** | Chat, multiplayer inputs, device control | **WebSocket** |
| **Presence / rooms** | Who’s online, room membership | WS + room layer (PartyKit, Socket.io, Ably…) |
| **CRDT / collab docs** | Cursors, shared canvas, multiplayer editors | **Liveblocks** / CRDT stack |
| **DB change fanout** | Row updates → subscribed clients | **Supabase Realtime** / CDC → pubsub |
| **Edge coordination** | Sticky room state at edge | **Cloudflare Durable Objects** |
| **Multi-instance fanout** | Many API nodes → many sockets | **Redis pub/sub** (or NATS) bus |

Pick for the **shape**, not the trendiest logo.

---

## Top realtime options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **SSE** (Server-Sent Events) | Browser-native server→client | One-way live updates, simple dashboards | ⭐ **Default one-way** |
| **2** | **WebSockets** (raw / `ws`) | Bidirectional full-duplex | Chat, games, custom protocols | ⭐ **Default two-way** |
| **3** | **[Socket.io](https://socket.io)** | WS library + fallbacks | Rooms, retries, broad Node ecosystem | Strong when you want batteries |
| **4** | **[PartyKit](https://www.partykit.io)** / **PartySocket** | Edge rooms as code | Multiplayer rooms, presence, sparring state | ⭐ Collab-lite / room apps |
| **5** | **[Liveblocks](https://liveblocks.io)** | Collab platform | Cursors, comments, CRDT-ish rooms | ⭐ Serious multiplayer UX |
| **6** | **[Ably](https://ably.com)** | Managed pub/sub realtime | Global fanout, presence, guarantees | ⭐ Managed scale |
| **7** | **[Pusher](https://pusher.com)** | Managed channels | Classic hosted channels, quick integrate | Simple hosted; watch pricing |
| **8** | **[Supabase Realtime](https://supabase.com/docs/guides/realtime)** | BaaS realtime | Postgres changes, broadcast, presence on SB | ⭐ If Supabase stack |
| **9** | **Cloudflare Durable Objects** | Edge stateful actors | Strong consistency per room/object at edge | ⭐ CF-native multiplayer |
| **10** | **Redis pub/sub** (+ Streams) | Infra bus | Fanout across app instances; not browser-facing alone | ⭐ Horizontal scale glue |

**Honorable:** Server-Sent Events over fetch streams, WebTransport (emerging), NATS, Kafka (event backbone ≠ browser realtime), Socket.io on sticky LBs, PartyKit open-source self-host, Cloudflare Pub/Sub, Firebase RTDB/Firestore listeners, PartySocket client, Socket.io Admin UI.

---

## Comparison matrix

| Option | Direction | Ops | Scale story | Presence | Collab CRDT | Debt risk |
|--------|-----------|-----|-------------|----------|-------------|-----------|
| **SSE** | Server→client | Low | LB-friendly (HTTP) | DIY | No | **Low** |
| **WebSockets** | Bi | Med | Sticky sessions / bus needed | DIY | DIY | Med if multi-node ignored |
| **Socket.io** | Bi (+fallback) | Med | Adapter (Redis) for multi-node | Rooms | DIY | Med (protocol + version) |
| **PartyKit** | Bi rooms | Low–Med | Edge rooms | Strong | Light | Low–Med platform |
| **Liveblocks** | Bi collab | Low | Vendor | Strong | **Best-in-class focus** | Med vendor |
| **Ably** | Bi / pubsub | **Lowest** eng | Global mesh | Strong | Via app | Med cost/vendor |
| **Pusher** | Channels | Low | Hosted | Yes | Via app | Med cost |
| **Supabase RT** | Channels / DB | Low if on SB | SB project limits | Yes | Limited vs Liveblocks | Low if SB already |
| **Durable Objects** | Bi / alarm | Med CF | Per-object single-thread | DIY strong | DIY | Med CF lock-in |
| **Redis pubsub** | Server bus | Med | Horizontal APIs | N/A browser | N/A | Low as glue; high if exposed raw |

---

## Deep dives

### 1. SSE (Server-Sent Events) ⭐ one-way default

| | |
|--|--|
| **What** | HTTP response stream; browser `EventSource`; automatic reconnect |
| **Pros** | Simple mental model; works through many proxies; no upgrade dance |
| **Cons** | Server→client only; limited binary; connection limits per browser (~6 per domain classic HTTP/1) |
| **Debt** | **Low** |
| **Choose when** | Notifications, progress bars, live metrics, “subscribe to job id” |
| **Avoid when** | Client must push high-frequency input (use WS) |
| **UI** | Show “Live” / “Reconnecting” with status tokens |

---

### 2. WebSockets ⭐ two-way default

| | |
|--|--|
| **What** | Full-duplex frames after HTTP upgrade; raw `WebSocket` or `ws` on Node |
| **Pros** | Bidirectional; low overhead; universal primitive |
| **Cons** | You own heartbeat, auth, reconnect, multi-node routing |
| **Debt** | **Med** at multi-instance without Redis/NATS or sticky LB |
| **Choose when** | Chat, tools, multiplayer inputs, custom binary protocols |
| **Pair with** | Redis pub/sub for fanout; token auth on connect |

---

### 3. Socket.io

| | |
|--|--|
| **What** | Library over WS with rooms, acks, retries, historic long-polling fallback |
| **Pros** | Productive API; huge ecosystem; Redis adapter for scale-out |
| **Cons** | Not “raw WS” interop; version/protocol coupling client↔server |
| **Debt** | **Med** |
| **Choose when** | Node realtime app wants rooms quickly without designing protocol |
| **Avoid when** | You need strict standard WS clients (IoT, non-JS) — prefer raw WS |

---

### 4. PartyKit / PartySocket ⭐ rooms as code

| | |
|--|--|
| **What** | Deploy room code close to users; **PartySocket** client; multiplayer primitives |
| **Pros** | Excellent model for “one room = one process/state”; great DX for presence games/boards |
| **Cons** | Platform/model learning; not a generic global pub/sub replacement |
| **Debt** | **Low–Med** |
| **Choose when** | Session rooms, whiteboard-lite, lobby games, shared tool state |
| **UDS** | Presence avatars + connection chip in your chrome, not demo CSS |

---

### 5. Liveblocks ⭐ collaboration productized

| | |
|--|--|
| **What** | Managed multiplayer: presence, storage, comments, Yjs-related workflows |
| **Pros** | Ships collab UX years faster; conflict handling expertise |
| **Cons** | Vendor pricing; collab model may exceed simple broadcast needs |
| **Debt** | **Med** (vendor) — still lower than DIY CRDT wrong |
| **Choose when** | Document/canvas collaboration is a product pillar |
| **Avoid when** | You only need “notify user their export finished” (use SSE) |

---

### 6. Ably ⭐ managed realtime mesh

| | |
|--|--|
| **What** | Enterprise-grade pub/sub, presence, history, QoS features |
| **Pros** | Global fanout, SLAs, rich features without owning mesh |
| **Cons** | Cost at scale; another vendor in critical path |
| **Debt** | **Med** vendor |
| **Choose when** | Multi-region realtime is business-critical and team is small |

---

### 7. Pusher

| | |
|--|--|
| **What** | Classic hosted channels (and Socket.io-compatible paths historically) |
| **Pros** | Fast integrate; familiar docs; good for moderate channel fanout |
| **Cons** | Pricing tiers; less “edge actor” model than DO/PartyKit |
| **Debt** | **Med** |
| **Choose when** | Simple hosted channels, existing Pusher familiarity |

---

### 8. Supabase Realtime ⭐ if Supabase

| | |
|--|--|
| **What** | Postgres changes (CDC-style), broadcast, presence on Supabase |
| **Pros** | Tight with RLS/auth; minimal glue if data already in SB |
| **Cons** | Coupled to Supabase; not a full collab CRDT suite |
| **Debt** | **Low** if already on Supabase |
| **Choose when** | Supabase is backend of record |
| **Avoid when** | You rejected Supabase data layer |

---

### 9. Cloudflare Durable Objects ⭐ edge stateful rooms

| | |
|--|--|
| **What** | Single-threaded edge objects with strong consistency + WebSockets hibernation patterns |
| **Pros** | Perfect “one room one DO” coordination; CF network; alarms |
| **Cons** | CF-specific; design constraints (block concurrency mental model) |
| **Debt** | **Med** platform lock-in |
| **Choose when** | Already on Workers; multiplayer coordination at edge |
| **Pair with** | R2/KV/D1 for durable state beyond memory |

---

### 10. Redis pub/sub ⭐ multi-node glue

| | |
|--|--|
| **What** | Lightweight publish/subscribe (and Redis Streams for more durable flows) |
| **Pros** | Connects many API/socket servers; industry default fanout bus |
| **Cons** | Pub/sub is fire-and-forget (use Streams if you need replay); **not** a browser transport |
| **Debt** | **Low** as internal bus; **High** if exposed to clients directly |
| **Choose when** | Horizontal Socket.io/WS servers need cross-node broadcast |
| **Pattern** | Client ↔ WS gateway ↔ Redis ↔ other gateways / workers |

---

## Architecture recipes

### A — Live dashboard (one-way)

```text
Worker / API ──SSE──▶ Browser
                 ▲
            job status DB
```

### B — Chat / tool multiplayer (two-way)

```text
Browser ──WebSocket──▶ Gateway ──Redis pubsub──▶ other gateways
                          │
                       room state
```

### C — Supabase app

```text
Postgres changes ──Supabase Realtime──▶ clients
(+ Broadcast/Presence channels as needed)
```

### D — Edge room (CF / PartyKit)

```text
Clients ──WS──▶ Durable Object / Party room (single owner of truth)
```

### E — Full collab product

```text
Clients ──Liveblocks (or Yjs + your provider)──▶ awareness + storage
UI chrome still UDS
```

---

## Hard rules (realtime + product)

| Rule | Detail |
|------|--------|
| **Auth on connect** | Validate session/JWT before joining rooms |
| **Authorize per channel** | User A must not subscribe to user B private ids |
| **Idempotent events** | Clients reconnect; duplicate delivery happens |
| **Backpressure** | Don’t blast 60fps state if UI needs 5fps |
| **One primary bus** | Don’t Ably + Pusher + Redis + SB Realtime for same feature |
| **Fallback UX** | Polling or manual refresh when socket dead |
| **Secrets** | Never put service keys in the browser |
| **LB sticky / bus** | Plan multi-node before prod traffic |

---

## Connection UI + UDS

| State | UI requirement |
|-------|----------------|
| **Connected** | Subtle “Live” status (icon + label) |
| **Reconnecting** | Warning status pattern, not silent |
| **Offline** | Danger/neutral + retry action |
| **Stale data** | Label last updated time |
| **Conflict** | Explain overwrite/merge; don’t drop silently |
| **Motion** | Respect `prefers-reduced-motion`; no flash on every event |

---

## Decision tree

```text
Only server → client updates (progress, feeds, metrics)?
  → SSE

Bidirectional messages, you own Node servers?
  → WebSockets (+ Redis pub/sub when >1 node)
  → Socket.io if you want rooms/acks/fallbacks batteries

Already on Supabase?
  → Supabase Realtime for DB/broadcast/presence

Multiplayer rooms / edge “room = process”?
  → PartyKit/PartySocket or Cloudflare Durable Objects (if on CF)

Document/canvas collaboration is the product?
  → Liveblocks (or serious CRDT stack)

Need global managed pub/sub without owning mesh?
  → Ably (or Pusher for simpler channel apps)

Multi-instance fanout only (server-side)?
  → Redis pub/sub / Streams — still use SSE/WS to browsers

Tempted to add Liveblocks for toast notifications?
  → No — SSE
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | SSE for job progress; WebSockets + Redis when chat ships |
| **Domain** | Stack |
| **Why** | One-way is simpler/cheaper; upgrade transport only when bidirectional is required |
| **Rejected** | Ably day-one for single-region MVP — vendor before scale need |
| **Debt risk** | Low; Med when multi-node WS without Redis |
| **Source** | docs/research/top-realtime-2026.md |
```

---

## Recommended stacks with UDS

| App shape | Realtime pick |
|-----------|---------------|
| **SaaS dashboards / exports** | **SSE** |
| **Chat / multiplayer tool (Node)** | **WS** or **Socket.io** + **Redis** |
| **Supabase product** | **Supabase Realtime** |
| **Edge multiplayer** | **PartyKit** or **Durable Objects** |
| **Collab editor/whiteboard** | **Liveblocks** |
| **Global event mesh** | **Ably** |
| **Simple hosted channels** | **Pusher** |

| Layer | Pick |
|-------|------|
| **Server state in UI** | TanStack Query + invalidate on events (or merge patches) |
| **Client ephemeral** | Zustand for local presence UI if needed |
| **Chrome** | UDS status + empty offline illustrations |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| SSE for one-way | WebSocket for simple notification feed without need |
| Authz every room join | Public channel names = private data |
| Redis/NATS between nodes | Sticky hope as only scale plan |
| Show connection status (UDS) | Silent disconnect |
| One collab vendor max | Liveblocks + PartyKit + Ably same feature |
| Idempotent handlers | Assume exactly-once delivery |
| Backoff reconnect | Tight reconnect spam loops |

---

## Anti-patterns (hidden debt)

| Pattern | Why it hurts |
|---------|--------------|
| Socket holds business source of truth only | Lost on restart |
| No heartbeat / zombie connections | Ghost presence |
| Broadcast entire DB row to all tenants | Data leak + bandwidth |
| Animating every realtime tick | Motion sickness + jank |
| Mixing Socket.io server with raw WS clients casually | Protocol mismatch |
| Kafka-to-browser direct | Wrong abstraction boundary |

---

## References

- MDN — Server-sent events; WebSockets  
- Socket.io documentation (rooms, Redis adapter)  
- PartyKit / PartySocket docs  
- Liveblocks multiplayer documentation  
- Ably vs Pusher managed realtime comparisons 2025–2026  
- Supabase Realtime guides (postgres_changes, broadcast, presence)  
- Cloudflare Durable Objects + WebSocket hibernation  
- Redis pub/sub vs Streams operational notes  

**Last research pass:** 2026-07-17
