# Inbound email · SMS · push — server path, queues, UDS notify UI

**Purpose:** Handle **inbound** email provider webhooks, **SMS** (Twilio), and **push** (FCM / APNs) on a **server-owned** path: verify → ACK fast → queue → durable notification records → UDS UI (toast / inbox / badge) via poll or SSE.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-email-notifications-2026.md`](../../research/top-email-notifications-2026.md) · [`top-in-app-notifications-2026.md`](../../research/top-in-app-notifications-2026.md) · [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · [`top-realtime-2026.md`](../../research/top-realtime-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md)  
**Cousins:** [`webhook-receiver.md`](./webhook-receiver.md) · [`email-queue.md`](./email-queue.md) · [`sse-notifications-api.md`](./sse-notifications-api.md) · [`bullmq-workers.md`](./bullmq-workers.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One **inbound** pattern for email/SMS/push providers | Provider SDKs called from the browser with secrets |
| Fast webhook ACK + async processing | 30s synchronous side effects in the webhook handler |
| Durable in-app notification + optional fan-out | Silent drops with no user-visible status when product cares |
| UDS presentation of notify state | Second toast/inbox kit or emoji-as-status |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Resend/SES bounce & complaint webhooks | This inbound path ⭐ |
| Twilio inbound SMS / status callbacks | This path ⭐ |
| FCM/APNs **delivery** receipts / token invalidation | This path ⭐ |
| **Outbound** magic-link email | [`email-queue.md`](./email-queue.md) (different direction) |
| In-app only (no email/SMS) | Notification table + SSE; skip providers |

**Do not use:** client-held Twilio/FCM admin keys; treating inbound SMS as authenticated user identity without verification rules.

---

## Prerequisites

- Provider secrets server-only (`TWILIO_AUTH_TOKEN`, FCM service account, APNs key, email webhook signing secret).
- Public HTTPS endpoints (or tunnel in dev).
- Idempotency store for provider event ids ([`idempotency-store.md`](./idempotency-store.md) / unique event table).
- Queue + worker for non-trivial work.
- `notifications` (or equivalent) table for in-app inbox.
- Optional SSE stream ([`sse-notifications-api.md`](./sse-notifications-api.md)).

---

## Architecture sketch

```text
Email provider / Twilio / FCM/APNs
        │
        ▼
 POST /webhooks/{provider}     ← verify signature / Twilio validate
        │
        ├─ insert provider_events (unique event id)  → 409/200 if duplicate
        ├─ enqueue process job
        └─ return 200 quickly
                │
                ▼
         Worker: map → domain action
                │
                ├─ update bounce suppress list
                ├─ attach SMS to support thread / command parser
                ├─ invalidate dead push tokens
                └─ INSERT notifications row (user/tenant)
                        │
                        ▼
              SSE / poll  →  UDS toast, bell badge, inbox list
```

```text
Outbound (you → user):  email-queue / SMS send job / push send job
Inbound  (provider → you): this guide
Never mix secrets or routes carelessly — different auth and idempotency keys.
```

---

## Channel matrix

| Channel | Inbound examples | Primary verify | Typical domain action |
|---------|------------------|----------------|------------------------|
| **Email** | Bounce, complaint, delivered, inbound parse (Receive) | Provider signature / SNS confirm | Suppress list; support ticket; open relay only if product is email client |
| **SMS** | Inbound body, delivery status | Twilio request validation | STOP handling; 2FA not via raw SMS as sole factor without care; support reply |
| **Push** | Token errors, (limited) receipts | Google/Apple auth to **your** backend when **sending**; inbound is often **your** device registry + provider error callbacks | Remove invalid tokens; quiet hours prefs |

**Outbound push/SMS** still: enqueue job → provider API → store message id → status webhook → update delivery state.

---

## Step-by-step

### 1. Shared webhook skeleton

Reuse [`webhook-receiver.md`](./webhook-receiver.md):

1. Raw body when HMAC requires it.  
2. Verify signature / Twilio `validateRequest`.  
3. Upsert **provider event id** (unique).  
4. Enqueue job.  
5. Return **2xx** fast.

```ts
// sketch — Twilio status or inbound
app.post("/webhooks/twilio/sms", async (c) => {
  const params = await c.req.parseBody(); // or urlencoded
  if (!twilioValidate(c.req.raw, params)) return c.text("forbidden", 403);

  const eventId = String(params.MessageSid);
  const inserted = await tryInsertProviderEvent("twilio", eventId, params);
  if (!inserted) return c.text("ok", 200); // already processed / in flight

  await smsInboundQueue.add(
    "inbound",
    { eventId, from: params.From, to: params.To, body: params.Body },
    { jobId: `twilio:${eventId}` },
  );
  return c.text("ok", 200);
});
```

### 2. Email inbound / events

| Event | Action |
|-------|--------|
| `bounced` / `complained` | Add to suppress list; never email again until cleared |
| `delivered` / `opened` | Optional metrics; don’t block product on opens |
| Inbound email (Receive/MX) | Parse → ticket / command; antivirus/size limits |

```ts
// sketch — bounce worker
async function onEmailEvent(job: { type: string; email: string; eventId: string }) {
  if (job.type === "bounced" || job.type === "complained") {
    await db.suppress.upsert({
      where: { email: job.email },
      create: { email: job.email, reason: job.type, source: "provider" },
      update: { reason: job.type, updatedAt: new Date() },
    });
  }
}
```

Pair outbound sends with suppress checks ([`email-queue.md`](./email-queue.md)).

### 3. SMS worker

```ts
type SmsInbound = {
  eventId: string;
  from: string;
  to: string;
  body: string;
};

async function processSmsInbound(msg: SmsInbound) {
  const normalized = msg.body.trim().toUpperCase();
  if (normalized === "STOP" || normalized === "UNSUBSCRIBE") {
    await optOutPhone(msg.from);
    // optional: send confirmation via outbound SMS job (TCPA/compliance rules)
    return;
  }

  const user = await findUserByPhone(msg.from);
  await db.notifications.create({
    data: {
      userId: user?.id,
      tenantId: user?.tenantId,
      channel: "sms_inbound",
      title: "SMS received",
      body: clip(msg.body, 500),
      data: { from: msg.from, eventId: msg.eventId },
    },
  });
  await publishUserEvent(user?.id, { type: "notification.created" });
}
```

**Compliance:** opt-out must work; store consent; don’t use SMS for secrets in logs.

### 4. Push tokens & send path

**Registration (authenticated API):**

```ts
// sketch
app.post("/api/devices/push-token", async (c) => {
  const user = requireUser(c);
  const { token, platform } = bodySchema.parse(await c.req.json());
  await db.pushToken.upsert({
    where: { token },
    create: { token, platform, userId: user.id },
    update: { userId: user.id, lastSeenAt: new Date() },
  });
  return c.json({ ok: true });
});
```

**Send (worker only):**

```ts
async function sendPush(job: {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, string>;
  idempotencyKey: string;
}) {
  if (await alreadySent(job.idempotencyKey)) return;
  const tokens = await db.pushToken.findMany({ where: { userId: job.userId } });
  for (const t of tokens) {
    try {
      await fcmSend(t.token, job); // or APNs
    } catch (e) {
      if (isInvalidToken(e)) await db.pushToken.delete({ where: { token: t.token } });
      else throw e;
    }
  }
  await markSent(job.idempotencyKey);
}
```

Never put session secrets in push `data` payload; deep links only.

### 5. Notification record (in-app SSOT for UI)

```sql
CREATE TABLE notifications (
  id          UUID PRIMARY KEY,
  tenant_id   UUID,
  user_id     UUID NOT NULL,
  channel     TEXT NOT NULL,          -- email_event | sms_inbound | push | system
  title       TEXT NOT NULL,
  body        TEXT,
  data        JSONB NOT NULL DEFAULT '{}',
  read_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX notifications_user_created ON notifications (user_id, created_at DESC);
```

### 6. Realtime to UDS UI

| Mechanism | Use |
|-----------|-----|
| **SSE** ⭐ | Badge + live inbox ([sse-notifications-api](./sse-notifications-api.md)) |
| Short poll | Fallback when SSE blocked |
| WebSocket | Only if you already need bidirectional ([websocket-server](./websocket-server.md)) |

**JSON event example (server → client):**

```json
{
  "type": "notification.created",
  "id": "…",
  "title": "Export ready",
  "createdAt": "2026-07-17T12:00:00.000Z"
}
```

Client: TanStack Query invalidate + toast via **one** UDS/Sonner path — no dual kits.

### 7. UDS notify UI contract

| UI surface | Rules |
|------------|-------|
| Toast | Short, dismissible; not the only record of important events |
| Bell / badge | Unread count from API; **not** color alone for status |
| Inbox list | Empty + loading + error; mark read; deep link in `data` |
| Preference center | Email/SMS/push toggles — **server-enforced** on send path |
| Status | Icon + label + color for delivery states (`success` / `warning` / `danger`) |

**Banned:** emoji-only status; “Something went wrong” without next action; UI-only “permissions” for who can send org blasts.

---

## Outbound vs inbound checklist

| Direction | Email | SMS | Push |
|-----------|-------|-----|------|
| **Out** | Queue + Resend/SES + suppress | Queue + Twilio send + opt-out | Queue + FCM/APNs + token cleanup |
| **In** | Bounce/complaint/inbound parse | Inbound body + status callbacks | Invalid token / provider errors |
| **Idempotency key** | Provider event id | MessageSid | Provider message id / your job id |

---

## Failure modes checklist

| Failure | Mitigation |
|---------|------------|
| Webhook retries | Unique event id + fast 200 |
| Worker crash after side effect | Idempotent handlers |
| Invalid push tokens | Delete on permanent errors |
| User unsubscribed | Suppress before every send |
| SSE down | Poll fallback; data still in DB |
| Provider outage | Queue backlog; surface degraded status in admin |

---

## Security notes

| Rule | Why |
|------|-----|
| Verify every webhook | Spoofed bounces/SMS = account harm |
| Rate-limit inbound SMS commands | Abuse / cost bombs |
| Don’t trust `From` SMS as login alone | SIM swap / spoofing |
| PII minimization in notification `body` | Inbox screenshots, logs |
| Tenant isolation on list endpoints | Cross-user leak |
| Secrets only on server | FCM JSON key, APNs `.p8`, Twilio token |

---

## Verify

- [ ] Inbound routes verify signatures / Twilio validation.
- [ ] Provider event ids de-dupe; handlers idempotent.
- [ ] Bounces update suppress list; outbound respects it.
- [ ] STOP SMS opts out; re-opt-in path documented if legal.
- [ ] Push tokens registered only for authenticated user; invalid tokens removed.
- [ ] In-app notifications have empty/loading/error UI.
- [ ] SSE or poll updates badge without dual toast libraries.
- [ ] No provider secrets in client bundles.

```bash
# manual drills
# 1) Stripe-like: replay same webhook twice → one domain effect
# 2) Twilio: invalid signature → 403
# 3) FCM: send to dead token → token row deleted
# 4) UI: create notification → badge increments via SSE/poll
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`webhook-receiver.md`](./webhook-receiver.md) | Verify + ACK pattern |
| [`email-queue.md`](./email-queue.md) | Outbound transactional email |
| [`sse-notifications-api.md`](./sse-notifications-api.md) | Live UI transport |
| [`websocket-server.md`](./websocket-server.md) | Bidirectional alternative |
| [`rate-limit-redis.md`](./rate-limit-redis.md) | Abuse on inbound endpoints |
| [`audit-log-write-path.md`](./audit-log-write-path.md) | Sensitive notify admin actions |

---

## Decision block template

```text
Decision: Inbound email/SMS/push = verified webhook → idempotent event → queue → notifications row → SSE/poll to UDS UI
Rejected: browser provider secrets; sync heavy work in webhook; emoji-only status; dual toast kits
Outbound email/SMS/push remain queue jobs with suppress/opt-out checks
```
