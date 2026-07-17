# Health and readiness

**Purpose:** Expose **liveness** and **readiness** probes that orchestration can trust — without turning `/health` into a heavyweight dependency graph nightmare.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-containers-k8s-wsl-2026.md`](../../research/top-containers-k8s-wsl-2026.md) · [`top-load-balancers-2026.md`](../../research/top-load-balancers-2026.md) · [`top-status-incidents-2026.md`](../../research/top-status-incidents-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`hono-api-starter.md`](./hono-api-starter.md) · [`fastify-api-starter.md`](./fastify-api-starter.md) · [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Cheap **liveness** (“process up”) | Full product status page on every probe |
| Honest **readiness** (“can serve traffic”) | 200 forever while DB is down |
| Stable JSON for humans + K8s | Auth-gated probes that break kubelets |
| Fail closed on critical deps | Cascading health checks that DDoS Redis |

---

## Concepts

| Probe | Question | Fail means |
|-------|----------|------------|
| **Liveness** `/healthz` | Is the process alive / event loop OK? | Restart container |
| **Readiness** `/readyz` | Can this instance take traffic? | Remove from LB |
| **Startup** (optional) | Has boot finished (migrations, warm-up)? | Wait before liveness |

**Rule:** Liveness must not fail just because Postgres is briefly slow — that causes **restart storms**. Readiness *should* fail when the instance cannot serve correctly.

---

## Hard rules

1. **No auth** on probe routes (or network-restrict them).
2. **No external recursive checks** (don’t call other services’ public health in a loop without timeout).
3. **Timeouts** on every dependency check (e.g. 300–1000ms).
4. **Don’t run migrations** inside readiness.
5. **Don’t expose secrets** or full config dumps on health endpoints.

---

## Step-by-step

### 1. Response shapes

```ts
// Liveness
{ "status": "ok" }

// Readiness OK
{
  "status": "ready",
  "checks": {
    "db": { "status": "up", "latencyMs": 3 },
    "redis": { "status": "up", "latencyMs": 1 }
  }
}

// Readiness fail
{
  "status": "not_ready",
  "checks": {
    "db": { "status": "down", "error": "timeout" },
    "redis": { "status": "up", "latencyMs": 1 }
  }
}
```

HTTP: **200** ready / live; **503** not ready (and optionally degraded policies).

### 2. Check helpers

```ts
// lib/health.ts
export type CheckResult =
  | { status: "up"; latencyMs: number }
  | { status: "down"; error: string; latencyMs?: number }
  | { status: "skipped" };

export async function withTimeout<T>(
  p: Promise<T>,
  ms: number,
  label: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      p,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timeout after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function checkDb(ping: () => Promise<void>): Promise<CheckResult> {
  const start = performance.now();
  try {
    await withTimeout(ping(), 500, "db");
    return { status: "up", latencyMs: Math.round(performance.now() - start) };
  } catch (e) {
    return {
      status: "down",
      error: e instanceof Error ? e.message : "db down",
      latencyMs: Math.round(performance.now() - start),
    };
  }
}
```

### 3. Hono routes

```ts
// routes/health.ts
import { Hono } from "hono";
import { checkDb, type CheckResult } from "../lib/health.js";
import type { Db } from "../db/client.js";
import { sql } from "drizzle-orm";

export function healthRoutes(deps: { db?: Db; redisPing?: () => Promise<void> }) {
  return new Hono()
    .get("/healthz", (c) => c.json({ status: "ok" }))
    .get("/readyz", async (c) => {
      const checks: Record<string, CheckResult> = {};

      if (deps.db) {
        checks.db = await checkDb(async () => {
          await deps.db!.execute(sql`select 1`);
        });
      } else {
        checks.db = { status: "skipped" };
      }

      if (deps.redisPing) {
        const start = performance.now();
        try {
          await withTimeout(deps.redisPing(), 300, "redis");
          checks.redis = { status: "up", latencyMs: Math.round(performance.now() - start) };
        } catch (e) {
          checks.redis = {
            status: "down",
            error: e instanceof Error ? e.message : "redis down",
          };
        }
      }

      const criticalDown = ["db"].some((k) => checks[k]?.status === "down");
      // Optional: redis down might be "degraded" not hard fail depending on product
      const status = criticalDown ? "not_ready" : "ready";
      return c.json({ status, checks }, criticalDown ? 503 : 200);
    });
}

// re-export withTimeout if needed
import { withTimeout } from "../lib/health.js";
```

### 4. Fastify routes

```ts
app.get("/healthz", async () => ({ status: "ok" }));

app.get("/readyz", async (_req, reply) => {
  const checks = {
    db: await checkDb(async () => {
      await app.db.execute(sql`select 1`);
    }),
  };
  const ready = checks.db.status === "up";
  return reply.code(ready ? 200 : 503).send({
    status: ready ? "ready" : "not_ready",
    checks,
  });
});
```

### 5. Kubernetes sketch

```yaml
livenessProbe:
  httpGet:
    path: /healthz
    port: 8787
  initialDelaySeconds: 5
  periodSeconds: 10
  failureThreshold: 3

readinessProbe:
  httpGet:
    path: /readyz
    port: 8787
  initialDelaySeconds: 5
  periodSeconds: 5
  failureThreshold: 2

# optional
startupProbe:
  httpGet:
    path: /healthz
    port: 8787
  failureThreshold: 30
  periodSeconds: 2
```

### 6. What belongs in readiness?

| Dependency | In `/readyz`? | Notes |
|------------|---------------|-------|
| **Postgres** (primary OLTP) | **Yes** ⭐ | Critical |
| **Redis** (cache only) | Optional | Prefer degraded mode over 503 if cache is optional |
| **Redis** (session store) | **Yes** | Sessions required |
| **S3 / email** | No | Would flap; monitor separately |
| **Downstream microservices** | Rarely | Causes cascading outages |
| **Disk full** | Maybe | Host metrics often better |

### 7. Deep checks (admin only)

Optional `GET /internal/health/deep` behind network policy / admin auth for operators — **not** for kube probes.

---

## Verify checklist

- [ ] `/healthz` returns 200 when process is up even if DB is stopped
- [ ] `/readyz` returns **503** when primary DB is unreachable
- [ ] Each check has a **timeout**
- [ ] Probes are unauthenticated (or IP-restricted)
- [ ] No PII/secrets in JSON
- [ ] Load balancer uses **readiness**, restart policy uses **liveness**
- [ ] Local smoke: `curl -i localhost:$PORT/healthz` and `/readyz`

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Info leak** | Don’t list versions of every package on public health |
| **Amplification** | Keep checks local; no SSRF-style “ping this URL” params |
| **Auth** | Public probes OK; deep diagnostics private |
| **Rate** | Probes are frequent — keep them cheap |

---

## Related

- Observability: [`top-observability-2026.md`](../../research/top-observability-2026.md)
- Errors: [`error-handling-api.md`](./error-handling-api.md)
- Compose local: [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md)
