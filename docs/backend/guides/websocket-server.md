# WebSocket server (and when to prefer SSE)

**Purpose:** Add **authenticated realtime** — WebSocket vs SSE choice, rooms, heartbeats, multi-instance scale with **Redis pub/sub**, and how UDS clients consume events without inventing a second UI kit.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`../../research/top-realtime-2026.md`](../../research/top-realtime-2026.md) · [`../../research/top-in-app-notifications-2026.md`](../../research/top-in-app-notifications-2026.md) · [`../../research/top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md) · [`../../research/top-collaborative-crdt-2026.md`](../../research/top-collaborative-crdt-2026.md) · [`../../research/top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`../research/security-server-2026.md`](../research/security-server-2026.md)  
**Guides:** [`sse-notifications-api.md`](./sse-notifications-api.md) · [`auth-server-sessions.md`](./auth-server-sessions.md) · [`cors-cookies-csrf.md`](./cors-cookies-csrf.md) · [`rate-limit-redis.md`](./rate-limit-redis.md) · [`bullmq-workers.md`](./bullmq-workers.md) · [`outbox-pattern.md`](./outbox-pattern.md)  
**UI pair:** [`../../guides/async-states-empty-error.md`](../../guides/async-states-empty-error.md) · [`../../guides/auth-ui-uds.md`](../../guides/auth-ui-uds.md)

**Hard product rule:** Realtime payloads are **JSON domain events**, not HTML fragments or UDS class maps. Client maps `type` → toast/badge/panel.

---

## Goal

| Goal | Non-goal |
|------|----------|
| Clear **WS vs SSE** pick | Building CRDT multiplayer on day one |
| Authz on connect **and** on every subscribe/room | Trusting client-supplied `userId` in messages |
| Heartbeats + clean disconnect | Silent dead connections filling memory |
| Multi-instance fanout via **Redis pub/sub** ⭐ | Sticky sessions only as a permanent architecture |
| Graceful fallback (poll / SSE) | Exactly-once client delivery without event ids |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Job progress, notification badge, “invoice paid” toast | **SSE** ⭐ ([`sse-notifications-api.md`](./sse-notifications-api.md)) |
| Server → client only, HTTP-friendly proxies | **SSE** ⭐ |
| Bidirectional: client typing, presence, collab cursors, game loop | **WebSocket** ⭐ |
| Sub-100ms client→server→client | **WebSocket** / specialist |
| Massive multi-region fanout, little ops appetite | Ably/Pusher/PartyKit-class **or** careful Redis |
| One-shot result | Poll job resource — no socket |

**Do not use:** unauthenticated public sockets; one global room for all tenants; putting authorization only in the SPA.

---

## WS vs SSE (decision table)

| Dimension | SSE | WebSocket |
|-----------|-----|-----------|
| Direction | Server → client | Bidirectional |
| Protocol | HTTP stream | WS upgrade |
| Browser API | `EventSource` (cookies OK; no custom headers) | `WebSocket` |
| Reconnect | Built-in + `Last-Event-ID` | You implement |
| Proxies / HTTP caches | Usually easier | Need WS-aware LB |
| Binary | Awkward | Natural |
| Complexity | Lower ⭐ for notifications | Higher |

**Default for UDS product chrome (toasts, job %):** SSE.  
**Default for product features that need client messages:** WebSocket.

---

## Prerequisites

- Session/cookie auth or short-lived connect ticket ([`auth-server-sessions.md`](./auth-server-sessions.md)).
- Redis if **>1** API instance (pub/sub or stream).
- Hosting that supports long-lived connections (not all serverless WS equally).
- Rate limits on connect + message flood ([`rate-limit-redis.md`](./rate-limit-redis.md)).

---

## Architecture sketch

### Single instance

```text
Browser ──WS──► API process
                  │
         local rooms Map (userId / tenantId / channel)
                  │
         workers publish in-process events
```

### Multi-instance ⭐

```text
Browser ──WS──► API A          Browser ──WS──► API B
                  │                              │
                  └──────── Redis pub/sub ───────┘
                              channels:
                                user:{id}
                                tenant:{id}:jobs
                                room:{roomId}
Worker / outbox ──publish──► Redis ──► all API subscribers ──► local sockets
```

```text
Event envelope:
  { id, type, ts, tenantId, data }
Client dedupes by id when reconnecting
```

---

## Step-by-step

### 1. Auth on connect

| Method | Notes |
|--------|-------|
| **Cookie session on same site** ⭐ | Upgrade request carries cookie; validate session before accept |
| **Short-lived ticket query** `?ticket=` | Issue via authenticated HTTP; single-use-ish, short TTL |
| **`Sec-WebSocket-Protocol` token** | Some clients; document carefully |
| Bearer in first message | Accept TCP first → must **timeout** if auth message missing |

```ts
// sketch — verify before promoting to “live” socket
async function onConnection(raw: WebSocket, req: Request) {
  const session = await getSessionFromRequest(req); // cookie
  if (!session) {
    raw.close(4401, "unauthorized");
    return;
  }
  const socket = bindSocket(raw, {
    userId: session.userId,
    tenantId: session.tenantId,
  });
  // never trust later messages that claim a different userId
}
```

**Always** derive `userId` / `tenantId` from server auth, not from client JSON.

### 2. Rooms & subscriptions

```ts
// sketch
type Room = `user:${string}` | `tenant:${string}:notifications` | `project:${string}`;

function assertCanJoin(ctx: AuthCtx, room: Room) {
  if (room.startsWith("user:")) {
    if (room !== `user:${ctx.userId}`) throw Errors.forbidden();
  }
  if (room.startsWith("tenant:")) {
    const tenantId = room.split(":")[1];
    if (tenantId !== ctx.tenantId) throw Errors.forbidden();
  }
  if (room.startsWith("project:")) {
    // load membership — server truth
  }
}
```

| Rule | Why |
|------|-----|
| Allowlist room patterns | No free-form “subscribe anything” |
| Authz on **join** | IDOR via room names |
| Tenant in every event | Cross-tenant leak defense |
| Cap rooms per socket | Resource abuse |

### 3. Message protocol (JSON)

```ts
// client → server
type ClientMsg =
  | { op: "subscribe"; room: string }
  | { op: "unsubscribe"; room: string }
  | { op: "ping" }
  | { op: "client.event"; type: string; data: unknown }; // only if product needs

// server → client
type ServerMsg =
  | { op: "ready"; connectionId: string }
  | { op: "event"; id: string; type: string; ts: string; data: unknown }
  | { op: "error"; code: string; message: string }
  | { op: "pong" };
```

Prefer **domain event types** (`job.progress`, `notification.created`) matching SSE/outbox vocabulary so UI code is shared.

### 4. Heartbeats

```ts
// sketch
const HEARTBEAT_MS = 30_000;
const DEAD_AFTER_MS = 60_000;

setInterval(() => {
  for (const s of sockets) {
    if (Date.now() - s.lastPong > DEAD_AFTER_MS) {
      s.ws.close(1001, "heartbeat timeout");
      cleanup(s);
      continue;
    }
    s.ws.send(JSON.stringify({ op: "ping" })); // or WS protocol ping frames
  }
}, HEARTBEAT_MS);
```

| Concern | Practice |
|---------|----------|
| Idle LB timeout | Heartbeat **below** idle cutoff |
| App-level ping/pong | Works across stacks |
| Cleanup maps/rooms on close | Prevent leaks |
| Worker publish to dead socket | Catch errors; drop |

### 5. Redis pub/sub scale-out

```ts
// sketch — publisher (worker or any API)
await redis.publish(
  `user:${userId}`,
  JSON.stringify({
    id: eventId,
    type: "job.progress",
    ts: new Date().toISOString(),
    data: { jobId, percent: 40 },
  }),
);

// sketch — each API instance
sub.subscribe(`user:${userId}`); // or pattern subscribe with care
sub.on("message", (channel, payload) => {
  const msg = JSON.parse(payload) as ServerMsg;
  for (const socket of localSocketsIn(channel)) {
    socket.send(JSON.stringify({ op: "event", ...msg }));
  }
});
```

| Pattern | Use |
|---------|-----|
| **Pub/sub** ⭐ | Ephemeral fanout (presence, progress) |
| **Redis Streams** | Need replay / consumer groups |
| **Outbox → worker → publish** | DB commit then realtime ([`outbox-pattern.md`](./outbox-pattern.md)) |

**Do not** assume pub/sub is durable — persist notifications in DB if the user must see them later.

### 6. Horizontal load balancing

| Need | Config |
|------|--------|
| WS upgrade | LB / reverse proxy supports WebSocket |
| Sticky sessions | Optional optimization; **not** a substitute for Redis fanout |
| Idle timeouts | Align proxy, app heartbeat, platform limits |
| TLS | Terminate at edge; secure cookies `Secure` |

### 7. Rate limit & abuse

| Limit | Why |
|-------|-----|
| Connects per IP / user | Connection storms |
| Messages / minute / socket | Flood |
| Payload size max | Memory |
| Max subscriptions | Room spam |

Reuse Redis rate limit patterns: [`rate-limit-redis.md`](./rate-limit-redis.md).

### 8. Hono / Node sketch (shape only)

```ts
// sketch — conceptual; use @hono/node-ws, ws, uWebSockets, etc. as chosen
import { createNodeWebSocket } from "@hono/node-ws";

const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app });

app.get(
  "/ws",
  upgradeWebSocket(async (c) => {
    const session = await requireSession(c);
    return {
      onOpen(_evt, ws) {
        register(ws, session);
      },
      onMessage(evt, ws) {
        handleClientMessage(ws, session, String(evt.data));
      },
      onClose() {
        unregister(ws);
      },
    };
  }),
);
```

Pick **one** WS library stack; don’t dual `socket.io` + raw `ws` for the same product surface without reason.

### 9. Serverless / managed alternatives

| Path | When |
|------|------|
| Long-lived Node (Fly, VM, K8s) | Full control WS ⭐ |
| Cloudflare Durable Objects / PartyKit | Edge rooms |
| Ably / Pusher / Supabase Realtime | Ops offload |
| SSE on serverless | Often easier than WS |

If platform WS is painful and you only need server→client, **fall back to SSE**.

---

## UDS client notes

| Concern | Practice |
|---------|----------|
| **JSON only** | `type` + `data`; no HTML |
| **Map to UDS chrome** | Toast / badge / inline Alert — icon + label + color for status |
| **Loading / empty / error** | Connection lost → banner with retry CTA ([`async-states-empty-error.md`](../../guides/async-states-empty-error.md)) |
| **Auth session** | Same cookie domain; document ticket flow if cross-site |
| **Dedup** | Keep last `event.id` set (bounded) |
| **Fallback** | On WS fail → poll job/notification endpoints or SSE |
| **No dual kits** | Don’t render provider-specific widgets that fight `@uds/react` |

```ts
// sketch — client handler
function onServerEvent(ev: { type: string; data: unknown }) {
  switch (ev.type) {
    case "notification.created":
      // queryClient.invalidateQueries(['notifications'])
      // toast from UDS patterns — not window.alert
      break;
    case "job.progress":
      // update progress region; announce politely for a11y
      break;
    default:
      // ignore unknown types (forward compatible)
  }
}
```

**A11y:** live regions for critical updates; don’t fire a toast storm on reconnect replay — batch or invalidate queries.

---

## Security notes

| Rule | Why |
|------|-----|
| Auth before room join | Cross-tenant subscribe |
| Validate every client message with Zod | Injection / prototype abuse |
| No sensitive payloads over WS you wouldn’t put in HTTP JSON | XSS on client still applies |
| CSRF: cookie WS on cross-site | Prefer same-site; tickets for cross-site |
| Close code / reason non-leaky | Don’t put stack traces in close reasons |
| Authorize **publish** path server-side | Clients don’t broadcast as other users |

---

## Verify

- [ ] Unauthenticated connect is rejected.
- [ ] User A cannot subscribe to `user:{B}` or other tenant rooms.
- [ ] Kill one API instance: clients on other instances still get Redis-published events.
- [ ] Heartbeat drops dead peers; memory stable under connect/disconnect churn.
- [ ] Worker progress appears on UI without full page reload.
- [ ] Reconnect does not double-apply irreversible client actions (dedupe ids).
- [ ] Fallback path documented when WS unavailable.

---

## Related guides

| Guide | Role |
|-------|------|
| [`sse-notifications-api.md`](./sse-notifications-api.md) | Prefer for one-way product chrome |
| [`outbox-pattern.md`](./outbox-pattern.md) | Durable event then publish |
| [`bullmq-workers.md`](./bullmq-workers.md) | Producers of progress events |
| [`auth-server-sessions.md`](./auth-server-sessions.md) | Cookie sessions |
| [`cors-cookies-csrf.md`](./cors-cookies-csrf.md) | Browser cross-origin |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Abuse controls |
| [`../../guides/async-states-empty-error.md`](../../guides/async-states-empty-error.md) | Client connection UX |

---

## Decision block template

```text
Decision: Server→client product updates = SSE; bidirectional feature X = WebSocket
Auth: cookie session (or ticket); rooms allowlisted + server authz
Scale: Redis pub/sub fanout across API instances
Client: JSON events → UDS toast/badge/query invalidation; poll/SSE fallback
Not chosen: unauthenticated sockets, sticky-only multi-node, HTML over the wire
```
