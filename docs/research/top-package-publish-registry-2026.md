# Top package publish & registry (2026 research)

**Purpose:** Choose **where and how `@uds/*` packages publish** — registry, auth, Changesets release, provenance, peers/workspaces — so consumers install one coherent design system without dual versions or secret-laden pipelines.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Scope **`@uds/*`**; **Changesets as version SSOT**; private default **GitHub Packages**; public **npm** when/if the system is open; monorepo **pnpm workspaces** until publish CI is live; `pnpm run verify` green before release; no dual DS packages.  
**Default:** **GitHub Packages** (private) **or npm** (when public) + **Changesets publish** on GitHub Actions with **OIDC/provenance** where supported; workspace protocol in-repo; consumers pin `^0.x` deliberately.

Sources: npm registry docs, GitHub Packages npm docs, Changesets action workflows, npm provenance/OIDC 2024–2026, pnpm publish/workspace guidance, private registry patterns (Verdaccio, Cloudsmith, Artifactory), dual-publish cautionary notes.

**Companions:** [`docs/guides/consume-npm.md`](../guides/consume-npm.md) · [`docs/guides/consume-monorepo.md`](../guides/consume-monorepo.md) · [`docs/governance/versioning.md`](../governance/versioning.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md) · [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md)

---

## Core problems (don’t mix them)

| Problem | Question | Prefer |
|---------|----------|--------|
| **Registry** | Where do tarballs live? | GH Packages (private) / npm (public) |
| **Versioning** | Who bumps what? | Changesets ⭐ |
| **Auth** | How CI publishes / apps install? | OIDC / short-lived tokens; `.npmrc` scope |
| **Workspace vs published** | Dev vs consumer? | `workspace:` in monorepo; published semver outside |
| **Peers** | React / Tailwind host versions? | Declared peers + compatibility doc |
| **Trust** | Supply chain? | Provenance, lockfiles, no long-lived PATs in forks |

**Hard rule:** **One versioning tool** (Changesets) + **one primary registry strategy** per distribution channel. Dual-publishing the same version to two registries without automation is hidden ops debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Changesets SSOT** | Manual version drift across `@uds/*` |
| **Verify before publish** | Broken tokens/CSS poison all apps |
| **Scope `@uds/*` locked** | Rename after publish is painful (ADR foundations) |
| **Workspace protocol in monorepo** | Prevents linking random older published tokens in-dev |
| **Peers not bundled** | React/Tailwind are host concerns |
| **Semantic tokens ship as CSS** | Don’t publish a second hex JSON as SSOT without pipeline |
| **Secrets** | Registry tokens via OIDC/Actions secrets — never in git |
| **0.x communication** | Breaking minors allowed — still changelog |
| **No dual kit packages** | Don’t publish `@uds/mui-bridge` that fights facade |

---

## Top registries & release tools (2026)

| # | Name | Role | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[GitHub Packages](https://github.com/features/packages)** (npm) | Private registry | Org-private `@uds/*` | ⭐ **Default private** |
| **2** | **[npmjs.com](https://www.npmjs.com)** | Public registry | Open-source / public DS | ⭐ **Default when public** |
| **3** | **[Changesets](https://github.com/changesets/changesets)** | Version + changelog + publish | Multi-package monorepos | ⭐ **Version SSOT** |
| **4** | **GitHub Actions + changesets/action** | Release CI | Automate version PR + publish | ⭐ **Default CI** |
| **5** | **npm provenance / OIDC** | Supply-chain attestations | Public npm trust | ⭐ Use when on npm |
| **6** | **pnpm workspaces** | Local link | Pre-publish + monorepo apps | ⭐ **Dev default** |
| **7** | **Verdaccio** | Self-hosted npm | Air-gap / on-prem | When compliance requires |
| **8** | **Cloudsmith / Artifactory / Nexus** | Enterprise proxy | Large enterprises | When org standard |
| **9** | **Dual publish (npm + GH)** | Multi-channel | Rare migration periods | ⚠️ Automate or avoid |
| **10** | **Manual `npm publish` from laptop** | Escape hatch | Emergencies only | ❌ Routine process |

**Honorable:** GitLab Package Registry, Google Artifact Registry (npm), AWS CodeArtifact, Cloudflare to npm mirror policies, `pnpm deploy`, packed tarball/vendor for air-gap, signed commits + required reviews on release branches.

---

## Comparison matrix — registries

| Registry | Private easy | Public easy | GH-native auth | Provenance story | Ops debt | UDS |
|----------|--------------|-------------|----------------|------------------|----------|-----|
| **GitHub Packages ⭐** | **Yes** | Awkward as public | **Best** | Improving / GH trust | Low–Med | **Private default** |
| **npmjs ⭐** | Orgs/paid | **Best** | Via OIDC | **Best (provenance)** | Low | **Public default** |
| **Verdaccio** | Yes (self) | DIY | No | DIY | Med–High | Air-gap |
| **Artifactory / Nexus / Cloudsmith** | Yes | Proxy | SSO enterprise | Vendor | Med | Enterprise IT |
| **GitLab registry** | Yes | Yes on GL | GL token | GL-centric | Low on GL | GitLab-first orgs |

---

## Comparison matrix — release automation

| Tool | Multi-package | Changelog | Coupled bumps | UDS fit |
|------|---------------|-----------|---------------|---------|
| **Changesets ⭐** | **Excellent** | **Excellent** | Explicit | **Default** |
| **semantic-release** | Med (plugins) | Yes | Config-heavy | Alt single-package |
| **release-please** | Good | Yes | Good | GH-native alt |
| **Lerna publish** | Legacy | OK | Yes | ❌ greenfield |
| **Manual version scripts** | Fragile | Often missing | Error-prone | ❌ |

---

## UDS package graph (publish awareness)

```text
@uds/tokens
    ↑
@uds/css ──────────────┐
    ↑                  │
@uds/tailwind          │
                       │
@uds/react ────────────┘  (peers: react, tailwind host)
@uds/eslint-config
@uds/cli
```

| Concern | Guidance |
|---------|----------|
| **Internal deps** | In monorepo: `workspace:*` |
| **Published deps** | CSS depends on tokens range that matches release set |
| **React** | Peer dependency — don’t bundle React |
| **Tailwind** | Peer for apps using `@uds/tailwind` / React facade |
| **CSS-only consumers** | `@uds/css` (+ transitive tokens) only |

See [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md).

---

## Deep dives

### 1. GitHub Packages ⭐ private default

| | |
|--|--|
| **What** | npm-compatible registry at `https://npm.pkg.github.com` |
| **Pros** | Same org permissions as code; private by default; pairs with GHA |
| **Cons** | Consumers need `read:packages` token; SSO authorize; not as universal as npm public |
| **Debt** | **Low** for private DS |
| **UDS** | Documented in `consume-npm.md` |

**Consumer `.npmrc`:**

```ini
@uds:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

**Publish `publishConfig` (package.json pattern):**

```json
{
  "name": "@uds/css",
  "publishConfig": {
    "registry": "https://npm.pkg.github.com"
  }
}
```

---

### 2. npmjs.com ⭐ public default

| | |
|--|--|
| **What** | Public package registry |
| **Pros** | Zero special client config for public packages; provenance/OIDC mature |
| **Cons** | Private packages need paid plan; name squatting / org 2FA discipline |
| **Choose when** | UDS goes open-source or public distribution |
| **Practice** | Enable 2FA, granular tokens or OIDC publish, provenance |

---

### 3. Changesets ⭐ version SSOT

| | |
|--|--|
| **What** | PR adds markdown “changeset” describing bump type + summary |
| **Pros** | Multi-package; linked versioning; changelog generation; human-readable intent |
| **Cons** | Discipline — empty changeset forgotten on API PR |
| **Debt** | **Lowest** for `@uds/*` |
| **CI patterns** | (1) Version PR on main (2) Publish on merge when release commit lands |

```text
PR: code + .changeset/funny-name.md
  → merge
  → changesets/action opens "Version Packages" PR
  → merge version PR
  → action publishes to registry
```

| Bump | Use when |
|------|----------|
| **patch** | Bugfix, no API change |
| **minor** | Additive token/class/prop (0.x & 1.x) |
| **major** | Breaking (1.x+); on 0.x may still use minor for break — **be explicit in notes** |

---

### 4. GitHub Actions release ⭐

| | |
|--|--|
| **Pros** | Path filters, OIDC to clouds, secrets, environment protection |
| **Hard rules** | `pnpm run verify` before publish; concurrency; protected environment for publish |
| **Avoid** | Publishing from fork PRs with secrets |

**Pipeline sketch:**

```text
PR      → install → turbo verify
main    → verify
release → changesets version/publish → tags optional
```

Pair with [`top-cicd-2026.md`](./top-cicd-2026.md).

---

### 5. Provenance & OIDC ⭐

| | |
|--|--|
| **npm provenance** | Attests package → specific workflow + repo |
| **OIDC** | Cloud/registry trust without long-lived static secrets where supported |
| **Why** | Supply-chain; consumer `npm audit`/sig store ecosystem direction |
| **UDS** | Prefer OIDC-based publish for public npm; minimize classic tokens |
| **GH Packages** | Use GITHUB_TOKEN / fine-scoped permissions; least privilege `packages: write` |

---

### 6. Workspace vs published peers

| Context | Dependency style |
|---------|------------------|
| **Inside UDS monorepo** | `workspace:*` for `@uds/*` |
| **Consumer monorepo (git submodule / path)** | workspace or `link:` until registry ready |
| **Consumer app (registry)** | `"@uds/css": "^0.1.0"` etc. |
| **Peers** | `react`, `react-dom`, `tailwindcss` as peerDependencies |

| Failure mode | Symptom | Fix |
|--------------|---------|-----|
| Two copies of tokens | Visual mismatch | Dedupe; align versions |
| Two Reacts | Hook errors | Peer + pnpm strict |
| App depends on deep `@uds/tokens` + old css | Drift | Depend on public entry (`@uds/css`) |

---

### 7. Dual publish ⚠️

| Scenario | Guidance |
|----------|----------|
| **Migrating GH → npm public** | Automate both or freeze one; same version string |
| **Forever dual** | High ops debt; document primary |
| **Tarball + registry** | Air-gap mirror from primary only |

**Rule:** One **primary** registry of record; mirrors are read-only copies.

---

### 8. Manual laptop publish ❌ routine

| | |
|--|--|
| **Risks** | Dirty tree, wrong OTP, skipped verify, “works on my machine” tarball |
| **OK** | Break-glass with two-person review and tags |
| **UDS** | CI-only publish is the standard |

---

## Consumer install recipes

### Private (GitHub Packages)

```bash
# .npmrc configured for @uds scope
pnpm add @uds/css
pnpm add @uds/css @uds/tailwind @uds/react   # React + TW v4 apps
pnpm add -D tailwindcss@^4
```

```css
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
```

### Public npm (future)

```bash
pnpm add @uds/css @uds/tailwind @uds/react
# no special registry if package is public on npmjs
```

### Workspace (today / monorepo)

Prefer [`consume-monorepo.md`](../guides/consume-monorepo.md) until release CI publishes regularly.

---

## Release checklist (UDS)

### Before version PR

- [ ] `pnpm run verify` green (lint, typecheck, test, build)  
- [ ] Changesets present for all touched publishable packages  
- [ ] Inventory / Storybook / peer doc updated if API changed  
- [ ] Migration notes for breaks  
- [ ] Brand packs still set `--brand-h`; status untouched  
- [ ] No accidental dual kit  

### Publish job

- [ ] Clean install from lockfile  
- [ ] Re-run verify (or trust required status checks)  
- [ ] Changesets publish to configured registry  
- [ ] Auth via OIDC/GITHUB_TOKEN — not embedded tokens  
- [ ] Tag / GitHub Release optional but useful  
- [ ] Smoke install in a playground or canary app  

### After

- [ ] Consumer changelog readable  
- [ ] Document any `.npmrc` / peer bumps  
- [ ] Revert plan if bad release (deprecate + patch)  

---

## Auth matrix

| Actor | Need | Mechanism |
|-------|------|-----------|
| **CI publish** | write packages | GITHUB_TOKEN / npm OIDC / secrets env |
| **CI install private** | read packages | GITHUB_TOKEN with `read:packages` |
| **Developer install** | read packages | PAT or `gh` auth; SSO authorize |
| **CI fork PRs** | no secrets | Public install only / withhold publish |

**Never:** commit PATs; print tokens; bake tokens into Docker layers.

---

## Decision tree

```text
Distributing privately inside GitHub org?
  → GitHub Packages ⭐ + @uds scope .npmrc

Distributing publicly?
  → npmjs ⭐ + provenance/OIDC

Versioning multi-package @uds/*?
  → Changesets ⭐ always

Still pre-publish CI?
  → pnpm workspaces / monorepo consume ⭐
  → Do not hand-copy tokens.css long-term

Need air-gap?
  → Verdaccio or enterprise proxy mirroring primary

Tempted to dual-publish by hand?
  → Automate or pick one primary ⚠️

Publishing from laptop every Friday?
  → Move to GHA ⭐
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | GitHub Packages (private) + Changesets + GHA publish; workspace until then |
| **Domain** | Tech stack / DX |
| **Why** | Org-private @uds scope; coordinated versions; low secret drama with GITHUB_TOKEN |
| **Rejected** | Manual laptop publish; unversioned file copy of tokens as SSOT |
| **Debt risk** | Low |
| **Source** | docs/research/top-package-publish-registry-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Different versions of tokens vs css in one app | Visual / contract skew |
| Publish without Changeset | Silent version lies |
| Long-lived PAT in repo | Security incident |
| Dual DS packages on registry | Consumer confusion |
| Skipping verify on release | Supply bad UI primitives |
| Documenting npm but only shipping GH without `.npmrc` samples | Install fail |
| `latest` floating in apps without lockfile | Non-reproducible builds |
| Republishing mutated same version | Cache poison — always bump |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Changesets on every publishable change | Rely on memory for changelog |
| `workspace:` inside monorepo | Point dev at stale published accidentally |
| Scope registry only `@uds` | Force all packages through GH Packages |
| OIDC / least-privilege tokens | God-mode PATs in env forever |
| Pin / lock consumer installs | Unlocked `*` on `@uds/*` in prod |
| Peer docs for React/TW | Bundle React inside `@uds/react` |
| Smoke install after release | Assume publish = works |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md) | Semver / deprecation policy |
| [`top-cicd-2026.md`](./top-cicd-2026.md) | Actions, Changesets in CI |
| [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) | pnpm + Turbo |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Token hygiene, supply chain |
| [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) | Host peer ranges |
| [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) | Target majors |
| [`docs/adr/0001-uds-foundations.md`](../adr/0001-uds-foundations.md) | Registry + scope lock |

---

## References

- https://docs.github.com/packages — GitHub Packages (npm)  
- https://docs.npmjs.com — publish, provenance, OIDC  
- https://github.com/changesets/changesets — versioning & publish  
- https://pnpm.io — workspaces, publish  
- UDS guides: `docs/guides/consume-npm.md`, `consume-monorepo.md`  
- UDS governance: `docs/governance/versioning.md`  

**Last research pass:** 2026-07-17
