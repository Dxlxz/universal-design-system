# Release dry-run (Changesets)

**Purpose:** Exercise versioning without requiring production publish.  
**Policy:** [`../governance/versioning.md`](../governance/versioning.md)  
**Full publish:** [`release-publish.md`](./release-publish.md)  
**Motto:** *Simple. Optimal. No hidden debt.*

---

## Prerequisites

- Monorepo root with pnpm  
- `.changeset/config.json` present  
- Optional: `@changesets/cli` as devDependency (`pnpm add -D @changesets/cli -w` if missing)

---

## Dry-run steps

### 1. Make a real (or sample) package change

e.g. docs-only doesn’t need a changeset; **public API / tokens / CSS / React** does.

### 2. Add a changeset

```bash
pnpm exec changeset
# or: npx changeset
```

- Select affected `@uds/*` packages  
- Semver: patch / minor / major (0.x: breaking may be minor — still document)  
- Write a human summary (Keep a Changelog tone)

Creates `.changeset/<id>.md`.

### 3. Version (local)

```bash
pnpm exec changeset version
```

Updates package versions + CHANGELOG fragments. Review the diff — **do not push** if this was only a drill; discard or commit intentionally.

### 4. Build

```bash
pnpm run build
```

### 5. Publish (only when intentional)

```bash
# CI preferred — see release.yml + release-publish.md
pnpm exec changeset publish
```

Requires npm/GitHub Packages auth. **Default day-to-day:** stay on `workspace:*` until publish CI is green.

---

## Scaffold honesty

| Piece | Status |
|-------|--------|
| `.changeset/config.json` | Present |
| `release.yml` | Scaffold — `changesets/action` commented until ready |
| Laptop publish as routine | **Avoid** |

---

## Checklist

- [ ] Changeset matches actual public impact  
- [ ] Breaking changes called out for consumers  
- [ ] `pnpm run verify` green after version bump  
- [ ] Consumers have upgrade note if needed ([`upgrade-uds.md`](./upgrade-uds.md))
