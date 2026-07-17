# SSE notifications API — server-sent events for live updates

**Purpose:** Push **job progress, notifications, and live badges** to the browser with **Server-Sent Events (SSE)** — simpler than WebSockets when the server→client stream is enough.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-realtime-2026.md`](../../research/top-realtime-2026.md) · [`top-in-app-notifications-2026.md`](../../research/top-in-app-notifications-2026.md) · [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Authenticated SSE stream per user/session | Full chat protocol on SSE day one |
| Events for jobs + notification badges | Replacing all polling without authz |
| Works behind common HTTP proxies | Exactly-once client delivery without ids |
| Graceful fallback to poll | CRDT multiplayer ([research](../../research/top-collaborative-crdt-2026.md)) |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Export progress, “invoice paid” toast feed | **SSE** ⭐ |
| True bidirectional / sub-100ms games | WebSocket / specialist |
| Multi-region massive fanout | Ably/Pusher-class or careful Redis pub/sub |
| One-shot result | Poll job endpoint |

**Do not use:** unauthenticated public SSE that leaks other users’ events; buffering entire histories in the stream without a DB.

---

## Prerequisites

- HTTP framework that supports streaming responses.
- Auth that works on EventSource (cookie session ⭐ or ticket query token).
- Optional Redis pub/sub when multiple API instances.
- Hosting that doesn’t buffer SSE forever incorrectly (disable proxy buffering).

---

## Architecture sketch

```text
Worker finishes job → publish(userId, event)
                         │
         Redis pub/sub or in-process emitter
                         │
                         ▼
              GET /api/notifications/stream  (SSE)
                         │
                         ▼
              Browser EventSource → update UDS UI
```

```text
Event payload:
  id, type, data, created_at
Client Last-Event-ID → resume where possible
```

---

## Step-by-step

### 1. SSE response headers

```ts
// sketch — Hono / Fetch Response
const stream = new ReadableStream({
  start(controller) {
    const enc = new TextEncoder();
    const send = (event: string, data: unknown, id?: string) => {
      let chunk = "";
      if (id) chunk += `id: ${id}\n`;
      chunk += `event: ${event}\n`;
      chunk += `data: ${JSON.stringify(data)}\n\n`;
      controller.enqueue(enc.encode(chunk));
    };

    send("ready", { ok: true });
    const unsub = bus.subscribe(userId, (msg) => {
      send(msg.type, msg.data, msg.id);
    });

    const heartbeat = setInterval(() => {
      controller.enqueue(enc.encode(`: ping\n\n`));
    }, 15_000);

    // on abort: clearInterval + unsub + controller.close()
  },
});

return new Response(stream, {
  headers: {
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache, no-transform",
    connection: "keep-alive",
    "x-accel-buffering": "no", // nginx
  },
});
```

### 2. Authentication

| Method | Notes |
|--------|-------|
| Cookie session ⭐ | EventSource sends cookies same-site |
| Short-lived stream token in query | If cookie not available; **single-use-ish**, expiring |
| Authorization header | **Not** supported by native EventSource — need fetch-stream polyfill |

Always bind the stream to `userId` from server auth, not a client-supplied id.

### 3. Event types

```ts
type SseEvent =
  | { type: "notification.created"; data: { id: string; title: string } }
  | { type: "job.progress"; data: { jobId: string; pct: number } }
  | { type: "job.finished"; data: { jobId: string; status: "ready" | "failed" } };
```

Persist notifications in DB; SSE is delivery, not storage.

### 4. Multi-instance bus

```ts
// sketch — Redis
await redis.publish(`user:${userId}`, JSON.stringify(msg));
// each API instance subscribes and forwards to local SSE connections
```

In-process `EventEmitter` only works with one node.

### 5. Client sketch

```ts
const es = new EventSource("/api/notifications/stream", { withCredentials: true });
es.addEventListener("job.progress", (ev) => {
  const data = JSON.parse(ev.data);
  // update UDS progress UI
});
es.onerror = () => {
  // browser auto-reconnects; optional backoff UI
};
```

Use `Last-Event-ID` + server buffer/DB replay for missed notifications when needed.

### 6. Notification read model

```text
notifications
  id, user_id, title, body, read_at, created_at, kind
```

- List API for inbox.  
- SSE for live push.  
- Mark read mutations separate.

### 7. Hosting caveats

| Platform | Note |
|----------|------|
| nginx | `proxy_buffering off` / `X-Accel-Buffering: no` |
| Serverless | Short timeouts — prefer long-lived Node on Fly/VPS for SSE |
| CDN | Often bad for SSE; hit origin |

### 8. Fallback

If SSE fails: poll `GET /notifications?since=` every N seconds. Product must still work.

---

## Security notes

| Rule | Why |
|------|-----|
| Authn required | Cross-user event leak |
| Tenant/user filter on publish | Wrong channel |
| No sensitive secrets in event data | XSS / shared screen |
| Rate-limit connections per user | Resource exhaustion |
| CORS + credentials deliberate | CSRF-ish issues |

---

## Verify

- [ ] Only the owning user receives events.
- [ ] Heartbeat keeps intermediaries from closing idle connections.
- [ ] Worker publish reaches browser on multi-instance setup (if applicable).
- [ ] Reconnect recovers (Last-Event-ID or inbox poll).
- [ ] UI has non-live fallback.
- [ ] Job finished events match [admin-export-job](./admin-export-job.md) states.

```bash
curl -N -H "cookie: session=..." https://localhost:3000/api/notifications/stream
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`admin-export-job.md`](./admin-export-job.md) | Progress events |
| [`bullmq-workers.md`](./bullmq-workers.md) | Publishers |
| [`file-processing-worker.md`](./file-processing-worker.md) | Media progress |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Connection abuse |

---

## Decision block template

```text
Decision: Live server→client updates = SSE + auth cookie; Redis bus if multi-instance
Rejected: unauthenticated streams; WebSocket for one-way job toasts by default
Fallback: HTTP poll
```
