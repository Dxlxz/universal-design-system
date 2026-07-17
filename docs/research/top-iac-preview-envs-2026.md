# Top IaC & preview environments (2026 research)

**Purpose:** Decide **when** to use Infrastructure as Code vs **platform preview deploys**, how to run ephemeral environments safely, and how to avoid Terraform-theater on a single Vercel app.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Preview URLs are a **UI quality multiplier** for UDS — designers/devs click a PR and see real tokens/components. Previews need env parity (auth, feature flags) without prod secrets or prod data.  
**Scope:** Terraform/OpenTofu, Pulumi, CDK, SST; Vercel/Cloudflare/Netlify previews; ephemeral envs; seed data; per-preview secrets; cost controls. Not: full multi-cloud networking treatise; not K8s-only (see containers research).

**Companions:** [`top-hosting-2026.md`](./top-hosting-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) · [`top-containers-k8s-wsl-2026.md`](./top-containers-k8s-wsl-2026.md) · [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) · [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-observability-2026.md`](./top-observability-2026.md)

Sources: OpenTofu/Terraform 2026 state; Pulumi vs Terraform comparisons; AWS CDK / SST v3 docs; Vercel/Netlify/Cloudflare preview environment guides; ephemeral env cost control writeups; “don’t Terraform your frontend host” platform-eng notes.

---

## Two problems people glue together

| Problem | Question | Typical answer |
|---------|----------|----------------|
| **Preview UI** | How does every PR get a URL? | Vercel / CF Pages / Netlify previews |
| **Long-lived infra** | How do we manage cloud resources reproducibly? | Terraform/OpenTofu, Pulumi, CDK… |
| **Ephemeral full stack** | PR gets UI + API + DB + seed? | Platform previews + optional IaC/scripts; or SST/Pull request envs |
| **Local parity** | How do devs run close to prod? | Compose / local defaults — not full Terraform apply per laptop |

**Rule:** **Platform previews for UI by default.** IaC when infra is multi-service, multi-cloud, regulated, or long-lived beyond what the PaaS button covers.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Don’t Terraform a single Vercel app** | Vendor git integration already is the deploy IaC |
| **One state backend & locking** | Dual state = dual reality |
| **Preview ≠ production data** | No prod DB clones with PII without scrubbing/policy |
| **Secrets per environment tier** | Preview secrets separate from prod (Doppler configs, etc.) |
| **TTL / auto-teardown on ephemerals** | Zombie envs burn money |
| **Plan in CI; apply with guardrails** | `plan` on PR; `apply` on main/protected |
| **Least privilege CI roles** | OIDC to cloud > long-lived access keys |
| **Seed, don’t scrape prod** | Synthetic seed packs for previews |
| **Document who owns destroy** | Orphans are hidden debt |

---

## Top 10

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **Platform preview deploys** (Vercel / CF / Netlify) | PaaS previews | UI PR review, UDS visual checks | ⭐ **Default for frontend** |
| **2** | **[OpenTofu](https://opentofu.org) / [Terraform](https://www.terraform.io)** | Declarative IaC | Multi-resource cloud, shared modules, enterprise | ⭐ **Default general IaC** |
| **3** | **[Pulumi](https://www.pulumi.com)** | IaC as real languages | TS/Python teams wanting typechecked infra | ⭐ When team wants code not HCL |
| **4** | **[AWS CDK](https://aws.amazon.com/cdk/)** | AWS-centric constructs | Deep AWS, CloudFormation under the hood | ⭐ AWS-only construct model |
| **5** | **[SST](https://sst.dev)** | Full-stack cloud + DX | TS apps on AWS with linked resources | ⭐ TS app+infra colocated on AWS |
| **6** | **Ephemeral preview envs** (PR full stack) | Process + tooling | API+DB per PR when integration needs it | When UI-only preview isn’t enough |
| **7** | **Seed data packs** | Data | Safe demo content per preview | ⭐ Always with ephemerals |
| **8** | **Per-preview secrets** | Config | Isolated keys, feature flags | ⭐ Required |
| **9** | **Cost controls** (TTL, budgets, scale-to-zero) | FinOps | Stop preview bill shock | ⭐ Required past hobby |
| **10** | **GitOps apply path** (PRs for infra) | Workflow | Reviewable infra changes | ⭐ When IaC is real |

**Honorable:** Terraform CDK (CDKTF), Crossplane, Ansible (config more than cloud provision), Azure Bicep, Google Deployment Manager (legacy-ish), Winglang, Docker Compose for local only, Kubernetes manifests/Helm (workloads — see containers), Railway/Render preview patterns, GitHub Environments + protection rules.

---

## Comparison matrix

| Tool / approach | Language | Multi-cloud | Preview UX | Learning | Ops debt | Best default for |
|-----------------|----------|-------------|------------|----------|----------|------------------|
| **Vercel/CF/Netlify preview** | N/A (git) | N/A | **Best UI** | Low | **Lowest** | Frontend PRs |
| **OpenTofu/Terraform** | HCL | **Strong** | DIY | Med | Med | General infra |
| **Pulumi** | TS/Go/Py/… | Strong | DIY | Med | Med | Code-first teams |
| **AWS CDK** | TS/Python/… | AWS-focused | DIY | Med–High | Med | AWS construct graphs |
| **SST** | TS | AWS-focused | Good app DX | Med | Low–Med | TS products on AWS |
| **Compose only** | YAML | Local | Local URLs | Low | Low local / weak prod | Dev laptops |
| **Full K8s per PR** | YAML/Helm | Via cluster | Heavy | High | **High** | Rare; platform teams |

---

## Deep dives

### 1. Platform preview deploys ⭐ default for UDS UI

| Platform | Preview strength |
|----------|------------------|
| **Vercel** | Best-in-class Next previews, comments, protection options |
| **Cloudflare Pages** | Good preview URLs; Workers preview flows |
| **Netlify** | Excellent classic deploy previews |

| | |
|--|--|
| **Pros** | Zero Terraform; instant UI feedback; perfect for `@uds/react` consumer apps |
| **Cons** | Backend/data parity limited unless you add services |
| **Choose when** | Most frontend PRs; design system visual acceptance |
| **Avoid expanding into** | “We need EKS so previews are realistic” for CSS changes |

**UDS:** Require preview URLs on UI PRs when the host supports them ([`top-hosting-2026.md`](./top-hosting-2026.md)).

---

### 2. OpenTofu / Terraform ⭐ default general IaC

| | |
|--|--|
| **Pros** | Huge provider ecosystem, modules, plan/apply culture, OpenTofu as open fork path |
| **Cons** | State management responsibility; HCL limitations; easy sprawl of root modules |
| **Choose when** | VPCs, managed DBs, DNS, IAM, multi-env long-lived resources |
| **Avoid when** | Only resource is “a Vercel project” already managed in UI/git |

**State:** Remote backend (S3+Dynamo, GCS, Terraform Cloud/Tofu backends) + locking **required**.

**CI pattern:** `fmt` → `validate` → `plan` (PR comment) → `apply` (main / manual approval).

---

### 3. Pulumi ⭐ code-as-infra teams

| | |
|--|--|
| **Pros** | Real TypeScript/Python, abstractions, testing patterns familiar to app devs |
| **Cons** | Team must treat infra code with app-level rigor; state still exists |
| **Choose when** | Org rejects HCL; wants shared libraries in TS |
| **Avoid when** | Ops team standardized on Terraform modules already |

---

### 4. AWS CDK ⭐ AWS construct graphs

| | |
|--|--|
| **Pros** | High-level constructs, AWS-first, CloudFormation change sets |
| **Cons** | AWS gravity; CFN layer debugging; multi-cloud not the point |
| **Choose when** | AWS-only and construct model fits team |

---

### 5. SST ⭐ TS app + AWS infra DX

| | |
|--|--|
| **Pros** | Links Next/API/etc. to AWS resources with strong local/dev UX; modern full-stack AWS path |
| **Cons** | AWS-centric; another mental model vs pure Terraform |
| **Choose when** | Building the product *on* AWS with colocated infra definitions |
| **Pair with** | Still may use Terraform for org foundation (SSO, org trail) |

---

### 6. Ephemeral full-stack preview envs

When UI-only preview is **not** enough (migrations, multi-service integration):

| Piece | Practice |
|-------|----------|
| **Trigger** | PR open / synchronize |
| **Create** | Namespace / stack / compose project named by PR number |
| **Migrate** | Run migrations against **preview DB** |
| **Seed** | Synthetic data pack |
| **URL** | Comment on PR |
| **Destroy** | On PR close + nightly TTL sweeper |

**Tools:** Host previews + scripted DB; Pulumi/Tofu ephemeral workspaces; environment-as-service vendors; K8s namespaces (only if you already run K8s).

---

### 7. Seed data packs ⭐

| Do | Don’t |
|----|-------|
| Checked-in seed scripts / anonymized fixtures | Unfiltered prod dumps in personal previews |
| Deterministic IDs for demo accounts | Random chaos every deploy with no docs |
| Cover empty + happy + edge entities | Only happy-path mega dataset |
| Respect tenancy | Single shared preview DB for all PRs mutating each other |

---

### 8. Per-preview secrets ⭐

| Tier | Examples |
|------|----------|
| **Production** | Real payment keys, prod DB |
| **Preview / staging** | Test Stripe keys, isolated DB, fake SMS |
| **Local** | Personal or shared-dev secrets |

| Rule | Detail |
|------|--------|
| **No prod secrets in preview** | Compromise blast radius |
| **OAuth redirect allowlists** | Include preview URL patterns carefully |
| **Feature flags** | Default safe; enable per preview if needed |
| **Tooling** | Doppler configs, Vercel env targets, GitHub Environments — see [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) |

---

### 9. Cost controls ⭐

| Control | Why |
|---------|-----|
| **TTL / auto-delete** | PR closed or 7-day idle |
| **Scale-to-zero** | Preview API when idle |
| **Shared read-only services** | One preview Redis/Meilisearch with key prefix — only if safe |
| **Budget alerts** | AWS/GCP budgets; Vercel spend caps |
| **Size tiers** | “Full stack preview” only when label `needs-full-preview` |

```text
Every PR spins 3× prod-sized RDS
  → bankruptcy pattern; use small instances + TTL
```

---

### 10. GitOps / PR for infra ⭐

| Practice | Detail |
|----------|--------|
| **Infra changes via PR** | Review plan output |
| **Protected apply** | Approvals for prod |
| **No laptop apply to prod** | Break-glass only, audited |
| **Module versioning** | Pin modules; don’t float `:latest` |

---

## Decision tree

```text
Change is UI/CSS/UDS components on Next/static host?
  → Platform preview only ⭐ (Vercel/CF/Netlify)
  → Do not open Terraform ticket

Need long-lived cloud resources (VPC, DB, IAM, DNS, queues)?
  → OpenTofu/Terraform ⭐ (or Pulumi if code-first)
  → Remote state + plan on PR

AWS-only product, want app-linked infra DX?
  → SST ⭐ or CDK
  → Foundation accounts may still be Tofu

Multi-cloud or heavy enterprise module library?
  → OpenTofu/Terraform

PR needs real API + migrations + seed to review?
  → Ephemeral stack with TTL ⭐
  → else UI preview + shared staging API may suffice

Tempted to Terraform the Vercel project and the DNS and the team’s Slack?
  → Host UI on platform; IaC for true cloud resources only

Prod data in previews?
  → No unless scrubbed + legal OK; prefer seeds
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vercel previews for UI; OpenTofu for AWS VPC/RDS/SQS; Doppler preview config |
| **Domain** | Stack |
| **Why** | UI velocity without infra theater; IaC only for long-lived AWS resources |
| **Rejected** | Per-PR full prod-sized RDS for every CSS PR — cost + noise |
| **Debt risk** | Low — TTL sweeper + plan-on-PR for Tofu |
| **Source** | docs/research/top-iac-preview-envs-2026.md |
```

---

## Recommended stacks with UDS

| App shape | Previews + IaC |
|-----------|----------------|
| **UDS Next consumer** | **Vercel previews** ⭐; no app Terraform |
| **Static kit / Storybook** | CF Pages / Chromatic / Vercel |
| **API on Railway/Render** | Platform PR envs if available; else staging |
| **API on AWS/GCP** | Tofu/Pulumi for data plane; CI OIDC |
| **Full-stack AWS TS** | SST or CDK + preview strategy documented |
| **Enterprise multi-account** | Tofu modules + GitOps apply + budgets |
| **Design system monorepo** | CI `pnpm verify`; Storybook preview host — not EKS |

---

## PaaS preview vs IaC ephemeral (cheat sheet)

| Need | Prefer |
|------|--------|
| See button spacing on a PR | Platform UI preview |
| Test auth redirect on preview URL | Platform preview + preview OAuth config |
| Validate migration on real Postgres | Ephemeral DB or dedicated PR DB |
| Review IAM/VPC change | Terraform/Pulumi plan |
| Multi-region failover | Long-lived IaC, not PR envs |
| Load test | Separate non-PR environment |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Terraform for only a Vercel site | Platform git deploy |
| No state locking | Remote backend + lock |
| Prod secrets in all preview envs | Tiered secrets |
| Eternal preview stacks | Destroy on close + TTL |
| Manual console drift + IaC | Import or abandon one source of truth |
| Every PR = full production clone | Labels/tiers for expensive previews |
| Laptop `apply` to prod | CI + approvals |
| Seed from live prod PII | Synthetic / scrubbed |

```text
“We’ll use Terraform + EKS so previews match prod”
  → ship PaaS previews first; add realism where bugs actually hide
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Vercel/CF previews for UDS UI PRs | Skip previews “we’ll check main” |
| Tofu/Pulumi for real cloud graphs | IaC cosplay for managed PaaS-only apps |
| Plan on PR, apply on main | Unreviewed apply to prod |
| Preview secrets + test keys | Prod Stripe live key on PR previews |
| TTL and budgets | Zombie environments |
| Seed packs | Unfiltered prod DB for every contractor PR |

---

## Related research

| Doc | Why |
|-----|-----|
| [`top-hosting-2026.md`](./top-hosting-2026.md) | Where apps run; PaaS vs K8s |
| [`top-cicd-2026.md`](./top-cicd-2026.md) | Plan/apply pipelines, monorepo CI |
| [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) | Preview vs prod configs |
| [`top-containers-k8s-wsl-2026.md`](./top-containers-k8s-wsl-2026.md) | When containers/K8s enter the chat |
| [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) | Preview DBs and migrations |
| [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) | DNS for preview hostnames |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | CI scanning of infra |
| [`top-observability-2026.md`](./top-observability-2026.md) | Don’t page on preview noise |
| [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) | Flags in preview tiers |

---

## References

- OpenTofu and Terraform state/backend documentation  
- Pulumi vs Terraform 2025–2026 comparisons  
- AWS CDK and SST documentation  
- Vercel / Netlify / Cloudflare deploy preview guides  
- Ephemeral environment cost control & TTL patterns  
- OIDC GitHub Actions → cloud role assumption guides  

**Last research pass:** 2026-07-17
