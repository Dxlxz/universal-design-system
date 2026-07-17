# Top accessibility (a11y) tools (2026 research)

**Purpose:** Choose audit, automation, and assistive-tech workflows that keep UDS at **WCAG 2.2 AA** — baked into components, not bolted on after ship.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Status = **icon + label + color**; motion tiers + `prefers-reduced-motion`; focus/keyboard paths required; empty/loading/error states mandatory. Facade components own a11y primitives (Radix patterns via `@uds/react`).  
**Companions:** [`docs/design/wcag-checklist.md`](../design/wcag-checklist.md) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) · [`agents/decisions/hci.md`](../../agents/decisions/hci.md) · [`agents/RULES.md`](../../agents/RULES.md)

Sources: Deque axe docs; WAVE; Lighthouse; Microsoft Accessibility Insights; Pa11y; eslint-plugin-jsx-a11y; Apple VoiceOver / NV Access NVDA / Freedom Scientific JAWS guides; Stark; WCAG 2.2 W3C; EAA enforcement pressure 2025–2026.

---

## Layers of a11y assurance

| Layer | Job | Tools |
|-------|-----|-------|
| **Author-time lint** | Catch common JSX mistakes early | `eslint-plugin-jsx-a11y` |
| **Unit / component** | Rules on rendered DOM | axe-core in Jest/Vitest/Testing Library |
| **CI browser** | Automated page scans | axe DevTools CLI, Pa11y, Lighthouse CI |
| **IDE / browser ext** | Dev feedback loop | axe DevTools, WAVE, Accessibility Insights, Stark |
| **Design-time** | Spec contrast & states | Stark, contrast tools (see color research) |
| **Manual AT** | Real keyboard + screen reader | VoiceOver, NVDA, JAWS, TalkBack |
| **Legal/process** | VPAT, audit reports | Expert audit + axe/WAVE evidence packs |

**Truth:** Automated tools catch roughly **~30–40%** of issues. Keyboard + SR passes are **required**, not optional.

---

## Hard rules (WCAG 2.2 AA baseline)

| Rule | Why |
|------|-----|
| **Target WCAG 2.2 AA** | Industry + EAA-aligned baseline for UDS |
| **Bake into components** | One fix in `@uds/react` beats 50 feature patches |
| **No color-only status** | 1.4.1; UDS status triple |
| **Focus visible & order** | 2.4.7 / 2.4.11-related; keyboard operable |
| **Name, role, value** | Forms, custom controls, dialogs |
| **Motion respect** | `prefers-reduced-motion`; safety states 0ms |
| **Don’t ship on Lighthouse 100 alone** | Lighthouse ≠ full WCAG audit |
| **Test with real AT** | At least one Windows SR + one Apple path for web |

---

## Top tools (2026)

| # | Tool | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[axe DevTools](https://www.deque.com/axe/devtools/)** | Browser ext + ecosystem | Daily authoring audits | ⭐ **Default browser audit** |
| **2** | **[axe-core](https://github.com/dequelabs/axe-core)** | JS engine | Unit/CI/component tests | ⭐ **Default automated engine** |
| **3** | **[WAVE](https://wave.webaim.org)** | Browser ext + API | Visual page overlays, education | ⭐ Strong second opinion |
| **4** | **[Lighthouse](https://developer.chrome.com/docs/lighthouse/)** | Chrome audit | Perf + a11y smoke in CI/CD | ⭐ Smoke only, not sole gate |
| **5** | **VoiceOver** (macOS/iOS) | Screen reader | Apple platform SR testing | ⭐ Required on Mac teams |
| **6** | **[NVDA](https://www.nvaccess.org)** | Screen reader (Windows, free) | Primary Windows SR | ⭐ **Default free Windows SR** |
| **7** | **JAWS** | Screen reader (Windows, commercial) | Enterprise/user-base parity | When users use JAWS |
| **8** | **[Stark](https://www.getstark.co)** | Design + browser a11y suite | Figma contrast, specs, checks | Design-phase ⭐ |
| **9** | **[Accessibility Insights](https://accessibilityinsights.io)** (Microsoft) | Assessment + FastPass | Structured manual assessments | ⭐ Process rigor |
| **10** | **[Pa11y](https://pa11y.org)** | CLI CI scanner | Headless URL gates in pipelines | ⭐ Simple CI companion |
| **11** | **[eslint-plugin-jsx-a11y](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y)** | ESLint rules | React authoring guardrails | ⭐ **Default in `@uds/eslint-config` path** |

*(11 listed because eslint is non-optional on the React path; treat as peer to the “top 10” product tools.)*

**Honorable:** ARC Toolkit, IBM Equal Access Checker, Sa11y, Storybook a11y addon (`@storybook/addon-a11y`), Playwright + axe, Cypress-axe, Android TalkBack, Windows Narrator (smoke only), Colour Contrast Analyser (CCA), Assistiv Labs / BrowserStack a11y for remote AT.

---

## Comparison matrix

| Tool | Automates | Manual structure | CI-friendly | Cost | False comfort risk |
|------|-----------|------------------|-------------|------|--------------------|
| **axe DevTools** | High | Guided | Yes (CLI/API) | Free + Pro | Med if no SR |
| **axe-core** | High | Via test code | **Excellent** | Free (OSS) | Med if coverage thin |
| **WAVE** | High | Visual teach | API (paid tiers) | Free ext | Med |
| **Lighthouse** | Med | Low | **Excellent** | Free | **High** if sole gate |
| **VoiceOver** | None | Full AT | No | Free (Apple) | Low (truthy) |
| **NVDA** | None | Full AT | No | Free | Low (truthy) |
| **JAWS** | None | Full AT | No | Paid | Low (truthy) |
| **Stark** | Med | Design workflow | Limited | Freemium | Med |
| **Accessibility Insights** | Med–High | **Excellent** | Yes | Free | Low–Med |
| **Pa11y** | High | Low | **Excellent** | Free | Med |
| **eslint-plugin-jsx-a11y** | Author-time | N/A | Lint CI | Free | Med (static only) |

---

## Deep dives

### 1. axe DevTools ⭐ daily browser audit

| | |
|--|--|
| **What** | Deque’s browser extension + Pro workflows on axe-core |
| **Pros** | Best-in-class rule quality; intelligent guided tests; exportable issues |
| **Cons** | Pro features paid; still incomplete without keyboard/SR |
| **Choose when** | Every PR-level UI change in playgrounds and apps |
| **UDS** | Run on Storybook iframe + consumer apps |

---

### 2. axe-core ⭐ automated engine of record

| | |
|--|--|
| **What** | Open-source rules engine powering axe, many CI tools, Storybook addon |
| **Pros** | Same rules in unit tests, Playwright, Cypress, CI |
| **Cons** | Only automatable checks; needs solid test DOM setup |
| **Pattern** | `expect(await axe(container)).toHaveNoViolations()` on facade components |
| **Debt** | Low — invest once in test helpers |

---

### 3. WAVE ⭐ visual second opinion

| | |
|--|--|
| **What** | WebAIM’s evaluation tool (extension + online) |
| **Pros** | Inline icons on page; great for teaching; independent of Deque |
| **Cons** | Different rule packaging than axe — triage carefully |
| **Choose when** | Training, design reviews, cross-checking axe findings |

---

### 4. Lighthouse ⭐ CI smoke, not gospel

| | |
|--|--|
| **Pros** | Free, scriptable, ships with Chrome; a11y subset + perf |
| **Cons** | Incomplete WCAG coverage; score chasing hides real bugs |
| **UDS rule** | Fail CI on **serious** a11y category regressions; never claim “AA certified via Lighthouse” |
| **Pair** | Lighthouse CI + axe-core for real rules |

---

### 5. VoiceOver ⭐ Apple SR

| | |
|--|--|
| **Platforms** | macOS (Safari/Chrome), iOS/iPadOS |
| **Pros** | Required for Apple-user reality; rotor, focus, web spots |
| **Cons** | Gesture/shortcut learning curve |
| **Minimum pass** | Landmarks, headings, forms, dialogs, menus from `@uds/react` |
| **Tip** | Prefer Safari for VO + web fidelity checks |

---

### 6. NVDA ⭐ default Windows SR

| | |
|--|--|
| **Pros** | Free, widely used, excellent for web; browse vs focus mode |
| **Cons** | Windows-only; browse mode quirks with SPAs |
| **UDS** | Script critical flows: login, forms, modal, toast/status, data table |
| **Pair** | Firefox or Chrome; document browser used in test notes |

---

### 7. JAWS

| | |
|--|--|
| **Pros** | Enterprise standard for many orgs; different speech/virtual cursor model |
| **Cons** | License cost; not required for every indie product |
| **Choose when** | Enterprise contracts, gov, or known JAWS user base |
| **Debt** | Budget time — not a install-and-forget tool |

---

### 8. Stark ⭐ design-phase a11y

| | |
|--|--|
| **Pros** | Contrast in Figma, vision simulation, annotations, browser side |
| **Cons** | Subscription; can be skipped if contrast process already solid |
| **Choose when** | Designers own token/theme work in Figma |
| **UDS** | Still export true colors into OKLCH tokens; Stark ≠ runtime SSOT |

---

### 9. Accessibility Insights ⭐ structured assessments

| | |
|--|--|
| **What** | Microsoft’s FastPass + Assessment workflows |
| **Pros** | Excellent checklists for manual WCAG coverage; free |
| **Cons** | Heavier than a quick axe scan |
| **Choose when** | Release gates, quarterly audits, training engineers |
| **Pair** | axe FastPass-style automated + Assessment for the rest |

---

### 10. Pa11y ⭐ simple CI URL gates

| | |
|--|--|
| **Pros** | CLI, CI-friendly, can use axe under the hood, threshold configs |
| **Cons** | URL-centric; auth/SPA routing needs setup |
| **Choose when** | Smoke-scan staging routes every pipeline |
| **UDS** | Cover marketing pages + app shells; deep states via component axe tests |

---

### 11. eslint-plugin-jsx-a11y ⭐ author-time React

| | |
|--|--|
| **Pros** | Instant feedback: `alt`, labels, ARIA validity, anchor validity |
| **Cons** | Static; won’t see runtime DOM from portals/Radix composition fully |
| **UDS** | Keep **on** in `@uds/eslint-config` / app ESLint; do not disable repo-wide |
| **Rule** | Disable per-line only with justification + follow-up issue |

---

## Recommended UDS toolchain (default)

| Stage | Tooling |
|-------|---------|
| **Write React** | `eslint-plugin-jsx-a11y` |
| **Component tests** | Testing Library + **axe-core** |
| **Storybook** | `@storybook/addon-a11y` (axe) |
| **Local page check** | **axe DevTools** + **WAVE** |
| **CI** | axe-core tests + **Pa11y** and/or Lighthouse CI (smoke) |
| **Design** | Stark or WebAIM contrast + token rules |
| **Manual release gate** | Keyboard-only + **NVDA** (Win) and/or **VoiceOver** (Mac) |
| **Enterprise audit** | Accessibility Insights Assessment + external auditor as needed |

---

## Manual test scripts (minimum)

```text
Keyboard only (all critical flows)
  → Tab order logical; no traps; Esc closes overlays
  → Focus visible on all interactive UDS controls
  → Menus/dialogs per WAI-ARIA practices (Radix facade)

Screen reader (NVDA or VoiceOver)
  → Page title + h1; landmark navigation
  → Form: label, error announcement, required
  → Status: not color-only (icon + text)
  → Modal: focus move + restore
  → Live regions if toasts/alerts

Visual
  → 200% zoom usable
  → Contrast AA on text/semantic pairs
  → Reduced motion: no essential info only in motion
```

---

## Decision tree

```text
React component authoring?
  → eslint-plugin-jsx-a11y ON
  → axe-core in unit/component tests for facade + complex widgets

Daily UI bugfix?
  → axe DevTools in browser
  → WAVE if teaching or second opinion

CI for app routes?
  → axe-core in e2e OR Pa11y on staging URLs
  → Lighthouse a11y as smoke only

Design / Figma tokens?
  → Stark or contrast checkers
  → Ship via UDS tokens (see top-color-tools)

Release candidate?
  → Keyboard full pass
  → NVDA (Windows) and/or VoiceOver (Apple)
  → JAWS if enterprise user base demands

“Lighthouse 100, ship it”?
  → No — incomplete coverage
  → Add axe + manual AT

Tempted to disable jsx-a11y “temporarily”?
  → No — fix names/roles or wrap in facade correctly
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | eslint-plugin-jsx-a11y + axe-core tests + axe DevTools; NVDA/VoiceOver release gates; WCAG 2.2 AA |
| **Domain** | A11y |
| **Why** | Automates what machines can; forces real AT for the rest; matches UDS component-owned a11y |
| **Rejected** | Lighthouse-only compliance — false confidence |
| **Debt risk** | Low — invest in shared test helpers; High if skipped until audit week |
| **Source** | docs/research/top-a11y-tools-2026.md |
```

---

## Mapping tools → WCAG 2.2 themes

| WCAG theme | Primary tools |
|------------|---------------|
| **Perceivable** (contrast, text alternatives) | WebAIM/Stark, WAVE, axe |
| **Operable** (keyboard, focus, targets) | Manual keyboard, Accessibility Insights, axe |
| **Understandable** (labels, errors, consistent nav) | jsx-a11y, axe, SR testing |
| **Robust** (name/role/value, valid ARIA) | axe-core, jsx-a11y, SR |
| **2.2 additions** (focus not obscured, dragging alternatives, target size) | Manual + Insights Assessment |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Own a11y in `@uds/react` / `.uds-*` | Re-audit every feature for the same dialog bug |
| axe-core in CI for components | Rely on Lighthouse score alone |
| Keyboard + one SR before release | “We’ll test a11y next sprint” forever |
| Keep jsx-a11y errors red | Blanket eslint-disable |
| Document AT + browser used | Assume VO ≡ NVDA ≡ JAWS |
| Status: icon + label + color | Color-only validation |
| Honor reduced motion | Animate validation/safety states |
| Fix tokens for systemic contrast | Patch single screens with one-off hex |

---

## UDS-specific failure patterns to hunt

| Failure | Where it shows up | Fix owner |
|---------|-------------------|-----------|
| Missing button accessible name | Icon-only controls | Facade `aria-label` / `VisuallyHidden` |
| Dialog focus leak | Modals/sheets | Radix dialog via `@uds/react` only |
| Contrast on muted text | Tokens | Semantic pair + WebAIM |
| Toast not announced | Live regions | Alert/toast primitive |
| Status by color | Forms/tables | Icon + text pattern |
| Motion-only feedback | Micro-interactions | Persist state textually |

---

## References

- W3C WCAG 2.2  
- Deque axe DevTools + axe-core  
- WebAIM WAVE  
- Chrome Lighthouse documentation  
- NV Access (NVDA) · Apple VoiceOver guides · Freedom Scientific JAWS  
- Microsoft Accessibility Insights  
- Pa11y · eslint-plugin-jsx-a11y  
- Stark · Storybook addon-a11y  
- UDS: `docs/design/wcag-checklist.md`, `agents/decisions/a11y.md`  

**Last research pass:** 2026-07-17
