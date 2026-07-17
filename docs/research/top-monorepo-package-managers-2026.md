# Top monorepo & package managers (2026 research)

**Purpose:** Pick **package manager + monorepo orchestration + versioning** for design-system and app monorepos — aligned with how UDS itself is built.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Tooling does not style UI, but it decides whether `@uds/*` packages ship coherently. Bad monorepo = dual versions of tokens = visual debt.  
**UDS fact:** This repo is **`pnpm@9` workspaces + Turborepo + `@uds/*` packages** — treat that as the living default unless constraints force otherwise.

Sources: pnpm vs npm vs Yarn 2026, Turborepo vs Nx comparisons, Changesets docs, Bun workspace maturity, moonrepo / Rush notes, monorepo tooling surveys.

---

## Two problems (don’t conflate)

| Problem | Question | Tools |
|---------|----------|-------|
| **Install & link** | How do packages resolve deps and workspace links? | pnpm, npm, Yarn, Bun |
| **Orchestrate & ship** | How do you build/test/filter/version/publish many packages? | Turborepo, Nx, Changesets, moon, Rush, Lerna (legacy) |

You need **one package manager** + **one task runner** + **one versioning strategy**. Three of each is debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One package manager** | Lockfile wars corrupt CI |
| **Workspace protocol for internals** | `@uds/react` must not depend on random published older `@uds/tokens` in-dev |
| **Task graph caching** | Without it, monorepos rot into full rebuilds |
| **Version packages on purpose** | Design tokens need coordinated releases |
| **Don’t publish from broken main** | `pnpm run verify` culture |
| **Pin `packageManager`** | Corepack / `packageManager` field in root |
| **No dual UI package copies** | Hoisting bugs → two Reacts → broken hooks |

---

## Top tools

| # | Name | Role | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[pnpm](https://pnpm.io)** | Package manager | Strict node_modules, workspaces, speed, disk | ⭐ **Default PM (UDS)** |
| **2** | **[Turborepo](https://turbo.build)** | Task orchestrator | Simple pipeline cache for JS monorepos | ⭐ **Default orchestrator (UDS)** |
| **3** | **[Changesets](https://github.com/changesets/changesets)** | Version + changelog | Publishable multi-package libs (`@uds/*`) | ⭐ **Default versioning for libraries** |
| **4** | **[npm](https://www.npmjs.com)** workspaces | Package manager | Default Node; simple repos | OK small; weaker strictness |
| **5** | **[Yarn](https://yarnpkg.com)** (Berry) | Package manager | PnP / enterprise Yarn shops | Only if org-standard |
| **6** | **[Nx](https://nx.dev)** | Orchestrator + generators | Large polyglot monorepos, graph UI, module boundaries | When scale &lt;rules&gt; outgrow Turbo |
| **7** | **[Bun](https://bun.sh)** | Runtime + PM | Fast installs, Bun-first apps | Rising; watch workspace edge cases |
| **8** | **[moonrepo](https://moonrepo.dev)** | Orchestrator | Polyglot, deterministic toolchain | Alternative to Nx/Turbo |
| **9** | **[Rush](https://rushjs.io)** (Microsoft) | Monorepo manager | Huge enterprise JS monorepos | Heavy; specialist |
| **10** | **[Lerna](https://lerna.js.org)** | Legacy orchestrator | Maintenance of old repos | ⚠️ Legacy — don’t greenfield |

**Honorable:** Lage, Yarn workspaces + Turbo, pnpm + Nx, Bazel (extreme scale), Pants, Syncpack (dependency alignment), Manypkg, corepack, Sherif (workspace lint).

---

## Package managers comparison

| Manager | Install speed | Disk use | Workspace DX | Strictness | Phantom deps | 2026 signal |
|---------|---------------|----------|--------------|------------|--------------|-------------|
| **pnpm** | **Excellent** | **Best** (content-addressable) | Excellent | **Strict by default** | Hard | ⭐ DS monorepos |
| **npm** | Good | Higher | Good (workspaces) | Looser hoisting | Easier | Default Node |
| **Yarn Berry** | Excellent | Good (PnP) | Good | PnP strict | PnP eliminates | Enterprise Yarn |
| **Bun** | **Fastest often** | Good | Improving | Different resolver | Varies | Watch CI parity |

### 1. pnpm ⭐ default

| | |
|--|--|
| **Pros** | Efficient store; peer dependency discipline; `pnpm-workspace.yaml`; great filters (`--filter`) |
| **Cons** | Occasional package assuming npm hoisting (fixable) |
| **Debt** | **Lowest** for multi-package design systems |
| **UDS** | `packageManager: pnpm@9.x` — keep it |

```yaml
# pnpm-workspace.yaml (pattern)
packages:
  - "packages/*"
  - "playgrounds/*"
  - "apps/*"
```

### 2. npm workspaces

| | |
|--|--|
| **Pros** | Zero extra tool; universal knowledge |
| **Cons** | Hoisting can hide missing deps; disk heavier |
| **Choose when** | Tiny monorepo or org forbids pnpm |
| **Don’t** | Switch UDS off pnpm without strong reason |

### 3. Yarn Berry (v2+)

| | |
|--|--|
| **Pros** | PnP, plugins, constraints, enterprise adoption |
| **Cons** | PnP breaks naive tooling; second culture vs pnpm |
| **Choose when** | Company standard is Yarn |

### 4. Bun as package manager

| | |
|--|--|
| **Pros** | Extreme speed; all-in-one runtime |
| **Cons** | Ecosystem edge cases; CI/team parity with Node tooling |
| **Debt** | Med for library publish monorepos in 2026 |
| **Choose when** | Bun-first app monorepo, not necessarily publishable DS |

---

## Orchestrators comparison

| Tool | Mental model | Cache | Generators | Best scale | Debt |
|------|--------------|-------|------------|------------|------|
| **Turborepo** | `turbo.json` pipelines | Remote + local | Minimal | Small–large JS | **Low** |
| **Nx** | Project graph + plugins | Strong | **Strong** | Large / polyglot | Med (power) |
| **moon** | Multi-language tasks | Strong | Toolchain pins | Polyglot | Med |
| **Rush** | Strict enterprise policies | Via strategies | Opinionated | Huge corp | High complexity |
| **Lerna** | Historic multi-package | Via Nx nowadays | Legacy | Legacy only | High if new |

### 5. Turborepo ⭐ UDS default

| | |
|--|--|
| **What** | Fast task runner; understands workspace package graph |
| **Pros** | Minimal config; excellent for `build/test/lint` of `@uds/*`; Vercel-adjacent remote cache |
| **Cons** | Not a full “enterprise monorepo framework” (by design) |
| **Debt** | Low |
| **UDS scripts** | `turbo run build|test|lint|typecheck` |

```json
// turbo.json pattern
{
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "test": { "dependsOn": ["build"] },
    "lint": {},
    "typecheck": { "dependsOn": ["^build"] }
  }
}
```

### 6. Nx

| | |
|--|--|
| **Pros** | Module boundary rules, affected graph, generators, plugin ecosystem, optional Angular/React app scaffolding |
| **Cons** | Heavier concepts; can become “Nx monorepo product” |
| **Choose when** | 50+ projects, polyglot, need enforce module boundaries (e.g. apps cannot import from other apps) |
| **With design systems** | Excellent when multiple apps must only consume `@uds/react` facade |

### 7. moonrepo

| | |
|--|--|
| **Pros** | Deterministic toolchains, polyglot first-class |
| **Cons** | Smaller mindshare than Turbo/Nx in pure JS DS circles |
| **Choose when** | Multi-language monorepo needing pinned toolchains |

### 8. Rush

| | |
|--|--|
| **Pros** | Proven at massive Microsoft-scale repos; strict policies |
| **Cons** | Steep; overkill for UDS-sized repos |
| **Choose when** | Org already Rush |

### 9. Lerna ⚠️ legacy

| | |
|--|--|
| **Status** | Maintenance / Nx-era integration; not a greenfield choice in 2026 |
| **Choose when** | Existing Lerna — plan migration to pnpm + Turbo or Nx |
| **Don’t** | Start new `@uds`-style libraries on classic Lerna |

---

## Versioning & publishing

### Changesets ⭐ for publishable packages

| | |
|--|--|
| **What** | PR-linked change files → version bump + changelog + publish |
| **Pros** | Explicit intent; multi-package coordinated bumps; industry standard for TS libraries |
| **Cons** | Discipline required (forget changeset → drift) |
| **UDS** | Plan Changesets for `@uds/*` when publish CI lands (`AGENTS.md`) |

| Strategy | When |
|----------|------|
| **Changesets** | Multiple publishable packages (⭐ libraries) |
| **Fixed / lockstep version** | Always ship all `@uds/*` at same version |
| **Independent version** | Packages release on different cadences |
| **Release Please** | Conventional commits automation alternative |
| **Semantic-release** | Single package automation |

**Design system tip:** Prefer **lockstep** or carefully grouped changesets so `@uds/react` never publishes against mismatched tokens.

### Internal consumption

| Mode | Use |
|------|-----|
| **Workspace protocol** `workspace:*` | Local monorepo development |
| **GitHub Packages `@uds/*`** | Private consumer orgs (per AGENTS.md) |
| **Git submodule / subtree** | Avoid — debt |
| **Copy-paste components** | Banned (facade ownership) |

---

## Recommended stacks

| Context | PM | Orchestrator | Versioning |
|---------|----|--------------|------------|
| **UDS monorepo (actual)** | **pnpm** | **Turborepo** | Changesets (when publishing) |
| **App monorepo consuming UDS** | pnpm | Turborepo | App versioning separate |
| **Huge multi-app org** | pnpm | **Nx** | Changesets or org release train |
| **Polyglot (Go + JS)** | pnpm for JS | moon or Nx | Per ecosystem |
| **Bun-only startup** | Bun | Turbo (if supported) / scripts | Simple |
| **Enterprise Yarn** | Yarn Berry | Turbo or Nx | Changesets |

---

## Decision tree

```text
Is this the UDS design-system monorepo or similar packages/* layout?
  → pnpm workspaces + Turborepo + Changesets for publish

Greenfield JS/TS monorepo, small–medium?
  → pnpm + Turborepo

Need module boundary enforcement + generators at scale?
  → pnpm + Nx

Org standard is Yarn Berry?
  → Yarn + Turbo/Nx (don’t fight standards)

Only one app, few packages?
  → pnpm still OK; Turbo optional until CI time hurts

Polyglot toolchain pinning required?
  → moonrepo (or Nx)

Existing Lerna?
  → Migrate to pnpm + Turbo/Nx; don’t invest in Lerna features

Publishing multiple packages to npm/GitHub Packages?
  → Changesets (lockstep for design tokens + react)

Considering Bun for install only?
  → Prefer pnpm for library monorepos until team validates Bun publish CI
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | pnpm workspaces + Turborepo + Changesets (lockstep for @uds/*) |
| **Domain** | Stack · DX |
| **Why** | Matches UDS repo today; strict deps; simple cache; coordinated library releases |
| **Rejected** | npm + Lerna — looser hoisting + legacy orchestration |
| **Debt risk** | Low — pin packageManager; remote cache optional |
| **Source** | docs/research/top-monorepo-package-managers-2026.md |
```

---

## Monorepo layout patterns (design systems)

```text
/
  packages/
    tokens/          @uds/tokens
    css/             @uds/css
    tailwind/        @uds/tailwind
    react/           @uds/react
    eslint-config/   @uds/eslint-config
    cli/             @uds/cli
  playgrounds/       consumers / demos
  apps/              optional product apps
  docs/              research + design SSOT
  package.json       pnpm + turbo scripts
  pnpm-workspace.yaml
  turbo.json
```

| Rule | Detail |
|------|--------|
| **Build order** | tokens → css/tailwind → react → apps |
| **Peer deps** | React as peer of `@uds/react` |
| **No circular** | Facade may import tokens/css contracts; tokens never import react |
| **Filters** | `pnpm --filter @uds/react build` |

---

## CI sketch

```text
install (pnpm frozen-lockfile)
  → turbo run lint typecheck test build
  → (optional) changesets version on main
  → (optional) publish @uds/* to GitHub Packages
```

| Practice | Why |
|----------|-----|
| **Frozen lockfile in CI** | Reproducible |
| **Remote cache** | Speed for agents + humans |
| **Affected-only** (Nx) or Turbo inputs | Don’t rebuild universe |
| **Constrain versions** | Syncpack / pnpm overrides for single React |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One lockfile at root | Per-package lockfiles forever |
| pnpm + Turbo for UDS-like repos | npm + Yarn + Bun mixed in one repo |
| Changesets for libraries | Manual version edit across 8 packages |
| `packageManager` field | “Works on my machine” PM versions |
| workspace: protocol for internals | Published versions for local siblings |
| Strict public API packages | Deep relative imports across apps |
| Start Lerna greenfield | |
| Ignore phantom dependency warnings | |

---

## Migration notes

| From | To | Notes |
|------|-----|-------|
| npm workspaces | pnpm | Delete lockfile carefully; fix phantom deps pnpm reveals |
| Yarn classic | pnpm or Yarn Berry | Classic is legacy |
| Lerna | Turbo/Nx | Keep packages; replace scripts |
| Single repo → monorepo | pnpm workspace extract | Move UI to `@uds/*` or `packages/ui` first |
| Dual package managers | Pick one | Delete other lockfiles |

---

## Checklist

- [ ] Single package manager + lockfile  
- [ ] `packageManager` pinned  
- [ ] Workspace globs correct  
- [ ] Task pipeline with `^build` deps  
- [ ] Verify script (`lint` + `typecheck` + `test` + `build`)  
- [ ] Versioning strategy documented  
- [ ] No duplicate React/solid copies  
- [ ] CI uses frozen lockfile  
- [ ] Publish auth (GitHub Packages) planned before 1.0  

---

## References

- pnpm workspaces documentation  
- Turborepo docs — caching, remote cache  
- Nx monorepo docs — affected, boundaries  
- Changesets documentation  
- npm workspaces, Yarn Berry, Bun install docs  
- Rush / moonrepo product docs  
- Lerna announcement history / Nx relationship  
- UDS root `package.json` (`pnpm@9`, `turbo`) + `AGENTS.md` publish notes  

**Last research pass:** 2026-07-17
