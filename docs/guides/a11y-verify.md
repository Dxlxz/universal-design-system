# Accessibility verification walkthrough

**Purpose:** Verify UDS UI to **WCAG 2.2 AA** — keyboard, focus rings, axe, contrast, reduced motion — using the product PR checklist and real tools (not Lighthouse-only comfort).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Companions:**

- Checklist: [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)
- WCAG matrix: [`docs/design/wcag-checklist.md`](../design/wcag-checklist.md)
- Decisions: [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) · [`agents/decisions/hci.md`](../../agents/decisions/hci.md)
- Research: [`docs/research/top-a11y-tools-2026.md`](../research/top-a11y-tools-2026.md)
- Related guides: [`forms-rhf-zod.md`](./forms-rhf-zod.md) · [`async-states-empty-error.md`](./async-states-empty-error.md) · [`data-tables.md`](./data-tables.md) · [`storybook-uds.md`](./storybook-uds.md)

**Truth:** Automated tools catch roughly **~30–40%** of issues. Keyboard + screen reader passes are **required**.

---

## 0. Target & ownership

| Layer | Responsibility |
|-------|----------------|
| Tokens | Contrast pairs, focus ring, motion |
| `@uds/react` | Name/role/value, keyboard for primitives, focus rings |
| App screens | Focus order, landmarks, live regions, empty/error copy, page titles |

**Target:** WCAG **2.2 Level AA** for system components; same bar recommended for consumer apps.

---

## 1. PR checklist walkthrough (`agents/PR-CHECKLIST-UI.md`)

Run this **before** every UI PR. Expand each item into a 30–60s check:

### Imports & tokens

| Checklist item | How to verify |
|----------------|---------------|
| Imports from `@uds/react` or `.uds-*` only | Grep PR for `@radix-ui/`, `@mui/`, `antd`, `@chakra` in **features** — should be zero |
| No hardcoded hex/OKLCH in components | Grep for `#`, `oklch(`, `rgb(` in feature UI |
| Radius from tokens (2/6/8) | No `rounded-2xl` / magic `rounded-[Npx]` unless concentric math documented |
| Form fields use `bg-card` | Inputs sit on elevated surface, not canvas wash |

### States & status

| Checklist item | How to verify |
|----------------|---------------|
| Empty + loading + error present | Exercise async path; see [`async-states-empty-error.md`](./async-states-empty-error.md) |
| Status = icon + label + color | Remove color in DevTools — meaning still clear from text/icon |
| No emoji status | No 🚫✅ as sole status |
| No purple/pink chrome gradients | Visual scan heroes/chrome |

### Operable & motion

| Checklist item | How to verify |
|----------------|---------------|
| Focus visible; keyboard usable | §2 below |
| `prefers-reduced-motion` not broken | §5 below |
| Dark mode spot-checked | Toggle `.dark` / ThemeProvider; contrast on Alert/Badge/forms |
| No Inter-only brand face | Product uses `--font-sans` tokens, not “Inter = identity” |

**Ship rule:** Happy path only (no empty/loading/error) is a **reject**.

---

## 2. Keyboard pass (manual, mandatory)

### Environment

- Browser: Chromium or Firefox for daily; Safari for VoiceOver fidelity later.
- Start from address bar; use **Tab / Shift+Tab / Enter / Space / Esc / Arrows**.

### Script (every interactive screen)

1. **Tab order** matches visual reading order (no surprise jumps into footer mid-form).
2. **All actions** reachable without mouse (buttons, links, tabs, menus, sort headers).
3. **Focus visible** on every stop — UDS uses `focus-visible:ring-2 focus-visible:ring-ring`.
4. **Dialog / Sheet:**
   - Opens → focus moves inside
   - Tab cycles trap
   - Esc closes
   - Focus restores to trigger
5. **Select / Menu / Dropdown:** arrows + typeahead where Radix provides; Esc closes.
6. **No keyboard trap** outside intentional modal.
7. **Skip junk:** decorative icons are `aria-hidden` and not in tab order.

### Forms focus (§ forms)

- Labels activate controls (`htmlFor` / `id`).
- Submit with errors → first invalid field receives focus (RHF default).
- Errors are text, not color-only ([`forms-rhf-zod.md`](./forms-rhf-zod.md)).

### Tables focus (§ tables)

- Sort controls are real buttons with `aria-sort`.
- Row checkboxes are labelled.
- See [`data-tables.md`](./data-tables.md).

**Fail examples:** `outline-none` with no ring; modal that never Esc; custom div onClick without `role="button"` + key handlers.

---

## 3. Focus ring contract

UDS components bake:

```text
focus-visible:outline-none
focus-visible:ring-2
focus-visible:ring-ring
focus-visible:ring-offset-1
focus-visible:ring-offset-background
```

### Verify

1. Tab to Button, Input, Checkbox, Select trigger, Dialog close.
2. Ring contrasts on **both** light and dark canvas.
3. Sticky headers / sidebars do not fully obscure focused items (WCAG 2.4.11 related).

### App-level footguns

| Footgun | Fix |
|---------|-----|
| Global `* { outline: none }` | Remove; rely on component rings |
| `overflow: hidden` clipping rings | Padding/offset; ring-offset tokens |
| Click-only handlers on `<div>` | Use `Button` or proper role + keyboard |

---

## 4. Automated axe pass

### Author-time: Storybook a11y addon

```bash
pnpm run dev:storybook
```

1. Open the story for your component/screen composition.
2. **Accessibility** panel → fix serious/critical.
3. Interact (open dialog, set invalid input) and re-scan.

Details: [`storybook-uds.md`](./storybook-uds.md).

### Browser: axe DevTools ⭐

1. Install [axe DevTools](https://www.deque.com/axe/devtools/).
2. Load playground or app route (`pnpm run dev:vite` / `dev:next`).
3. Scan full page + relevant modals (scan when open).
4. Fix issues in **facade or tokens** when systemic; feature only when local.

### Unit / component: axe-core (recommended pattern)

```bash
pnpm add -D vitest-axe axe-core
# or @axe-core/react depending on stack
```

```tsx
// example — adapt to packages/react or app tests
import { render } from "@testing-library/react";
import { axe } from "vitest-axe";
import { Button } from "@uds/react";

it("Button has no serious axe violations", async () => {
  const { container } = render(<Button>Save</Button>);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### CI companions

| Tool | Role |
|------|------|
| `eslint-plugin-jsx-a11y` | Author-time (prefer via `@uds/eslint-config` path) |
| axe-core in Vitest/Playwright | Regression gate |
| Pa11y / Lighthouse CI | Smoke only — **not** sole AA proof |
| WAVE | Second opinion / teaching |

**Do not claim “AA certified via Lighthouse.”**

---

## 5. Contrast check

### What to check

| Pair | Where |
|------|-------|
| Text / background | Body, cards, muted helpers |
| Primary button label | `primary` / `primary-foreground` |
| Destructive | Danger buttons + alert text |
| Borders on inputs | Non-text contrast for UI components (1.4.11) |
| Focus ring | Visible against canvas **and** card |
| Status badges | Text on tinted backgrounds |

### How

1. **Theme both modes** — light and `.dark`.
2. Browser picker / Stark / CCA for borderline greys.
3. Prefer fixing **tokens** (`packages/tokens`) over one-off feature hex.
4. Never solve contrast by hardcoding a random darker hex in a screen.

Status still needs **icon + label** even when contrast passes.

---

## 6. Reduced motion

### Expectation

| Motion | Budget |
|--------|--------|
| Safety / validation feedback | **0ms** |
| Chrome (hover, button color) | ≤150ms |
| Popover | ~200ms |
| Overlay | ~300ms |

### Verify

1. OS setting: **Windows** Settings → Accessibility → Visual effects → Animation effects off; or browser emulators.
2. DevTools → Rendering → **Emulate CSS media feature `prefers-reduced-motion: reduce`**.
3. Confirm:
   - No essential info only in animation
   - Skeleton does not thrash (static or subdued)
   - Dialog/popover still usable without motion
   - No vestibular abuse (large parallax, looping bounce)

CSS foundation in `@uds/css` should gate transitions; don’t reintroduce unguarded `animate-bounce` in features.

---

## 7. Screen reader spot-check (minimum)

Automated tools miss naming bugs. Minimum:

| Platform | SR | Browser tip |
|----------|-----|-------------|
| Windows | **NVDA** ⭐ free | Firefox or Chrome |
| macOS | **VoiceOver** ⭐ | Safari preferred for web |

### Flows to script

1. Landmarks / headings on the screen
2. Form: label → input → error announcement
3. Dialog: title read; focus trap; close
4. Status Alert danger (`role="alert"`) vs neutral status
5. Empty state not announced as an error
6. Table: caption, sort button, checkbox names

Document browser + SR in the PR if you found issues.

---

## 8. Live regions & async status

| Case | Pattern |
|------|---------|
| Page load skeleton | Named region + `sr-only` “Loading…”; bones `aria-hidden` |
| Background refetch | Polite, low-noise |
| Hard error | `Alert variant="danger"` → `role="alert"` |
| Soft status | `role="status"` / polite |
| Toast spam | Don’t assertive-announce every keystroke |

See [`async-states-empty-error.md`](./async-states-empty-error.md).

---

## 9. Component bake-in matrix (regression targets)

From [`wcag-checklist.md`](../design/wcag-checklist.md):

| Component | Must still pass after changes |
|-----------|-------------------------------|
| Button | Focus, disabled, `aria-busy` when pending |
| Input / Textarea | Label hook, `aria-invalid`, error id |
| Checkbox / Switch / Radio | Keyboard + state |
| Dialog / Sheet | Trap, Esc, restore, title |
| Menu / Select | Arrows, expanded state |
| Tooltip | Hover **and** focus; dismissible |
| Badge / Alert | Icon + text |

When changing a facade component, re-run Storybook a11y + keyboard on these.

---

## 10. End-to-end verification recipe (copy into PR)

```text
A11y verification (UDS)
- [ ] PR-CHECKLIST-UI.md all items
- [ ] Keyboard: tab order, dialogs, menus, forms
- [ ] Focus rings visible light + dark
- [ ] axe DevTools or Storybook a11y: 0 serious/critical
- [ ] Contrast spot-check status + primary + muted
- [ ] prefers-reduced-motion: reduce emulated
- [ ] Empty / loading / error not color-only; recovery present
- [ ] (If interactive release) NVDA or VoiceOver smoke on primary flow
Tools: ________________  Browser: ________________
```

### Local commands (monorepo)

```bash
pnpm run verify
pnpm run dev:storybook    # a11y addon
pnpm run dev:vite         # or dev:next — full routes
pnpm --filter @uds/react test
```

---

## 11. Severity triage

| Severity | Action |
|----------|--------|
| Critical / serious axe or keyboard trap | **Block merge** |
| Moderate contrast / naming | Fix in PR or immediate follow-up with issue |
| Minor / best practice | Track; don’t pretend complete |
| False positive | Document why; don’t blanket-disable rules |

---

## 12. Anti-patterns

| Don’t | Do |
|-------|-----|
| Lighthouse 100 as sole gate | axe + keyboard + SR sample |
| Disable a11y rules to go green | Fix component/tokens |
| Color-only errors/status | Text + icon + color |
| `outline-none` globally | Component `focus-visible` rings |
| Assertive live region on every fetch | Polite / targeted alerts |
| “We’ll a11y later” | Bake into facade + checklist |

---

## 13. Decision block

```text
Decision: WCAG 2.2 AA · axe-core ecosystem + Storybook a11y · mandatory keyboard · SR smoke · PR-CHECKLIST-UI
Default from: agents/decisions/a11y.md · top-a11y-tools-2026.md · wcag-checklist.md
Why: Automation is partial; bake a11y into @uds/react; verify on every UI PR
Not chosen: Lighthouse-only, emoji status, color-only meaning
Debt: High if checklist is optional
```

---

## See also

- [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)  
- [`docs/design/wcag-checklist.md`](../design/wcag-checklist.md)  
- [`docs/research/top-a11y-tools-2026.md`](../research/top-a11y-tools-2026.md)  
- [`storybook-uds.md`](./storybook-uds.md)  
- [`forms-rhf-zod.md`](./forms-rhf-zod.md)  
- [`data-tables.md`](./data-tables.md)  
