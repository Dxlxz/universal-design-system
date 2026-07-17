# Consume UDS from npm (GitHub Packages)

How to install **`@uds/*`** packages from the registry (or what to do **until publish CI exists**).

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Prefer for day-to-day until publish:** [`consume-monorepo.md`](./consume-monorepo.md)  
**Peers / hosts:** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md)  
**Versions:** [`docs/research/frontend-version-matrix-2026.md`](../research/frontend-version-matrix-2026.md)  
**Registry research:** [`docs/research/top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md)  
**Smoke:** [`consume-smoke-tests.md`](./consume-smoke-tests.md)  
**Index:** [`docs/guides/README.md`](./README.md)

---

## Status (read this first)

| Fact | Detail |
|------|--------|
| **Scope** | `@uds/*` |
| **Target registry** | **GitHub Packages** (private): `https://npm.pkg.github.com` |
| **Current monorepo versions** | `0.1.0` packages; root `0.0.0` private workspace |
| **Publish CI** | Not assumed always-on — **prefer monorepo / workspace / git** until your org’s publish pipeline is green |
| **Semver** | `0.x` — breaking changes allowed under 0.x policy |

If `pnpm add @uds/react` fails with 404 / auth errors, use [Until publish](#until-publish-prefer-monorepo) — do not invent a second design system locally.

---

## Until publish: prefer monorepo

### Workspace (⭐)

Nest your app under this repo’s `apps/*` and depend with:

```json
{
  "dependencies": {
    "@uds/css": "workspace:*",
    "@uds/tailwind": "workspace:*",
    "@uds/react": "workspace:*"
  }
}
```

Then from UDS root:

```bash
pnpm install
pnpm --filter @uds/react build
```

See [`consume-monorepo.md`](./consume-monorepo.md).

### Alternatives without registry

| Method | When |
|--------|------|
| **`link:` / `file:`** | External app next to UDS clone |
| **git dependency** | Point at monorepo path/subdir if your PM supports it |
| **pnpm workspace multi-root** | Parent monorepo includes `packages/*` from UDS |
| **Vendored tarball** | Air-gapped: `pnpm pack` each package, install tgz |

```bash
# example: link sibling packages (adjust paths)
pnpm add \
  link:../Universal\ Design\ System/packages/tokens \
  link:../Universal\ Design\ System/packages/css \
  link:../Universal\ Design\ System/packages/tailwind \
  link:../Universal\ Design\ System/packages/react
```

Build `@uds/react` so `dist/` exports resolve:

```bash
pnpm --filter @uds/react build
```

**Rule:** keep a **single** physical copy of `@uds/css` / tokens so CSS variables are not duplicated.

---

## Registry config (when packages are published)

### Project or user `.npmrc`

```ini
@uds:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

| Requirement | Detail |
|-------------|--------|
| Token | Classic or fine-grained with **`read:packages`** |
| SSO | Authorize the token for the org if required |
| Scope | Only `@uds` should hit GitHub Packages; leave default registry for other packages |

### CI

```yaml
# example env
env:
  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  # or a PAT with read:packages for cross-repo installs
```

Never commit a real token. Use env substitution.

### Verify registry auth

```bash
npm whoami --registry=https://npm.pkg.github.com
# or
pnpm view @uds/css --registry=https://npm.pkg.github.com
```

---

## Install matrix

### React + Tailwind v4 (product UI) ⭐

```bash
pnpm add @uds/css @uds/tailwind @uds/react react react-dom
pnpm add -D tailwindcss@^4 typescript@^5.8

# Vite host
pnpm add -D vite @vitejs/plugin-react @tailwindcss/vite

# Next host
pnpm add next
pnpm add -D @tailwindcss/postcss
```

| Package | Required | Notes |
|---------|----------|-------|
| `@uds/css` | **Yes** | Peer on `@uds/react` is optional in meta — still install it |
| `@uds/tailwind` | **Yes** for utility bridge | Peer: `tailwindcss@^4` |
| `@uds/react` | **Yes** for facade | Peers: `react>=18`, `react-dom>=18`, `tailwindcss@^4` |
| `@uds/tokens` | Usually **no** direct install | Transitive via `@uds/css` |
| `tailwindcss@^4` | **Yes** | TW3 unsupported for facade path |

### CSS only (HTML, Vue SFC, CSS Modules)

```bash
pnpm add @uds/css
```

Use `.uds-*` classes and semantic CSS variables. **Do not** install `@uds/react`.

### Optional tooling

```bash
pnpm add -D @uds/tsconfig @uds/eslint-config
# @uds/cli when scaffolding helpers ship for your workflow
```

### Pinning versions

```json
{
  "dependencies": {
    "@uds/css": "^0.1.0",
    "@uds/tailwind": "^0.1.0",
    "@uds/react": "^0.1.0"
  }
}
```

- Align `@uds/*` **minors** in one app — don’t mix 0.1 css with random 0.3 react.
- Upgrade deliberately; read token renames in [`token-change-impact.md`](../design/token-change-impact.md).

---

## After install: wire CSS

### Canonical order (React + TW4)

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";

/* Published package content globs */
@source "../node_modules/@uds/react/dist/**/*.js";
@source "./src/**/*.{ts,tsx}";
```

pnpm may nest packages under `.pnpm` — if globs miss, point `@source` at the **resolved** package path (or use a monorepo-style path). Symptom of wrong globs: unstyled CVA utilities.

### Brand / persona (optional)

```css
@import "@uds/css";
@import "@uds/css/themes/brands/teal.css";
@import "@uds/css/themes/soft-saas.css";
@import "@uds/tailwind/theme-inline.css";
```

Exports live under `@uds/css` (see package `exports` field):

| Export | Purpose |
|--------|---------|
| `@uds/css` | Full entry |
| `@uds/css/tokens.css` | Tokens re-export |
| `@uds/css/themes/default.css` | Default theme |
| `@uds/css/themes/soft-saas.css` | Soft SaaS persona |
| `@uds/css/themes/brands/teal.css` | Brand pack |
| `@uds/css/themes/brands/emerald.css` | Brand pack |
| `@uds/css/themes/brands/amber.css` | Brand pack |
| `@uds/tailwind/theme-inline.css` | TW bridge |

Full theming: [`theming-brands.md`](./theming-brands.md).

### JS

```tsx
import { ThemeProvider, Button } from "@uds/react";
```

Do not deep-import package internals. Do not import raw `@radix-ui/*` in features.

Stack-specific: [`vite-react-uds.md`](./vite-react-uds.md) · [`nextjs-uds.md`](./nextjs-uds.md).

---

## Peer troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| `peer tailwindcss@^4` warnings; broken theme | Tailwind 3 installed | `pnpm add -D tailwindcss@^4` (+ vite or postcss plugin) |
| `Module not found: @uds/css` | Optional peer skipped | `pnpm add @uds/css` |
| `Cannot find module '@uds/react'` | Auth / not published / wrong registry | Fix `.npmrc`; or monorepo path |
| 401 / 403 from `npm.pkg.github.com` | Missing or unauthorized token | `read:packages` + SSO |
| 404 for `@uds/*` | Not published yet | Use workspace / link ([above](#until-publish-prefer-monorepo)) |
| Invalid hook call | Two copies of React | `pnpm why react`; dedupe; peers only |
| Types clash `ReactNode` | `@types/react` 18 vs 19 | Align types major with runtime |
| Unstyled components | Missing CSS order or `@source` | Fix import order + content globs |
| `workspace:*` in lockfile outside monorepo | Copied monorepo package.json | Replace with semver range |
| Engines / Node errors | Node &lt; 20 when developing UDS repo | Upgrade Node |
| `ERESOLVE` / peer conflict with old Next | Host stack too old | Next 15+ / Vite 6 paths as playgrounds |

Extended catalog: [`troubleshooting.md`](./troubleshooting.md) · peer matrix: [`uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md).

### One React copy (critical)

```bash
pnpm why react
pnpm why react-dom
```

You want a **single** resolved version for the app. `@uds/react` must **not** bundle its own React for consumers (it uses `peerDependencies`).

### Workspace protocol leak

Published package.json for `@uds/react` currently documents `@uds/css` peer as `workspace:*` **inside this monorepo**. A proper registry release should rewrite that peer to a **semver range** (e.g. `^0.1.0`). If a tarball still contains `workspace:*`, treat it as unpublished / monorepo-only and install via workspace.

---

## Versioning policy

| Policy | Practice |
|--------|----------|
| `0.x` | Breaking changes allowed; pin `^0.1.0` and upgrade with intent |
| Align set | Bump `@uds/css` + `@uds/tailwind` + `@uds/react` together |
| Tokens | Prefer package updates over forking `tokens.css` into the app |
| Changelog | Follow Changesets / release notes when they land |
| Scope | Never invent alternate scopes (`@myco/uds-*` forks as default) |

Governance: [`docs/governance/versioning.md`](../governance/versioning.md).

---

## Offline / air-gapped

1. On a networked machine: clone monorepo, `pnpm install`, `pnpm --filter @uds/react build`.
2. `pnpm pack` in each of `packages/tokens`, `css`, `tailwind`, `react`.
3. Transfer tarballs; install with `pnpm add ./uds-css-0.1.0.tgz` (and peers).
4. Keep **one** token SSOT — do not long-term copy `tokens.css` into the app.

---

## Verify checklist

- [ ] Registry auth works **or** monorepo/link path resolves `@uds/*`  
- [ ] Install matrix matches app type (React+TW4 vs CSS-only)  
- [ ] `tailwindcss@^4` present when using `@uds/react`  
- [ ] CSS order correct; `@source` covers facade dist  
- [ ] `ThemeProvider` at React root when using theme toggles  
- [ ] `pnpm why react` shows one copy  
- [ ] Dev server shows styled `Button`  
- [ ] Production build green  
- [ ] Smoke: [`consume-smoke-tests.md`](./consume-smoke-tests.md)  

---

## Related

| Guide | Topic |
|-------|--------|
| [`consume-monorepo.md`](./consume-monorepo.md) | Workspace layout (⭐ default today) |
| [`greenfield-app.md`](./greenfield-app.md) | New product playbook |
| [`vite-react-uds.md`](./vite-react-uds.md) | Vite wiring |
| [`nextjs-uds.md`](./nextjs-uds.md) | Next wiring |
| [`troubleshooting.md`](./troubleshooting.md) | Failures → fix |
