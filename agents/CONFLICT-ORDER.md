# UDS conflict order (SSOT)

When two sources disagree, the **higher** row wins.

| Priority | Source | Owns |
|----------|--------|------|
| **1** | `docs/design/design-system.md` | Visual tokens: radius contract, type roles, motion tiers, color **semantics**, surface ladder |
| **2** | `docs/design/frontend-decisions.md` | Stack locks, consume matrix, anti-slop, banned libs, screen contracts |
| **3** | Runtime CSS (`packages/tokens` → `@uds/css`) | Literal CSS values at runtime |
| **4** | `agents/decisions/*` | **Which option to pick** (UI/UX/HCI/A11y/DX/stack/taste/content) when several are valid |
| **5** | `DESIGN.md` | Architecture, package APIs, PR plan, Key Decisions |
| **6** | `agents/COMPONENT-INVENTORY.md` | Component status + which PR owns which component |
| **7** | `AGENTS.md` + skills | Agent workflow (must not invent visual scales) |
| **8** | Storybook / playgrounds | Examples (must follow #1–#3) |
| **9** | Research, NDOS docs, old ADRs | Evidence only — not overrides |

## Rules

- **Do not invent new scales** (radius, spacing, motion) in feature PRs — choose the base configuration or a documented persona; extend token/persona sources through a system PR.
- Mirrors (`README` snippets, skills, cursor rules) must be updated to match higher priority docs, never the reverse.
- Superseded decisions: leave history, stamp **SUPERSEDED**, point to the winning KD/ADR.
- NDOS product docs are **reference for extraction**, not UDS canon after values land in `@uds/*`.

## Locked constants (do not re-litigate in app PRs)

| Topic | Lock |
|-------|------|
| Package scope | `@uds/*` |
| Registry | GitHub Packages |
| Radius contract | Semantic `--radius-*` tokens; v1 base values are 2 / 6 / 8, but visual persona is a documented product choice |
| Motion | 0 / ≤150 / 200 / 300 ms tiers |
| Brand vs status | brand themable; status fixed |
| React adapter | Tailwind v4 **required** peer |
| Status names | danger / warning / success / neutral / info (+ aliases) |
| Theme brand attr | `data-brand` (not `data-theme`) |
| Persona | base or documented persona; import CSS file only (no `data-persona` in v1) |
| TS / components | camelCase · PascalCase components/types |
| CSS / tokens / packages | kebab-case · `--*` vars · `.uds-*` classes · `@uds/kebab` |
| JSON wire | camelCase ⭐ (map from snake_case DB at boundary) |
| DB | snake_case tables/columns |
| Env | SCREAMING_SNAKE |
| Version tool | SemVer + Changesets; policy `docs/governance/versioning.md` |
| Doc entry stack | README · AGENTS · llms.txt · CHEATSHEET · Diátaxis docs/ |
| Naming research | `docs/research/top-naming-standardization-versioning-docs-2026.md` (evidence; does not override this table) |
