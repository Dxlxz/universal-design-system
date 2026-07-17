# Top 10 hosting & deploy platforms (2026 research)

**Purpose:** Host UDS-powered frontends and APIs with minimal ops debt — pick the right PaaS, edge, cloud, or VPS tier.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Hosting does not change tokens/components; it affects latency, preview URLs, env config, SSR/edge runtime limits, and TLS.  
**Scope:** Web/app hosting, serverless/containers, when PaaS is enough vs Kubernetes, multi-region cost/ops tradeoffs.

Sources: Vercel/Netlify/Cloudflare comparisons 2026, AWS Amplify vs ECS vs Lambda patterns, Fly.io/Railway/Render roundups, Cloud Run docs, DigitalOcean App Platform, “PaaS vs K8s” ops debt guides.

---

## Hosting layers (don’t confuse them)

| Layer | Job | Examples |
|-------|-----|----------|
| **DNS / edge** | Anycast, CDN, WAF | Cloudflare, cloud CDN |
| **App platform (PaaS)** | Git → build → URL | Vercel, Netlify, Railway, Render, DO App Platform |
| **Serverless functions** | Event/request compute | Lambda, Workers, Cloud Functions |
| **Containers (managed)** | Run Docker images | Cloud Run, ECS Fargate, Fly Machines |
| **Orchestration** | Multi-service control plane | Kubernetes (EKS/GKE/AKS), Nomad |
| **IaaS / VPS** | You own the VM | DigitalOcean Droplet, Hetzner, EC2 |
| **Static / object** | HTML/assets | R2, S3+CloudFront, Pages static |

**Rule:** Prefer the **highest abstraction that fits constraints**. Jumping to K8s for a marketing site is hidden debt.

---

## Top 10

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[Vercel](https://vercel.com)** | PaaS (Next-first) | Next.js product + previews | ⭐ **Default Next frontend** |
| **2** | **[Cloudflare](https://www.cloudflare.com)** Pages / Workers | Edge PaaS + compute | Global edge, Workers APIs, static+SSR | ⭐ Edge / cost-aware |
| **3** | **AWS** Amplify / ECS / Lambda | Full cloud spectrum | Enterprise AWS-native | ⭐ When already on AWS |
| **4** | **[Fly.io](https://fly.io)** | Global containers | Docker close to users, sockets | ⭐ Container multi-region lite |
| **5** | **[Railway](https://railway.app)** | PaaS | Full-stack apps + DB side-by-side | ⭐ Fast backend/MVP |
| **6** | **[Render](https://render.com)** | PaaS | Web services, workers, cron, Postgres | Strong Heroku-class |
| **7** | **[Netlify](https://www.netlify.com)** | PaaS | Jamstack, forms, edge functions | Marketing / static-heavy |
| **8** | **[DigitalOcean App Platform](https://www.digitalocean.com/products/app-platform)** | PaaS | Simple DO ecosystem apps | Simple mid-tier |
| **9** | **[Google Cloud Run](https://cloud.google.com/run)** | Managed containers | Scale-to-zero containers on GCP | ⭐ Container default on GCP |
| **10** | **Self-VPS** (DO/Hetzner/EC2 + Caddy/Traefik) | DIY | Full control, predictable $ | When ops is intentional |

**Honorable:** Azure App Service/Container Apps, Coolify/CapRover (self-PaaS), Porter, Heroku (legacy), Supabase hosting (if BaaS-first), Firebase Hosting, Deno Deploy, AWS App Runner, Kubernetes (see PaaS vs K8s below — not a “host brand,” an ops model).

---

## Comparison matrix

| Platform | Best runtime fit | Preview deploys | Scale-to-zero | Regions | Ops debt | Pricing feel |
|----------|------------------|-----------------|---------------|---------|----------|--------------|
| **Vercel** | Next.js | **Excellent** | Yes (serverless) | Edge network | **Lowest** for Next | Can spike with traffic/functions |
| **CF Pages/Workers** | Static, Workers, some frameworks | Good | Yes | **Global edge** | Low | Often **cheap** at scale |
| **AWS Amplify** | Frontends + simple backends | Good | Yes | AWS regions | Low–Med | AWS bill complexity |
| **AWS ECS/Lambda** | Containers / functions | DIY | Lambda yes; ECS no | Full AWS | Med–High | Fine-grained; easy to overbuild |
| **Fly.io** | Docker | Via CI | Machines model | Many PoPs | Low–Med | Usage + machines |
| **Railway** | Docker/Nixpacks | Good | Partial | Growing | **Low** | Usage-based simplicity |
| **Render** | Docker/native | Good | Free tier caveats | Multi | Low | Clear service pricing |
| **Netlify** | Static + functions | Excellent | Yes | CDN | Low | Bandwidth/functions |
| **DO App Platform** | Containers/buildpacks | OK | Limited | DO regions | Low | Predictable |
| **Cloud Run** | Containers | Via CI | **Yes** | GCP regions | Low–Med | Request + CPU friendly |
| **Self-VPS** | Anything | DIY | No (always on) | Your choice | **High** | Flat cheap |

---

## Deep dives

### 1. Vercel ⭐ default for Next + UDS React apps

| | |
|--|--|
| **Pros** | Best-in-class Next.js DX, preview URLs per PR, edge/serverless, Analytics/Speed Insights optional |
| **Cons** | Cost at scale; vendor runtime constraints; not ideal as sole host for heavy long-running workers |
| **Choose when** | Product UI is Next + `@uds/react` + Tailwind v4 |
| **Avoid when** | Non-Next polyglot fleets needing one container platform for everything |
| **Pair with** | API on Railway/Fly/Cloud Run/AWS if backend outgrows serverless; Cloudflare DNS optional |

**UDS:** Preview deploys are perfect for Storybook-ish visual checks of facade components in real product shells.

---

### 2. Cloudflare Pages / Workers ⭐ edge & cost-aware

| | |
|--|--|
| **Pages** | Git-integrated static/SSR frameworks, global CDN |
| **Workers** | V8 isolates at edge; KV/D1/R2/Queues ecosystem |
| **Pros** | Latency, DDoS, price/performance; R2 storage synergy |
| **Cons** | Node API compatibility gaps vs full Node; framework matrix matters |
| **Choose when** | Edge-first APIs, static/marketing, Workers backends, cost control |
| **Avoid when** | Need long Node-native workloads without adapters |

**Pattern:** Cloudflare edge (Pages/Workers) + R2 for assets; optional origin containers for heavy jobs.

---

### 3. AWS (Amplify / ECS / Lambda) ⭐ when AWS is the org cloud

| Product | Use when |
|---------|----------|
| **Amplify Hosting** | Frontend CI/CD on AWS with less container ops |
| **Lambda + API Gateway / Function URLs** | Event-driven, spiky APIs |
| **ECS Fargate** | Long-running containers without managing EC2 |
| **EKS** | True K8s need (see below) — not default |

| | |
|--|--|
| **Pros** | Enterprise IAM, VPC, compliance catalog, deep services |
| **Cons** | Console sprawl; easy to assemble 6 services where PaaS was enough |
| **Choose when** | Existing AWS accounts, VPC/private networking, enterprise SSO |
| **Debt** | Med–High if every feature gets a new AWS product |

---

### 4. Fly.io ⭐ global containers without full K8s

| | |
|--|--|
| **Pros** | Docker-first, multi-region placement, good for WebSockets/TCP, Firecracker VMs |
| **Cons** | Not “git push magic” as deep as Vercel for Next; you own more app packaging |
| **Choose when** | Need containers near users; persistent or regional placement |
| **Avoid when** | Pure static marketing site |

---

### 5. Railway ⭐ full-stack MVP / backend companion

| | |
|--|--|
| **Pros** | Extremely fast from repo to URL; DBs/redis/plugins beside services; great DX |
| **Cons** | Serious multi-region enterprise controls thinner than AWS/GCP |
| **Choose when** | API + worker + Postgres for product backend; pair with Vercel frontend |
| **Debt** | Low for startups; plan exit (Docker) if enterprise procurement later |

---

### 6. Render

| | |
|--|--|
| **Pros** | Web services, background workers, cron, managed Postgres; Heroku-like mental model |
| **Cons** | Cold starts / free-tier limitations historically; less “edge” story |
| **Choose when** | Classic multi-service PaaS without AWS complexity |
| **Debt** | Low–Med |

---

### 7. Netlify

| | |
|--|--|
| **Pros** | Excellent static/Jamstack, split testing, forms, identity legacy, edge functions |
| **Cons** | Next/advanced SSR gravity weaker than Vercel in many teams’ minds |
| **Choose when** | Marketing sites, docs, content-heavy frontends |
| **UDS** | Fine for pure `@uds/css` static playgrounds |

---

### 8. DigitalOcean App Platform

| | |
|--|--|
| **Pros** | Simple pricing, DO ecosystem (Spaces, managed DB), less ceremony than AWS |
| **Cons** | Fewer edge/global features than CF/Vercel |
| **Choose when** | Team already on DO; want PaaS not Droplet SSH |

---

### 9. Google Cloud Run ⭐ managed containers on GCP

| | |
|--|--|
| **Pros** | Scale-to-zero containers, HTTP-driven, solid IAM, Cloud SQL adjacency |
| **Cons** | GCP learning curve; cold starts if mis-sized |
| **Choose when** | Docker image + request traffic; GCP is org cloud |
| **Pattern** | Build in CI → Artifact Registry → Cloud Run; frontend may still be Vercel/CF |

---

### 10. Self-VPS ⭐ intentional ops only

| | |
|--|--|
| **What** | Droplet / Hetzner / EC2 + Caddy/Traefik + Docker Compose |
| **Pros** | Predictable cost, full control, great for homelab/small products |
| **Cons** | You own patches, backups, failover, TLS, monitoring |
| **Choose when** | Ops skill is a strength; compliance requires specific region/hardware |
| **Avoid when** | Team cannot page on-call for disk full / cert expiry |

**Minimal healthy VPS:** Caddy (auto HTTPS) or Traefik, Compose, off-box backups, Uptime monitor, unattended security updates.

---

## PaaS vs Kubernetes (decide deliberately)

| | **PaaS** (Vercel, Railway, Render, Cloud Run…) | **Kubernetes** |
|--|-----------------------------------------------|----------------|
| **Unit** | Service / deployment from git or image | Pods, Deployments, Services, Ingress |
| **Who runs control plane** | Vendor | You or managed EKS/GKE/AKS (still ops-heavy) |
| **Best for** | Most products until multi-team platform needs | Many services, custom schedulers, strict multi-tenant platforms |
| **Time to first URL** | Minutes | Days–weeks (even with managed K8s) |
| **Hidden debt** | Vendor limits, cost cliffs | YAML, upgrades, networking, observability stack |

### When PaaS is enough (default)

- One or few services (web + API + worker)
- Standard HTTP apps, managed DB
- Team size &lt; platform engineering team
- Need previews and velocity more than cluster flexibility

### When K8s is justified

- Many teams deploy independently with platform standards
- Custom networking, sidecars, mesh, GPU pools, multi-tenant isolation
- Org already runs a platform team and golden paths
- Regulatory/process requires specific orchestration (sometimes)

### Anti-pattern

```text
“We’ll use EKS so we can scale later”
  → ship on PaaS/Cloud Run first; re-evaluate at real multi-service pain
```

**UDS apps:** Prefer **Vercel/CF + one container/API host**. K8s is not required to use `@uds/react`.

---

## Decision tree

```text
Primary app is Next.js product UI?
  → Vercel ⭐ (or Cloudflare if edge/cost-first and framework support OK)

Mostly static / marketing / docs?
  → Cloudflare Pages or Netlify (or Vercel static)

Need edge compute / Workers model?
  → Cloudflare Workers (+ Pages)

Backend is Docker, want scale-to-zero, on GCP?
  → Cloud Run ⭐

Backend is Docker, multi-region lite, sockets?
  → Fly.io

Full-stack MVP with DB beside services?
  → Railway or Render

Org is AWS-first enterprise?
  → Amplify (frontend) and/or Lambda/ECS (API) — not EKS by default

Org is GCP-first containers?
  → Cloud Run

Need maximum control / flat VPS cost and accept ops?
  → Self-VPS + Caddy/Traefik + Compose

Many teams, platform org, mesh, complex multi-service?
  → Managed Kubernetes (EKS/GKE/AKS) + platform golden path
  → else stay on PaaS

Tempted to run K8s for a single Next app?
  → No — Vercel/CF
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vercel (Next + UDS UI) + Railway or Cloud Run (API) |
| **Domain** | Stack |
| **Why** | Preview DX for frontend; containers only where Node/long-running needs demand |
| **Rejected** | EKS day one — platform ops without platform team |
| **Debt risk** | Low — document env parity; single observability vendor |
| **Source** | docs/research/top-hosting-2026.md |
```

---

## Recommended stacks with UDS

| App shape | Hosting |
|-----------|---------|
| **UDS consumer Next app** | **Vercel** |
| **Static kit / HTML playground** | Cloudflare Pages or Netlify |
| **API + worker + Postgres** | Railway or Render or Cloud Run + managed DB |
| **Global low-latency API** | Cloudflare Workers or Fly |
| **Enterprise AWS** | Amplify or S3+CloudFront (static); ECS/Lambda (API) |
| **Enterprise GCP** | Cloud Run + Cloud CDN |
| **Self-host** | VPS + Docker Compose + Caddy; optional Coolify |
| **Design system packages** | Not “hosted” — publish to registry; Storybook on Vercel/Pages |

---

## Env, previews, and UI quality

| Concern | Practice |
|---------|----------|
| **Preview URLs** | Required for UI PRs when possible (Vercel/Netlify/CF) |
| **Env parity** | `preview` / `production` secrets; never commit `.env` |
| **SSR/edge limits** | Know execution time/memory; heavy image work → background/media CDN |
| **CORS / cookies** | Explicit for API on separate host |
| **Status pages** | Host ≠ monitoring; add uptime checks |
| **A11y** | Hosting doesn’t fix contrast — still UDS tokens |

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **Highest abstraction first** | PaaS before K8s before custom mesh |
| **One primary frontend host** | Don’t dual-deploy Vercel + Netlify “for fun” |
| **Split FE/BE deliberately** | Document which host owns what |
| **Containers need CI** | Build in CI; don’t build on laptops for prod |
| **Cost alerts** | Serverless bills can surprise — set budgets |
| **Backups** | Managed DB ≠ you checked restore |
| **Regions** | Pick for users + compliance; don’t multi-region cosplay |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Vercel/CF for Next/static UI | EKS for a brochure site |
| Pair FE PaaS + simple API host | Six AWS services for one CRUD API |
| Preview deploys on UI PRs | “Works on my machine” only |
| Scale-to-zero when traffic is spiky | Always-on fleet for hobby hits |
| Managed DB with backups | SQLite on one VPS as only prod without backup plan |
| Exit strategy (Docker image) | Proprietary-only build with no portable artifact |

---

## Cost & ops quick signals

| Signal | Prefer |
|--------|--------|
| Traffic spiky, tiny team | Serverless/PaaS scale-to-zero |
| Steady 24/7 high load | Reserved containers / VPS math |
| Global read-heavy static | Cloudflare |
| Next product surface | Vercel |
| Strict VPC / enterprise IAM | AWS/GCP/Azure native |
| Learning K8s “for resume” | Not a product reason |

---

## References

- Vercel vs Netlify vs Cloudflare Pages 2026 frontend hosting comparisons  
- Fly.io, Railway, Render platform documentation & pricing models  
- AWS Amplify Hosting vs ECS Fargate vs Lambda decision guides  
- Google Cloud Run vs GKE “when to graduate” articles  
- PaaS vs Kubernetes ops-debt writeups (platform engineering)  
- DigitalOcean App Platform vs Droplets guidance  

**Last research pass:** 2026-07-17
