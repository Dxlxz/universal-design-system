# Redis rate limiting — API abuse controls

**Purpose:** Protect public and authenticated APIs with **Redis-backed rate limits** (token bucket / sliding window), clear `429` responses, and multi-instance safety — without rate-limiting only in memory on one node.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Shared limits across API instances via Redis | Per-process memory limits as the only prod control |
| Sensible keys: IP, user, route, API key | One global limit that blocks the whole product unfairly |
| Standard 429 + `Retry-After` | Silent drop with no client signal |
| Layered limits (edge + app) | Believing app limits replace WAF/CDN entirely |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Login, signup, password reset, search, exports | **Redis rate limit** ⭐ |
| Edge-only static site | CDN rules may suffice |
| Serverless without Redis | Upstash Redis / provider rate limit |

**Do not use:** same Redis DB as BullMQ with aggressive `allkeys-lru` that can evict queue data — separate logical DB/instance when policies conflict.

---

## Prerequisites

- Redis reachable from all API instances (`REDIS_URL` server-only).
- Middleware slot in Hono/Fastify/Next.
- Trust model for client IP (`X-Forwarded-For` only behind **your** proxy).

---

## Architecture sketch

```text
Request → identify subject (ip | userId | apiKey)
       → INCR/PTTL or token-bucket Lua in Redis
       → allow + headers  OR  429 Retry-After
```

```text
Layers:
  CDN/WAF (coarse) → App Redis limits (route-aware) → Captcha on auth abuse
```

---

## Step-by-step

### 1. Choose algorithm

| Algorithm | Use |
|-----------|-----|
| Fixed window | Simple; burst at boundaries |
| Sliding window ⭐ | Smoother; common default |
| Token bucket | Sustained rate + burst |

### 2. Key design

```text
rl:v1:{scope}:{subject}:{window}
rl:v1:login:ip:1.2.3.4:202607171200
rl:v1:search:user:usr_123
rl:v1:export:org:org_456
```

Include version prefix to invalidate old schemes.

### 3. Sliding window sketch (INCR + EXPIRE)

```ts
// sketch — approximate sliding / fixed hybrid
async function rateLimit(opts: {
  redis: Redis;
  key: string;
  limit: number;
  windowSec: number;
}): Promise<{ ok: boolean; remaining: number; resetSec: number }> {
  const n = await opts.redis.incr(opts.key);
  if (n === 1) await opts.redis.expire(opts.key, opts.windowSec);
  const ttl = await opts.redis.ttl(opts.key);
  const remaining = Math.max(0, opts.limit - n);
  return { ok: n <= opts.limit, remaining, resetSec: ttl > 0 ? ttl : opts.windowSec };
}
```

Prefer a **Lua script** or battle-tested library (`rate-limiter-flexible`, `@upstash/ratelimit`) for atomicity.

### 4. Middleware

```ts
// sketch
app.use("/auth/login", async (c, next) => {
  const ip = getClientIp(c); // from trusted proxy
  const r = await rateLimit({
    redis,
    key: `rl:v1:login:ip:${ip}`,
    limit: 10,
    windowSec: 60,
  });
  c.header("X-RateLimit-Limit", "10");
  c.header("X-RateLimit-Remaining", String(r.remaining));
  if (!r.ok) {
    c.header("Retry-After", String(r.resetSec));
    return c.json({ error: "rate_limited" }, 429);
  }
  return next();
});
```

### 5. Suggested budgets (starting points)

| Route | Subject | Budget |
|-------|---------|--------|
| Login / reset | IP | 5–10 / 15m |
| Signup | IP | 5 / h |
| Search | user | 60 / m |
| Authenticated API default | user | 120 / m |
| Admin export create | org | 5 / h |
| Webhook inbound | IP + signature fail | tighter on failures |

Tune with metrics; don’t cargo-cult forever.

### 6. Client IP trust

```ts
// only if proxy strips/overwrites X-Forwarded-For correctly
const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? c.env.ip;
```

Misconfigured trust → clients spoof limits onto others or bypass.

### 7. Auth-sensitive UX

- Generic error messages where enumeration matters.  
- Optional CAPTCHA after N failures ([abuse research](../../research/top-rate-limiting-abuse-2026.md)).  
- Don’t rate-limit health checks.

### 8. Observability

- Metric: `rate_limit_exceeded{route}`.  
- Alert on spikes (attack) or on 100% of legitimate users blocked (misconfig).

---

## Security notes

| Rule | Why |
|------|-----|
| Redis AUTH + network policy | Limit store takeover |
| Separate cache eviction from limit keys when possible | Accidental allow flood |
| Stricter limits on auth routes | Credential stuffing |
| API keys as subjects | One noisy integration |
| Admin bypass only via explicit secure config | Foot-gun |

---

## Verify

- [ ] Two API instances share the same counter (not 2× limit).
- [ ] 429 includes `Retry-After`.
- [ ] Spoofed `X-Forwarded-For` ineffective without proxy trust.
- [ ] Login stuffing hits limit in staging load test.
- [ ] Health/readiness not blocked.
- [ ] Redis down behavior documented (fail open vs closed — pick consciously; auth often **fail closed**).

```bash
# burst test sketch
for i in $(seq 1 30); do curl -s -o /dev/null -w "%{http_code}\n" -X POST https://localhost/auth/login; done
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`webhook-receiver.md`](./webhook-receiver.md) | Inbound abuse |
| [`admin-export-job.md`](./admin-export-job.md) | Expensive routes |
| [`search-postgres-fts.md`](./search-postgres-fts.md) | Search CPU |
| [`bullmq-workers.md`](./bullmq-workers.md) | Don’t share volatile cache Redis blindly |

---

## Decision block template

```text
Decision: App rate limits = Redis sliding/token bucket; layered with edge; auth routes strict
Rejected: in-memory-only multi-instance limits; unbounded public auth endpoints
Redis down: fail closed on auth, documented elsewhere
```
