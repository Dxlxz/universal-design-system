# Contributing — day 1

**Purpose:** Get a new contributor from zero to a green `pnpm run verify` and a valid first PR.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Policy entry (short):** [`docs/governance/contributing.md`](../governance/contributing.md)  
**Versioning / releases:** [`docs/governance/versioning.md`](../governance/versioning.md) · [`release-publish.md`](./release-publish.md)  
**Governance research:** [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) · [`top-cicd-2026.md`](../research/top-cicd-2026.md) · [`top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md)  
**Agent / design SSOT:** [`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md)

---

## Prerequisites

| Tool | Requirement |
|------|-------------|
| **Node** | **≥ 20** (`engines` in root `package.json`) |
| **pnpm** | **9.x** — repo pins `packageManager: "pnpm@9.15.0"` |
| **Git** | Clone + PR workflow |
| **OS** | Windows / macOS / Linux (playgrounds use portable scripts) |

Optional: `corepack enable` then Corepack will honor the `packageManager` field.

```bash
# if pnpm is not installed globally:
corepack enable
# or one-shot:
npx pnpm@9.15.0 install
```

---

## 1. Clone & install

```bash
git clone <your-fork-or-origin-url> "Universal Design System"
cd "Universal Design System"

# prefer exact major used by the repo
npx pnpm@9.15.0 install
```

Workspace layout (`pnpm-workspace.yaml`):

```text
packages/*   → @uds/tokens, css, tailwind, react, cli, eslint-config, tsconfig
apps/*       → playground-html, playground-vite, playground-next, storybook
```

---

## 2. Read before you write UI

Order matters:

1. [`AGENTS.md`](../../AGENTS.md) — hard rules, consumer matrix, screen recipe  
2. [`DESIGN.md`](../../DESIGN.md) — architecture  
3. [`agents/RULES.md`](../../agents/RULES.md) · [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  
4. Decision tables when choosing: [`agents/decisions/README.md`](../../agents/decisions/README.md)  
5. Conflict order: [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md)  

**Do not invent:** a second UI kit, feature-local radius scales outside the base or a documented persona, generic unbranded “premium” styling, or domain map chrome in core packages.

---

## 3. Verify (the gate)

From repo root:

```bash
pnpm run verify
```

What it runs (root `package.json`):

```text
test:tokens  →  lint  →  typecheck  →  test  →  build
```

| Script | Purpose |
|--------|---------|
| `pnpm run test:tokens` | Required CSS variables golden test |
| `pnpm run lint` | `turbo run lint` |
| `pnpm run typecheck` | `turbo run typecheck` |
| `pnpm run test` | `turbo run test` |
| `pnpm run build` | `turbo run build` |
| `pnpm run verify` | Full gate (CI SSOT) |

CI: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) runs `pnpm install --frozen-lockfile` then `pnpm run verify` on PR/push.

**Day-1 success = `verify` green on a clean tree.**

---

## 4. Run playgrounds (see the system)

Full ports & troubleshooting: [`playgrounds.md`](./playgrounds.md).

| Command (root) | App | Default port | Proves |
|----------------|-----|--------------|--------|
| `pnpm run dev:html` or `playground:html` | `@uds/playground-html` | **4173** | CSS-only `.uds-*` kit |
| `pnpm run dev:vite` or `playground:vite` | `@uds/playground-vite` | **5173** | React + TW4 + facade |
| `pnpm run dev:next` | `@uds/playground-next` | **3001** | Next App Router consumer |
| `pnpm run dev:storybook` | `@uds/storybook` | **6006** | Component gallery + a11y |

```bash
pnpm run dev:vite
pnpm run dev:storybook
```

If Next fails to install in restricted networks, skip it and use Vite + Storybook.

---

## 5. Where to change what

| Goal | Location |
|------|----------|
| Tokens (OKLCH SSOT) | `packages/tokens` |
| Foundation / motion / `.uds-*` / themes | `packages/css` |
| Tailwind `@theme inline` bridge | `packages/tailwind` |
| React facade | `packages/react` |
| Theme authoring (source packs) | `themes/` (synced into css package themes) |
| Playground / Storybook | `apps/*` |
| Agent rules / inventory | `agents/*` |
| Human guides | `docs/guides/*`, `docs/design/*` |

**Semantic tokens only in product UI examples.** Brand via packs + `--brand-h`. Never restyle status for fashion.

---

## 6. PR rules

### Shape

- **One concern per PR** (tokens vs react API vs docs when possible).  
- Match architecture slices from `DESIGN.md` when landing large work.  
- Prefer **compose first**; new components need inventory + Storybook.

### Must update when applicable

| Change | Also update |
|--------|-------------|
| New/changed component | [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) + Storybook story |
| Visual / token / radius / motion | Align with `docs/design/design-system.md` + runtime CSS |
| Public API | Changeset when publish pipeline is active ([`release-publish.md`](./release-publish.md)) |
| Peer / host support | [`uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md) notes if needed |

### UI PR checklist

Run through [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md):

- [ ] Imports from `@uds/react` or `.uds-*` only (no raw kit in features)  
- [ ] No hardcoded hex/OKLCH in components  
- [ ] Radius from tokens (2/6/8); concentric nesting OK  
- [ ] Empty + loading + error states present  
- [ ] Status = icon + label + color  
- [ ] Focus visible; keyboard usable  
- [ ] `prefers-reduced-motion` not broken  
- [ ] No purple/pink chrome gradients; no Inter-only brand face; no emoji status  
- [ ] Form fields use card surface, not canvas wash  
- [ ] Dark mode spot-checked if theme toggle exists  

### Before you open the PR

```bash
pnpm run verify
```

- [ ] Branch up to date with default branch  
- [ ] No secrets / tokens in the diff  
- [ ] Decision block if you chose among design/stack options ([`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md))  
- [ ] Description: what / why / how tested (playground or Storybook)  

### Review expectations

- Facade owns primitives — reviewers reject dual kits.  
- Conflict order: visual SSOT → frontend decisions → runtime CSS → DESIGN.md → research.  
- A11y is a merge gate on facade components, not “apps will fix later.”

---

## 7. Day-1 path (suggested)

```text
1. install + verify
2. open Storybook (6006) — Button, Dialog, Alert
3. open Vite playground (5173) — full screen composition
4. pick a tiny docs or test fix OR a scoped inventory-aligned task
5. PR with checklist + verify green
```

Avoid first-PR scope: multi-package renames, publish pipeline rewrites, persona radius as new default.

---

## 8. Optional: release plumbing

You do **not** need this on day 1.

When touching publishable packages later:

- Changesets workflow — [`release-publish.md`](./release-publish.md)  
- Semver — [`versioning.md`](../governance/versioning.md)  
- Scaffold release workflow — `.github/workflows/release.yml` (Changesets publish step enabled when ready)

Until publish CI is live, **monorepo workspace consume is fine**.

---

## Troubleshooting day 1

| Symptom | Fix |
|---------|-----|
| `engines` / Node too old | Install Node 20+ |
| Wrong package manager | Use pnpm 9; don’t mix npm/yarn lockfiles in this repo |
| `verify` fails on tokens | Don’t remove required CSS vars; see `packages/tokens/test` |
| Playground can’t resolve `@uds/*` | Re-run `pnpm install` from **root** |
| Port in use | See [`playgrounds.md`](./playgrounds.md) — change port or free process |
| Next install fails offline | Use Vite playground |

---

## Related

| Doc | Why |
|-----|-----|
| [`docs/governance/contributing.md`](../governance/contributing.md) | Short policy pointer |
| [`playgrounds.md`](./playgrounds.md) | Run all reference apps |
| [`consume-monorepo.md`](./consume-monorepo.md) | Workspace consumer pattern |
| [`upgrade-uds.md`](./upgrade-uds.md) | Bumping packages after you land |
| [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) | UI merge bar |
