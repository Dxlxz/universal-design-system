# Contributing

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

Full day-1 setup (clone, install, verify, playgrounds, PR shape): **[`docs/guides/contributing-day1.md`](../guides/contributing-day1.md)**.

---

## Quick rules

1. Read [`AGENTS.md`](../../AGENTS.md) and [`DESIGN.md`](../../DESIGN.md) before UI work.  
2. **One concern per PR** (match architecture slices when possible).  
3. Update [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) when shipping components; add Storybook coverage.  
4. Run **`pnpm run verify`** (`test:tokens` → lint → typecheck → test → build) before review.  
5. UI PRs pass [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md).  
6. Follow conflict order: [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md).  
7. No dual kits, no status-as-brand, and no silent persona or feature-local radius scale — [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md).

---

## Playgrounds (smoke)

| Script | Port |
|--------|------|
| `pnpm run dev:html` | 4173 |
| `pnpm run dev:vite` | 5173 |
| `pnpm run dev:next` | 3001 |
| `pnpm run dev:storybook` | 6006 |

Details: [`docs/guides/playgrounds.md`](../guides/playgrounds.md).

---

## Versioning & release

- Semver policy: [`versioning.md`](./versioning.md)  
- Changesets / GitHub Packages / when monorepo-only is fine: [`docs/guides/release-publish.md`](../guides/release-publish.md)  
- Naming · files · normalize · docs placement: [`docs/guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md)  
- Research: [`docs/research/top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md) · [`top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md) · [`top-cicd-2026.md`](../research/top-cicd-2026.md) · [`top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) · [`top-documentation-styles-2026.md`](../research/top-documentation-styles-2026.md)

---

## Decision protocol

When choosing design, UX, or stack: open the matching [`agents/decisions/*.md`](../../agents/decisions/README.md) table, pick the Default (⭐), emit a Decision block. Do not dump equal-weight option lists.
