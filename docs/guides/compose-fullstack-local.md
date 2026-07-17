# Docker Compose local full stack (app + Postgres + Redis)

**Purpose:** Run a **local** full stack — app, **Postgres**, **Redis** — with Docker Compose, sane **env files**, and a **WSL** note for Windows, paired with the longer container guide.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-containers-k8s-wsl-2026.md`](../research/top-containers-k8s-wsl-2026.md) · [`top-databases-orms-2026.md`](../research/top-databases-orms-2026.md) · [`top-caching-queues-2026.md`](../research/top-caching-queues-2026.md) · [`top-secrets-config-2026.md`](../research/top-secrets-config-2026.md) · [`top-app-env-config-2026.md`](../research/top-app-env-config-2026.md) · [`top-hosting-2026.md`](../research/top-hosting-2026.md)  
**Pair with:** [`docker-kubernetes-wsl.md`](./docker-kubernetes-wsl.md) (WSL install, Desktop integration, K8s when you actually need it)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One-command local dependencies (DB + Redis) | Production-grade K8s on a laptop |
| Env files that don’t commit secrets | Copy-pasting prod keys into Compose |
| Same Postgres major as prod when possible | Redis as system of record |
| Clear Windows/WSL file placement | Editing `node_modules` over `/mnt/c` |

---

## When to use

| Situation | Approach |
|-----------|----------|
| Feature work needs Postgres + Redis | **Compose** ⭐ for `db` + `redis`; app often on host for hot reload |
| Onboarding a new dev | Documented `compose up` + `.env.example` |
| Integration tests in CI | Compose service or service containers |
| Single Next app on Vercel + neon | Compose still useful for Redis/MinIO locally; don’t force K8s |

**Do not use:** full production Swarm/K8s manifests as the only local story; or putting the database **only** in a flaky cloud free tier with no local fallback.

---

## Prerequisites

- Docker Engine or Docker Desktop (Windows: **WSL2 backend** — [guide A/B](./docker-kubernetes-wsl.md)).
- On Windows: project under **Linux home** in WSL (`~/code/...`), not only `C:\...` via `/mnt/c`.
- `docker compose version` works inside the environment you’ll develop in.
- App stack chosen (Next/Vite + UDS) — [`greenfield-app.md`](./greenfield-app.md).
- Optional: Stripe/Resend test keys in local env (never commit).

---

## Architecture sketch

```text
┌─────────────────────────────────────────────────────────┐
│  Dev machine (prefer WSL2 Ubuntu on Windows)            │
│                                                         │
│   Option A (common):                                    │
│     pnpm dev  ──────────────► localhost:3000            │
│        │                                                │
│        │ DATABASE_URL / REDIS_URL                       │
│        ▼                                                │
│   docker compose:  postgres:16    redis:7               │
│                    :5432          :6379                 │
│                                                         │
│   Option B: also containerize `web` for parity          │
│     web build + bind mount — slower DX, closer prod     │
└─────────────────────────────────────────────────────────┘
```

```text
Redis roles (don’t confuse):
  cache / rate-limit / session  → disposable-ish
  BullMQ jobs                   → needs persistence + redo policy
Postgres:
  system of record              → volume required
```

---

## Step-by-step

### 1. WSL note (Windows)

| Do | Don’t |
|----|-------|
| Clone repo in `~/code/your-app` inside WSL | Keep heavy Node projects only on `C:\` and develop via `/mnt/c` |
| Docker Desktop → WSL integration on | Mix random distros without integration |
| Windows Terminal → Ubuntu profile | Assume `localhost` from wrong network namespace without checking |
| Cap Docker memory/CPU | Let Desktop OOM the machine |

Full checklist: [`docker-kubernetes-wsl.md`](./docker-kubernetes-wsl.md) Guide A–B.  
Research summary: [`top-containers-k8s-wsl-2026.md`](../research/top-containers-k8s-wsl-2026.md).

### 2. Compose file (sketch)

```yaml
# docker-compose.yml — local only; not production hardened
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    ports:
      - "5432:5432"
    volumes:
      - uds_pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app"]
      interval: 5s
      timeout: 5s
      retries: 10

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - uds_redis_data:/data
    command: ["redis-server", "--appendonly", "yes"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10

  # Optional: MinIO for presigned upload local parity
  # minio:
  #   image: minio/minio
  #   command: server /data --console-address ":9001"
  #   ports: ["9000:9000", "9001:9001"]
  #   environment:
  #     MINIO_ROOT_USER: minio
  #     MINIO_ROOT_PASSWORD: minio-minio
  #   volumes: [uds_minio:/data]

  # Optional: run the app in Compose (Option B)
  # web:
  #   build: .
  #   ports: ["3000:3000"]
  #   env_file: [.env.local]
  #   environment:
  #     DATABASE_URL: postgres://app:app@db:5432/app
  #     REDIS_URL: redis://redis:6379
  #   depends_on:
  #     db: { condition: service_healthy }
  #     redis: { condition: service_healthy }

volumes:
  uds_pg_data:
  uds_redis_data:
  # uds_minio:
```

**Host vs container hostnames:**

| App runs | `DATABASE_URL` host | `REDIS_URL` host |
|----------|---------------------|------------------|
| On host (`pnpm dev`) | `localhost` | `localhost` |
| In Compose `web` service | `db` | `redis` |

### 3. Env files

```text
.env.example          # committed: keys, no secrets
.env.local            # gitignored: real local values
.env.docker           # optional: values when app is in Compose
```

**`.env.example` sketch:**

```bash
# App
NODE_ENV=development
# NEXT_PUBLIC_APP_URL=http://localhost:3000

# Database (host-run app)
DATABASE_URL=postgres://app:app@localhost:5432/app

# Redis
REDIS_URL=redis://localhost:6379

# Auth (placeholders)
# BETTER_AUTH_SECRET=generate-me
# BETTER_AUTH_URL=http://localhost:3000

# Email (server only)
# RESEND_API_KEY=

# Stripe (server only)
# STRIPE_SECRET_KEY=
# STRIPE_WEBHOOK_SECRET=

# Object storage (server only)
# S3_BUCKET=
# S3_ACCESS_KEY_ID=
# S3_SECRET_ACCESS_KEY=
# S3_ENDPOINT=
```

Rules ([secrets research](../research/top-secrets-config-2026.md)):

- Never commit `.env.local` / real keys.
- Only `NEXT_PUBLIC_*` / `VITE_*` for truly public values.
- Local DB passwords in Compose are **dev conveniences** — not prod patterns.

### 4. Day-1 commands

```bash
# start dependencies
docker compose up -d db redis

# wait healthy, then migrate / push schema (your ORM)
# pnpm db:migrate

# run app on host
pnpm dev
```

```bash
# tear down (keep volumes)
docker compose down

# wipe data volumes
docker compose down -v
```

### 5. App configuration tips

| Concern | Local practice |
|---------|----------------|
| Connection pooling | Single dev server = simple URL; serverless prod needs pooler |
| Redis as cache | App must work if Redis flushes ([queues research](../research/top-caching-queues-2026.md)) |
| Jobs (BullMQ) | Same Redis OK locally; separate DB index/prefix from cache keys |
| UDS | App still imports `@uds/css` etc. — Compose doesn’t replace frontend setup |
| Hot reload | Prefer host Node + Compose **only** for datastores |

### 6. Optional `web` service

Containerize the app when you need:

- Reproducible onboarding without local Node version drift.
- CI-like parity.

Cost: slower rebuilds, bind-mount + `node_modules` volume tricks. Document **one** default (usually host app + Compose DB/Redis).

### 7. Pairing with other recipes

| Recipe | Local dependency |
|--------|------------------|
| [`auth-ui-uds.md`](./auth-ui-uds.md) | Postgres for users/sessions |
| [`trpc-query-uds.md`](./trpc-query-uds.md) | Postgres (+ Redis cache optional) |
| [`file-upload-presigned.md`](./file-upload-presigned.md) | Optional MinIO in Compose |
| [`email-resend-react-email.md`](./email-resend-react-email.md) | Resend API (cloud); no mail container required |
| [`billing-stripe-shell.md`](./billing-stripe-shell.md) | Stripe test mode + `stripe listen` |

### 8. When to leave Compose for K8s

Local Compose ≠ prod orchestration. Production multi-service scale → managed K8s or PaaS — see [`docker-kubernetes-wsl.md`](./docker-kubernetes-wsl.md) and hosting research. **Hidden debt:** mini-K8s for a single Next app with managed DB.

---

## UDS UI states (local product quality)

Compose is infra — the **app** you open on `:3000` still must ship:

| If dependency fails | UI |
|---------------------|-----|
| DB down | Error panel + retry (not infinite skeleton) |
| Redis down | Degrade cache; show app if possible; jobs queue errors visible |
| First-run empty DB | Empty states + seed instructions in README |

Don’t skip empty/loading/error because “it’s only local.”

---

## Security notes

| Rule | Why |
|------|-----|
| Compose ports bound carefully | `0.0.0.0` exposes DB to LAN — prefer localhost publish understanding |
| No prod secrets in `docker-compose.yml` | Repo leaks |
| Distinct local passwords OK; rotate if shared | Casual LAN abuse |
| Don’t mount cloud prod credentials into casual Compose | Blast radius |
| `.dockerignore` excludes `.env*` / `.git` | Image leaks |
| Prod: managed secrets, not Compose env in git | [secrets research](../research/top-secrets-config-2026.md) |

Local Postgres with password `app` is fine for solo dev; treat shared office networks with more care (firewall / bind `127.0.0.1:5432:5432`).

---

## Verify

- [ ] `docker compose up -d db redis` → both healthy.
- [ ] `psql` or ORM migrate succeeds against `DATABASE_URL`.
- [ ] `redis-cli ping` → `PONG`.
- [ ] App boots; UDS CSS paints; can register/login if auth enabled.
- [ ] `.env.example` matches required keys; secrets gitignored.
- [ ] Windows: repo not solely on slow `/mnt/c` path for daily work.
- [ ] `docker compose down -v` documented as data wipe.
- [ ] README links this guide + [`docker-kubernetes-wsl.md`](./docker-kubernetes-wsl.md).

```bash
docker compose ps
docker compose logs db --tail 50
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`docker-kubernetes-wsl.md`](./docker-kubernetes-wsl.md) | **Pair** — WSL, Desktop, K8s tools |
| [`greenfield-app.md`](./greenfield-app.md) | App scaffold on UDS |
| [`auth-ui-uds.md`](./auth-ui-uds.md) | Auth against local Postgres |
| [`trpc-query-uds.md`](./trpc-query-uds.md) | API + Query against local stack |
| [`file-upload-presigned.md`](./file-upload-presigned.md) | Optional MinIO |
| [`consume-smoke-tests.md`](./consume-smoke-tests.md) | UI smoke after boot |

---

## Decision block template

```text
Decision: Local datastores = Docker Compose Postgres 16 + Redis 7
App process = host pnpm dev (default) | compose web service
Why: …
Rejected: local K8s for single-node SaaS dev; Redis as primary DB
```
