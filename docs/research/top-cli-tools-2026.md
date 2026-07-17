# Top CLI tools for UDS full-stack teams (2026 research)

**Purpose:** Standardize the **command-line surface** for monorepo, quality, cloud, data, and AI work so agents and humans share one playbook.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** CLIs teams install and run in terminals/CI — not GUI apps, not MCP, not runtime UI kits.  
**Companions:** [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) · [`top-sdks-libraries-2026.md`](./top-sdks-libraries-2026.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-testing-2026.md`](./top-testing-2026.md) · [`top-ai-llm-2026.md`](./top-ai-llm-2026.md)

Sources: pnpm/Turborepo/Changesets docs, GitHub CLI, Vite/Vitest/Playwright, Docker Compose, Vercel/Fly/Wrangler CLIs, Drizzle Kit / Prisma, Stripe CLI, Sentry CLI, kubectl cautionaries, UDS monorepo scripts (`pnpm run verify`).

---

## Core principle (read this first)

| Preference | Why |
|------------|-----|
| **One package manager** | pnpm **or** npm **or** yarn — dual lockfiles are debt |
| **One task runner graph** | Turborepo (or Nx) — not turbo + nx + make soup |
| **CLIs mirror CI** | If CI can’t run it, it’s not a team standard |
| **Deploy CLI matches host** | Don’t install Vercel + Fly + Wrangler + kubectl for one app |
| **Agents use the same CLIs** | Document flags; avoid personal aliases as the only path |

**Anti-pattern:** `npm i` locally, `pnpm` in CI, `yarn` in Docker, plus both `vercel` and `fly` deploy scripts for the same service with no decision record.

---

## Grouped map (where each CLI lives)

| Group | CLIs | Job |
|-------|------|-----|
| **Monorepo** | **pnpm** ⭐, **turbo** ⭐, **@uds/cli (`uds`)** ⭐, **changesets** | Install, task graph, scaffold, version/publish |
| **Quality** | **node**, **tsc**, **tsup**, **vitest**, **playwright**, **eslint**/biome | Typecheck, build packages, unit/E2E |
| **Git / forge** | **gh** ⭐, git | PRs, Actions, releases |
| **Cloud / deploy** | **vercel**, **fly**, **wrangler**, **docker compose** | Host targets (pick what you use) |
| **Data** | **drizzle-kit** *or* **prisma**, **stripe** | Migrations, webhook listen, schema |
| **Ops / observe** | **sentry-cli**, **kubectl** ⚠️ | Releases, sourcemaps, cluster (caution) |
| **AI CLIs** | **promptfoo**, **ollama**, (optional eval CLIs) | Local models, prompt regression |

---

## Top 10 CLIs (core UDS day-to-day)

| # | CLI | Role | Best for | Stance |
|---|-----|------|----------|--------|
| **1** | **[pnpm](https://pnpm.io)** | Package manager + workspaces | All `@uds/*` monorepos | ⭐ **Only** package manager |
| **2** | **[turbo](https://turbo.build)** (Turborepo) | Cached task pipeline | `build` / `lint` / `test` / `verify` | ⭐ Monorepo runner |
| **3** | **`uds` (`@uds/cli`)** | Scaffold, recipes, DS helpers | Bootstrap apps onto UDS | ⭐ UDS-specific DX |
| **4** | **[gh](https://cli.github.com)** | GitHub from terminal | PR, Actions, release, Codespaces | ⭐ Forge CLI |
| **5** | **node** + **tsc** + **tsup** | Runtime + types + lib build | Packages & apps | ⭐ TS toolchain |
| **6** | **vitest** + **playwright** | Unit/component + E2E | Quality gates | ⭐ Test CLIs |
| **7** | **[changesets](https://github.com/changesets/changesets)** (`changeset`) | Version & changelog | `@uds/*` publish discipline | ⭐ Release |
| **8** | **docker compose** | Local multi-service | Postgres, Redis, mail UI | ⭐ Local deps |
| **9** | **vercel** *and/or* **fly** | Deploy UI / API | Next on Vercel; APIs on Fly | ⭐ Match hosting decision |
| **10** | **drizzle-kit** *or* **prisma** | Migrations & studio | One ORM toolchain | ⭐ Pick **one** ORM CLI |

**Strong extended set (not “top 10” but common):**

| CLI | Role | Stance |
|-----|------|--------|
| **stripe** | Listen webhooks, trigger fixtures | ⭐ Payments dev |
| **sentry-cli** | Sourcemaps, releases, commits | ⭐ Prod errors |
| **wrangler** | Cloudflare Workers / Pages / R2 | When on CF edge |
| **kubectl** | Cluster control | ⚠️ Caution — not default |
| **promptfoo** | Prompt/model eval suites | ⭐ AI quality |
| **ollama** | Local LLM runner | ⭐ Local AI |
| **psql** | Postgres shell | DBA / debug |
| **rclone** / AWS/R2 CLIs | Object storage | When ops need bulk |

---

## Comparison: monorepo & quality

| Tool | Replaces temptation | Pair with | Debt if misused |
|------|---------------------|-----------|-----------------|
| **pnpm** | npm + yarn dual | `pnpm-workspace.yaml` | High if second lockfile appears |
| **turbo** | Ad-hoc `&&` scripts only | `turbo.json` pipeline | Med if 50 uncached tasks |
| **uds** | Copy-paste app shells | guides `vite-react-uds` / `nextjs-uds` | Low |
| **tsc** | Skipping types in CI | project references | High if `any` culture |
| **tsup** | Unconfigured tsc emit for libs | `@uds/*` packages | Med if dual tsup+unbuild+tsdown |
| **vitest** | Jest + Vitest dual | RTL, MSW | Med if both runners |
| **playwright** | Cypress dual | axe, preview URLs | Med if two E2E stacks |
| **changeset** | Manual semver guessing | GH Packages publish | High without it on multi-package |

---

## Deep dives by group

### Monorepo ⭐

#### pnpm ⭐

| | |
|--|--|
| **Pros** | Strict node_modules, workspaces, fast, disk efficient |
| **Cons** | Team must not fall back to npm “just this once” |
| **UDS** | Default in version matrix; `pnpm run verify` |
| **Hard rule** | **One** package manager — delete foreign lockfiles |

#### turbo ⭐

| | |
|--|--|
| **Pros** | Remote/local cache, package graph awareness, CI speed |
| **Cons** | Mis-declared inputs → stale cache bugs |
| **Use** | `lint` → `typecheck` → `test` → `build` orchestration |
| **Avoid** | turbo **and** Nx for the same repo without migration plan |

#### uds (@uds/cli) ⭐

| | |
|--|--|
| **Pros** | Opinionated bootstrap onto `@uds/*`; reduces kit drift |
| **Cons** | Not a second design system — thin DX over SSOT |
| **Use when** | New app, migrate recipe, codegen that respects facade |
| **Don’t** | Generate raw Radix trees that bypass `@uds/react` |

#### changesets ⭐

| | |
|--|--|
| **Pros** | Multi-package versioning, changelog, release PRs |
| **Cons** | Needs discipline on every meaningful change |
| **Pair** | GitHub Packages / npm publish OIDC |

### Quality

| CLI | Notes |
|-----|--------|
| **node** | Engines: Node 22 LTS preferred (`>=20`) — see version matrix |
| **tsc** | `--noEmit` in CI; strict shared `@uds/tsconfig` |
| **tsup** | Library bundles for `@uds/*`; apps use Vite/Next |
| **vitest** | Unit + component; not a substitute for E2E |
| **playwright** | Critical flows; install browsers in CI cache |
| **eslint** / **biome** | Pick **one** lint/format stack — see `top-lint-format-2026` |

### Cloud & containers

| CLI | When | Don’t |
|-----|------|-------|
| **docker compose** | Local Postgres/Redis/mailpit | Compose as prod orchestrator forever |
| **vercel** | Next UI / preview deploys | Force all APIs onto Vercel if Fly is better |
| **fly** | Long-lived API/workers | Dual-deploy same service to Fly *and* Railway without need |
| **wrangler** | Workers, R2, Queues on CF | Using wrangler for pure Vercel-only apps |
| **kubectl** ⚠️ | Real multi-service K8s | Default for a modular monolith on PaaS |

**Hard rule:** **Don’t dual deploy CLIs without need.** One primary deploy path per service; document the second only for migration.

### Data & money

| CLI | Stance |
|-----|--------|
| **drizzle-kit** | ⭐ If Drizzle is the ORM |
| **prisma** | ⭐ If Prisma is the ORM — **not both** |
| **stripe** | `stripe listen` for webhooks; fixtures for billing UX |
| **psql** | Escape hatch; migrations still via ORM kit |

### Ops & AI

| CLI | Stance |
|-----|--------|
| **sentry-cli** | Upload sourcemaps on release; tie commits |
| **gh** | `gh pr create`, `gh run list`, `gh release` |
| **promptfoo** | ⭐ Prompt regression in CI for AI features |
| **ollama** | ⭐ Local models; same prompts as prod when possible |
| **kubectl** | Cluster experts; prefer managed dashboards for juniors |

---

## Recommended stacks with UDS

| Context | CLI set |
|---------|---------|
| **UDS monorepo core** | `pnpm` + `turbo` + `tsc` + `vitest` + `changeset` + `uds` |
| **Consumer Next app** | Above + `vercel` + `playwright` + `gh` |
| **Consumer API on Fly** | `pnpm` + `fly` + `docker` (image) + ORM kit |
| **Edge on Cloudflare** | `pnpm` + `wrangler` |
| **Local full stack** | `docker compose` (Postgres/Redis) + `pnpm dev` + `stripe listen` |
| **AI feature** | `ollama` (dev) + `promptfoo` (CI) + app uses AI SDK (not CLI at runtime) |
| **K8s product** | `kubectl` + IaC — only after PaaS rejected |

**Canonical quality command (UDS):**

```bash
pnpm run verify   # lint → typecheck → test → build (via turbo)
```

---

## Decision tree

```text
Package manager?
  → pnpm only (delete package-lock.json / yarn.lock)

Task orchestration?
  → turbo for monorepo packages

New app on UDS?
  → uds CLI / recipes — not copy-paste random shadcn trees

Tests?
  → vitest (+ RTL) unit · playwright E2E · one of each class

ORM?
  → drizzle-kit XOR prisma (match docs/backend decisions)

Where does UI host?
  → Vercel → vercel CLI
  → CF pages/workers → wrangler
  → Long API → fly (or cloud run CLI) — not all three

Need local data services?
  → docker compose

Need AI evals?
  → promptfoo (+ ollama for local models)

Tempted by kubectl day one?
  → No — Compose + PaaS first
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | pnpm + turbo + uds CLI + gh + vitest/playwright + changesets; vercel (UI) + fly (API) |
| **Domain** | DX / Stack |
| **Why** | One install graph, cached verify, forge-native PRs, host CLIs match hosting decisions |
| **Rejected** | npm+pnpm dual; vercel+fly+kubectl for the same single service |
| **Debt risk** | Low if ORM CLI stays singular and deploy CLI maps 1:1 to host |
| **Source** | docs/research/top-cli-tools-2026.md |
```

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **One package manager** | **pnpm** for UDS; no dual lockfiles |
| **One monorepo runner** | turbo (default) — don’t add Nx “for fun” |
| **Don’t dual deploy CLIs without need** | One primary deploy path per service |
| **One ORM CLI** | drizzle-kit **or** prisma |
| **One E2E runner** | Playwright default — not Playwright + Cypress |
| **One lint stack** | ESLint flat **or** Biome |
| **CI is source of truth** | Documented scripts must pass in GHA |
| **Secrets never in CLI history casually** | Use env files / Doppler; careful with `stripe` keys |
| **kubectl is not default** | PaaS > K8s for modular monoliths |
| **Agents: prefer documented scripts** | `pnpm run verify` over inventing one-off pipelines |

---

## Anti-patterns

| Smell | Why | Prefer |
|-------|-----|--------|
| `npm install` in a pnpm repo | Divergent trees | pnpm only |
| Both `yarn` and `pnpm` workspaces | Unmaintainable CI | Migrate once |
| turbo + nx + mage + just | Cognitive overload | One graph |
| `vercel` *and* `netlify` for same app | Dual hosting debt | Pick host |
| prisma *and* drizzle in one service | Dual schema truth | One ORM |
| kubectl apply from laptop as process | Snowflake clusters | GitOps / pipeline |
| Skipping changesets on `@uds/*` | Version chaos | Changesets always |
| Playwright + Cypress | Double flake tax | Playwright |
| Custom AI CLI instead of AI SDK in app | Wrong layer | Runtime SDK + promptfoo for evals |
| Personal shell aliases as team docs | Agents can’t follow | `package.json` scripts |

---

## UDS / full-stack stance

| Concern | CLI / command |
|---------|----------------|
| **Verify DS packages** | `pnpm run verify` |
| **Scaffold consumer** | `uds` / guides — facade only |
| **Backend migrations** | Single ORM kit per [`docs/backend/decisions`](../backend/decisions/CHEATSHEET.md) |
| **Release `@uds/*`** | changesets + GH Packages |
| **Product AI** | ollama/promptfoo at dev/CI; **Vercel AI SDK** in app — [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) |
| **Agent remote systems** | Prefer CLI when scriptable; MCP when interactive — [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) |
| **App imports** | SDKs not CLIs — [`top-sdks-libraries-2026.md`](./top-sdks-libraries-2026.md) |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| pnpm + turbo everywhere | Mix package managers |
| Map one deploy CLI → one host | Install every cloud CLI “just in case” |
| Document scripts in `package.json` | Rely on tribal aliases |
| stripe listen for webhooks | Hit prod webhook secrets in demos |
| promptfoo for AI gates | Ship prompts without regression |
| kubectl only with cluster policy | Default K8s for Hello World SaaS |
| `gh pr checks` before merge | Merge red CI because “local passed” |

---

## Agent quick reference

```text
Install deps:     pnpm install
Verify:           pnpm run verify
Dev app:          pnpm --filter <app> dev
PR:               gh pr create
E2E:              pnpm exec playwright test
DB migrate:       pnpm exec drizzle-kit migrate   # or prisma migrate
AI local:         ollama run <model>
AI eval:          promptfoo eval
```

---

## References

- pnpm workspaces & Turborepo documentation  
- GitHub CLI manual  
- Vitest / Playwright / Changesets docs  
- Vercel, Fly.io, Cloudflare Wrangler CLIs  
- Drizzle Kit & Prisma CLI  
- Stripe CLI, Sentry CLI  
- Promptfoo & Ollama  
- UDS monorepo scripts and `docs/guides/*`  

**Last research pass:** 2026-07-17
