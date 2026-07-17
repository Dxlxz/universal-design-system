# Docker image for Node API (+ worker)

**Purpose:** Build a **small, reproducible production image** for the API/worker with multi-stage builds, non-root user, and **no secrets in layers**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-containers-k8s-wsl-2026.md`](../../research/top-containers-k8s-wsl-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-cicd-2026.md`](../../research/top-cicd-2026.md) · [`top-js-runtimes-2026.md`](../../research/top-js-runtimes-2026.md)  
**Local deps:** [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Multi-stage Dockerfile: build → runtime | Shipping full monorepo `node_modules` dev tree |
| Same image, different CMD for api/worker | Divergent hand-built servers |
| Non-root, pinned base digest when possible | Latest-tag roulette without rebuild notes |
| `.dockerignore` that actually works | Copying `.env` and `.git` into the image |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Fly/Railway/K8s/any container host | **This image** ⭐ |
| Local app hot reload | Host Node + Compose for DB/Redis |
| Serverless functions only | Different packaging |

---

## Prerequisites

- Docker Buildx available.
- Node 20+ app build (`pnpm`/`npm` lockfile committed).
- Dist output or standalone build understood (Next standalone vs plain Node).

---

## Architecture sketch

```text
stage deps   → install production + build deps
stage build  → compile TypeScript / bundle
stage runner → copy dist + prod node_modules only
             → USER node
             → CMD node dist/server.js
```

---

## Step-by-step

### 1. `.dockerignore`

```dockerignore
node_modules
.git
.env
.env.*
!.env.example
dist
coverage
**/*.md
apps/playground-*
**/__tests__
Dockerfile*
.dockerignore
```

### 2. Multi-stage Dockerfile (pnpm sketch)

```dockerfile
# syntax=docker/dockerfile:1
FROM node:20-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
# monorepo: copy workspace package.json files as needed
RUN pnpm fetch

FROM base AS build
WORKDIR /app
COPY --from=deps /pnpm /pnpm
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter api build
# prune to prod if using workspace deploy
RUN pnpm --filter api deploy --prod /out

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN useradd -m -u 1001 nodeapp
COPY --from=build --chown=nodeapp:nodeapp /out/ ./
USER nodeapp
EXPOSE 3000
ENV PORT=3000
CMD ["node", "dist/server.js"]
```

Adapt paths to your monorepo; `pnpm deploy` is one approach — `COPY dist` + `pnpm install --prod` is another.

### 3. Worker CMD

Same image:

```bash
docker run --rm -e REDIS_URL=... your-api:latest node dist/worker.js
```

Or Compose/Fly process override — [deploy-api-fly](./deploy-api-fly.md).

### 4. Build & run locally

```bash
docker build -t your-api:local .
docker run --rm -p 3000:3000 \
  -e DATABASE_URL=... \
  -e REDIS_URL=... \
  your-api:local
```

Pass secrets at **runtime**, never build-args for production secrets.

### 5. Healthcheck (image optional)

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD node -e "fetch('http://127.0.0.1:3000/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
```

Host orchestrator checks often supersede this.

### 6. Security hardening checklist

| Item | Why |
|------|-----|
| Non-root USER | Container breakout blast radius |
| Slim/distroless-ish base | CVE surface |
| No `npm` cache leftovers | Size + secrets |
| Pin major node version | Reproducibility |
| Read-only root FS at runtime when host allows | Integrity |
| Don’t install curl with secrets in layers | Leak in history |

### 7. Native deps (sharp, etc.)

- Use matching OS libs in runner stage.  
- Prefer official prebuilds; document `apt-get` packages if required.

### 8. CI build cache

```bash
docker buildx build \
  --cache-from type=gha \
  --cache-to type=gha,mode=max \
  -t ghcr.io/org/api:${GIT_SHA} \
  --push .
```

---

## Security notes

| Rule | Why |
|------|-----|
| Never COPY `.env` | Layer extract |
| No secrets in `ARG`/`ENV` baked values | Image history |
| Scan image (Trivy/GH) in CI | CVEs |
| Private registry auth in CI | Supply chain |

---

## Verify

- [ ] Image runs migrations tooling only when invoked deliberately.
- [ ] `/healthz` works with runtime env.
- [ ] Worker starts with same image different CMD.
- [ ] `docker history` shows no secret strings.
- [ ] Size reasonable (multi-stage worked).
- [ ] Non-root (`whoami` → nodeapp).

```bash
docker build -t your-api:local .
docker run --rm your-api:local whoami
docker run --rm -e ... your-api:local node -e "console.log('ok')"
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`deploy-api-fly.md`](./deploy-api-fly.md) | Ship it |
| [`compose-fullstack-local.md`](../../guides/compose-fullstack-local.md) | Local DB/Redis |
| [`docker-kubernetes-wsl.md`](../../guides/docker-kubernetes-wsl.md) | Windows/WSL Docker |
| [`bullmq-workers.md`](./bullmq-workers.md) | Worker entry |

---

## Decision block template

```text
Decision: API container = multi-stage Node 20 slim; runtime secrets only; same image for worker CMD
Rejected: secrets in build; root runtime; shipping dev node_modules
```
