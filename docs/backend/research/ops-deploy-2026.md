# Ops & deploy for backends (2026 research)

**Purpose:** Run **12-factor backends** with honest health probes, safe rollouts, **migrate-in-CI policy**, minimal images, and **local/preview** fidelity — without snowflake servers or “works on my laptop” schema drift.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Process model, config, probes, deploy strategies, migrations, container hardening, local API+seed, preview databases. Not frontend hosting CDNs (see product research) except where BFF co-deploy matters.  
**Default:** **12-factor process + validated env**; **`/health` liveness vs `/ready` readiness** split; **migrate before traffic** (CI/CD job or init with lock); **distroless/minimal API images**; **compose API+DB+seed locally**; **ephemeral preview DBs** per PR when schema changes matter.

**Last research pass:** 2026-07-17

Sources: 12-factor App; Kubernetes probes; Google SRE deploy notes; blue-green/canary literature; Fly/Railway/Render/ECS deploy models; expand-contract migrations; Distroless/Chainguard images; Testcontainers & preview-env DB patterns 2025–2026.

**Companions:**  
[`../../research/top-app-env-config-2026.md`](../../research/top-app-env-config-2026.md) · [`../../research/top-cicd-2026.md`](../../research/top-cicd-2026.md) · [`../../research/top-containers-k8s-wsl-2026.md`](../../research/top-containers-k8s-wsl-2026.md) · [`../../research/top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`../../research/top-iac-preview-envs-2026.md`](../../research/top-iac-preview-envs-2026.md) · [`../../research/top-observability-2026.md`](../../research/top-observability-2026.md) · [`../../research/top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md) · [`../../research/top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`../../research/top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`./integrations-2026.md`](./integrations-2026.md) · [`./server-time-scheduling-2026.md`](./server-time-scheduling-2026.md)

---

## Core problems (don’t mix them)

| Problem | Symptom | Prefer |
|---------|---------|--------|
| **Config drift** | “Works in staging” | 12-factor env + schema-validated boot |
| **Unready traffic** | 5xx during boot/migrate | Readiness ≠ liveness |
| **Risky deploys** | All users on broken rev | Rolling / blue-green / canary with auto-abort |
| **Schema races** | App vN against DB vN-1 | Explicit migrate policy in pipeline |
| **Fat images** | CVEs, slow pulls | Distroless/minimal + non-root |
| **Local lies** | Mock-only API | Real API process + seed |
| **Preview without DB** | UI-only PR checks | Preview DB or shared isolated schema |

---

## Hard rules

| Rule | Why |
|------|-----|
| **Config via env** | No baked secrets in images |
| **Crash on invalid config** | Fail fast at boot |
| **Stateless app processes** | Horizontal scale; sticky sessions only if deliberate |
| **Liveness ≠ readiness** | Avoid kill loops vs traffic drain |
| **Migrations are versioned VCS** | No hand SQL on prod as process |
| **Expand/contract for zero-downtime** | Never break old+new dual-run blindly |
| **One deploy artifact per commit** | Immutable tags; no “latest” in prod |
| **Non-root containers** | Blast radius |
| **Seed is deterministic** | Local/preview parity |
| **Prod data never in preview** | Anonymize or synthetic |
| **Backups tested** | Untested backup = fiction |
| **Observability before clever deploy** | Can’t canary what you can’t measure |

---

## 1. 12-factor backend (practical extract)

| Factor | Backend practice |
|--------|------------------|
| **I. Codebase** | One repo (or clear multi-repo); deploy same commit SHA |
| **II. Dependencies** | Lockfile; no implicit global tools in runtime image |
| **III. Config** | Env vars; Zod/parse at startup; `.env.example` only for names |
| **IV. Backing services** | DB/Redis/S3 as attached resources (URLs) |
| **V. Build/release/run** | Build image → release (image+config) → run processes |
| **VI. Processes** | Stateless; sticky only for documented cases |
| **VII. Port binding** | Process listens on `$PORT` |
| **VIII. Concurrency** | Scale via process count / replicas |
| **IX. Disposability** | Fast start; graceful shutdown on SIGTERM |
| **X. Dev/prod parity** | Same engine versions locally (compose) |
| **XI. Logs** | Stdout/stderr streams; ship externally |
| **XII. Admin processes** | One-off migrate/seed as separate tasks |

### Graceful shutdown checklist

```text
SIGTERM received
  → fail readiness (stop new traffic)
  → stop accepting new connections
  → drain in-flight requests (timeout budget)
  → close DB/Redis pools
  → exit 0
```

| Concern | Practice |
|---------|----------|
| **Request drain** | 5–30s typical; align LB idle timeout |
| **Jobs** | Stop leasing new jobs; finish or requeue current |
| **K8s** | `preStop` sleep optional for LB lag; `terminationGracePeriodSeconds` ≥ drain |

### Env taxonomy (backend)

| Kind | Examples | Exposure |
|------|----------|----------|
| **Runtime config** | `PORT`, `LOG_LEVEL`, `NODE_ENV` | Process env |
| **Backing URLs** | `DATABASE_URL`, `REDIS_URL` | Secret-capable |
| **Secrets** | webhook secrets, private keys | Secrets manager → env at runtime |
| **Feature flags** | Prefer service over rebuild | See flags research |

**Boot:** parse → migrate check (optional) → listen. Never listen then discover bad config mid-request.

---

## 2. Health / ready / live probes

| Probe | Question | Should check | Should **not** |
|-------|----------|--------------|----------------|
| **Liveness** `/health/live` or `/livez` | Process stuck? | Process up; optional event-loop lag | Deep DB dependency (causes kill loops) |
| **Readiness** `/health/ready` or `/readyz` | Ready for traffic? | DB ping, required migrations applied, critical deps | Expensive full business queries |
| **Startup** (K8s) | Still booting? | Same as ready with longer threshold | — |
| **Deep health** (ops only) | Dependency matrix | DB, Redis, queue, disk | Public unauthenticated detail leak |

### Recommended contract

```text
GET /health/live   → 200 {"status":"live"}
GET /health/ready  → 200 {"status":"ready"} | 503 {"status":"not_ready","reasons":["db"]}
GET /health        → alias policy documented (prefer ready or minimal for LB)
```

| Platform | Wire-up |
|----------|---------|
| **Kubernetes** | `livenessProbe` + `readinessProbe` (+ `startupProbe` for slow boot) |
| **ECS/Fargate** | Health check path on target group = **readiness** |
| **Fly/Render/Railway** | Platform health URL = readiness-style |
| **Serverless** | No long-lived probes; cold start + dependency errors in handler metrics |

### Readiness gates (typical)

| Gate | When required |
|------|---------------|
| **SQL `SELECT 1`** | Always for DB-backed API |
| **Redis ping** | If cache/sessions/queues required for correctness |
| **Migration version ≥ code min** | If dual-run risk |
| **Not draining** | During shutdown |

**Security:** Ready/live may be open on private network; if public, return **no dependency details**. Auth deep checks for operators only.

### Anti-pattern: liveness includes DB

```text
DB blip → liveness fail → kube kills pods → thundering herd → worse outage
Prefer: readiness fails → traffic stops → liveness stays up → recover
```

---

## 3. Blue-green / canary / rolling

| Strategy | How | Best for | Cost/complexity |
|----------|-----|----------|-----------------|
| **Rolling ⭐ default** | Replace subset of replicas gradually | Stateless APIs | Low |
| **Blue-green** | Two full environments; flip traffic | Fast rollback, batch cutovers | Med–High (2× capacity) |
| **Canary ⭐ high risk** | Small % traffic → measure → promote | Large user bases, risky changes | Med |
| **Recreate** | Stop all → start new | Dev only / acceptable downtime | Low but downtime |
| **Shadow** | Copy traffic to new rev, no user impact | Validation | High engineering |

### Decision guide

```text
Stateless API, good probes, expand/contract migrations?
  → Rolling ⭐

Need instant rollback of entire stack + config?
  → Blue-green

Risky algorithm / pricing / auth change?
  → Canary with metrics abort ⭐

“Just SSH and pull” on a single VM?
  → Hidden debt — move to immutable deploys
```

### Canary abort signals

| Signal | Action |
|--------|--------|
| 5xx rate ↑ | Auto rollback |
| p95 latency ↑ | Auto rollback |
| Ready instances ↓ | Halt promote |
| Business KPI (checkout success) ↓ | Human or automated abort |
| Error budget burn | Block further deploys |

### Traffic control tools

| Layer | Examples |
|-------|----------|
| **K8s Service / Ingress weights** | Service mesh (Istio/Linkerd), Gateway API |
| **Platform** | Argo Rollouts, Flagger, AWS CodeDeploy, Cloud Run revisions, Fly pools |
| **App feature flags** | Decouple deploy from release (pair, don’t replace probes) |

**Rule:** **Deploy** (binary on instances) ≠ **release** (users see feature). Flags help; migrations still need expand/contract.

---

## 4. Migrate-in-CI policy

### Policy options

| Policy | Flow | Stance |
|--------|------|--------|
| **A. Migrate in pipeline before traffic ⭐** | CI build → migrate job (prod creds OIDC) → deploy app | **Default for most SaaS** |
| **B. Init container / release command** | Platform runs `migrate` then start web | ⭐ OK if **single leader** + lock |
| **C. App auto-migrate on boot** | Every replica runs migrate | ⚠️ Only with advisory lock + idempotent runner |
| **D. Manual DBA** | Ticket + hand run | ❌ Default for product teams |

### Required controls

| Control | Why |
|---------|-----|
| **Migration lock** | `pg_advisory_lock` / schema_migrations exclusive |
| **Forward-only in prod** | Avoid destructive down migrations as habit |
| **Expand/contract** | Dual-version compatibility during rolling |
| **CI runs migrate against ephemeral DB** | PR validation |
| **Prod migrate uses least privilege** | Separate migrator role when possible |
| **Timeout + alert** | Long locks visible |
| **Backup before destructive** | Drop column only after contract phase |

### Expand / contract pattern

```text
1. Expand: add column/table nullable or dual-write
2. Deploy app that reads old+new / writes both
3. Backfill
4. Deploy app that reads new only
5. Contract: drop old column/path
```

| Dangerous in rolling deploy | Safer alternative |
|----------------------------|-------------------|
| Rename column in one step | Add new → backfill → switch → drop |
| NOT NULL without default on hot table | Add nullable → backfill → set NOT NULL |
| Drop column still read by old pods | Wait until old rev gone |
| Enum type remove value still written | Expand enum; stop writes; later remove |

### Where migrations should **not** run

| Place | Why |
|-------|-----|
| **Every serverless cold start** | Races + latency |
| **Unattended without lock** | Multi-replica corruption |
| **From laptop against prod** | Audit + safety |

### Example pipeline stages

```text
PR:   test + migrate-up on ephemeral DB + migrate-down (optional) + re-up
Main: build image → push → migrate job (prod) → deploy → smoke /ready
```

---

## 5. Distroless / minimal API images

| Image style | Pros | Cons | Stance |
|-------------|------|------|--------|
| **Distroless / Chainguard / scratch+static ⭐** | Tiny CVE surface, fast pull | Harder debug (no shell) | **Prod default** |
| **Alpine** | Small, has shell/apk | musl edge cases; still packages | OK for many Node apps |
| **Debian slim** | Compatible glibc | Larger | When native modules need it |
| **Full distro + build tools** | Easy SSH debug | **CVE farm** | ❌ Prod runtime |

### Dockerfile principles

```text
multi-stage:
  build stage (toolchain, pnpm, compile)
  runtime stage (distroless/minimal)
    → non-root USER
    → only node + app dist + prod deps
    → ENV NODE_ENV=production
    → EXPOSE $PORT / ENTRYPOINT node server.js
```

| Practice | Detail |
|----------|--------|
| **Pin digests** | `image@sha256:…` in prod manifests |
| **SBOM + scan** | CI gate high CVEs |
| **No secrets in layers** | BuildKit secret mounts |
| **Read-only root FS** | When platform allows |
| **Drop capabilities** | K8s securityContext |
| **Debug** | Ephemeral debug container / copy of image with shell — not prod default |

**Node note:** Prefer official Node on distroless-class images or Chainguard Node; run `node` not `npm start` as PID 1 without a proper init if signals matter — use dumb-init/tini only if needed; Node 20+ handles signals better, still test drain.

---

## 6. Local API-only + seed

### Goals

| Goal | Practice |
|------|----------|
| **One command** | `docker compose up` or `pnpm dev:api` |
| **Real protocol** | Same HTTP/tRPC as prod |
| **Deterministic seed** | Idempotent seed script |
| **Disposable data** | Volume wipe OK |
| **No prod secrets** | Local `.env` with dummy keys |

### Recommended local topology

```text
compose:
  db (Postgres)
  redis (if used)
  api (or host-run api against compose deps)
  optional: mailpit, minio
seed:
  pnpm db:migrate && pnpm db:seed
```

| Seed content | Include |
|--------------|---------|
| **Tenants / users** | Documented passwords or magic links for dev |
| **Catalog / plans** | Enough for billing UI |
| **Feature flags** | Default matrix |
| **Integration stubs** | Mock webhook secrets |
| **Not** | Real customer PII |

### API-only mode

When frontend is separate:

```text
API_URL=http://localhost:4000
CORS origin = local web origin
Cookie domain / SameSite documented for auth
```

| Do | Don’t |
|----|-------|
| Share OpenAPI/tRPC types via monorepo | Hand-copy DTO shapes |
| Seed button / script documented | Tribal “ask Alice for dump” |
| Reset script | Sacred local DB never rebuilt |

### Seed safety

```text
if NODE_ENV === 'production' && !ALLOW_PROD_SEED: refuse
seed is idempotent (upsert by stable keys)
```

---

## 7. Preview DBs

| Approach | Isolation | Cost | Stance |
|----------|-----------|------|--------|
| **Ephemeral DB per PR ⭐** | Strong | Med | **Default when schema/API change often** |
| **Schema-per-PR on shared instance** | Med | Low–Med | Budget option |
| **Shared staging DB** | Weak | Low | ❌ For multi-dev parallel PRs |
| **DB branch** (Neon/PlanetScale/etc.) | Strong | Product-dependent | ⭐ Excellent DX when available |
| **Container DB in CI only** | Test-only | Low | Pair with preview app hosting |

### Preview env lifecycle

```text
PR opened
  → provision DB (branch or container)
  → migrate
  → seed synthetic
  → deploy API+web pointed at preview DATABASE_URL
  → run smoke
PR updated
  → remigrate / redeploy
PR closed
  → destroy DB + app (TTL safety net)
```

| Rule | Detail |
|------|--------|
| **TTL** | Auto-destroy after N days idle |
| **Secrets** | Preview Stripe **test** keys only |
| **Data** | Synthetic; never restore prod snapshot raw |
| **Migrations** | Same as prod path |
| **Cost caps** | Max concurrent preview envs |
| **Auth** | Preview may use SSO gate / basic auth |

### Platform pairings

| Hosting | DB preview idea |
|---------|-----------------|
| **Vercel/Netlify preview + Neon branch** | Strong JS SaaS pattern |
| **Render/Fly preview + dedicated PG** | App+DB together |
| **K8s namespace per PR** | Heavy but complete |
| **GitHub Actions only** | Ephemeral for tests; optional deploy |

---

## Pattern index (ranked defaults)

| # | Pattern | Stance |
|---|---------|--------|
| **1** | 12-factor env + boot validation | ⭐ |
| **2** | Live vs ready split | ⭐ |
| **3** | Rolling deploy + probes | ⭐ Default rollout |
| **4** | Migrate in CI/CD with lock | ⭐ |
| **5** | Expand/contract migrations | ⭐ Zero-downtime |
| **6** | Distroless/minimal non-root images | ⭐ |
| **7** | Compose local API + seed | ⭐ |
| **8** | Ephemeral/branch preview DBs | ⭐ |
| **9** | Canary when risk warrants | ⭐ Selective |
| **10** | Blue-green when rollback theater needed | Situational |

---

## Comparison matrix — deploy strategies

| | Rolling | Blue-green | Canary | Recreate |
|--|---------|------------|--------|----------|
| **Downtime** | None* | None* | None* | Yes |
| **Capacity** | 1× | ~2× | 1×+ | 1× |
| **Rollback speed** | Redeploy previous | Flip traffic | Shift weight | Redeploy |
| **Migration care** | High | High | High | Lower |
| **Complexity** | Low | Med | Med–High | Low |
| **UDS backend default** | ⭐ | Optional | Optional | Dev only |

\*Assuming expand/contract and readiness correct.

---

## Decision tree

```text
New backend service:
  → 12-factor + Zod env parse ⭐
  → /health/live + /health/ready ⭐
  → stdout logs + metrics

Deploy strategy:
  → Stateless API? Rolling ⭐
  → High-risk change? Canary
  → Need instant env flip? Blue-green

Migrations:
  → Versioned in VCS
  → Run in pipeline (or locked release command) ⭐
  → Expand/contract for dual-run
  → Never unbounded auto-migrate on every lambda invoke

Images:
  → Multi-stage + distroless/minimal + non-root ⭐

Local:
  → compose DB(+Redis) + migrate + seed ⭐
  → Real API process

Preview:
  → DB branch or ephemeral DB per PR ⭐
  → Test keys only; destroy on close
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Rolling deploys; /live + /ready; migrate job in CD with advisory lock; Chainguard/distroless API image; compose+seed local; Neon-style preview DB per PR |
| **Domain** | Backend ops |
| **Why** | Safe traffic, schema order correct, low image surface, high dev parity |
| **Rejected** | Auto-migrate every replica without lock; liveness=DB ping; prod dump in preview |
| **Debt risk** | Low–Med — expand/contract discipline |
| **Source** | docs/backend/research/ops-deploy-2026.md |
```

---

## Recommended stack (typical UDS SaaS API)

| Layer | Pick |
|-------|------|
| **CI** | GitHub Actions + `pnpm`/`turbo` verify |
| **Image** | Multi-stage Node → distroless/Chainguard |
| **Orchestration** | K8s / ECS / Fly / Render (one) |
| **Probes** | `/health/live`, `/health/ready` |
| **Migrate** | Drizzle/Prisma/Atlas in CD job |
| **Config** | Platform env + secrets manager |
| **Local** | Docker Compose + seed |
| **Preview** | Platform preview + DB branch |
| **Obs** | OpenTelemetry + error tracker |
| **Rollback** | Previous image tag + migrate contract policy |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| `latest` tag in prod | Immutable SHA tags |
| Secrets in image ENV at build | Runtime inject |
| Single `/health` that kills on DB blip | Split live/ready |
| Migrate in app boot without lock | CD job or locked migrator |
| Destructive one-shot renames in rolling | Expand/contract |
| SSH to edit containers | Immutable redeploy |
| Preview using prod DB | Ephemeral/synthetic |
| Seed with real customer export | Anonymized generators |
| No graceful shutdown | Drain + pool close |
| Canary without metrics abort | Automated rollback gates |

```text
“kubectl exec and npm run migrate on one pod while others serve”
  → race + tribal ops; put migrate in the pipeline
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Validate env at boot | Default-prod-unsafe config |
| Ready before traffic | Serve during migrations that break reads |
| Version migrations in git | Hotfix SQL undocumented |
| Minimal non-root images | Full Ubuntu + build-essential in runtime |
| Deterministic local seed | Shared snowflake laptop DB as SoT |
| Destroy preview resources | Orphan DBs forever |
| Measure then canary | Hope-based 100% cutover on risky paths |

---

## References

- The Twelve-Factor App (config, processes, disposability, admin)  
- Kubernetes probes documentation (liveness, readiness, startup)  
- SRE / progressive delivery (canary, blue-green) notes  
- Expand-contract / parallel change migration literature  
- Distroless & Chainguard container guidance  
- Neon/PlanetScale database branching docs  
- Docker multi-stage and non-root best practices  
- Platform deploy docs: Fly, Render, ECS, Cloud Run  

**Last research pass:** 2026-07-17
