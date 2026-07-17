# Reliability & scale (2026 backend research)

**Purpose:** Engineer backends that **stay correct under load and failure** — caching, rate limits, circuit breakers, graceful shutdown, sessions at scale, multi-region, server-side flags, load testing, and SLOs — without premature distributed systems theater.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Patterns and defaults for reliability/scale. Tool inventories live in linked research.

**Companions:**  
[`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) · [`top-feature-flags-2026.md`](../../research/top-feature-flags-2026.md) · [`top-load-balancers-2026.md`](../../research/top-load-balancers-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md) · [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`jobs-events-2026.md`](./jobs-events-2026.md) · [`observability-backend-2026.md`](./observability-backend-2026.md) · [`security-server-2026.md`](./security-server-2026.md)

Sources: Redis cache-aside patterns; token bucket / sliding window; Michael Nygard *Release It!* (circuit breaker, bulkhead); k6 docs; Google SRE workbook (SLI/SLO/error budgets); multi-region data notes 2025–2026.

---

## Reliability ladder (grow in order)

| Stage | Focus | ⭐ Default investment |
|-------|-------|----------------------|
| **1. Correctness** | Timeouts, validation, idempotency | Always |
| **2. Single-region HA** | Multi-instance, health checks, LB | Before “scale theater” |
| **3. Absorb load** | Cache, queues, rate limits | When p95/cost hurt |
| **4. Isolate failure** | Circuit breaker, bulkheads | When dependency flakes |
| **5. Measure** | SLI/SLO, load tests | Before marketing big launches |
| **6. Multi-region** | Active-passive or active-active | When RTO/RPO or latency demand |

**Rule:** Horizontal pods without timeouts and connection pooling is **not** scale — it multiplies connection storms.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Timeout every remote call** | Hung sockets exhaust pools |
| **Cache is disposable** | App must work cold (slower) |
| **Rate-limit expensive & auth paths** | Availability and cost |
| **Fail fast on known-bad deps** | Circuit breaker > infinite wait |
| **Bulkhead critical paths** | One noisy neighbor ≠ total outage |
| **Graceful shutdown** | Drain in-flight; stop taking work |
| **Sessions/stateless by default** | Sticky sessions are debt unless required |
| **Flags evaluated server-side for security/billing** | Client flags are hints |
| **SLO before tool shopping** | Metrics without user pain definition = vanity |
| **Load test critical paths** | First traffic spike should not be production |
| **Error budget drives change freezes / releases** | SRE loop, not slideshow |

---

## Caching: cache-aside, TTL, stampede

Cross-link: tools in [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md).

### Patterns

| Pattern | How | ⭐ When |
|---------|-----|--------|
| **Cache-aside (lazy) ⭐** | App reads cache → miss → DB → set cache | Most app reads |
| **Read-through** | Library/proxy loads on miss | Fewer app shapes |
| **Write-through** | Write cache + DB together | Strict cache freshness needs |
| **Write-behind** | Async persist | Rare; complexity high |
| **TTL-only** | Expire without explicit invalidation | Semi-static data |
| **Invalidate on write** | Delete/update key after mutation | User-visible profile/settings |

### TTL guidance

| Data | ⭐ Starting TTL | Notes |
|------|-----------------|-------|
| Public CMS-ish | Minutes–hours | CDN may sit in front |
| User session / authz snapshot | Minutes | Prefer short + refresh |
| List pages / feeds | 10–60s | Invalidate on write when cheap |
| Feature flag payload | Seconds–minutes | SDK streaming better when available |
| “Never expire” | ❌ | Stale forever = incident class |

**Key design:** `app:env:entity:id:v{n}` — version or hash busts on schema change. No raw PII in keys.

### Cache stampede (thundering herd)

| Technique | Stance |
|-----------|--------|
| **TTL jitter** (±10–20%) | ⭐ Cheap default |
| **Single-flight / request coalescing** | ⭐ Hot keys |
| **Probabilistic early recompute** (XFetch-style) | Strong for hot keys |
| **Lock on miss** (SET NX) | Good; watch deadlocks/timeouts |
| **Warm on write** | When write path knows readers |

**Anti-pattern:** Cache null forever on 404 without short negative TTL → permanent holes *or* hammer DB.

---

## Rate limit — server design

Cross-link: UX/abuse layers in [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md).

### Dimensions (compose)

| Key | Use |
|-----|-----|
| **IP** | Anon abuse (weak alone on NAT) |
| **User id** | Authenticated fairness |
| **Tenant id** | B2B noisy neighbor |
| **API key** | Public API products |
| **Route / action** | Login, search, AI, export stricter |

### Algorithms

| Algorithm | ⭐ | Notes |
|-----------|---|-------|
| **Token bucket** | ⭐ Default UX-friendly bursts | Burst + sustained |
| **Sliding window** | ⭐ Public APIs | Smoother than fixed window |
| **Fixed window** | Simple only | Boundary double-spend |
| **Concurrency limit** | Expensive handlers | Pair with RPS |

### Response contract

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1710000030
```

**Store:** Redis / Upstash ⭐ for multi-instance. In-process Map only for single-instance dev.

**Layers:** Edge/WAF coarse → app precise quotas. Edge is not business entitlements.

---

## Circuit breaker, timeouts, bulkheads

### Timeouts ⭐ (always)

| Call | ⭐ Starting point | Notes |
|------|-------------------|-------|
| In-region HTTP dep | 1–3s connect; 5–15s total | Domain-specific |
| DB query | Statement timeout (e.g. 5–30s) | Plus pool acquire timeout |
| Queue publish | Low seconds | Fail request or degrade |
| Edge → origin | Platform defaults + app | Don’t stack infinite |

**Rule:** Timeout < caller’s patience < upstream’s timeout chain carefully (avoid retry storms).

### Circuit breaker

| State | Behavior |
|-------|----------|
| **Closed** | Normal; count failures |
| **Open** | Fail fast; skip call |
| **Half-open** | Probe few requests |

| Setting | Guidance |
|---------|----------|
| Failure threshold | e.g. 50% of 20 calls or N consecutive |
| Open duration | Seconds–minutes + jitter |
| What counts as failure | 5xx, timeout — **not** 404/400 |

**Use for:** Email provider, search cluster, flaky partner API.  
**Don’t use for:** Your primary DB as a substitute for fixing the DB.

### Bulkheads

| Isolation | Example |
|-----------|---------|
| **Separate connection pools** | Checkout pool ≠ reporting pool |
| **Separate queues / workers** | Password reset ≠ bulk export |
| **Separate thread/async budgets** | Cap concurrent AI calls |
| **Separate deployables** | Only when org/scale needs |

**Goal:** Saturation of “export CSV” does not take down “login.”

### Retry (outbound)

| Do | Don’t |
|----|-------|
| Retry **idempotent** GETs / put-with-key | Blind retry POST charge |
| Exponential backoff + jitter | Immediate stampede retry |
| Cap attempts | Retry into open circuit |
| Budget total time | Retry longer than user timeout |

---

## Graceful shutdown

| Step | Action |
|------|--------|
| 1 | Receive SIGTERM |
| 2 | **Stop accepting** new work (LB / server close) |
| 3 | **Drain** in-flight HTTP (with deadline) |
| 4 | **Pause** queue consumers; finish or requeue current job |
| 5 | Close DB/Redis pools |
| 6 | Exit 0 |

| Concern | ⭐ Practice |
|---------|-------------|
| K8s `terminationGracePeriodSeconds` | > app drain timeout |
| Readiness vs liveness | Fail readiness first so LB drains |
| Jobs | Visibility timeout / nack so another worker can take over |
| Long uploads | Document limits; prefer direct-to-object storage |

**Anti-pattern:** `process.exit(0)` on SIGTERM with open requests.

---

## Horizontal scale & sessions

| Session approach | Scale story | Stance |
|------------------|-------------|--------|
| **JWT / opaque token + server session store (Redis)** | Any instance | ⭐ Common SaaS |
| **Stateless JWT only** | Easy scale; revoke harder | OK with short TTL + blocklist if needed |
| **Sticky sessions to local memory** | Fragile deploys | ❌ Avoid as primary |
| **DB sessions** | Works; heavier | Acceptable small scale |

**Hard rules:**

- Authz checked **server-side** every sensitive action (not “flag in JWT forever”).  
- Prefer **external session/store** if you need instant revoke.  
- WebSockets: sticky or shared pub/sub (Redis) for multi-instance.

### Connection & pool discipline

| Resource | Multi-instance risk | Mitigation |
|----------|---------------------|------------|
| Postgres connections | `instances × pool` > max_connections | PgBouncer / serverless pooler ⭐ |
| Redis | Fewer issues; watch multiplex | Shared clients per process |
| Upstream HTTP | FD exhaustion | Agent keep-alive + caps |

---

## Multi-region (when forced)

| Mode | Data | ⭐ When |
|------|------|--------|
| **Active-passive** | Async/sync replica; failover | Most teams’ first multi-region |
| **Active-active** | Conflict resolution required | Global write latency needs + expertise |
| **Regional silos** | Data residency | Compliance-driven |

| Concern | Guidance |
|---------|----------|
| **RPO/RTO** | Define before topology ([`top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md)) |
| **Session affinity** | Global session store or region-pinned users |
| **Caches** | Per-region; accept brief inconsistency |
| **Jobs** | Single region owns a queue **or** partition by tenant region |
| **IDs** | Prefer UUIDs / snowflakes — no autoincrement wars |
| **Latency** | Read replicas help reads; writes still primary-bound unless active-active |

**Rule:** Don’t multi-region to “look big.” Fix single-region HA, backups, and SLOs first.

---

## Feature flags (server-side)

Cross-link: vendors in [`top-feature-flags-2026.md`](../../research/top-feature-flags-2026.md).

| Rule | Detail |
|------|--------|
| **Server is source of truth ⭐** | Security, pricing, admin capabilities |
| **Client flags** | UX only; never sole authz |
| **Default safe** | Fail closed for risky; open only for cosmetic |
| **Lifecycle** | Create → roll out → **delete** (stale flags = debt) |
| **Bootstrap** | Cache flags with short TTL; don’t block every request on remote if SDK supports streaming/local eval |
| **Kill switch** | Documented owner + dashboard access in incident runbook |

**Entitlements vs flags:** Plan limits often belong in billing/authz tables; flags for progressive delivery. Overlap carefully.

---

## Load testing (k6)

| Tool | Stance |
|------|--------|
| **[k6](https://k6.io) ⭐** | Default scriptable load tests (JS) |
| Artillery | Alternative; avoid dual frameworks |
| Locust | Python shops |
| Cloud provider load tools | When locked to cloud suite |

### What to test

| Priority | Path |
|----------|------|
| **P0** | Auth login, core read APIs, checkout/pay, webhook intake |
| **P1** | Search, list pagination, job enqueue |
| **P2** | Admin bulk, exports |

### Practice

| Do | Don’t |
|----|-------|
| Ramp stages (smoke → load → stress → soak) | Only “max RPS until die” once |
| Thresholds on p95 and error rate | Pass if average looks fine |
| Production-like data shape | 10-row DB |
| Isolate test env + cost caps | Load test prod without approval |
| Watch DB CPU, pool wait, queue lag | Only hit HTTP status |
| Idempotent test users/tokens | Unique constraint storms from bad scripts |

```javascript
// Conceptual k6 thresholds — not a full script
export const options = {
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};
```

---

## SLO / SLI / error budgets

| Term | Meaning |
|------|---------|
| **SLI** | Measured indicator (e.g. % of requests < 300ms, % successful) |
| **SLO** | Target (e.g. 99.9% monthly success) |
| **SLA** | Contractual promise (legal/business) — stricter process |
| **Error budget** | `1 − SLO` — allowed unreliability |

### ⭐ Starter SLIs for SaaS API

| SLI | Example SLO |
|-----|-------------|
| **Availability** | 99.9% non-5xx (exclude client 4xx) |
| **Latency** | 99% of GETs < 300ms; POSTs < 1s (tune) |
| **Correctness proxy** | Job success rate > 99.5%; DLQ age < 10m |
| **Freshness** (if applicable) | Search index lag < 60s |

### Error budget policy (lightweight)

| Budget state | Action |
|--------------|--------|
| Healthy | Ship normally |
| Burning fast | Freeze risky deploys; focus reliability |
| Exhausted | Reliability work > features until recovery |

**Alerting:** Page on **burn rate** / user pain, not raw CPU. See [`observability-backend-2026.md`](./observability-backend-2026.md).

---

## Comparison matrix — resilience controls

| Control | Protects against | Cost | ⭐ Default |
|---------|------------------|------|-----------|
| Timeouts | Hung deps | Low | **Always** |
| Retries + jitter | Blips | Low | Idempotent only |
| Circuit breaker | Cascading failure | Low–Med | Flaky externals |
| Bulkhead | Noisy neighbor | Med | Critical vs bulk |
| Cache-aside | DB read load | Med | Hot reads |
| Rate limit | Abuse / overload | Low–Med | Auth + expensive |
| Queue | Traffic spikes | Med | Async side effects |
| Load test | Unknown capacity | Med | Pre-launch P0 |
| SLO/error budget | Priority fog | Low process | When you have users |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Cache-aside Redis + token-bucket per user/tenant; timeouts+circuit on email/search; k6 on P0; 99.9% API availability SLO |
| **Domain** | Reliability / scale |
| **Why** | Disposable cache, multi-instance safe limits, fail-fast deps, measurable user pain |
| **Rejected** | Sticky in-memory sessions; infinite retries; multi-region active-active day one |
| **Debt risk** | Low–Med (flag lifecycle and pool sizing need owners) |
| **Source** | docs/backend/research/reliability-scale-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Timeout + pool every dependency | Default infinite HTTP client |
| Cache-aside + TTL jitter | Cache as system of record |
| 429 + Retry-After | Silent drop or fake 500 |
| Drain on SIGTERM | Hard kill mid-write |
| Server-side flags for entitlements | Client-only “isAdmin” |
| k6 thresholds on p95 | Load test only happy JSON |
| SLO tied to user journeys | 47 vanity Grafana panels, no SLO |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Horizontal scale without connection pooling plan | Pooler + per-instance caps |
| One Redis for cache + jobs + sessions, no namespaces | Key policy + optional split later |
| Circuit breaker on primary DB masking outage | Fix DB; degrade features explicitly |
| Global synchronized clocks for correctness | Logical versions / UUIDs |
| Multi-region before backups/restore drills | DR tested single-region first |
| “We don’t need SLOs; we have Datadog” | Define SLI → then dashboard |
| Rate limit only in Next middleware, not workers | Protect expensive async paths too |

---

## Related research

| Doc | Use for |
|-----|---------|
| [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) | Redis/Upstash/BullMQ |
| [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) | Edge + UX + captcha |
| [`top-feature-flags-2026.md`](../../research/top-feature-flags-2026.md) | LD/GrowthBook/PostHog/Unleash |
| [`top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md) | RPO/RTO, backups |
| [`top-load-balancers-2026.md`](../../research/top-load-balancers-2026.md) | LB health/drain |
| [`jobs-events-2026.md`](./jobs-events-2026.md) | Async absorb, DLQ |
| [`observability-backend-2026.md`](./observability-backend-2026.md) | RED/USE, alert taxonomy |

---

## References

- Google SRE Book / Workbook (SLOs, error budgets)  
- *Release It!* (Nygard) — stability patterns  
- Redis cache-aside & stampede mitigation literature  
- k6 documentation  
- AWS/GCP reliability pillars (timeouts, multi-AZ)  

**Last research pass:** 2026-07-17
