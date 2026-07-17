# Docker · Kubernetes · WSL — guides & top tools (2026)

**Purpose:** Practical guides for local and production container workflows on Windows (and friends), with a **top 10 tools** list and decision trees.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Audience:** Devs shipping UDS apps (Next/Vite) with Postgres, Redis, workers, optional K8s.  
**Research companion:** [`docs/research/top-containers-k8s-wsl-2026.md`](../research/top-containers-k8s-wsl-2026.md)

---

## Mental model (read this first)

```text
WSL2          = Linux environment on Windows (where you should code)
Docker/Podman = run containers (app + db + redis) on one machine
Compose       = multi-container local stack
Kubernetes    = orchestrate many containers across nodes (prod scale)
Helm/Kustomize= package/configure K8s apps
```

| Goal | Use |
|------|-----|
| Develop on Windows like Linux | **WSL2** + files in Linux home |
| Local app + Postgres + Redis | **Docker Compose** (or Podman Compose) |
| Production multi-service at scale | **Kubernetes** (managed: EKS/GKE/AKS) |
| “I just need to ship one Next app” | Often **PaaS** (Vercel) — **no K8s** |

**Hidden debt:** Running full K8s for a single Next.js SaaS with managed DB is usually overkill.

---

# Top 10 tools (Docker / K8s / WSL)

| # | Tool | Layer | Best for | Stance |
|---|------|-------|----------|--------|
| **1** | **WSL2** (+ Ubuntu) | Windows host | Daily Linux dev on Windows | ⭐ Required on Windows |
| **2** | **Docker Engine / Docker Desktop** | Containers | Local containers, Compose, Hub | ⭐ Default DX |
| **3** | **Docker Compose** | Multi-container | Local full stack | ⭐ Local stacks |
| **4** | **Podman** (+ Desktop) | Containers | Rootless, free desktop, K8s YAML | Alt to Docker |
| **5** | **kubectl** | K8s CLI | Talk to any cluster | ⭐ If using K8s |
| **6** | **Helm** | K8s packages | Install/upgrade complex apps | ⭐ K8s packaging |
| **7** | **kind** / **k3d** / **minikube** | Local K8s | Learn/test cluster locally | Dev/test only |
| **8** | **k9s** | K8s TUI | Day-2 ops without 50 kubectl flags | ⭐ Operator DX |
| **9** | **Kustomize** | K8s config | Env overlays without templates | Good simple deploys |
| **10** | **containerd** / **CRI-O** | Runtime | What K8s actually runs | Infra (usually invisible) |

**Honorable:** Buildah/Kaniko (image builds in CI), Skaffold/Tilt (dev inner loop), Lens (GUI), Terraform/OpenTofu (cluster infra), Argo CD / Flux (GitOps), Docker Buildx, nerdctl.

---

# Guide A — Windows + WSL2 (do this first)

### A1. Why WSL2

| Benefit | Detail |
|---------|--------|
| Real Linux kernel | Same Node/Docker/Postgres behavior as prod Linux |
| Fast | Compared to old Hyper-V Linux VMs |
| VS Code Remote-WSL | Edit as if local |

### A2. Install (checklist)

```powershell
# Admin PowerShell
wsl --install
wsl --set-default-version 2
wsl --update
wsl --install -d Ubuntu-24.04
```

Then: create Linux user, update packages (`sudo apt update && sudo apt upgrade`).

### A3. Golden rules (performance)

| Do | Don’t |
|----|-------|
| Keep projects under `~/code/...` **inside WSL** | Put repos only on `C:\...` and edit via `/mnt/c` |
| Use **Windows Terminal** + Ubuntu profile | Mix random shells without knowing cwd |
| VS Code: **Remote - WSL** open folder | Open `\\wsl$\` from Windows-only tools for heavy builds |
| Cap Docker Desktop memory/CPU | Let Docker eat 100% RAM |

**Why:** File I/O across Windows↔Linux mount (`/mnt/c`) is much slower for `node_modules`, builds, and file watchers.

### A4. Optional: pure Linux workflow

- Git, Node, pnpm **inside WSL**
- Browser on Windows hits `localhost:3000` (Docker Desktop/WSL port forward usually works)

---

# Guide B — Docker on Windows (with WSL2)

### B1. Recommended setup

1. Install **Docker Desktop for Windows**  
2. Settings → **General**: Use **WSL 2** based engine  
3. Settings → **Resources → WSL integration**: enable your Ubuntu distro  
4. In WSL: `docker version` and `docker compose version` should work  

**Alternative:** Docker Engine **native inside WSL** (no Desktop) — more DIY; less polished Windows integration.  
**Alt engine:** **Podman Desktop** if you want rootless / no Docker Desktop license friction.

### B2. Compose for a UDS-style app (local)

Minimal pattern (not production):

```yaml
# docker-compose.yml (example shape)
services:
  web:
    build: ./app
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgres://app:app@db:5432/app
    depends_on: [db]
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]
volumes:
  pgdata:
```

### B3. Dockerfile tips (Next/Node)

| Tip | Why |
|-----|-----|
| Multi-stage build | Smaller prod images |
| Non-root user | Security |
| `.dockerignore` with `node_modules`, `.next` | Fast builds |
| Pin base image digests in prod | Reproducibility |
| Healthcheck | Orchestrators need it |
| One process per container | K8s/Compose expectations |

### B4. When you **don’t** need Docker locally

- Pure frontend against remote APIs  
- Managed Postgres only (Neon/Supabase)  
- Deploy only to Vercel with no local services  

Use Docker when you need **parity** (Postgres, Redis, MinIO, workers).

---

# Guide C — When to use Kubernetes

### C1. You probably need K8s if…

| Signal | Example |
|--------|---------|
| Many services | web, API, workers, cron, realtime |
| Autoscaling / multi-node | Traffic spikes, HA |
| Org standard | Platform team runs EKS/GKE |
| Complex rollouts | Canary, blue/green, mesh |

### C2. You probably **don’t** need K8s if…

| Signal | Prefer |
|--------|--------|
| Single Next app + managed DB | Vercel / Railway / Fly / ECS |
| Team size tiny, no ops | PaaS |
| “Resume-driven K8s” | Compose on one VM first |

**Debt:** K8s without observability, GitOps, and backups is a liability.

### C3. Local K8s learning path

```text
1. kubectl + kind (or k3d)
2. Deploy a sample app + Service + Ingress
3. Helm install something real (e.g. redis chart)
4. k9s for day-to-day
5. Then managed prod cluster (EKS/GKE/AKS)
```

| Local cluster | Best for |
|---------------|----------|
| **kind** | CI + local K8s API fidelity |
| **k3d** | Lightweight k3s in Docker |
| **minikube** | Classic local cluster |
| **Docker Desktop K8s** | Convenience (heavier) |

### C4. Essential K8s objects (cheat)

| Object | Role |
|--------|------|
| **Deployment** | Replicas of your app |
| **Service** | Stable networking to pods |
| **Ingress / Gateway** | HTTP routing (see load-balancer research) |
| **ConfigMap / Secret** | Config and secrets |
| **PVC** | Persistent disks |
| **HPA** | Autoscale on CPU/custom metrics |

### C5. Helm vs Kustomize

| | **Helm** | **Kustomize** |
|--|----------|---------------|
| Style | Charts + templates | Overlays on plain YAML |
| Best | Third-party apps, releases | Your app envs (dev/stage/prod) |
| Debt | Chart sprawl | Huge overlay trees |

**Common:** Helm for off-the-shelf; Kustomize for your services.

---

# Guide D — Top tools in depth

### 1. WSL2 ⭐

- Install Ubuntu LTS; keep projects in Linux FS  
- `wsl --shutdown` if networking/Docker glitches  
- Limit resources via `.wslconfig` if needed  

### 2. Docker Desktop / Engine ⭐

- Compose v2: `docker compose up`  
- BuildKit on by default in modern Desktop  
- License: check org policy for Desktop business use → Podman Desktop alternative  

### 3. Docker Compose ⭐

- Local multi-service SSOT  
- Profiles for optional workers (`--profile worker`)  
- Don’t use Compose as a fake production orchestrator forever  

### 4. Podman

- Daemonless, rootless default  
- `podman compose` / `podman generate kube`  
- Choose when security/compliance or Desktop licensing matters  

### 5. kubectl ⭐

```bash
kubectl get pods -A
kubectl logs -f deploy/web
kubectl port-forward svc/web 3000:80
kubectl config get-contexts
```

### 6. Helm ⭐

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm install my-redis bitnami/redis
helm upgrade --install my-app ./chart -f values.prod.yaml
```

### 7. kind / k3d

```bash
kind create cluster --name uds-dev
# or
k3d cluster create uds-dev
```

### 8. k9s ⭐

- Terminal UI: pods, logs, describe, port-forward  
- Faster than memorizing every kubectl flag  

### 9. Kustomize

```bash
kubectl apply -k overlays/prod
```

### 10. containerd

- Default K8s runtime under the hood  
- You rarely configure it day-to-day on managed K8s  

---

# Guide E — Recommended paths for UDS apps

### Path 1 — Windows solo / small team (most common)

```text
Windows 11
  → WSL2 Ubuntu
  → Docker Desktop (WSL integration)
  → docker compose: web + postgres + redis
  → Deploy frontend: Vercel / similar
  → DB: managed Postgres
```

**No Kubernetes.** Low debt.

### Path 2 — Need containers in production, not full K8s

```text
Docker images → ECS / Cloud Run / Fly / single VM + Compose
+ Cloud load balancer (see top-load-balancers doc)
```

### Path 3 — Platform team / multi-service

```text
Docker images
  → Helm charts
  → EKS/GKE/AKS
  → Ingress/Gateway + ALB/Cloudflare
  → k9s + GitOps (Argo/Flux) later
```

### Path 4 — Learn K8s without burning prod

```text
kind/k3d on Docker Desktop/WSL
  → sample Deployment
  → then throw cluster away
```

---

# Decision trees

### Containers

```text
Need local DB/redis/workers?
  → Docker Compose (or Podman)
Windows host?
  → WSL2 + Docker Desktop integration
Security/rootless/CI shared runners?
  → Prefer Podman rootless / Kaniko in K8s CI
```

### Orchestration

```text
One web service + managed data stores?
  → PaaS / Compose on one box — skip K8s

Many services + scale + org standard?
  → Managed Kubernetes

Local experiment only?
  → kind/k3d — not minikube-in-prod mindset
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | WSL2 + Docker Desktop + Compose for local; no K8s in prod yet |
| **Domain** | Stack / Ops |
| **Why** | UDS app is web + managed DB; K8s adds ops debt without multi-service need |
| **Rejected** | Full EKS day-one — overkill |
| **Debt risk** | Low |
| **Source** | docs/guides/docker-kubernetes-wsl.md |
```

---

# Troubleshooting quick hits

| Problem | Fix |
|---------|-----|
| Slow npm install on Windows path | Move repo to `~/` in WSL |
| `docker` not found in WSL | Enable WSL integration; start Docker Desktop |
| Port already in use | `docker compose down` / kill process on host |
| K8s ImagePullBackOff | Registry auth / image name / platform amd64 vs arm |
| Compose works, K8s fails | Missing probes, resources, config, or Service selectors |
| WSL networking weird after sleep | `wsl --shutdown` then reopen |

---

# Security checklist (containers)

- [ ] Non-root user in Dockerfile  
- [ ] No secrets in images or Compose committed files  
- [ ] Scan images in CI (Trivy etc.)  
- [ ] Pin base image versions  
- [ ] Read-only root FS where possible  
- [ ] Network policies in K8s when multi-tenant  

---

# Related UDS docs

| Topic | Doc |
|-------|-----|
| Load balancers | [`top-load-balancers-2026.md`](../research/top-load-balancers-2026.md) |
| API layer | [`top-api-2026.md`](../research/top-api-2026.md) |
| Auth | [`top-auth-libraries-2026.md`](../research/top-auth-libraries-2026.md) |
| Stack decisions | [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md) |

---

## References

- Docker Desktop + WSL2 best practices (Docker blog / docs)  
- Podman vs Docker 2026 comparisons  
- Spacelift / Octopus / Sedai Kubernetes tools roundups  
- kind, k3d, Helm, k9s official docs  

**Last guide pass:** 2026-07-17
