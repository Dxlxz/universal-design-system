# Deploy API on Fly.io

**Purpose:** Deploy a **Node API** (and optional **worker** process group) to **Fly.io** with secrets, health checks, multi-process layout, and zero-secret-in-image discipline.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-containers-k8s-wsl-2026.md`](../../research/top-containers-k8s-wsl-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-cicd-2026.md`](../../research/top-cicd-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md) · [`top-dns-cdn-waf-2026.md`](../../research/top-dns-cdn-waf-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Reproducible `fly deploy` from Dockerfile | Snowball SSH pet servers |
| Secrets via `fly secrets` | Baking `.env` into the image |
| API + worker process groups | Forgetting workers so queues never drain |
| Health checks + rolling deploys | Ignoring region/latency for DB |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Containerized Node API near Postgres/Redis | **Fly** ⭐ (or Railway/Render — pick one host) |
| Pure serverless Next-only | Vercel + separate worker host |
| Heavy regulated VPC | AWS/GCP with org standards |

**Do not use:** `fly ssh` as the only config management story; committing `fly.toml` with secrets.

---

## Prerequisites

- `flyctl` installed and authenticated.
- Working [docker-api-image](./docker-api-image.md).
- Managed Postgres/Redis URLs (Fly Postgres, Neon, Upstash, etc.).
- Domain optional (`fly certs`).

---

## Architecture sketch

```text
fly.io app
  process: web     → Dockerfile CMD node dist/server.js  :3000
  process: worker  → node dist/worker.js
  secrets: DATABASE_URL, REDIS_URL, SENTRY_DSN, ...
  health: GET /healthz
```

```text
CI: build image → fly deploy --remote-only
```

---

## Step-by-step

### 1. `fly launch` / `fly.toml`

```toml
# fly.toml — sketch
app = "your-api"
primary_region = "iad"

[build]
  dockerfile = "Dockerfile"

[env]
  NODE_ENV = "production"
  PORT = "3000"

[http_service]
  internal_port = 3000
  force_https = true
  auto_stop_machines = false
  auto_start_machines = true
  min_machines_running = 1

  [[http_service.checks]]
    interval = "15s"
    timeout = "2s"
    grace_period = "10s"
    method = "GET"
    path = "/healthz"

[processes]
  web = "node dist/server.js"
  worker = "node dist/worker.js"

[[vm]]
  size = "shared-cpu-1x"
  memory = "512mb"
  processes = ["web"]

[[vm]]
  size = "shared-cpu-1x"
  memory = "512mb"
  processes = ["worker"]
```

Tune `auto_stop` carefully if you need always-on workers/SSE.

### 2. Secrets

```bash
fly secrets set \
  DATABASE_URL=... \
  REDIS_URL=... \
  SENTRY_DSN=... \
  STRIPE_SECRET_KEY=... \
  STRIPE_WEBHOOK_SECRET=... \
  CRON_SECRET=...
```

Never `COPY .env` in Docker. List required keys in `.env.example` only.

### 3. Health endpoint

```ts
// sketch
app.get("/healthz", async (c) => {
  // optional: cheap DB ping with timeout
  return c.json({ ok: true });
});
```

Keep **liveness** cheap; use separate readiness if migrations mid-deploy matter.

### 4. Migrations

| Approach | Notes |
|----------|-------|
| Release command | `fly deploy` release_command runs migrate once |
| CI job pre-deploy | Explicit gate |
| Startup migrate | Risk with multiple machines — use lock |

```toml
# sketch
[deploy]
  release_command = "node dist/migrate.js"
```

### 5. Deploy

```bash
fly deploy
fly status
fly logs
fly scale count web=2 worker=1
```

### 6. Webhooks & public URL

- Stripe webhook → `https://your-api.fly.dev/webhooks/stripe` or custom domain.  
- Set secrets to match.  
- See [webhook-receiver](./webhook-receiver.md).

### 7. CI sketch

```yaml
# github actions fragment — sketch
- run: flyctl deploy --remote-only
  env:
    FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN }}
```

Use deploy tokens with least privilege; pin flyctl version.

### 8. Observability

- Ship `SENTRY_RELEASE` = git SHA.  
- OTel endpoint secrets if used.  
- Log drains optional.

### 9. Regions & data

- Put API in the **same region** as primary DB when possible.  
- Cross-region Redis/DB = latency + weird timeouts.

---

## Security notes

| Rule | Why |
|------|-----|
| Secrets only via platform store | Image scrapes |
| Force HTTPS | Webhook/cookie safety |
| Private DB not on public internet | Scanners |
| Least privilege Fly token in CI | Supply chain |
| Don’t expose Bull Board without auth | Queue RCE-adjacent |

---

## Verify

- [ ] `/healthz` green after deploy.
- [ ] Worker process running (`fly status` / logs show jobs).
- [ ] Secrets present (`fly ssh console` env check carefully — prefer app log redaction).
- [ ] Migrations applied once.
- [ ] Webhook signature test against public URL.
- [ ] Rolling deploy doesn’t drop all workers long enough to blow SLOs.

```bash
fly deploy
curl -fsS https://your-api.fly.dev/healthz
fly logs -a your-api
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`docker-api-image.md`](./docker-api-image.md) | Image build |
| [`bullmq-workers.md`](./bullmq-workers.md) | worker process |
| [`sentry-backend.md`](./sentry-backend.md) | release |
| [`backup-restore-drill.md`](./backup-restore-drill.md) | data safety |
| [`preview-env-database.md`](./preview-env-database.md) | PR envs |

---

## Decision block template

```text
Decision: API host = Fly.io; processes web+worker; secrets via fly secrets; healthz checks
Rejected: secrets in image; API-only deploy when jobs exist
```
