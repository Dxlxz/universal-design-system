# Upgrade UDS (`@uds/*`)

**Purpose:** Bump Universal Design System packages and host peers (React, Tailwind) without dual-kit debt or broken theme bridges.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Entry:** [`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md)  
**Peer matrix (authoritative versions):** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md)  
**Version policy:** [`docs/governance/versioning.md`](../governance/versioning.md)  
**Naming · SemVer checklist:** [`naming-standardization-versioning-playbook.md`](./naming-standardization-versioning-playbook.md) · research [`top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md)  
**Publish / changelog source:** [`release-publish.md`](./release-publish.md) · research [`top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md) · [`top-cicd-2026.md`](../research/top-cicd-2026.md) · [`top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md)  
**Smoke:** [`consume-smoke-tests.md`](./consume-smoke-tests.md)

---

## Hard rules

| Rule | Why |
|------|-----|
| **Read the peer matrix before bumping** | Host React / Tailwind must match declared peers |
| **Tailwind v3 → v4 is a hard cut for `@uds/react`** | No supported TW3 bridge; `@theme inline` is v4-only |
| **Coordinate `@uds/*` set** | Don’t run new `@uds/react` against ancient `@uds/css` / tokens |
| **One React copy** | Dual React breaks hooks |
| **Facade only after upgrade** | Don’t “temporarily” reintroduce raw Radix/MUI |
| **0.x honesty** | Breaking minors allowed until 1.0 — read changelogs |

---

## Peer matrix (summary)

Full detail: [`uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md).

| Package | Peers / notes |
|---------|----------------|
| `@uds/tokens` | CSS-only; no runtime peers |
| `@uds/css` | Depends on `@uds/tokens` |
| `@uds/tailwind` | `tailwindcss@^4` (optional peer) |
| `@uds/react` | `react@>=18`, `react-dom@>=18`, `tailwindcss@^4`, `@uds/css` (install CSS in apps) |

| Host | Supported |
|------|-----------|
| React **18** | Yes (match `@types/react@18`) |
| React **19** | Yes — repo develops on **19.1** |
| React ≤17 | **No** |
| Tailwind **v4** | **Required** for facade + theme bridge |
| Tailwind **v3** | **Unsupported** with `@uds/react` — upgrade TW4 or use `@uds/css` kit only |
| Node (UDS monorepo) | **≥20** |
| pnpm (UDS monorepo) | **9.x** (`packageManager`: 9.15.0) |

---

## Bumping `@uds/*` (minors / patches)

### Workspace consumers (this monorepo or nested workspace)

```bash
# from monorepo root
pnpm install
pnpm run verify
```

`workspace:*` always resolves to current sources. After pulling `main`:

1. Read merged Changesets / CHANGELOG if present  
2. Run `pnpm run verify`  
3. Smoke playgrounds ([`playgrounds.md`](./playgrounds.md))  
4. Fix call sites for any 0.x renames  

### Registry consumers (GitHub Packages)

```bash
# .npmrc: @uds → npm.pkg.github.com (see consume-npm.md)
pnpm update @uds/css @uds/tailwind @uds/react
# or pin explicitly:
pnpm add @uds/css@^0.1.0 @uds/tailwind@^0.1.0 @uds/react@^0.1.0
```

| Step | Action |
|------|--------|
| 1 | Read release notes / Changesets summary for **all** bumped packages |
| 2 | Bump **coordinated set** (css + tailwind + react together when release notes say so) |
| 3 | `pnpm install` with lockfile update |
| 4 | Typecheck + build the app |
| 5 | Manual smoke ([`consume-smoke-tests.md`](./consume-smoke-tests.md)) |
| 6 | Grep for removed props / class names |

### What counts as breaking (even on 0.x)

| Signal | Examples |
|--------|----------|
| Token rename/remove | Semantic var renamed; status meaning change |
| CSS class rename | `.uds-btn` API change |
| React prop/API | `variant` enum change; removed component |
| Import path | Export map change |
| Peer floor | `react` / `tailwindcss` range tightened |

Treat 0.x minors that say “breaking” like majors: budget a migration PR, not a silent Dependabot merge.

---

## Bumping `@uds/*` majors (1.x+ or explicit major)

1. Read deprecation notes (warn → one cycle → remove — see governance research).  
2. Land codemods / renames in a **dedicated PR**.  
3. Update inventory expectations and Storybook.  
4. Upgrade consumers app-by-app (strangler), not every monorepo package in one unreviewable diff when avoidable.  
5. Keep dual versions out of one app bundle (one resolved `@uds/react`).  

Deprecation policy companion: [`top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md).

---

## React 18 → 19

| Topic | Guidance |
|-------|----------|
| UDS peers | Already `>=18` — both 18 and 19 supported |
| Types | Match major: React 19 app → `@types/react@19` / `@types/react-dom@19` |
| Repo reference | Playgrounds use **React 19.1** |
| Facade | Avoids hard React-19-only requirements for basic primitives — still **smoke your app** |
| Storybook / RTL | Align plugins with host React major |

### Suggested steps

```bash
pnpm add react@^19 react-dom@^19
pnpm add -D @types/react@^19 @types/react-dom@^19
```

Then:

- [ ] Fix React 19 type / strictness fallout in **app** code  
- [ ] Confirm a single React resolution (`pnpm why react`)  
- [ ] Re-run UDS smoke: Button, Dialog, focus, dark mode  
- [ ] Check third-party UI that is **not** UDS for React 19 readiness  
- [ ] Do **not** change UDS usage patterns “just because” React moved — only fix real breaks  

**New apps:** prefer React 19 + TW4 + `@uds/react`.

---

## Tailwind v3 → v4 (**hard rule**)

| | |
|--|--|
| **Rule** | `@uds/react` + `@uds/tailwind` require **`tailwindcss@^4`** |
| **No** | Long-lived dual v3/v4 setup, v3 config as SSOT, polyfilled `@tailwind` directives as a bridge |
| **If you cannot upgrade TW yet** | Use **`@uds/css` only** + `.uds-*` classes — **do not** install the React facade until TW4 |

### Migration outline

1. Upgrade `tailwindcss` to **^4**.  
2. Remove reliance on classic v3 `tailwind.config` content workflow as the primary path.  
3. Adopt CSS-first entry:

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";

@source "./**/*.{ts,tsx}";
/* monorepo: also @source the @uds/react package paths */
```

4. Vite: `@tailwindcss/vite` (see `apps/playground-vite`).  
5. Next: `@tailwindcss/postcss` (see `apps/playground-next`).  
6. Replace v3-only plugins/utilities that have no v4 equivalent.  
7. Delete dual pipelines.  
8. Smoke + visual pass on forms (card fills), focus rings, dark mode.

Details: peer doc import-order section + [`frontend-decisions.md`](../design/frontend-decisions.md).

---

## Coordinated upgrade recipes

### A. Patch/minor `@uds/*` only (peers already OK)

```text
pnpm update @uds/*
app typecheck + build
smoke Button / Input / Dialog / theme
```

### B. React 18→19 + stay on current `@uds/*`

```text
bump react + types
pnpm why react   # single copy
smoke + fix app-only breaks
```

### C. TW3→TW4 + adopt `@uds/react`

```text
TW4 first (CSS pipeline green with @uds/css)
then add @uds/tailwind + @uds/react
ThemeProvider + facade replace per migrate-to-uds.md
delete old kit
```

### D. Big coordinated (tokens + react major)

```text
read changelogs
upgrade @uds set together
codemod renames
Storybook / playground visual pass
ship with rollback pin of previous lockfile
```

---

## Verify steps (checklist)

### In UDS monorepo (contributors / monorepo consumers)

```bash
pnpm install
pnpm run verify
# optional focused:
pnpm run test:tokens
pnpm run dev:vite        # visual
pnpm run dev:storybook   # component contract
```

| Check | Pass criteria |
|-------|----------------|
| `verify` | lint → typecheck → test → build green |
| Tokens | required vars test passes |
| Playground Vite | paints; Button/primary; focus ring |
| Playground Next | `dev:next` on port 3001 if Next is in use |
| Storybook | stories render; a11y addon clean for touched components |
| Import order | tailwind → `@uds/css` → theme-inline |
| Brand | `--brand-h` set when using packs; status untouched |

### In external consumer apps

- [ ] Lockfile updated; CI install with `read:packages` if private registry  
- [ ] `tsc` / production build green  
- [ ] No second copy of `@uds/tokens` CSS fighting the page  
- [ ] No raw `@radix-ui/*` reintroduced in features  
- [ ] Empty / loading / error still present on upgraded screens  
- [ ] Manual smoke list in [`consume-smoke-tests.md`](./consume-smoke-tests.md)  

### Grep gates after upgrades

```text
tailwindcss@3
@tailwind base
from "@radix-ui/   (in apps/features — allow only packages/react)
variant="default"  (Button — should be primary)
data-theme=        (prefer data-brand)
```

---

## Rollback

| Situation | Action |
|-----------|--------|
| Bad registry publish | Pin previous version in consumer; deprecate bad release; ship patch |
| Bad monorepo merge | Revert PR; `pnpm install`; re-verify |
| TW4 half-migrated | Finish TW4 or temporarily drop facade and use `@uds/css` only — **don’t** leave dual engines |

---

## Related

| Doc | Why |
|-----|-----|
| [`release-publish.md`](./release-publish.md) | How versions are cut |
| [`migrate-to-uds.md`](./migrate-to-uds.md) / [`migrate-from-ndos.md`](./migrate-from-ndos.md) | First adoption |
| [`consume-npm.md`](./consume-npm.md) / [`consume-monorepo.md`](./consume-monorepo.md) | Install paths |
| [`playgrounds.md`](./playgrounds.md) | Visual verification hosts |
| [`docs/research/frontend-version-matrix-2026.md`](../research/frontend-version-matrix-2026.md) | Broader frontend versions |
