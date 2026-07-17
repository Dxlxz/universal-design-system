# Tech stack — decision maker

**Domain:** Frameworks, libraries, infrastructure for frontends using UDS.  
**Motto:** *Simple. Optimal. No hidden debt.*  
Pick the **smallest set** that meets constraints. Do not collect frameworks.

---

## 0. Hard constraints (answer first)

| Question | Impacts |
|----------|---------|
| Team fluency? | React vs Vue vs none |
| SEO / public marketing? | SSR/RSC vs SPA |
| Multi-framework org? | Tokens/CSS first |
| Offline / field? | PWA extras (only if needed) |
| Time to first ship? | Fewer packages |

If unanswered, assume: **web app, TypeScript, one team, React fluency, needs design consistency**.

---

## 1. App framework

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Vite + React SPA** ⭐ simple apps | Fast DX; simple mental model | SEO DIY | Snappy tool | Low | Dashboards, internal, authenticated apps |
| **Next.js App Router** ⭐ product web | SSR/RSC, routing, ecosystem | Framework gravity | Full product | Med if unused RSC | Marketing + app, SEO, Vercel-like deploy |
| Remix / other SSR | Web standards | Smaller ecosystem | — | Med | Team already committed |
| Vue + Vite | Excellent DX | UDS React adapter N/A | Clean | Low if Vue team | Use `@uds/css` + guides |
| SvelteKit | Small bundles | Smaller hiring pool | Elegant | Low if Svelte team | Use `@uds/css` |
| No framework (HTML) | Zero deps | Scale limits | Honest | Low | Docs, static, emails chrome |

**UDS default:** React + (Vite **or** Next if SEO/RSC needed). Non-React → CSS kit only.

---

## 2. Styling system

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **TW v4 + `@uds/css` + `@uds/tailwind`** ⭐ | Optimal with `@uds/react` | TW required for facade | Low | React apps |
| **`@uds/css` only** ⭐ | Any stack | Fewer composite widgets | Low | Vue/Svelte/HTML |
| Tailwind without tokens | Speed | Incoherent brand | High | Never for product |
| MUI/Chakra styled system | Widgets galore | Dual design systems | **High** | Never with UDS |
| CSS-in-JS as primary | Colocation | Runtime/SSR cost | Med–High | Avoid |

---

## 3. Component primitives

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **`@uds/react` (Radix owned)** ⭐ | A11y + UDS look | React+TW only | Low | React products |
| Headless only (raw Radix/React Aria) | Flexible | Rebuild visuals | Med | Building a *new* DS, not using UDS |
| Full kit (MUI/Ant/Mantine/Chakra) | Fast enterprise chrome | Brand/debt | High | Greenfield *without* UDS (not this repo) |

**Landscape research (full index):** [`docs/research/README.md`](../../docs/research/README.md) — **110** topic guides.  
**Backend companion (server decisions + patterns + guides):** [`docs/backend/README.md`](../../docs/backend/README.md)  
**Agent pick flow:** [`agent-stack-pick-playbook.md`](../../docs/research/agent-stack-pick-playbook.md)

**Frontend stack / versions / compat (read first when installing):**
- [`frontend-version-matrix-2026.md`](../../docs/research/frontend-version-matrix-2026.md) — target majors & living pins  
- [`uds-peer-compatibility-2026.md`](../../docs/research/uds-peer-compatibility-2026.md) — `@uds/*` peers & hosts  
- [`top-meta-frameworks-2026.md`](../../docs/research/top-meta-frameworks-2026.md) · [`top-bundlers-build-tools-2026.md`](../../docs/research/top-bundlers-build-tools-2026.md) · [`top-js-runtimes-2026.md`](../../docs/research/top-js-runtimes-2026.md) · [`top-typescript-tooling-2026.md`](../../docs/research/top-typescript-tooling-2026.md) · [`browser-support-baseline-2026.md`](../../docs/research/browser-support-baseline-2026.md)  
- App layer deep dives: routing, forms, state, tables, RTE, DnD, overlays, lint, perf  
- **Opt-in only:** GraphQL · Web Components · MFE · PWA offline · 3D/canvas · PDF/print · component codegen  

**DS patterns / product UX / platform (recent):**  
layout · theming · empty/loading/error · governance · package publish · RBAC UI · notifications · onboarding · cookies · analytics · HTTP frameworks · object storage · webhooks · IaC/previews · localization ops

---

## 4. Server data (when app has API)

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **TanStack Query** ⭐ | Cache, status, retries | Learning | Low | Most async UIs |
| tRPC + Query | E2E types | Couples TS full-stack | Low–Med | TS monorepo fullstack |
| REST + fetch only | Simple | Reinvent cache | Med | Tiny apps |
| Redux for server data | Familiar old | Boilerplate debt | High | Avoid for server state |
| GraphQL + heavy client | Flexible queries | Complexity | Med–High | Only if graph already exists |

---

## 5. Client UI state

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **React state / URL** ⭐ | Zero deps | Prop drilling | Low | Default |
| Zustand | Small global | Another tool | Low | Wizard, map mode, chrome |
| Redux Toolkit | Devtools | Weight | Med | Huge legacy |
| Multiple global stores | — | Chaos | High | Never |

---

## 6. Forms

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **RHF + Zod** ⭐ | DX + shared schema | — | Low | Non-trivial forms |
| Server Actions only | Fewer clients | Limited UX | Med | Simple Next forms |
| Hand-rolled | No deps | Bugs | Med | 1–2 fields only |

---

## 7. Testing (minimum optimal)

| Layer | Pick ⭐ | Avoid |
|-------|--------|-------|
| Unit | Vitest | Jest *and* Vitest dual |
| Component | Testing Library | Enzyme |
| A11y | axe in CI (critical flows) | Manual-only forever |
| E2E | Playwright when flows matter | Cypress + Playwright dual |

---

## 8. Recommended stacks (copy-paste decisions)

### A — Internal tool / dashboard (optimal default)

| Layer | Pick |
|-------|------|
| App | Vite + React |
| UI | `@uds/css` + `@uds/tailwind` + `@uds/react` |
| Data | TanStack Query |
| Forms | RHF + Zod |
| Test | Vitest + TL |

**Debt:** Low. **Simplicity:** High.

### B — Public site + authenticated app

| Layer | Pick |
|-------|------|
| App | Next.js App Router |
| UI | same `@uds/*` |
| Data | Query + server components where trivial |
| Forms | RHF + Zod / Server Actions for simple |

**Debt:** Med (Next surface). Worth it for SEO/RSC.

### C — Vue or Svelte team

| Layer | Pick |
|-------|------|
| App | Vite + Vue/Svelte |
| UI | `@uds/css` + `.uds-*` + CSS vars |
| React package | **Do not use** |

**Debt:** Low. Do not force React.

### D — Prototype in a day

| Layer | Pick |
|-------|------|
| App | Vite + React + `@uds/react` |
| Skip | tRPC, monorepo publish, SD, PWA |

**Debt:** Low if deleted or upgraded deliberately.

---

## 9. Explicitly non-optimal (hidden debt)

| Stack combo | Why reject |
|-------------|------------|
| UDS + MUI together | Two design systems |
| Tailwind v3 + `@uds/react` | Peer mismatch |
| Redux + Query for same server data | Dual caches |
| CSS-in-JS + TW both primary | Dual styling |
| Unversioned copy-paste UI across 5 apps | Drift |

---

## 10. Stack decision tree

```text
Team = Vue/Svelte?
  → Stack C (@uds/css only)

Need SEO / marketing SSR?
  → Stack B (Next + @uds/*)

Else
  → Stack A (Vite + @uds/*)

Need offline field?
  → Add PWA only for that surface (don’t PWA the whole admin)
```

Emit **Decision** block (`00-decision-protocol.md`) naming Stack A/B/C/D or custom with debt score.

---

## 11. Package add rule

Before adding a dependency:

| Check | Fail means |
|-------|------------|
| Solved by `@uds/*` or std lib? | Don't add |
| Adds second pattern for same job? | Don't add |
| Team can debug it at 2am? | Don't add |
| Bundle/SSR cost known? | Measure or skip |

**Default:** refuse the dependency; justify exceptions in the Decision block.
