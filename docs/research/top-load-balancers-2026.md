# Top 10 load balancers (2026 research)

**Purpose:** Pick traffic distribution for apps that serve UDS frontends — simple, optimal, no hidden ops debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** L4/L7 balancers, reverse proxies used as LBs, cloud managed LB, K8s ingress patterns.  
**UI note:** LB choice does not change tokens/components; it does affect TLS, latency, sticky sessions, and canary routing.

Sources: Contabo open-source LB 2026, Xurrent top LBs 2026, L4 vs L7 guides, HAProxy/NGINX/Envoy/Traefik comparisons, AWS/GCP/Cloudflare docs patterns.

---

## L4 vs L7 (decide this first)

| | **L4** (transport) | **L7** (application) |
|--|--------------------|----------------------|
| **Sees** | IP, port, TCP/UDP | HTTP path, host, headers, cookies |
| **Speed** | Fastest, least CPU | More features, more cost |
| **Use for** | DB, gRPC pass-through, extreme throughput | Web/API, path routing, TLS terminate, canaries |
| **Examples** | AWS NLB, HAProxy TCP, IPVS | AWS ALB, NGINX, Traefik, Envoy HTTP |

**Rule of thumb:** HTTP/HTTPS apps → **L7**. Non-HTTP or pure speed/pass-through TLS → **L4**. Many stacks use **L4 at the edge + L7 in cluster**.

---

## Top 10

| # | Name | Type | Layer | Best for | Stance |
|---|------|------|-------|----------|--------|
| **1** | **Cloud provider LB** (AWS ALB/NLB, GCP LB, Azure LB) | Managed cloud | L4 + L7 | Default production on one cloud | ⭐ **Cloud default** |
| **2** | **[Cloudflare](https://www.cloudflare.com)** Load Balancing / proxy | Global edge | DNS + L7 | Multi-region, CDN, DDoS, zero-trust | ⭐ Global / edge |
| **3** | **[HAProxy](https://www.haproxy.org)** | OSS software | L4 + L7 | High stability, fine control, bare metal | ⭐ Self-host performance |
| **4** | **[NGINX](https://nginx.org)** (OSS) / **NGINX Plus** | OSS / commercial | L4 + L7 | Reverse proxy + LB everywhere | ⭐ Versatile self-host |
| **5** | **[Envoy](https://www.envoyproxy.io)** | OSS proxy | L4 + L7 | Service mesh, modern L7, observability | ⭐ Mesh / advanced |
| **6** | **[Traefik](https://traefik.io)** | OSS / enterprise | L7 (+TCP) | Docker/K8s **dynamic** discovery | ⭐ Containers |
| **7** | **K8s Gateway API / Ingress controllers** | Platform | Usually L7 | Cluster HTTP routing | ⭐ If on Kubernetes |
| **8** | **[Caddy](https://caddyserver.com)** | OSS | L7 | Simple auto-TLS reverse proxy | Small/self-host simplicity |
| **9** | **F5 BIG-IP** / enterprise ADC | Hardware/virtual | L4 + L7 | Regulated DC, deep enterprise features | Enterprise only |
| **10** | **Kernel L4 (IPVS / LVS)** | OS-level | L4 | Extreme scale L4 under HAProxy/keepalived | Specialist scale |

**Honorable:** SeeSaw (Google-style L4), MetalLB (bare-metal K8s), Pomerium/Cloudflare Tunnel (identity-aware proxy — not pure LB), Fly/Render/Vercel platform balancers (PaaS-managed).

---

## Comparison matrix

| Tool | Managed? | Dynamic backends | Config style | K8s-native | TLS ease | Ops debt |
|------|----------|------------------|--------------|------------|----------|----------|
| **AWS ALB/NLB** | Yes | Auto ASG/target groups | Cloud API/IaC | Via controller | ACM | **Low** on AWS |
| **Cloudflare** | Yes | Pools/health checks | Dashboard/API | External | Automatic | **Low** |
| **HAProxy** | No | Config/API | Declarative conf | Via ingress | Manual/certbot | Med |
| **NGINX** | No | Config/reload | Conf files | Ingress popular | Manual | Med |
| **Envoy** | No | xDS dynamic | YAML/xDS | Istio/Gateway | Flexible | Med–High |
| **Traefik** | No | **Auto-discover** | Labels/CRDs | Excellent | ACME built-in | Low–Med |
| **K8s Ingress/Gateway** | Hybrid | Service endpoints | K8s resources | Native | cert-manager | Med (cluster) |
| **Caddy** | No | Simple | Caddyfile | Possible | **Auto HTTPS** | **Lowest** DIY |
| **F5 BIG-IP** | Appliance | Enterprise | Enterprise UI | Integrations | Full suite | **High** cost/ops |
| **IPVS** | No | Kernel | ipvsadm/keepalived | MetalLB etc. | Pass-through | High skill |

---

## Deep dives

### 1. Cloud LB (AWS ALB / NLB, GCP, Azure) ⭐

| | |
|--|--|
| **ALB (L7)** | Path/host routing, WAF integration, HTTP/2, WebSockets |
| **NLB (L4)** | Ultra-low latency, static IP, TCP/UDP, TLS pass-through |
| **Pros** | No box to patch; scales with ASG; IaC (Terraform) |
| **Cons** | Cloud lock-in; cost at scale; multi-cloud harder |
| **Choose when** | Single-cloud production (most SaaS) |
| **Avoid when** | Pure on-prem / multi-cloud edge-first (consider Cloudflare) |

**Typical pattern:** Internet → **Cloudflare or ALB** → app ASG / K8s nodes.

---

### 2. Cloudflare (proxy + Load Balancing) ⭐

| | |
|--|--|
| **Pros** | Global Anycast, DDoS, CDN, SSL, health-checked origin pools, easy DNS failover |
| **Cons** | Vendor; orange-cloud changes client IP (use authentic headers carefully) |
| **Choose when** | Multi-region origins, want edge security without owning anycast |
| **Debt** | Low ops; Med lock-in |

---

### 3. HAProxy ⭐ self-host performance

| | |
|--|--|
| **Pros** | Battle-tested; excellent L4/L7; consistent latency under load; fine ACLs |
| **Cons** | Config discipline; less “auto magic” than Traefik |
| **Choose when** | Bare metal/VMs, high traffic, need stick tables / precise control |
| **Often paired with** | keepalived (VIP failover) |

---

### 4. NGINX / NGINX Plus ⭐

| | |
|--|--|
| **Pros** | Everywhere; reverse proxy + cache + LB; huge knowledge base |
| **Cons** | OSS dynamic upstream weaker than Envoy/Traefik; Plus is paid |
| **K8s note** | Community **ingress-nginx** vs F5 NGINX Ingress — track deprecation/migration in 2026 |
| **Choose when** | Classic reverse-proxy LB, static or semi-static upstreams |

---

### 5. Envoy ⭐ mesh / modern L7

| | |
|--|--|
| **Pros** | Dynamic config (xDS); first-class observability; gRPC/HTTP2; Istio data plane |
| **Cons** | Operational complexity if used alone without control plane |
| **Choose when** | Service mesh, advanced traffic shifting, multi-cluster |
| **Avoid when** | Single VM blog — overkill |

---

### 6. Traefik ⭐ containers

| | |
|--|--|
| **Pros** | Docker/K8s service discovery; Let’s Encrypt; dashboard; low ceremony |
| **Cons** | Historically softer at extreme RPS than HAProxy (benchmarks vary) |
| **Choose when** | Docker Compose / K8s ingress with frequent deploys |
| **Debt** | Low–Med |

---

### 7. Kubernetes Gateway API / Ingress ⭐ if K8s

| | |
|--|--|
| **What** | Platform API; implementation = NGINX, Envoy Gateway, Traefik, AWS LB Controller, etc. |
| **Pros** | Standard K8s resources; multi-team routing |
| **Cons** | Controller choice matters; Ingress annotations fragmented |
| **2026** | Prefer **Gateway API** for new designs; plan Ingress migrations carefully |
| **AWS** | **AWS Load Balancer Controller** → real ALB/NLB from K8s |

---

### 8. Caddy

| | |
|--|--|
| **Pros** | Automatic HTTPS; simple Caddyfile; great for small fleets |
| **Cons** | Less “enterprise LB” feature depth than HAProxy/Envoy |
| **Choose when** | Few services, want zero cert pain |
| **Debt** | **Low** for simple deploys |

---

### 9. F5 BIG-IP

| | |
|--|--|
| **Pros** | Deep L4–L7, compliance, hardware options |
| **Cons** | Cost, specialized operators |
| **Choose when** | Enterprise/regulated data centers mandate ADC |

---

### 10. IPVS / LVS (kernel L4)

| | |
|--|--|
| **Pros** | Kernel-speed L4; massive connection counts |
| **Cons** | No HTTP intelligence alone; needs health/orchestration layer |
| **Choose when** | Extreme L4 scale under keepalived/MetalLB patterns |

---

## Algorithms (know the basics)

| Algorithm | Use when |
|-----------|----------|
| **Round robin** | Stateless, equal backends |
| **Least connections** | Long-lived or uneven work |
| **Weighted** | Canary / different instance sizes |
| **IP hash / cookie stickiness** | Sticky sessions (prefer stateless apps instead) |
| **Least response time** | Heterogeneous latency |

**UDS apps:** Prefer **stateless** Next/Node + shared session store → avoid sticky sessions when possible.

---

## Recommended patterns with UDS apps

| Deploy shape | LB pick |
|--------------|---------|
| **Vercel / Netlify / managed PaaS** | Platform LB (you don’t pick) + optional Cloudflare DNS |
| **AWS single region** | **ALB** (HTTP) + optional **Cloudflare** front |
| **AWS + K8s** | **AWS LB Controller** → ALB/NLB |
| **Docker on VPS** | **Traefik** or **Caddy** |
| **Bare metal high traffic** | **HAProxy** (+ keepalived) or NGINX |
| **Multi-region global** | **Cloudflare LB** → regional ALB/NGINX |
| **Service mesh** | **Envoy** (Istio/Linkerd data plane) |
| **Simple side project** | Caddy or Cloudflare proxy only |

---

## Decision tree

```text
On a PaaS (Vercel etc.)?
  → Use platform; optional Cloudflare in front

Single cloud, production web/API?
  → Managed L7 (ALB / GCP HTTP(S) LB)

Need multi-region + DDoS + CDN?
  → Cloudflare → origins

Kubernetes?
  → Gateway API / Ingress controller (Traefik, Envoy Gateway, NGINX, or AWS LB Controller)

Docker Compose / small VPS fleet?
  → Traefik or Caddy

Max control, VMs, high RPS?
  → HAProxy (or NGINX)

Mesh / advanced L7 policies?
  → Envoy

Enterprise hardware mandate?
  → F5
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Cloudflare (edge) + AWS ALB (regional L7) |
| **Domain** | Stack / Ops |
| **Why** | Low ops debt, TLS/DDoS at edge, path routing in region |
| **Rejected** | Self-managed Envoy mesh — overkill for single service web app |
| **Debt risk** | Low (cloud costs; document origin auth) |
| **Source** | docs/research/top-load-balancers-2026.md |
```

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **Health checks required** | Unhealthy nodes must leave the pool |
| **TLS at edge** | Prefer terminate at LB/CDN; re-encrypt to origin if needed |
| **Don’t double-LB without reason** | Cloudflare + ALB + NGINX + Traefik = latency tax |
| **Stateless apps** | Avoid sticky sessions as architecture crutch |
| **Logs + metrics** | 5xx rates, target health, latency p95 |
| **Fail closed on auth** | Never bypass auth on “backup” origin |
| **K8s** | Plan for Ingress-NGINX lifecycle / Gateway API |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Match LB to deploy shape | Run HAProxy because a blog said so on Vercel |
| L7 for HTTP path canaries | L7 for Postgres connections |
| One clear TLS boundary | Mystery certs on every hop |
| IaC the LB | Click-ops only production |
| Document real client IP headers | Trust `X-Forwarded-For` blindly |

---

## References

- Contabo — Best open source load balancers 2026  
- Xurrent — Top load balancers 2026 (cloud, enterprise, OSS)  
- L4 vs L7 load balancing guides (OneUptime, A10, Gravitee)  
- HAProxy, NGINX, Envoy, Traefik, Caddy, Cloudflare, AWS ELB documentation  
- K8s Ingress vs Gateway API / AWS Load Balancer Controller notes  

**Last research pass:** 2026-07-17
