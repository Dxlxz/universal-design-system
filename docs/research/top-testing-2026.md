# Top 10 testing tools (2026 research)

**Purpose:** Choose a **test pyramid** for UDS apps and the design system itself — unit, component, E2E, a11y, visual — without dual runners and flaky CI.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Tests prove UDS states exist (loading / empty / error / focus). A11y is not optional audit theater.  
**Companion:** [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) · `docs/design/wcag-checklist.md` · Storybook in monorepo

Sources: Vitest vs Jest 2026, Playwright vs Cypress comparisons, Testing Library philosophy, MSW 2.x, Storybook test runner / Vitest integration, axe-core + Playwright a11y, Chromatic visual regression.

---

## Layers (know what you’re testing)

| Layer | Question | Speed | Flake risk | UDS value |
|-------|----------|-------|------------|-----------|
| **Unit** | Does pure logic / tokens helpers work? | Fastest | Lowest | Business rules, CVA variants logic |
| **Component** | Does the component behave for users? | Fast | Low | Roles, keyboard, variants |
| **Integration** | Do modules work with mocked network? | Med | Low–Med | Forms + MSW + Query |
| **E2E** | Does the critical user journey work? | Slow | Higher | Auth, checkout, a11y smoke |
| **A11y** | Can assistive tech use it? | Fast–Med | Low | axe + manual keyboard |
| **Visual** | Did pixels/regressed chrome change? | Med–Slow | Med | Design system drift |

**Pyramid rule:** Many unit/component tests. Fewer E2E. Visual on kit + critical screens. Don’t invert the pyramid with 200 E2E and zero unit.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One unit runner** | Vitest *or* Jest — not both in one package |
| **One E2E runner** | Playwright *or* Cypress — dual = CI tax |
| **Test user behavior** | Prefer roles/labels over class names / internals |
| **Mock network at boundary** | MSW > ad-hoc `fetch` mocks scattered |
| **A11y in CI** | axe on critical paths; keyboard smoke for widgets |
| **Flakes are bugs** | Quarantine is temporary; fix or delete |
| **UDS states required** | Assert empty/error/loading where product shows them |
| **No dual Storybook stacks** | One Storybook; tests attach to it |

---

## Top 10

| # | Name | Layer | Best for | UDS / product stance |
|---|------|-------|----------|----------------------|
| **1** | **[Vitest](https://vitest.dev)** | Unit / component | Vite/TS monorepos, fast watch | ⭐ **Default unit runner** |
| **2** | **[Playwright](https://playwright.dev)** | E2E (+ a11y) | Critical flows, multi-browser, reliable auto-wait | ⭐ **Default E2E** |
| **3** | **[Testing Library](https://testing-library.com)** | Component | User-centric queries (`getByRole`) | ⭐ **Default component assertions** |
| **4** | **[MSW](https://mswjs.io)** | Network mock | Browser + Node handlers, Storybook, tests | ⭐ **Default API mock** |
| **5** | **Storybook test** (test runner / Vitest addon) | Component / interaction | Design-system stories as tests | ⭐ Kit & docs quality gate |
| **6** | **[axe-core](https://github.com/dequelabs/axe-core)** (+ `@axe-core/playwright`) | A11y automation | CI violations on pages/components | ⭐ **Default automated a11y** |
| **7** | **[Cypress](https://www.cypress.io)** | E2E (legacy path) | Existing Cypress suites, time-travel DX | Maintain only — not greenfield default |
| **8** | **[Jest](https://jestjs.io)** | Unit (legacy path) | CRA/legacy Jest ecosystems | Migrate toward Vitest when possible |
| **9** | **Playwright Component Testing** | Component (real browser) | Hard browser APIs, true layout | When jsdom isn’t enough |
| **10** | **[Chromatic](https://www.chromatic.com)** / visual regression | Visual | Storybook visual diffs, review UI | ⭐ Visual SSOT for kit |

**Honorable:** Testing Library user-event, happy-dom/jsdom, Playwright trace viewer, Percy (visual alt), Lost Pixel, pa11y, Lighthouse CI, Cucumber (only if org requires BDD), React Native Testing Library (mobile), k6/Artillery (load — not functional UI).

---

## Comparison matrix — runners & frameworks

| Tool | Primary role | Speed | TS/Vite fit | Browser real? | CI setup | Debt if misused |
|------|--------------|-------|-------------|---------------|----------|-----------------|
| **Vitest** | Unit/component | **Fastest** | **Best** | jsdom/happy-dom | Easy | Testing implementation details |
| **Jest** | Unit | Fast | Med (config) | jsdom | Familiar | Dual with Vitest |
| **Testing Library** | Queries/assert | N/A (lib) | Excellent | Via env | N/A | `getByTestId` everywhere |
| **MSW** | HTTP mock | Fast | Excellent | Yes | Easy | Over-mocking production URLs wrongly |
| **Playwright E2E** | Journeys | Slow | Excellent | **Yes multi** | Easy | 100% coverage via E2E only |
| **Playwright CT** | Components | Med | Good | **Yes** | Med | Duplicating RTL tests |
| **Cypress** | E2E | Slow | Good | Yes | Med | New greenfield + Playwright dual |
| **Storybook test** | Stories | Med | Good | Depends | Med | Stories without interaction tests |
| **axe-core** | A11y | Fast | N/A | Via host | Easy | Ignoring manual keyboard |
| **Chromatic** | Visual | Med | Via SB | Yes | SaaS | Screenshotting unstable data |

---

## Unit vs E2E vs a11y (what goes where)

```text
Pure function / token map / Zod schema?
  → Vitest unit

Component renders, keyboard, roles, variants?
  → Vitest + Testing Library (+ user-event)
  → or Storybook interaction test

Page needs real routing + network + auth cookie?
  → Playwright E2E (thin critical paths)

Network shape for component/integration?
  → MSW handlers shared with Storybook

Accessibility violations automated?
  → axe-core in Playwright and/or Storybook a11y addon

Did the Button padding drift?
  → Chromatic / visual on Storybook
```

| Prefer unit/component when | Prefer E2E when | Prefer a11y automation when |
|----------------------------|-----------------|------------------------------|
| Logic branches | Multi-page journeys | CI gate for regressions |
| Variant matrices | Auth + payment smoke | Role/name/contrast basics |
| Fast feedback in PR | Cross-browser | Paired with keyboard manual for widgets |

---

## Deep dives

### 1. Vitest ⭐ unit default

| | |
|--|--|
| **What** | Vite-native test runner; Jest-compatible API for most cases |
| **Pros** | Speed, ESM, TS, monorepo-friendly; already fits UDS packages |
| **Cons** | Ecosystem plugins sometimes Jest-first (usually fine) |
| **Debt** | **Low** |
| **Choose when** | Any Vite/Next TS project in 2026 |
| **Avoid** | Running Jest *and* Vitest in the same package |

---

### 2. Playwright ⭐ E2E default

| | |
|--|--|
| **What** | Cross-browser automation with auto-wait, traces, codegen |
| **Pros** | Reliability culture; multi-browser; API testing; component mode |
| **Cons** | Heavier CI time if overused |
| **Debt** | Low if limited to **critical paths** |
| **Choose when** | Login, checkout, core dashboard flows, a11y smoke |
| **Pair with** | `@axe-core/playwright`, trace on retry |

---

### 3. Testing Library ⭐ user-centric queries

| | |
|--|--|
| **What** | Query helpers that push accessible names/roles |
| **Pros** | Aligns with how users (and AT) see the UI; fights brittle selectors |
| **Cons** | Forces better a11y — that’s a feature |
| **Debt** | Low |
| **Choose when** | All React component tests |
| **Avoid** | Snapshot-only testing of giant trees |

**Queries preference:** `getByRole` → `getByLabelText` → `getByText` → `getByTestId` (last resort).

---

### 4. MSW ⭐ API mocking

| | |
|--|--|
| **What** | Intercept network at service-worker / Node level with shared handlers |
| **Pros** | Same mocks for tests, Storybook, local dev; realistic errors/latency |
| **Cons** | Handler drift if API changes without tests |
| **Debt** | Low if handlers live next to API contracts (Zod/OpenAPI) |
| **Choose when** | Any UI that talks HTTP |
| **Avoid** | Mocking `fetch` differently in every file |

---

### 5. Storybook test ⭐ design-system gate

| | |
|--|--|
| **What** | Treat stories as component catalog **and** executable tests (interaction / Vitest / test-runner) |
| **Pros** | Docs + regression in one place; forces complete states (empty/error/loading) |
| **Cons** | CI time; story maintenance |
| **Debt** | Low for a DS monorepo |
| **Choose when** | `@uds/react` and consumer kits |
| **UDS** | Every interactive component: default, hover/focus, disabled, loading, error, empty |

---

### 6. axe-core ⭐ automated a11y

| | |
|--|--|
| **What** | Rules engine for automated accessibility checks |
| **Pros** | Catches many regressions in CI; integrates with Playwright/Storybook/jest-axe |
| **Cons** | **Cannot** replace keyboard, screen reader, cognitive checks |
| **Debt** | Low |
| **Choose when** | Always for design systems and critical app routes |
| **Pair with** | Manual keyboard pass; WCAG checklist in `docs/design` |

---

### 7. Cypress — legacy E2E path

| | |
|--|--|
| **Pros** | Excellent DX historically; huge tutorial corpus; time-travel debug |
| **Cons** | 2026 greenfield discourse favors Playwright for multi-browser + trace model |
| **Debt** | Med for **new** apps choosing Cypress after Playwright is standard on team |
| **Choose when** | Large existing Cypress suite — migrate deliberately, don’t dual-run forever |
| **New projects** | Prefer **Playwright** |

---

### 8. Jest — legacy unit path

| | |
|--|--|
| **Pros** | Still everywhere; mature matchers |
| **Cons** | ESM/TS config friction vs Vitest in Vite world |
| **Debt** | Med when stuck on old CRA-era setup |
| **Choose when** | Legacy package not yet migrated |
| **New packages** | **Vitest** |

---

### 9. Playwright component testing

| | |
|--|--|
| **What** | Mount components in a real browser via Playwright |
| **Pros** | True layout, focus, browser APIs; less jsdom fiction |
| **Cons** | Slower than Vitest+RTL; different mental model |
| **Debt** | Low if used for **browser-hard** widgets only |
| **Choose when** | Focus traps, virtualization, canvas-adjacent, complex overlays |
| **Avoid** | Replacing all RTL unit tests |

---

### 10. Chromatic / visual regression ⭐ kit visuals

| | |
|--|--|
| **What** | Storybook-connected visual review (Chromatic is the common SaaS; alternatives exist) |
| **Pros** | Catches spacing/radius/token drift humans miss in code review |
| **Cons** | Cost; flaky if data/time/animation not stabilized |
| **Debt** | Low with stable stories (fixed dates, disabled animations) |
| **Choose when** | Design system packages, marketing critical pages |
| **UDS** | Enforce radius 2/6/8, no purple-gradient slop regressions |

**Stabilize visuals:** `prefers-reduced-motion`, seed data, hide dynamic clocks, consistent viewport.

---

## Suggested test matrix for UDS monorepo

| Package / app | Unit (Vitest) | RTL | Storybook test | Playwright E2E | axe | Visual |
|---------------|---------------|-----|----------------|-----------------|-----|--------|
| `@uds/tokens` / css | ✔ helpers | — | optional | — | — | optional token screens |
| `@uds/react` | ✔ | ✔ | ✔ | smoke optional | ✔ stories | ✔ Chromatic |
| Playgrounds | light | light | stories | ✔ critical | ✔ | optional |
| Consumer app | logic + forms | ✔ | optional | ✔ critical journeys | ✔ routes | key screens |

---

## Decision tree

```text
New TS/Vite/Next monorepo tests?
  → Vitest + Testing Library + user-event

Need network in component tests or Storybook?
  → MSW shared handlers

Design system components?
  → Storybook stories for all states
  → Storybook test / Vitest addon
  → axe on stories
  → Chromatic (or equiv) for visual

Critical user journeys (auth, pay, core path)?
  → Playwright E2E (few, stable)
  → axe on those pages

Browser-only component behavior (focus trap, layout)?
  → Playwright component testing

Existing Jest suite?
  → Maintain; migrate package-by-package to Vitest

Existing Cypress suite?
  → Maintain; don’t add Playwright until migration plan exists
  → Greenfield: Playwright only

Load / perf?
  → Separate tool (k6 etc.) — not this list’s functional focus
```

---

## CI recipe (minimal healthy)

```text
PR pipeline:
  1. lint + typecheck
  2. vitest (unit/component)
  3. storybook test / a11y on kit (if changed)
  4. playwright (smoke shard) on critical paths
  5. visual (Chromatic) on UI package changes

Nightly / main:
  full Playwright browsers
  broader visual baselines
```

| Gate | Fail build when |
|------|-----------------|
| Unit | Any failure |
| axe critical | New serious/critical violations |
| E2E smoke | Login/core path red |
| Visual | Unreviewed diff on kit (policy) |

---

## Hard rules (quality + UDS)

| Rule | Detail |
|------|--------|
| **Accessible names in tests** | If `getByRole` fails, fix the component — not only the test |
| **Status pattern** | Assert icon + text for danger/success — not color alone |
| **Reduced motion** | Respect in visual and interaction tests |
| **No secrets in traces** | Scrub auth tokens from Playwright artifacts |
| **Deterministic time** | Fake timers / fixed clocks for flakes |
| **One assertion philosophy** | RTL user-centric; avoid enzyme-style internals |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vitest + Testing Library + MSW; Playwright E2E; axe-core; Storybook test + Chromatic for `@uds/react` |
| **Domain** | Stack |
| **Why** | Fast unit feedback; user-centric components; reliable E2E; a11y+visual gates for DS |
| **Rejected** | Jest+Vitest dual; Cypress greenfield; E2E-only coverage; axe-only without keyboard |
| **Debt risk** | Low — limit E2E count; stabilize visual stories |
| **Source** | docs/research/top-testing-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Vitest for new unit tests | Jest + Vitest in one package |
| Playwright for new E2E | Cypress + Playwright forever without plan |
| `getByRole` / labels | CSS-selector soup as first choice |
| MSW shared handlers | Mock `fetch` differently per test file |
| axe + keyboard for widgets | “We’ll a11y audit once a year” |
| Storybook states complete | Happy-path-only stories |
| Few stable E2E | 300 flaky full-stack tests |
| Chromatic on kit | Visual diff on live random data |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Snapshot 2k-line DOM | Target behavior + visual tool for pixels |
| `waitForTimeout(5000)` | Playwright auto-wait / assert conditions |
| Testing private hooks only | Test through the component API |
| Ignoring `prefers-reduced-motion` | UDS motion tiers in tests |
| Green CI with skipped flakes | Fix or delete |
| No empty/error stories | UDS screen build order requires them |

---

## References

- Vitest documentation; Jest migration notes  
- Playwright docs (E2E, component, trace viewer)  
- Testing Library guiding principles  
- MSW 2.x docs  
- Storybook test runner / Vitest integration  
- axe-core; `@axe-core/playwright`  
- Cypress docs (legacy comparison context)  
- Chromatic visual testing + Storybook  
- Companion: [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md), [`../design/wcag-checklist.md`](../design/wcag-checklist.md)

**Last research pass:** 2026-07-17
