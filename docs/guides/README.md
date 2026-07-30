# UDS guides index

How-to guides for **Universal Design System** — pull-and-use tokens, CSS, Tailwind v4 bridge, and React facade.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-30

**Agent entry:** [`AGENTS.md`](../../AGENTS.md) · architecture: [`DESIGN.md`](../../DESIGN.md)  
**Decisions:** [`agents/decisions/README.md`](../../agents/decisions/README.md) · protocol: [`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)  
**Peers / versions:** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md) · [`frontend-version-matrix-2026.md`](../research/frontend-version-matrix-2026.md)  
**Research index:** [`docs/research/README.md`](../research/README.md)  
**System architecture:** [`docs/architecture/README.md`](../architecture/README.md)  
**Backend companion:** [`docs/backend/README.md`](../backend/README.md) (API, data, jobs, ops — not UI)  
**Team / multi-POV:** [`docs/team/README.md`](../team/README.md)

---

## Start here

| You are… | Path |
|----------|------|
| **New to UDS** | **[`consume-overview.md`](./consume-overview.md)** → choose a [consumer profile](./consumer-profiles.md) → install packages → optional [`DAY1.md`](./DAY1.md) demos → [`greenfield-app.md`](./greenfield-app.md) |
| **Custom, specialized, COTS/vendor, or hybrid UI** | [`consumer-profiles.md`](./consumer-profiles.md) — ownership, integration boundary, accessibility evidence, and review record |
| **Glossary / FAQ** | [`../glossary.md`](../glossary.md) · [`../faq.md`](../faq.md) |
| **Wiring Vite + React + TW4** | [`vite-react-uds.md`](./vite-react-uds.md) · reference: `apps/playground-vite` |
| **Wiring Next.js App Router** | [`nextjs-uds.md`](./nextjs-uds.md) · reference: `apps/playground-next` |
| **Consuming from this monorepo** | [`consume-monorepo.md`](./consume-monorepo.md) |
| **Consuming published packages** | [`consume-npm.md`](./consume-npm.md) (prefer monorepo until publish CI) |
| **Proving install works** | [`consume-smoke-tests.md`](./consume-smoke-tests.md) · [`playgrounds.md`](./playgrounds.md) |
| **Theming light/dark / brand** | [`theming-brands.md`](./theming-brands.md) |
| **Something broke** | [`troubleshooting.md`](./troubleshooting.md) |
| **Power-user tips** | [`tips-and-tricks.md`](./tips-and-tricks.md) |
| **Migrating an existing UI kit** | [`migrate-to-uds.md`](./migrate-to-uds.md) |
| **Consistency · phases · modules · submodules** | [`consistency-phases-modules-playbook.md`](./consistency-phases-modules-playbook.md) · research [`top-consistency-phases-modules-2026.md`](../research/top-consistency-phases-modules-2026.md) |
| **Naming · files · normalize · version · docs** | [`naming-standardization-versioning-playbook.md`](./naming-standardization-versioning-playbook.md) · research [`top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md) · [`../governance/versioning.md`](../governance/versioning.md) |
| **Contributing to the monorepo** | [`contributing-day1.md`](./contributing-day1.md) |
| **A11y verify before PR** | [`a11y-verify.md`](./a11y-verify.md) |
| **Building responsive product navigation and layout** | [`responsive-product-shell.md`](./responsive-product-shell.md) — one mobile-first sidebar + solid header shell, responsive navigation, focus, and reflow |
| **Building dashboards / charts / KPIs** | [`charts-with-uds.md`](./charts-with-uds.md) · research: [chart libraries](../research/top-chart-libraries-2026.md) · [dashboard chart patterns](../research/top-dashboard-chart-patterns-2026.md) · [dataviz a11y](../research/top-dataviz-a11y-2026.md) · [KPI metric UI](../research/top-kpi-metric-ui-2026.md) · arch: [`../architecture/README.md`](../architecture/README.md) |

### Decision rule (agents)

When a design or stack choice appears: open the matching `agents/decisions/*.md` table, pick the **Default (⭐)**, emit the Decision block. Do **not** dump equal-weight option lists. See [`docs/research/agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md).

---

## Guides by job

### Onboarding

| Guide | Job |
|-------|-----|
| [`tips-and-tricks.md`](./tips-and-tricks.md) | Scannable power-user tips (agents + humans) |
| [`consume-overview.md`](./consume-overview.md) | **Reference vs packages vs demos** — tables + mermaid |
| [`DAY1.md`](./DAY1.md) | **Optional** `pnpm day1` live full-stack demo |
| [`golden-path-fullstack.md`](./golden-path-fullstack.md) | **Prove** API + UDS UI + async trio + verify in one sitting |
| [`release-dry-run.md`](./release-dry-run.md) | Changesets version dry-run without laptop-publish habit |
| [`greenfield-app.md`](./greenfield-app.md) | Full playbook: choose stack → scaffold → consume → theme → first screens → verify |
| [`consistency-phases-modules-playbook.md`](./consistency-phases-modules-playbook.md) | Consistency checklists · phase templates · modular split · workspace/npm vs git submodule |
| [`naming-standardization-versioning-playbook.md`](./naming-standardization-versioning-playbook.md) | Case matrix · file names · standardize vs normalize · SemVer · where docs go |
| [`contributing-day1.md`](./contributing-day1.md) | First-day contributor path in this monorepo |
| [`consume-monorepo.md`](./consume-monorepo.md) | Workspace `workspace:*` layout, add app under `apps/`, TS bases |
| [`consume-npm.md`](./consume-npm.md) | GitHub Packages `.npmrc`, install matrix, peers, offline |
| [`consume-smoke-tests.md`](./consume-smoke-tests.md) | Manual + playground + CI smoke checklist |
| [`playgrounds.md`](./playgrounds.md) | How to run and read `apps/playground-*` + Storybook |

### Build UI (by stack)

| Guide | Job |
|-------|-----|
| [`vite-react-uds.md`](./vite-react-uds.md) | Vite + React + TypeScript + Tailwind v4 + UDS end-to-end |
| [`nextjs-uds.md`](./nextjs-uds.md) | Next App Router: layout, globals.css, PostCSS, RSC vs client, dark mode |
| [`storybook-uds.md`](./storybook-uds.md) | Storybook for `@uds/react` (CSS order, a11y addon, build) |
| [`plain-html-css.md`](./plain-html-css.md) | Static HTML + `@uds/css` / relative package imports |
| [`non-tailwind.md`](./non-tailwind.md) | No Tailwind: `.uds-*` kit only |
| [`vue-tokens.md`](./vue-tokens.md) | Vue: tokens + CSS contract (no Vue facade package) |
| [`svelte-tokens.md`](./svelte-tokens.md) | Svelte: tokens + CSS contract |
| [`css-in-js.md`](./css-in-js.md) | CSS-in-JS: variables from `@uds/css` only |

### Build UI (product patterns)

| Guide | Job |
|-------|-----|
| [`responsive-product-shell.md`](./responsive-product-shell.md) | One mobile-first sidebar + solid header product shell; responsive navigation, landmarks, focus, and reflow |
| [`settings-preferences.md`](./settings-preferences.md) | Settings and preferences: page structure, section saves, state recovery, and server boundary |
| [`workspace-access-roles.md`](./workspace-access-roles.md) | Workspace access: memberships, invitations, role actions, no-access recovery, and server-RBAC boundary |
| [`forms-rhf-zod.md`](./forms-rhf-zod.md) | Forms with RHF + Zod + UDS fields |
| [`async-states-empty-error.md`](./async-states-empty-error.md) | Empty, loading, error, offline patterns |
| [`data-tables.md`](./data-tables.md) | Data tables / virtual lists with UDS chrome |
| [`charts-with-uds.md`](./charts-with-uds.md) | Recharts + `--chart-*` tokens, chart cards, a11y table |
| [`auth-ui-uds.md`](./auth-ui-uds.md) | Auth screens (sign-in, session) on the facade |
| [`billing-stripe-shell.md`](./billing-stripe-shell.md) | Billing / Stripe UI shell patterns |
| [`file-upload-presigned.md`](./file-upload-presigned.md) | Upload UX + presigned flows |
| [`email-resend-react-email.md`](./email-resend-react-email.md) | Transactional email (Resend / React Email) |
| [`add-react-component.md`](./add-react-component.md) | Add a component to `@uds/react` the right way |
| [`a11y-verify.md`](./a11y-verify.md) | Keyboard, axe, contrast, reduced-motion, PR checklist |

### Ship & operate

| Guide | Job |
|-------|-----|
| [`theming-brands.md`](./theming-brands.md) | Light/dark, brand packs, soft-saas persona, next-themes pattern |
| [`troubleshooting.md`](./troubleshooting.md) | Dual React, TW3 peers, missing tokens, FOUC, empty `@source`, Storybook, Node |
| [`upgrade-uds.md`](./upgrade-uds.md) | Bump `@uds/*` + peers safely |
| [`release-publish.md`](./release-publish.md) | Version, Changesets, GitHub Packages publish |
| [`migrate-to-uds.md`](./migrate-to-uds.md) | Strangler / phased move off MUI, Chakra, raw Radix, etc. |
| [`migrate-from-ndos.md`](./migrate-from-ndos.md) | NDOS-specific migration notes |
| [`docker-kubernetes-wsl.md`](./docker-kubernetes-wsl.md) | Containers / WSL host notes for UDS monorepo work |

### Full-stack recipes

| Guide | Job |
|-------|-----|
| [`compose-fullstack-local.md`](./compose-fullstack-local.md) | Local full-stack compose with UDS UI |
| [`trpc-query-uds.md`](./trpc-query-uds.md) | tRPC + TanStack Query + UDS screens |

### Recipes & references (outside `docs/guides`)

| Resource | Job |
|----------|-----|
| [`agents/SCREEN-RECIPES.md`](../../agents/SCREEN-RECIPES.md) | Screen patterns |
| [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) | What ships in the facade |
| [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) | Anti-slop hard bans |
| [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) | PR self-check |
| [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md) | Bad vs good visuals |
| [`docs/design/wcag-checklist.md`](../design/wcag-checklist.md) | WCAG 2.2 AA |
| [`docs/design/how-it-works.md`](../design/how-it-works.md) | Layers fit together |
| [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md) | Stack + import order SSOT |

---

## Consumer matrix (quick)

| App type | Install | Do **not** use |
|----------|---------|----------------|
| React + Tailwind **v4** | `@uds/css` + `@uds/tailwind` + `@uds/react` | Raw `@radix-ui/*` in features |
| No Tailwind (HTML, Vue SFC, CSS Modules) | `@uds/css` only + `.uds-*` | `@uds/react` |
| CSS-in-JS | `@uds/css` for CSS variables | `@uds/react` facade in v1 |

**Peers (React path):** `react>=18`, `react-dom>=18`, `tailwindcss@^4`. Repo engines: **Node ≥20**, **pnpm 9**.

**Canonical CSS order (React + TW4):**

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
```

Full detail: [`frontend-decisions.md`](../design/frontend-decisions.md) · [`uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md).

---

## Reference playgrounds

| App | Path | Stack | Root script |
|-----|------|-------|-------------|
| HTML / CSS kit | `apps/playground-html` | `@uds/css` | `pnpm run dev:html` |
| Vite React | `apps/playground-vite` | css + tailwind + react | `pnpm run dev:vite` |
| Next App Router | `apps/playground-next` | css + tailwind + react | `pnpm run dev:next` |
| Storybook | `apps/storybook` | facade gallery | `pnpm run dev:storybook` |

Monorepo gate:

```bash
pnpm run verify
```

(`test:tokens` → lint → typecheck → test → build)

---

## Package map

| Package | Role |
|---------|------|
| `@uds/tokens` | OKLCH hand CSS SSOT (primitive → semantic) |
| `@uds/css` | Foundation, motion, themes, `.uds-*` kit; re-exports tokens |
| `@uds/tailwind` | `@theme inline` bridge for Tailwind v4 |
| `@uds/react` | Owned facade (Radix + CVA); **requires Tailwind v4** |
| `@uds/eslint-config` | Lint kit for apps |
| `@uds/cli` | Scaffold / tooling |
| `@uds/tsconfig` | Shared TypeScript bases |

Scope: **`@uds/*`**. Registry target: **GitHub Packages** (private). Until publish CI: **workspace / monorepo / git**.

---

## Research & decisions (link hub)

| Need | Open |
|------|------|
| Peer matrix, content globs, install failures | [`uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md) |
| Living version pins | [`frontend-version-matrix-2026.md`](../research/frontend-version-matrix-2026.md) |
| Stack pick playbook | [`agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md) |
| Theming research | [`top-theming-multi-brand-2026.md`](../research/top-theming-multi-brand-2026.md) |
| Empty / loading / error | [`top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md) |
| Publish / registry | [`top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md) |
| Full research catalog | [`docs/research/README.md`](../research/README.md) |
| Conflict order | [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) |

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

Ship with intentional empty/loading/error states — happy path only is a reject.

---

## Catalog size

**38** guides under `docs/guides/` (onboarding · build UI · ship · full-stack recipes · multi-stack · tips).
Research remains the *what/why* layer: [`docs/research/README.md`](../research/README.md) (**110** topic guides).
