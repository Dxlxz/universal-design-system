# Universal Design System (UDS) — agent instructions

Read this file **before** writing UI **or** API/product-backend work.

**This repository is the one UDS folder** — everything is inside it (`packages/`, `agents/`, `docs/`, `apps/`).  
**This repo is the SSOT reference** (https://github.com/Dxlxz/universal-design-system). Product apps **consume** `@uds/*` + this policy — they are not required to live inside playgrounds.  
**Consume diagrams:** [`docs/guides/consume-overview.md`](./docs/guides/consume-overview.md)  
**Optional demos:** `pnpm day1` → http://127.0.0.1:5173 · [`docs/guides/DAY1.md`](./docs/guides/DAY1.md)

Start: [`docs/start/`](./docs/start/) · **golden path:** [`docs/guides/golden-path-fullstack.md`](./docs/guides/golden-path-fullstack.md) · glossary: [`docs/glossary.md`](./docs/glossary.md) · FAQ: [`docs/faq.md`](./docs/faq.md) · map: [`docs/STRUCTURE.md`](./docs/STRUCTURE.md) · master index: [`docs/INDEX.md`](./docs/INDEX.md) · LLM map: [`llms.txt`](./llms.txt).

**Motto:** *Simple. Optimal. No hidden debt.*  
**Gloss:** Simple = few paths. Optimal = **right-sized** (quality floor met; no over-engineering unless forced or user asks). No hidden debt = no dual systems / silent breaks / copy-paste drift.  
**Pressed — consistency:** Same tokens, facade, status, errors, naming — dual anything is debt. → [`docs/design/consistency.md`](./docs/design/consistency.md)  
**Pressed — reusability:** Prefer `@uds/*`, shared modules, stable contracts — **do not rebuild chrome or error shapes per screen.** → [`docs/design/reusability.md`](./docs/design/reusability.md)  
**Laws cheat card (one screen):** [`agents/LAWS-CHEATCARD.md`](./agents/LAWS-CHEATCARD.md) — Fitts · Hick · Jakob · Nielsen · WCAG  
**Laws · books · legal map:** [`docs/research/top-frontend-laws-rules-books-2026.md`](./docs/research/top-frontend-laws-rules-books-2026.md) · Nielsen [`docs/design/nielsen-heuristics.md`](./docs/design/nielsen-heuristics.md) · WCAG [`docs/design/wcag-checklist.md`](./docs/design/wcag-checklist.md)

**Documentation standards (canonical):** [`docs/governance/documentation-standards.md`](./docs/governance/documentation-standards.md) · **research evidence:** [`docs/research/top-documentation-styles-2026.md`](./docs/research/top-documentation-styles-2026.md)
**Naming · files · normalize · version:** [`docs/research/top-naming-standardization-versioning-docs-2026.md`](./docs/research/top-naming-standardization-versioning-docs-2026.md) · playbook [`docs/guides/naming-standardization-versioning-playbook.md`](./docs/guides/naming-standardization-versioning-playbook.md) · semver [`docs/governance/versioning.md`](./docs/governance/versioning.md)  
**Skills / goals / loops:** [`docs/research/top-agent-skills-hooks-loops-2026.md`](./docs/research/top-agent-skills-hooks-loops-2026.md)

## Implementation entrypoint

1. **Architecture plan (full):** [`DESIGN.md`](./DESIGN.md) — approved complete plan (rev 2.1+); **full-stack system of records**.
2. **Decision makers (be decisive):** [`agents/decisions/README.md`](./agents/decisions/README.md)  
   - Protocol: [`agents/decisions/00-decision-protocol.md`](./agents/decisions/00-decision-protocol.md)  
   - Cheatsheet: [`agents/decisions/CHEATSHEET.md`](./agents/decisions/CHEATSHEET.md)  
   - Taste · UI · UX · HCI · A11y · DX · **Tech stack** · Content  
   - **Backend decisions (required for API/data/jobs):** [`docs/backend/decisions/CHEATSHEET.md`](./docs/backend/decisions/CHEATSHEET.md) · [`backend.md`](./docs/backend/decisions/backend.md)  
   - Motto: *Simple. Optimal. No hidden debt.* · reusability: [`docs/design/reusability.md`](./docs/design/reusability.md)
3. **Hard rules:** [`agents/RULES.md`](./agents/RULES.md) · research: [`docs/research/design-system-rules.md`](./docs/research/design-system-rules.md)  
   - **Laws cheat card:** [`agents/LAWS-CHEATCARD.md`](./agents/LAWS-CHEATCARD.md)  
   - **PR checklists:** [`agents/PR-CHECKLIST-UI.md`](./agents/PR-CHECKLIST-UI.md) · **full-stack:** [`agents/PR-CHECKLIST-FULLSTACK.md`](./agents/PR-CHECKLIST-FULLSTACK.md)
4. **Principles / tokens / a11y / components:** `docs/design/principles.md`, **`consistency.md`**, **`reusability.md`**, `token-rules.md`, `component-rules.md`, `wcag-checklist.md`, `nielsen-heuristics.md`
5. **Conflict order:** [`agents/CONFLICT-ORDER.md`](./agents/CONFLICT-ORDER.md)
6. **Banned patterns:** [`agents/BANNED-PATTERNS.md`](./agents/BANNED-PATTERNS.md)
7. **Component inventory:** [`agents/COMPONENT-INVENTORY.md`](./agents/COMPONENT-INVENTORY.md)
8. **Visual SSOT:** `docs/design/design-system.md`
9. **Stack / anti-slop:** `docs/design/frontend-decisions.md` · **gallery:** [`docs/design/anti-slop-gallery.md`](./docs/design/anti-slop-gallery.md)
10. **How layers fit:** `docs/design/how-it-works.md`
11. **Runtime CSS literals:** `packages/tokens` → re-exported by `@uds/css`
12. **Research index (full-stack landscape):** [`docs/research/README.md`](./docs/research/README.md) — FE `top-*`, backend HTTP/DB/jobs, AI/LLM; evidence only  
    - **Full-stack definition:** [`docs/research/full-stack-design-system-2026.md`](./docs/research/full-stack-design-system-2026.md)  
    - **AI slop anti-patterns:** [`docs/research/ai-slop-anti-patterns-2026.md`](./docs/research/ai-slop-anti-patterns-2026.md)  
    - **Consistency · phases · modules:** [`top-consistency-phases-modules-2026.md`](./docs/research/top-consistency-phases-modules-2026.md)  
    - **Naming · normalize · version · docs:** [`top-naming-standardization-versioning-docs-2026.md`](./docs/research/top-naming-standardization-versioning-docs-2026.md)  
    - **Agent tooling · CLI · SDKs:** [`top-mcp-servers-2026.md`](./docs/research/top-mcp-servers-2026.md) · [`top-cli-tools-2026.md`](./docs/research/top-cli-tools-2026.md) · [`top-sdks-libraries-2026.md`](./docs/research/top-sdks-libraries-2026.md)  
13. **System architecture index:** [`docs/architecture/README.md`](./docs/architecture/README.md) — deploy shape, FE/BE boundaries (research: `top-system-architectures`, `top-frontend-architectures`, `top-fullstack-reference-architectures`)  
14. **Stack pick playbook:** [`docs/research/agent-stack-pick-playbook.md`](./docs/research/agent-stack-pick-playbook.md)  
15. **Anti-slop (AI slop):** [`docs/design/anti-slop-gallery.md`](./docs/design/anti-slop-gallery.md) · research [`docs/research/ai-slop-anti-patterns-2026.md`](./docs/research/ai-slop-anti-patterns-2026.md) · bans [`agents/BANNED-PATTERNS.md`](./agents/BANNED-PATTERNS.md) — UI **and** product patterns (dual kits, silent bulk, security theater)  
16. **Guides index (how-to):** [`docs/guides/README.md`](./docs/guides/README.md) · charts: [`charts-with-uds.md`](./docs/guides/charts-with-uds.md) · naming: [`naming-standardization-versioning-playbook.md`](./docs/guides/naming-standardization-versioning-playbook.md) · consistency: [`consistency-phases-modules-playbook.md`](./docs/guides/consistency-phases-modules-playbook.md)  
17. **Migrate / smoke:** [`docs/guides/migrate-to-uds.md`](./docs/guides/migrate-to-uds.md) · [`docs/guides/consume-smoke-tests.md`](./docs/guides/consume-smoke-tests.md)  
18. **Framework recipes:** [`vite-react-uds.md`](./docs/guides/vite-react-uds.md) · [`nextjs-uds.md`](./docs/guides/nextjs-uds.md) · [`troubleshooting.md`](./docs/guides/troubleshooting.md)  
19. **Tips & tricks (FE):** [`docs/guides/tips-and-tricks.md`](./docs/guides/tips-and-tricks.md)  
20. **Backend layer (Full-Stack UDS):** [`docs/backend/README.md`](./docs/backend/README.md) · cheatsheet [`docs/backend/decisions/CHEATSHEET.md`](./docs/backend/decisions/CHEATSHEET.md) · tips [`docs/backend/tips-and-tricks.md`](./docs/backend/tips-and-tricks.md)  
    - Reference: [`apps/api`](./apps/api) · [`apps/worker`](./apps/worker) · [`packages/validation`](./packages/validation) · `pnpm dev:api` / `pnpm dev:worker`  
21. **Team / multi-POV:** [`docs/team/README.md`](./docs/team/README.md) · [`agent-vs-human.md`](./docs/team/agent-vs-human.md) · [`review-matrix.md`](./docs/team/review-matrix.md) · [`decision-ownership.md`](./docs/team/decision-ownership.md)

### Agent decision rule

When a design, stack, **or backend** choice appears: follow the [stack pick playbook](./docs/research/agent-stack-pick-playbook.md) — **open the matching FE (`agents/decisions/*.md`) or backend (`docs/backend/decisions/*`) table, pick the Default (⭐), emit the Decision block** from the protocol. Do **not** dump equal-weight option lists. Ask the user only when the protocol says so — and when [`docs/team/agent-vs-human.md`](./docs/team/agent-vs-human.md) requires escalation (legal, security exceptions, dual kits, breaking publish, new visual persona).

**Visual identity:** the Taste default is the **neutral foundation**, not authority-modern. Use it when identity is unspecified; choose a documented persona only when the brief supports it, and ask once when persona choice would materially change the product experience. The hard contract is semantic tokens, one coherent scale, accessibility, fixed status semantics, and the UDS facade — never a forced aesthetic.

**Full-stack rule:** product work spans **UI + API**. Agents must use **both** FE decisions (`agents/decisions/`) and backend decisions (`docs/backend/decisions/`). JSON contracts stay on the server; loading/empty/error **presentation** stays on the client via UDS.

Scaffold status: **0.1 MVP complete** — `@uds/tokens|css|tailwind|react|eslint-config|cli`, playgrounds (html/vite/next), Storybook, skills, CI. `pnpm run verify` green. **No `@uds/server` package** — backend is docs/decisions/patterns, not an npm adapter.

---

## What UDS is

A **full-stack product system of records** — pull-and-use UI runtime **plus** backend patterns, team multi-POV, and AI guardrails:

### Full-stack layers

| Layer | Location | Role |
|-------|----------|------|
| **Tokens / CSS / React** | `@uds/tokens` · `@uds/css` · `@uds/tailwind` · `@uds/react` | FE runtime SSOT and facade |
| **FE decisions** | `agents/decisions/*` | Taste · UI · UX · HCI · A11y · DX · stack · content |
| **Backend layer** | `docs/backend/*` | API, data, auth, jobs, ops — **no `@uds/server`** |
| **System architecture** | `docs/architecture/*` | Product deploy shape, FE/BE boundaries — [index](./docs/architecture/README.md) |
| **Team / multi-POV** | `docs/team/*` | Roles, RACI, review matrix, agent vs human |
| **Visual + anti-slop** | `docs/design/*` | Visual SSOT, principles, [anti-slop gallery](./docs/design/anti-slop-gallery.md) |
| **Guides** | `docs/guides/*` · `docs/backend/guides/*` | How-to recipes (FE + server) |
| **Research** | `docs/research/*` · `docs/backend/research/*` | Evidence / landscape — not overrides |
| **AI** | this file + skills | How agents build **product** UI+API without inventing slop |

### FE runtime packages (honest package truth)

| Layer | Package | Role |
|-------|---------|------|
| Tokens | `@uds/tokens` | OKLCH hand CSS SSOT (primitive → semantic) |
| CSS | `@uds/css` | Foundation, motion, themes, `.uds-*` kit; re-exports tokens |
| Tailwind | `@uds/tailwind` | `@theme inline` bridge for Tailwind v4 |
| React | `@uds/react` | Owned facade (Radix + CVA); **requires Tailwind v4** |
| AI | this file + skills | Decisions + bans so agents don’t invent AI slop |

**Honest v1:** stack-agnostic **token core** + web CSS contract + React/Tailwind facade for packages; **full-stack** scope for **docs/decisions/patterns**. Vue/Svelte = tokens + CSS + guides only (no adapter packages yet). Still **no `@uds/server`**.

---

## Consumer matrix (install what you need)

| App type | Install | Do **not** use |
|----------|---------|----------------|
| React + Tailwind v4 | `@uds/css` + `@uds/tailwind` + `@uds/react` | Raw `@radix-ui/*` in features |
| No Tailwind (HTML, Vue SFC, CSS Modules) | `@uds/css` only + `.uds-*` classes | `@uds/react` |
| CSS-in-JS | `@uds/css` for CSS variables | `@uds/react` facade in v1 |
| Product API / jobs / data | Follow **`docs/backend/*`** (decisions + guides) | Inventing a parallel server “kit” or returning UI chrome from JSON |

Package scope: **`@uds/*`** (FE only). Registry: **GitHub Packages** (private). Until publish CI exists, consume via workspace / monorepo / git.

---

## Hard rules (do not break)

1. **Owned seam, ladder not mandate** — feature screens import `@uds/react` (or local `components/ui/*` re-exports) for shared and composite UI. Own the semantic contract: semantic tokens, `.uds-*`, status/a11y/error vocabulary, microcopy. Extend by **compose → wrap → own the source**; re-export a wrapper that only renames. A second UI kit for the same primitives stays banned. Scope and evidence: [ADR 0002](docs/adr/0002-owned-layer-scope.md).
2. **Semantic tokens only in product UI** — use `--primary`, `bg-background`, etc. Do not hardcode hex/OKLCH or raw `--gray-700` in feature components.
3. **Brand themable; status fixed** — override `--brand-*` / `--brand-h` via theme packs. Never restyle `--status-*` for brand fashion.
4. **Radius** — feature UI uses semantic `--radius-*` tokens only. The current base configuration is **2 / 6 / 8** px (`--radius-sm/md/lg`), but products may select a documented persona scale; never use raw/ad-hoc radii. Concentric nesting: `inner ≈ outer − gap`.
5. **Motion tiers** — 0ms safety/validation · ≤150ms chrome · 200ms popover · 300ms overlay. Honor `prefers-reduced-motion`.
6. **Anti-slop (expanded)** — no Inter-only brand face, generic unbranded gradient chrome, emoji as status, missing empty/error/loading states, dual UI kits, “Something went wrong” without next action, UI-only permission checks, or silent bulk jobs. See `agents/BANNED-PATTERNS.md` + [`docs/design/anti-slop-gallery.md`](./docs/design/anti-slop-gallery.md).
7. **Form fills** — controls use elevated **card** surface on canvas background, not transparent wash.
8. **Status** — always **icon + label + color** (never color alone). Canonical: `danger | warning | success | neutral | info` (aliases: blocking→danger, clear→success, pending→info).
9. **Fonts (0.1)** — use `--font-sans` / `--font-mono` tokens. Do not ship or assume Inter as the product identity.
10. **Icons (0.1)** — pass `icon?: ReactNode` slots; no mandatory icon library peer.
11. **JSON not UI** — APIs return data/error envelopes; never HTML fragments, CSS class maps, or dual-kit props from the server.
12. **Server truth** — authz, tenancy, and entitlements enforced on the backend; UI only reflects.

---

## Screen build order (AI recipe)

```
1. Wireframe / layout intent (structure first)
2. Tokens & surfaces (background, card, primary, status)
3. Facade components / .uds-* classes (not raw HTML chrome)
4. Typography roles (Heading / Text when available)
5. Empty + loading + error states (required, not optional)
6. Focus, keyboard, reduced-motion check
7. Self-check against BANNED-PATTERNS.md + PR checklist
```

---

## Conflict order (summary)

When sources disagree:

1. `docs/design/design-system.md` — visual tokens (radius, type, motion, color semantics)
2. `docs/design/frontend-decisions.md` — stack, architecture, anti-slop
3. Runtime CSS in `@uds/tokens` / `@uds/css` — literal values
4. `DESIGN.md` — architecture & package contracts
5. Research / old notes — evidence only, not overrides

Full detail: `agents/CONFLICT-ORDER.md`.

---

## Verification

| Command | Purpose |
|---------|---------|
| `pnpm run verify` | lint → typecheck → test → build (when packages exist) |
| `pnpm run build` | Build all packages via Turborepo |

Until packages exist, verification is documentation-only: keep `AGENTS.md`, conflict order, and inventory consistent with `DESIGN.md`.

---

## Publish & versioning

- Scope: `@uds/*`
- Registry: GitHub Packages (`@uds:registry=https://npm.pkg.github.com`)
- Versions: `0.x` private/workspace until 1.0 — breaking between minors OK **with changelog**
- Policy SSOT: [`docs/governance/versioning.md`](./docs/governance/versioning.md)
- Publish workflow: [`docs/guides/release-publish.md`](./docs/guides/release-publish.md)
- Changesets for version + changelog; do not silent-rename public tokens/classes/props

## Naming · standardization · normalization

- Matrix + checklists: [`docs/guides/naming-standardization-versioning-playbook.md`](./docs/guides/naming-standardization-versioning-playbook.md)
- Research: [`docs/research/top-naming-standardization-versioning-docs-2026.md`](./docs/research/top-naming-standardization-versioning-docs-2026.md)
- Locked dialects also in [`agents/CONFLICT-ORDER.md`](./agents/CONFLICT-ORDER.md)
- **Standardize** policy (one facade, one status vocab); **normalize** data at boundaries (Zod, UTC, camel JSON)

## Documentation (where truth lives)

| File | Audience |
|------|----------|
| `README.md` | Humans |
| `AGENTS.md` | Coding agents |
| `llms.txt` | LLM / doc map |
| `agents/decisions/CHEATSHEET.md` | ⭐ defaults |
| `docs/` Diátaxis | start · guides · research · design · governance |

Deep: [`docs/research/top-documentation-styles-2026.md`](./docs/research/top-documentation-styles-2026.md)

---

## Skills (when present)

| Skill | Use when |
|-------|----------|
| `uds-decide` | Choosing design, UX pattern, or tech stack — be decisive |
| `uds-design-ssot` | Token/radius/motion/kit drift audits |
| `uds-ui-screen` | Building a full screen the UDS way |
| `uds-bootstrap` | Scaffolding a new app onto UDS |
| `uds-verify` | Run/fix `pnpm run verify` gate |
| `uds-api` | Routes, Zod boundary, AppError codes, JSON not UI |

---

## Reusability (pressed)

| Do | Don’t |
|----|--------|
| `@uds/react` / `.uds-*` / inventory | New local Button / EmptyBox every feature |
| Compose → extend system PR → then domain-local | Dual kit or forked `components/ui` |
| Shared Zod / `AppError` / module ports | Snowflake error shape per endpoint |
| Promote when 2+ uses + stable API | Abstract platform for one screen |
| `workspace:*` or npm `@uds/*` | Copy-paste packages that drift |

Ladder + promote rules: [`docs/design/reusability.md`](./docs/design/reusability.md).

## Do not invent

- A product-local radius scale outside the base or a documented persona
- Second UI kit beside the facade
- Generic unbranded gradient heroes as “premium”
- Domain-specific NDOS map/aviation chrome in core packages
- Dual JSON dialects or second status synonym (`error` vs `danger`)
- Public renames without Changeset / deprecation
- Version numbers in folder names (`react-v2/`)
- One-off generic chrome that belongs in the facade
