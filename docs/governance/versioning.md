# Versioning

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

| Package | Additive | Breaking |
|---------|----------|----------|
| **Tokens** (`@uds/tokens`) | New tokens | Rename/remove semantics = major (1.x+); communicate on 0.x |
| **CSS** (`@uds/css`) | Additive classes = minor | Class renames = major |
| **Tailwind** (`@uds/tailwind`) | New bridges | Theme key renames |
| **React** (`@uds/react`) | New components/props = minor | Prop/API breaks = major |
| **0.x** | Breaking allowed between minors until 1.0 — still changelog | |
| **Tool** | **Changesets** (version + changelog SSOT) | |
| **Registry** | GitHub Packages (`@uds` scope), private default | |

## Guides

| Doc | Topic |
|-----|--------|
| [`docs/guides/release-publish.md`](../guides/release-publish.md) | Changesets workflow, publish, OIDC, monorepo-only |
| [`docs/guides/release-dry-run.md`](../guides/release-dry-run.md) | Local Changeset version dry-run |
| [`docs/guides/upgrade-uds.md`](../guides/upgrade-uds.md) | Consumer bumps, React 18→19, TW3→TW4 hard rule |
| [`docs/guides/contributing-day1.md`](../guides/contributing-day1.md) | Local verify before release work |
| [`docs/guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) | Naming · normalize · version checklist |
| [`docs/research/top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md) | Naming + SemVer + docs research map |
| [`docs/research/top-changelog-release-notes-2026.md`](../research/top-changelog-release-notes-2026.md) | Changelog vs What’s New |
| [`docs/research/top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md) | Registry / provenance research |
| [`docs/research/top-cicd-2026.md`](../research/top-cicd-2026.md) | CI + Changesets |
| [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) | Deprecation, inventory, ADR |
| [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md) | Peer matrix |
