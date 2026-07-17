# Release & publish `@uds/*`

**Purpose:** Version and publish Universal Design System packages without dual-version chaos or secret-laden laptop publishes.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Entry:** [`AGENTS.md`](../../AGENTS.md) · architecture: [`DESIGN.md`](../../DESIGN.md)  
**Version policy:** [`docs/governance/versioning.md`](../governance/versioning.md)  
**Naming · SemVer checklist:** [`naming-standardization-versioning-playbook.md`](./naming-standardization-versioning-playbook.md) · research [`top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md)  
**Dry-run first:** [`release-dry-run.md`](./release-dry-run.md)  
**Research:** [`docs/research/top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md) · [`top-cicd-2026.md`](../research/top-cicd-2026.md) · [`top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) · [`top-changelog-release-notes-2026.md`](../research/top-changelog-release-notes-2026.md)  
**Peers:** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md)  
**Consumer install:** [`consume-npm.md`](./consume-npm.md) · [`consume-monorepo.md`](./consume-monorepo.md)

---

## Current status (honest)

| Layer | Status |
|-------|--------|
| Packages | `@uds/tokens`, `@uds/css`, `@uds/tailwind`, `@uds/react`, `@uds/eslint-config`, `@uds/cli`, `@uds/tsconfig` exist in-repo |
| Version SSOT | **Changesets** (target); scaffold ready |
| Registry | **GitHub Packages** (`@uds` scope) — private default |
| CI | `.github/workflows/ci.yml` runs `pnpm run verify` |
| Release | `.github/workflows/release.yml` scaffolded; **changesets/action publish step commented until Changesets is fully wired** |
| Day-to-day consume | **Monorepo / workspace** is fine and preferred until publish CI is green |

**Hard rule:** Do not hand-publish from a laptop as the routine process. Prefer CI; monorepo workspace is the default until then.

---

## When monorepo-only is fine

Stay workspace-only when **any** of these hold:

| Situation | Why monorepo is enough |
|-----------|------------------------|
| UDS and product apps live in the **same** repo | `workspace:*` is the SSOT; no registry lag |
| Publish CI not enabled / packages still `private` | Published tarballs would be incomplete or untrusted |
| Air-gap / no GitHub Packages token yet | Path/workspace/link until registry access exists |
| Active 0.x API churn | Avoid pinning consumers to half-baked registry versions |
| You only need tokens + CSS for a sibling app | Nested workspace or git submodule with `workspace:` |

**When to turn on registry publish**

- External apps (other repos/orgs) need installable packages  
- You want semver + changelog as a contract across teams  
- CI `verify` is stable and Changesets discipline is in place  

Until then: document consumer path via [`consume-monorepo.md`](./consume-monorepo.md). Do **not** long-term copy-paste `tokens.css` into apps.

---

## Package graph (publish awareness)

```text
@uds/tokens
    ↑
@uds/css ──────────────┐
    ↑                  │
@uds/tailwind          │
                       │
@uds/react ────────────┘  (peers: react, react-dom, tailwindcss ^4)
@uds/eslint-config
@uds/cli
@uds/tsconfig
```

| Concern | Guidance |
|---------|----------|
| Internal monorepo deps | `workspace:*` |
| Published deps | Use semver ranges that match a coordinated release set |
| React / Tailwind | **Peers** — never bundle into `@uds/react` |
| CSS-only consumers | Publish/install `@uds/css` (pulls tokens transitively) |
| Coordinated bumps | Tokens + CSS + React often ship together when contracts couple |

See [`docs/governance/versioning.md`](../governance/versioning.md).

---

## Semver cheat sheet (0.x)

| Package | Additive (minor / patch) | Breaking (major on 1.x+; on 0.x still **note** + often minor) |
|---------|--------------------------|----------------------------------------------------------------|
| `@uds/tokens` | New tokens | Rename/remove semantics; status meaning change |
| `@uds/css` | New classes, themes | Class renames; required import order breaks |
| `@uds/tailwind` | New bridges | Theme key renames |
| `@uds/react` | New components/props | Prop/API removes; a11y contract breaks |
| `@uds/eslint-config` | New rules as warn | Error rules that fail CI broadly |
| `@uds/cli` | New generators | Command/flag removes |

**0.x honesty:** Breaking between minors is allowed until 1.0 — still Changeset + release notes. Consumers pin deliberately (`^0.1.0`).

---

## Changesets workflow

Changesets is the **version + changelog SSOT**. One tool only — no parallel manual `package.json` version thrash.

### 1. Author a PR with a changeset

After changing a publishable package:

```bash
# from monorepo root (when @changesets/cli is installed)
pnpm changeset
```

Pick:

| Bump | Use when |
|------|----------|
| **patch** | Bugfix, no public API change |
| **minor** | Additive token / class / prop |
| **major** | Breaking API (1.x+ required; on 0.x prefer explicit notes even if bump is minor) |

This creates `.changeset/<funny-name>.md` describing packages + summary. **Commit it with the PR.**

Example intent (illustrative):

```md
---
"@uds/react": minor
"@uds/css": patch
---

Add EmptyState; fix .uds-alert spacing.
```

### 2. Merge feature PR → Version PR

Typical GitHub Actions + `changesets/action` flow:

```text
PR: code + .changeset/*.md
  → merge to main
  → changesets/action opens "Version Packages" PR
       (bumps package.json, writes CHANGELOG, removes consumed changesets)
  → review + merge Version PR
  → action publishes to registry
```

### 3. Publish step (target CI)

Scaffold lives in [`.github/workflows/release.yml`](../../.github/workflows/release.yml):

```yaml
# Target (uncomment / enable when Changesets is fully wired):
- name: Create Release PR or Publish
  uses: changesets/action@v1
  with:
    publish: pnpm changeset publish
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

**Pre-publish gate always:**

```bash
pnpm install --frozen-lockfile
pnpm run verify   # test:tokens → lint → typecheck → test → build
```

Root scripts (authoritative):

| Script | What it does |
|--------|----------------|
| `pnpm run verify` | Full gate |
| `pnpm run build` | `turbo run build` |
| `pnpm run test` | `turbo run test` |
| `pnpm run lint` / `typecheck` | Turbo graph |
| `pnpm run test:tokens` | Required CSS vars golden test |

---

## Registry: GitHub Packages

### Scope & registry

| Item | Value |
|------|--------|
| Scope | `@uds/*` |
| Registry | `https://npm.pkg.github.com` |
| Auth (CI) | `GITHUB_TOKEN` with `packages: write` (release job) |
| Auth (consumer install) | PAT or `gh` auth with `read:packages` (+ SSO if org requires) |

### Package `publishConfig` pattern

```json
{
  "name": "@uds/css",
  "publishConfig": {
    "registry": "https://npm.pkg.github.com"
  }
}
```

Flip `"private": false` only for packages you intend to publish. Keep apps (`apps/*`) private forever.

### Consumer `.npmrc`

```ini
@uds:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Full consumer steps: [`consume-npm.md`](./consume-npm.md).

### Public npm (future)

When/if UDS goes public, npmjs.com + **OIDC provenance** is the default public channel. Prefer one **primary** registry of record; dual-publish only with automation. See research companion.

---

## OIDC & provenance notes

| Topic | UDS guidance |
|-------|----------------|
| **npm provenance** | Attests package → specific workflow + repo — use when publishing to **npmjs** |
| **OIDC** | Prefer short-lived trust (Actions → registry/cloud) over long-lived classic tokens where supported |
| **GitHub Packages** | `GITHUB_TOKEN` + least privilege `packages: write`; environment protection on release job |
| **Fork PRs** | **Never** publish from forks with write secrets |
| **Never** | Commit PATs; echo tokens; bake tokens into Docker layers |

Supply-chain direction: lockfiles + verify-before-publish + CI-only release. Details: [`top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md).

---

## Auth matrix

| Actor | Need | Mechanism |
|-------|------|-----------|
| CI publish | write packages | `GITHUB_TOKEN` / npm OIDC / secrets env |
| CI install private | read packages | `GITHUB_TOKEN` with `read:packages` |
| Developer install | read packages | PAT or `gh` auth; SSO authorize |
| CI fork PRs | no secrets | Public install only / withhold publish |

---

## Release checklist

### Before opening / merging the Version PR

- [ ] `pnpm run verify` green on the release branch  
- [ ] Changesets present for **all** touched publishable packages  
- [ ] Coordinated set: tokens/css/react versions do not drift into known-broken combos  
- [ ] [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) updated if components ship  
- [ ] Peer matrix / upgrade notes if peers or majors move ([`uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md))  
- [ ] Migration notes for breaks (see [`upgrade-uds.md`](./upgrade-uds.md))  
- [ ] Brand packs still set `--brand-h`; **status tokens untouched** for brand fashion  
- [ ] No accidental dual kit (raw Radix/MUI in features)  
- [ ] Storybook stories for new facade surface  

### Publish job

- [ ] Clean install from lockfile (`--frozen-lockfile`)  
- [ ] Re-run verify (or required status checks)  
- [ ] Changesets publish to GitHub Packages  
- [ ] Auth via GITHUB_TOKEN / OIDC — not embedded tokens  
- [ ] Optional: git tags / GitHub Release  
- [ ] Smoke install in a playground or canary consumer  

### After

- [ ] Changelog readable for consumers  
- [ ] Document `.npmrc` / peer bumps if any  
- [ ] Bad release plan: deprecate + patch (do not force-unpublish casually)

---

## Manual / break-glass publish (emergency only)

1. Clean git tree; `pnpm run verify`  
2. `pnpm changeset version` (or merge prepared Version PR)  
3. Authenticate to GitHub Packages  
4. `pnpm changeset publish` (or filtered `pnpm publish` with registry)  
5. Two-person review of tags + tarball versions  

**Not** the weekly process. Move to GHA.

---

## Decision tree

```text
Distributing only inside this monorepo?
  → workspace:*  — monorepo-only is fine ⭐

External private consumers in the GitHub org?
  → GitHub Packages + Changesets + release.yml ⭐

Public distribution?
  → npmjs + OIDC provenance + Changesets ⭐

Tempted to dual-publish by hand?
  → Automate or pick one primary ⚠️

Publishing from laptop every Friday?
  → Move to GHA ⭐
```

---

## Related

| Doc | Why |
|-----|-----|
| [`docs/governance/versioning.md`](../governance/versioning.md) | Per-package semver rules |
| [`docs/governance/contributing.md`](../governance/contributing.md) | Who may land release PRs |
| [`docs/research/top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md) | Registry / provenance research |
| [`docs/research/top-cicd-2026.md`](../research/top-cicd-2026.md) | CI host, Turbo, Changesets |
| [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) | Deprecation, ADR, inventory |
| [`upgrade-uds.md`](./upgrade-uds.md) | Consumer upgrade after a release |
| [`contributing-day1.md`](./contributing-day1.md) | Local setup before you touch release plumbing |
