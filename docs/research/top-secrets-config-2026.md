# Top secrets & configuration tooling (2026 research)

**Purpose:** Choose how apps using UDS handle secrets and env config — local DX, CI, cloud runtime — without leaking keys into clients or committing `.env` debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS note:** Design system packages ship **no product secrets**. Consumer apps and playgrounds need a clear secrets story. Never put private keys in Storybook builds or public Vite `VITE_*` without intent.  
**Companions:** [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) · [`agents/decisions/dx.md`](../../agents/decisions/dx.md) · [`top-containers-k8s-wsl-2026.md`](./top-containers-k8s-wsl-2026.md)

Sources: Doppler; Infisical; HashiCorp Vault; AWS SSM Parameter Store / Secrets Manager; 1Password Connect; dotenv ecosystem; sealed-secrets; SOPS; Vercel/Cloudflare env models; age encryption; 12-factor config practices 2025–2026.

---

## Layers of configuration

| Layer | Examples | Secret? |
|-------|----------|---------|
| **Public runtime config** | `NEXT_PUBLIC_*`, feature flags (non-sensitive), API base URLs | No |
| **Server secrets** | DB URLs, session keys, OAuth client secrets | **Yes** |
| **Build-time secrets** | Signing keys, private npm tokens in CI | **Yes** |
| **Local developer secrets** | Personal API keys, local DB | **Yes** (per-dev or shared-dev) |
| **Edge / platform env** | Vercel/CF project env, Workers secrets | Mix |
| **Orchestration secrets** | K8s Secrets, CSI drivers | **Yes** |
| **Encrypted-at-rest in git** | SOPS, age, sealed-secrets | Ciphertext only |

**Rule:** Public design tokens ≠ secrets. Brand OKLCH values are public; Auth client **secrets** are not.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Never commit plaintext secrets** | Git history is forever |
| **Client bundles only public keys** | Anything `NEXT_PUBLIC_` / `VITE_` is public |
| **One secrets manager per environment tier** | Dual Doppler + random Slack = drift |
| **Least privilege** | Scoped tokens per app/service |
| **Rotate on leak / offboarding** | Process > tool |
| **Separate prod vs preview vs local** | Preview env ≠ prod DB |
| **`.env.example` without values** | Documents keys; not secrets |
| **CI pulls secrets at runtime** | Not long-lived secrets in logs |

---

## Top tools

| # | Tool | Type | Best for | UDS / app stance |
|---|------|------|----------|------------------|
| **1** | **[Doppler](https://www.doppler.com)** | Secrets platform | Sync secrets across local, CI, cloud | ⭐ **Default SaaS DX** |
| **2** | **[Infisical](https://infisical.com)** | OSS + cloud secrets | Self-host option, good DX | ⭐ **Default OSS-friendly** |
| **3** | **[HashiCorp Vault](https://www.vaultproject.io)** | Enterprise secrets | Dynamic secrets, complex org policy | Enterprise / high control |
| **4** | **AWS SSM Parameter Store / Secrets Manager** | Cloud-native AWS | AWS-only stacks, IAM auth | ⭐ If AWS-native |
| **5** | **[1Password Connect](https://developer.1password.com/docs/connect/)** / Secrets Automation | Password-manager ops | Teams already on 1Password | Strong SMB/team path |
| **6** | **dotenv** (`.env` + loaders) | Local files | Local-only thin layer | ⭐ Local **with** gitignore |
| **7** | **[sealed-secrets](https://github.com/bitnami-labs/sealed-secrets)** | K8s encrypted secrets | GitOps K8s | ⭐ K8s GitOps path |
| **8** | **[SOPS](https://github.com/getsops/sops)** (Mozilla) | File encryption | Encrypt YAML/JSON/env in git | ⭐ Multi-cloud GitOps |
| **9** | **Vercel / Cloudflare env & secrets** | Platform config | Hosting-native env for apps | ⭐ Use platform for deploys |
| **10** | **[age](https://github.com/FiloSottile/age)** | Modern encryption | Simple encrypt/decrypt, SOPS backend, small tools | ⭐ Primitives / simple flows |

**Honorable:** Google Secret Manager, Azure Key Vault, Doppler alternatives (EnvKey, Chamber), `direnv`, Doppler + Vercel integration, External Secrets Operator (K8s), git-crypt (legacy-ish), Ansible Vault, Fly.io secrets, Railway/Render env UIs, npm `dotenv-vault` (evaluate carefully), GitHub Actions secrets/OIDC, GitLab CI variables.

---

## Comparison matrix

| Tool | Local DX | CI | K8s/GitOps | Self-host | Complexity | Lock-in |
|------|----------|----|------------|-----------|------------|---------|
| **Doppler** | **Excellent** | Excellent | Good | Limited | Low | Med SaaS |
| **Infisical** | Excellent | Excellent | Good | **Yes** | Low–Med | Low–Med |
| **Vault** | Med | Strong | Strong | **Yes** | **High** | Med ops |
| **AWS SSM/SM** | OK (AWS UX) | Strong on AWS | Via CSI/ESO | N/A | Med | AWS |
| **1Password Connect** | Good (human-first) | Good | Possible | Connect server | Med | 1P ecosystem |
| **dotenv** | Excellent | Weak alone | No | N/A | **Lowest** | None |
| **sealed-secrets** | Weak | Via git | **Excellent** | Controller | Med | K8s |
| **SOPS** | Good CLI | Excellent | Excellent | N/A | Med | Low |
| **Vercel/CF env** | Dashboard/CLI | Native | N/A | N/A | Low | Platform |
| **age** | CLI | Scriptable | Via SOPS | N/A | Low | None |

---

## Deep dives

### 1. Doppler ⭐ SaaS secrets DX

| | |
|--|--|
| **Pros** | Great CLI, project/configs (dev/stg/prd), integrations, secrets sync |
| **Cons** | SaaS dependency; cost at scale |
| **Choose when** | Multi-service apps, want one CLI for local+CI without Vault ops |
| **Pattern** | `doppler run -- pnpm dev` ; CI service token per pipeline |
| **Debt** | Med lock-in — abstract access behind standard env vars |

---

### 2. Infisical ⭐ OSS-friendly secrets platform

| | |
|--|--|
| **Pros** | Open source + cloud; self-host; familiar secrets UX; growing ecosystem |
| **Cons** | Younger than Vault/Doppler in enterprise mindshare |
| **Choose when** | Want Doppler-like DX with self-host option |
| **UDS monorepo** | Good fit for playgrounds + apps without AWS-only constraint |

---

### 3. HashiCorp Vault

| | |
|--|--|
| **Pros** | Dynamic DB credentials, leases, fine policy, audit, enterprise features |
| **Cons** | Operational weight; overkill for small SaaS |
| **Choose when** | Compliance, multi-team platform eng, dynamic secrets |
| **Debt** | High ops — needs owners |

---

### 4. AWS SSM Parameter Store / Secrets Manager ⭐ AWS path

| | |
|--|--|
| **Parameter Store** | Config + secrets (esp. advanced tier); IAM; cheaper patterns |
| **Secrets Manager** | Rotation-friendly secrets, integrations |
| **Choose when** | Workloads already on AWS with IAM roles |
| **Pattern** | Task role reads secrets at runtime — no long-lived keys on disk |
| **Avoid** | Baking secrets into AMIs or images |

---

### 5. 1Password Connect / Secrets Automation

| | |
|--|--|
| **Pros** | Humans already store secrets in 1P; Connect serves machines |
| **Cons** | Architecture to run Connect; not as “dev platform” as Doppler |
| **Choose when** | Company standard is 1Password; want to avoid yet another vault UI |
| **Local** | 1Password CLI (`op run`) is excellent for developer machines |

---

### 6. dotenv ⭐ local baseline (not production SSOT)

| | |
|--|--|
| **What** | `.env` files loaded by frameworks (Next, Vite, Node) |
| **Pros** | Universal, simple, zero infra |
| **Cons** | Shared `.env` in chat/email; accidental commits; multi-env pain |
| **Rules** | `.env*` in `.gitignore` except `.env.example`; never prod-only via committed file |
| **Compose with** | Doppler/Infisical injecting into process env in real envs |

---

### 7. sealed-secrets ⭐ K8s GitOps

| | |
|--|--|
| **What** | Encrypt secrets into git; only cluster controller decrypts |
| **Pros** | GitOps-friendly; PR review of sealed artifacts |
| **Cons** | Cluster key management; app-level DX still needed |
| **Choose when** | Kubernetes + GitOps is the deploy model |
| **Pair** | External Secrets Operator as alternative pulling from AWS/Vault |

---

### 8. SOPS ⭐ encrypt files in git

| | |
|--|--|
| **Pros** | Encrypt YAML/JSON/env; KMS/age/PGP backends; works multi-cloud |
| **Cons** | Key distribution; merge conflicts on ciphertext |
| **Choose when** | GitOps without full Vault; multi-environment files |
| **With age** | Simple modern key pairs for smaller teams |

---

### 9. Vercel / Cloudflare platform env ⭐ deploy targets

| Platform | Notes |
|----------|--------|
| **Vercel** | Project env per environment; Sensitive env; Integration with secrets providers |
| **Cloudflare** | Workers secrets, Pages env; `wrangler secret` |
| **Rule** | Production secrets live in platform or manager — not in repo |
| **Preview** | Separate credentials; never prod DB in preview if avoidable |

---

### 10. age ⭐ encryption primitive

| | |
|--|--|
| **Pros** | Simple, modern, safer defaults than historical GPG for many flows |
| **Cons** | Not a secrets *platform* — DIY |
| **Choose when** | Encrypt small files, SOPS backend, scripts |
| **Don’t** | Build a half-Vault out of age scripts for multi-team prod without design |

---

## Reference architectures

### A. Small Next/Vite app (⭐ common)

```text
Local:   .env.local (gitignored) OR doppler/infisical/op run
CI:      GitHub Actions secrets / OIDC → cloud
Deploy:  Vercel/CF project env (server secrets)
Public:  NEXT_PUBLIC_* / VITE_* only non-secrets
```

### B. Multi-service SaaS

```text
Doppler or Infisical as SSOT for secret values
  → sync or inject to Vercel/CF/AWS
  → developers: CLI run
  → CI: service token
```

### C. AWS-native

```text
Secrets Manager / SSM + IAM roles
  → ECS/EKS/Lambda reads at runtime
  → optional External Secrets → K8s
  → SOPS optional for non-AWS files
```

### D. Kubernetes GitOps

```text
SOPS or sealed-secrets in git
  → Argo/Flux deploy
  → OR External Secrets Operator ← Vault/AWS/GCP
```

### E. Enterprise regulated

```text
Vault (or cloud HSM-backed manager)
  → dynamic secrets where possible
  → audit logging
  → strict prod break-glass process
```

---

## Frontend-specific pitfalls (UDS apps)

| Pitfall | Why it hurts | Fix |
|---------|--------------|-----|
| Secret in `VITE_*` / `NEXT_PUBLIC_*` | Exposed to every browser | Server-only env |
| Storybook build embeds tokens | Public Chromatic/Storybook | Mock keys; no real secrets |
| Playground committed `.env` | Leak via monorepo | `.env.example` only |
| Client calling privileged API with secret | XSS = game over | BFF / server routes |
| Copy-paste prod keys to Slack | History & scope | Manager + rotate |

---

## dotenv hygiene checklist

```text
[ ] .env, .env.local, .env.*.local gitignored
[ ] .env.example committed with empty/placeholder values
[ ] Document required keys in README or AGENTS consumer guide
[ ] No production secrets in example files
[ ] Framework env schema validation (e.g. Zod) at boot
[ ] Distinct preview vs production values
```

---

## Decision tree

```text
Solo / tiny app on Vercel or Cloudflare?
  → Platform env for deploy
  → .env.local for local
  → Optional: 1Password `op run` or Doppler later

Team, multiple apps, want great CLI?
  → Doppler (SaaS) or Infisical (OSS/self-host)
  → Still map to standard process env

AWS-only infrastructure?
  → SSM / Secrets Manager + IAM
  → Skip second SaaS unless DX requires it

Kubernetes GitOps?
  → sealed-secrets or SOPS (+ age/KMS)
  → External Secrets if pulling from Vault/AWS

Need dynamic DB creds / heavy compliance?
  → Vault (or cloud equivalent with rotation)

Just encrypt a few files in git?
  → SOPS + age

Tempted to commit .env for “convenience”?
  → No — .env.example + manager/CLI

Frontend needs “secret”?
  → Almost always wrong — use server/BFF
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Doppler (or Infisical if self-host) for team secrets; Vercel/CF env at edge; dotenv only local gitignored |
| **Domain** | Stack / DX |
| **Why** | One SSOT for secret values, strong local DX, platform-native deploy injection |
| **Rejected** | Vault day-one for small SaaS — ops debt before need |
| **Debt risk** | Low–Med — abstract via env vars so manager is swappable |
| **Source** | docs/research/top-secrets-config-2026.md |
```

---

## Mapping tools → environments

| Environment | Prefer |
|-------------|--------|
| **Local dev** | dotenv local **or** `doppler/infisical/op run` |
| **CI** | OIDC to cloud or short-lived service tokens |
| **Preview deploy** | Platform env (isolated) |
| **Production** | Platform secrets or cloud manager; IAM roles |
| **K8s prod** | sealed-secrets / SOPS / External Secrets |
| **Break glass** | Audited admin path; rotate after use |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One secrets SSOT per org tier | Slack + 1P + random `.env` prod copies |
| Gitignore real env files | Commit `.env.production` |
| Public prefix only for public values | Put `SECRET` in `NEXT_PUBLIC_SECRET` |
| Validate env at startup | Assume all keys exist |
| Rotate on employee exit | Eternal personal tokens |
| Use IAM/OIDC where possible | Long-lived AWS access keys on laptops |
| Encrypt if secrets must sit in git | Plain YAML secrets in GitOps repo |
| Mock secrets in Storybook | Real Stripe keys in Chromatic |

---

## Minimal policy template (copy for apps)

```text
1. Secrets live in: <Doppler | Infisical | AWS SM | Platform>
2. Local: CLI inject or .env.local (never committed)
3. CI: OIDC or scoped token with least privilege
4. Client: only NEXT_PUBLIC_/VITE_ non-secrets
5. Rotation: on leak, offboarding, 90-day review for high-value keys
6. Audit: who can read prod secrets (named roles)
```

---

## References

- Doppler documentation  
- Infisical documentation  
- HashiCorp Vault tutorials  
- AWS Systems Manager Parameter Store · AWS Secrets Manager  
- 1Password Developer (Connect, CLI `op`)  
- dotenv / framework env docs (Next.js, Vite)  
- sealed-secrets · SOPS · age  
- Vercel Environment Variables · Cloudflare Workers secrets  
- 12-factor App — Config  
- GitHub Actions OIDC cloud auth guides  

**Last research pass:** 2026-07-17
