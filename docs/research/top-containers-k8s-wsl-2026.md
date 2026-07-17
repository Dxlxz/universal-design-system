# Top 10 Docker / Kubernetes / WSL tools (2026 research)

**Guide-first doc:** [`docs/guides/docker-kubernetes-wsl.md`](../guides/docker-kubernetes-wsl.md)  
**Motto:** *Simple. Optimal. No hidden debt.*  
**OS context:** laptop vs prod/CI → [`top-operating-systems-2026.md`](./top-operating-systems-2026.md)

---

## Top 10 (summary)

| # | Tool | Role | Default? |
|---|------|------|----------|
| 1 | **WSL2** | Linux on Windows | ⭐ Windows dev |
| 2 | **Docker Desktop / Engine** | Run containers | ⭐ Local containers |
| 3 | **Docker Compose** | Multi-service local | ⭐ Local stack |
| 4 | **Podman** | Rootless container engine | Alt / security |
| 5 | **kubectl** | K8s CLI | ⭐ If K8s |
| 6 | **Helm** | K8s package manager | ⭐ K8s apps |
| 7 | **kind / k3d** | Local clusters | Learn/CI |
| 8 | **k9s** | K8s terminal UI | ⭐ Ops DX |
| 9 | **Kustomize** | YAML overlays | Simple envs |
| 10 | **containerd** | K8s container runtime | Infra default |

---

## When to use what

| Situation | Pick |
|-----------|------|
| Windows coding | WSL2 + projects in Linux FS |
| Local app + Postgres | Docker Compose |
| Avoid Docker Desktop license | Podman Desktop |
| Production multi-service scale | Managed K8s (EKS/GKE/AKS) |
| Single Next app | PaaS — often **no K8s** |
| Package K8s apps | Helm |
| Env overlays | Kustomize |
| Day-2 cluster ops | k9s + kubectl |

---

## L4/L7 note

Cluster traffic still needs a **load balancer / Ingress** — see [`top-load-balancers-2026.md`](./top-load-balancers-2026.md).

---

## References

- Docker WSL2 docs & best practices  
- Podman vs Docker 2026 articles  
- Spacelift / community Kubernetes tools lists 2026  

**Last research pass:** 2026-07-17
