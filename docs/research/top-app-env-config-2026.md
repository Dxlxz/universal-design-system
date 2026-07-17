# Top app environment configuration (2026 research)

**Purpose:** Define **env taxonomy (public vs secret), 12-factor config, feature/env matrices, `NEXT_PUBLIC_*` / `VITE_*` rules, and Zod (or equivalent) env parse** so UDS consumer apps boot safely without leaking secrets or shipping undefined config.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Env config is **not a design-system package concern** — `@uds/*` ships no product secrets. Playgrounds and apps must fail **loud at boot** on missing server config; never paint privileged UI with half-loaded public flags.  
**Default:** **12-factor env vars** + **validated parse at process start** (Zod ⭐) + **strict public prefix allowlist** + **separate values per environment** (local / preview / staging / prod). Secrets tooling (Doppler, Vault) is the *delivery* layer — see [`top-secrets-config-2026.md`](./top-secrets-config-2026.md).

Sources: 12-factor App (config); Next.js & Vite env docs; T3 env / `@t3-oss/env-nextjs` patterns; Zod parse; OWASP secrets in clients; Vercel/CF environment models 2025–2026. Companions: [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) · [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) · [`top-hosting-2026.md`](./top-hosting-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-iac-preview-envs-2026.md`](./top-iac-preview-envs-2026.md).

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Public runtime config** | CDN URL, public Stripe key, posthog key | Prefixed public env |
| **Server secrets** | DB URL, client secret, webhook secret | Server-only env |
| **Build-time inlining** | `NEXT_PUBLIC_*` baked into bundle | Treat as **public forever** |
| **Feature rollout** | Kill switch, experiment | Feature flags service — not random env soup |
| **Per-env drift** | Staging points at prod DB | Matrix + separate stores |
| **Typos / missing keys** | `process.env.DAB_URL` | Zod parse fail-fast ⭐ |
| **Docs for humans** | What keys exist? | `.env.example` without values |
| **Client leak** | Secret in Vite define | Prefix discipline + review |

**Hard rule:** **Anything shipped to the browser is public.** Prefixes (`NEXT_PUBLIC_`, `VITE_`) are a *convention*, not encryption.

---

## Layers (taxonomy)

| Layer | Lives where | Secret? | Validated by | Example |
|-------|-------------|---------|--------------|---------|
| **Public client config** | Bundle / `window` | **No** | Public Zod schema | `NEXT_PUBLIC_APP_URL` |
| **Server runtime config** | Node/edge server | Mix | Server Zod schema | `DATABASE_URL` |
| **Build secrets** | CI | **Yes** | CI + limited build schema | `NPM_TOKEN` |
| **Platform env** | Vercel/CF/Fly project | Mix | Host + app parse | Host UI mirrors keys |
| **Feature flags** | Flags service / bootstrap | Usually no | Flag schema | `new-checkout` |
| **Secrets manager** | Doppler/Vault → env | **Yes** | Same as server schema | Inject at runtime |

```text
Secrets manager / platform
        ↓ inject
  process.env (raw)
        ↓ Zod (or Valibot) parse ⭐
  env.server / env.client (typed)
        ↓
  app code — never raw process.env scatter
```

**Rule:** Application code imports **`env`** object, not ad-hoc `process.env.X` (except in the single parse module).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Fail fast on invalid server env** | Wrong config &gt; silent wrong prod |
| **Public schema is allowlist** | Prevent accidental secret expose |
| **No secrets in `NEXT_PUBLIC_*` / `VITE_*`** | Visible in sources/maps |
| **`.env` gitignored; `.env.example` committed** | DX without leaks |
| **One parse module per app** | Single SSOT for names & types |
| **Separate prod / preview / local** | Blast radius |
| **Feature flags ≠ env soup** | Different lifecycle (see flags doc) |
| **Edge vs Node awareness** | Edge may lack some vars; split schemas |
| **Don’t commit `.env.production` with secrets** | History forever |
| **Document required vs optional** | Optional must have safe defaults or explicit empty |
| **CI verifies example completeness** | Drift detection |
| **UDS packages: no product env required** | Tokens/CSS work without app secrets |

---

## Top patterns & tools (2026)

| # | Name | Type | Best for | UDS / app stance |
|---|------|------|----------|------------------|
| **1** | **Zod env parse module** | Validation | Typed, fail-fast config | ⭐ **Default** |
| **2** | **[@t3-oss/env-nextjs](https://env.t3.gg)** (or clone) | Scaffold | Next client/server split | ⭐ Next apps |
| **3** | **12-factor env vars** | Principle | Portable deploys | ⭐ Always |
| **4** | **`.env.example` + direnv/dotenv local** | DX | Local onboarding | ⭐ |
| **5** | **Platform env (Vercel/CF/Fly)** | Delivery | Hosted runtimes | ⭐ Use host for deploys |
| **6** | **Doppler / Infisical inject** | Secrets DX | Sync local/CI/prod | ⭐ See secrets research |
| **7** | **Valibot / ArkType env parse** | Validation | Bundlesize-sensitive | Alt to Zod |
| **8** | **Build-time `define` only for public** | Bundler | Vite define | Careful allowlist |
| **9** | **Runtime config endpoint** | Rare | True runtime public config without rebuild | When rebuild cost high |
| **10** | **Feature flag service** | Runtime product | Toggles without redeploy | ⭐ Not for secrets |

**Honorable:** `envalid`, `dotenv-safe`, Nest `ConfigModule`, Kubernetes ConfigMap vs Secret split, AWS SSM as source with parse still required, monorepo turborepo `globalPassThroughEnv` discipline.

---

## Comparison matrix — public vs secret

| Kind | Browser visible? | Rebuild to change? | Example OK | Example forbidden in public |
|------|------------------|--------------------|------------|-----------------------------|
| **Public key / site URL** | Yes | Often yes (inlined) | Stripe *publishable*, Sentry DSN (accept risk), analytics write key | DB password |
| **Server secret** | No | No (runtime) | `DATABASE_URL`, `AUTH_SECRET` | — |
| **Webhook signing secret** | No | Runtime | `STRIPE_WEBHOOK_SECRET` | Client bundle |
| **Feature flag default** | Maybe | Prefer flags service | `FF_DEBUG_MENU=false` public-ish | Using flags for *authz* |
| **Private API token** | No | Runtime | GitHub PAT | `NEXT_PUBLIC_API_TOKEN` ❌ |

| Framework prefix | Meaning |
|------------------|---------|
| **`NEXT_PUBLIC_*`** | Inlined into client bundles (Next) |
| **`VITE_*`** | Exposed to client via `import.meta.env` |
| **`PUBLIC_*`** (Astro) | Public |
| **No prefix / server-only names** | Server; still don’t log them |

**Expo / RN:** `EXPO_PUBLIC_*` same publicity rule.

---

## Comparison matrix — when to use env vs flags vs code

| Concern | Env var | Feature flag | Code constant |
|---------|---------|--------------|---------------|
| DB connection | ⭐ | No | No |
| Third-party secret | ⭐ | No | No |
| Public API base URL | ⭐ | Rare | Default OK |
| Kill switch mid-incident | Weak (redeploy) | ⭐ | No |
| Experiment 50/50 | No | ⭐ | No |
| Brand radius tokens | No | No | ⭐ design tokens |
| Authz permission | No | No | ⭐ policy / RBAC |

---

## 12-factor (config) — practical extract

| Practice | UDS app application |
|----------|---------------------|
| **Store config in environment** | Yes — not baked into images as secrets |
| **Strict separation of config from code** | `env.ts` parse only |
| **Dev/prod parity** | Same keys; different values |
| **Backing services as attachable** | `DATABASE_URL`, `REDIS_URL` |
| **Don’t scatter reads** | One module |
| **Scale via process model** | Workers get same schema subset |

Not dogma: some build-time public config is fine if treated as public release artifacts.

---

## Feature × environment matrix

Maintain a **matrix** (docs or sheet) so previews don’t hit prod.

| Variable / resource | local | preview | staging | production |
|---------------------|-------|---------|---------|------------|
| `DATABASE_URL` | local/docker | ephemeral/branch | staging DB | prod DB |
| `REDIS_URL` | local/upstash dev | preview | staging | prod |
| `NEXT_PUBLIC_APP_URL` | http://localhost:3000 | preview URL | staging host | prod host |
| `AUTH_SECRET` | dev secret | unique per env | unique | unique **strong** |
| `STRIPE_SECRET_KEY` | test | test | test | **live** |
| `SENTRY_DSN` | optional | optional | yes | yes |
| Email provider | mailpit/ethereal | test | test | prod |
| Feature flags env | dev | preview | staging | prod |

**Hard rules for matrix:**

| Rule | Why |
|------|-----|
| **Preview ≠ prod data** by default | Accidental wipe / PII |
| **Test keys on non-prod Stripe** | Real charges |
| **Unique `AUTH_SECRET` per env** | Cookie/session isolation |
| **Public URL correct per deploy** | OAuth callbacks, links |

---

## Zod env parse (canonical shape)

### Goals

1. **Type-safe** access (`env.DATABASE_URL`)  
2. **Boot failure** if server required missing  
3. **Client schema** only public keys  
4. **Transforms** (string→url, enum log levels)  
5. **Single file** (or `env/server.ts` + `env/client.ts`)

### Sketch (shape only)

```ts
// env.ts — conceptual; adapt to Next/Vite/T3 helper
import { z } from "zod";

const server = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  DATABASE_URL: z.string().url(),
  AUTH_SECRET: z.string().min(32),
  REDIS_URL: z.string().url().optional(),
  SENTRY_DSN: z.string().url().optional(),
});

const client = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().min(1),
});

// Parse server only on server; merge client from public env
// On failure: throw with field paths — crash boot in prod/start
```

| Practice | Why |
|----------|-----|
| **`.strict()` or strip unknown carefully** | Typos in example files |
| **`safeParse` in tests** | Assert example fixtures |
| **Empty string → undefined** | Platform often sets `""` |
| **No defaults for secrets** | Silent empty password |
| **Defaults only for safe dev ergonomics** | e.g. log level |

**T3 env:** Prefer official split (`server` / `client` / `runtimeEnv`) for Next — same rules.

---

## Framework notes

### Next.js

| Topic | Practice |
|-------|----------|
| **Client** | Only `NEXT_PUBLIC_*` |
| **Server Components / route handlers** | Full server env |
| **Edge runtime** | Subset; avoid heavy secrets if not needed; split schema |
| **Build** | Missing `NEXT_PUBLIC_*` inlines `undefined` — validate at build for required public |

### Vite / SPA

| Topic | Practice |
|-------|----------|
| **Client** | Only `VITE_*` via `import.meta.env` |
| **Secret API calls** | Never; use BFF |
| **`.env.[mode]`** | mode-specific files; don’t commit secrets |

### Monorepos

| Topic | Practice |
|-------|----------|
| **Per-app env** | Each app has own `env.ts` + example |
| **Shared package** | Accepts config as **parameters**, not reading process.env internally when avoidable |
| **`@uds/*`** | No required product env |

---

## Deep dives

### 1. Fail-fast vs soft defaults

| Situation | Strategy |
|-----------|----------|
| **Production server required** | Throw on parse fail ⭐ |
| **Optional integrations** | `.optional()`; feature disables cleanly |
| **Local DX** | `dotenv` + example; still parse |
| **Storybook** | Mock public env; never real secrets |
| **CI unit tests** | Test env fixture file |

**UI:** If public config missing for a widget (e.g. maps key), show **error empty** with “configuration missing” — not infinite load.

---

### 2. Runtime public config endpoint (rare)

| | |
|--|--|
| **What** | `GET /api/config` returns non-secret public settings |
| **When** | Same binary, many tenants/brands without rebuild |
| **Risk** | Caching, still no secrets, flash of wrong brand |
| **UDS** | Brand tokens preferably build or theme pack — not ad-hoc hex from API |

---

### 3. Logging & leakage

| Do | Don’t |
|----|-------|
| Log parse **field names** that failed | Log values of secrets |
| Redact URLs with passwords | Print `DATABASE_URL` |
| Structured config version | Dump entire `process.env` |

---

### 4. OAuth & callback URLs

| Practice | Why |
|----------|-----|
| `APP_URL` / `NEXT_PUBLIC_APP_URL` per env | Callback allowlist |
| Document redirect URIs in IdP per env | Avoid prod callback on preview |
| Preview: dynamic URL careful with IdP limits | Wildcard vs unique apps |

---

### 5. Relationship to secrets managers

| Layer | Role |
|-------|------|
| **Doppler/Vault/SSM** | Store & inject |
| **Platform env** | Runtime surface |
| **Zod parse** | Contract & types ⭐ |
| **App code** | Consume typed `env` |

Missing Zod after Doppler still allows **typos** and **wrong shape**. Delivery ≠ validation.

---

## Decision tree

```text
Is the value needed in the browser?
  → YES: can it be public if leaked?
       → YES: NEXT_PUBLIC_* / VITE_* + client Zod schema
       → NO: design BFF — do not put in client
  → NO: server env + server Zod ⭐

Is it a secret?
  → YES: secrets manager / platform secret store → inject → parse
  → NO: plain config env OK

Is it a product toggle for users/segments?
  → Feature flags service (not long-lived env) ⭐

Changing without redeploy required?
  → Flags or runtime config endpoint
  → Else env on deploy

Monorepo package needs config?
  → Pass from app; don’t read silent process.env inside shared lib
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | 12-factor env + Zod server/client split parse + .env.example; Doppler/platform inject secrets |
| **Domain** | App env configuration |
| **Why** | Fail-fast typed config; public allowlist; secrets never prefixed public |
| **Rejected** | Scatter process.env; NEXT_PUBLIC_ for secrets; flags as DB passwords |
| **Debt risk** | Low |
| **Source** | docs/research/top-app-env-config-2026.md |
```

---

## UDS / monorepo notes

| Concern | Practice |
|---------|----------|
| **Playgrounds** | Document required public env; mock where possible |
| **Storybook** | No prod secrets; token CSS doesn’t need them |
| **CI `pnpm verify`** | Doesn’t need product DB secrets for design packages |
| **Consumer apps** | Own `env.ts`; follow this doc |
| **Theming** | Brand OKLCH via CSS/theme packs — not secret env |

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| `NEXT_PUBLIC_DATABASE_URL` | Total fail |
| Optional secret with default `"password"` | Prod landmine |
| Reading `process.env` in 40 files | Rename chaos |
| Same Stripe live key on preview | Real charges / webhooks |
| Committing `.env` | Leak |
| Feature flag for `AUTH_SECRET` rotation only | Wrong tool |
| Silent `undefined` public API URL | Broken OAuth/links |
| Logging full env on boot | Secret spill |
| One shared prod DB for all preview apps | Data ruin |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Zod-parse at startup | Trust raw strings everywhere |
| Maintain `.env.example` | Keep keys tribal knowledge |
| Split client/server schemas | Expose server schema to bundle |
| Unique secrets per env | Copy-paste prod into local |
| Redact logs | Print connection strings |
| Matrix for data stores | Point staging at prod “temporarily” |
| Use flags for rollout | 200 env vars for experiments |
| Fail boot on missing DB URL | Start accepting traffic half-broken |

---

## Accessibility / UI impact

Env is mostly backend, but **misconfig surfaces** must obey UDS:

| Surface | Pattern |
|---------|---------|
| Missing public third-party key | Error empty + status danger/neutral + admin action |
| App hard-down on server env | Host error page; don’t flash empty shell as “success” |
| Feature disabled by config | Honest empty — not silent omit without reason when user expects feature |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) | **Delivery** of secrets (Doppler, Vault, SOPS) |
| [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) | Runtime product toggles ≠ env taxonomy |
| [`top-hosting-2026.md`](./top-hosting-2026.md) | Platform env UIs |
| [`top-iac-preview-envs-2026.md`](./top-iac-preview-envs-2026.md) | Preview isolation |
| [`top-cicd-2026.md`](./top-cicd-2026.md) | CI secrets OIDC |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | `AUTH_SECRET`, OAuth client secrets |
| [`top-observability-2026.md`](./top-observability-2026.md) | DSN public-ish vs auth tokens |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Secret scanning |

---

## References

- https://12factor.net/config — config in the environment  
- Next.js Environment Variables documentation  
- Vite Env Variables and Modes  
- https://env.t3.gg — T3 env validation patterns  
- Zod — schema parse & transforms  
- OWASP — sensitive data exposure; secrets in SPAs  
- Vercel / Cloudflare / Fly.io env & secrets models  

**Last research pass:** 2026-07-17
