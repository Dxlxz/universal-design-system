# WCAG 2.2 AA checklist (design system)

**Target:** WCAG **2.2 Level AA** for UDS components and recommended for all consumer apps.  
**Principle:** Fix once in the system → inherit everywhere.  
**Sources:** [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Quickref](https://www.w3.org/WAI/WCAG22/quickref/).  
**Laws / ADA / EAA / books context:** [`../research/top-frontend-laws-rules-books-2026.md`](../research/top-frontend-laws-rules-books-2026.md) (not legal advice).

This is a **system builder** checklist — not a full legal audit.

---

## Perceivable

| ID | Criterion (summary) | UDS rule | Owner |
|----|---------------------|----------|-------|
| 1.1.1 | Non-text content | Icons that convey meaning need accessible names | Component |
| 1.3.1 | Info & relationships | Labels associated; headings/structure in recipes | Component + app |
| 1.4.1 | Use of color | Never color-only status | Component |
| 1.4.3 | Contrast (text) AA | Semantic pairs verified on theme change | Tokens |
| 1.4.11 | Non-text contrast | Borders/icons ≥ 3:1 when informative | Tokens + component |
| 1.4.13 | Content on hover/focus | Tooltips dismissible (Esc), hoverable, persistent while relevant | Overlay components |

---

## Operable

| ID | Criterion (summary) | UDS rule | Owner |
|----|---------------------|----------|-------|
| 2.1.1 | Keyboard | All interactive via keyboard (Radix facade) | Component |
| 2.1.2 | No keyboard trap | Esc/close on overlays; focus restore | Overlay |
| 2.1.4 | Character key shortcuts | Single-character shortcuts must be disableable, remappable, or active only while the relevant control has focus | App + component |
| 2.4.3 | Focus order | DOM order matches visual reading order | App layout |
| 2.4.7 | Focus visible | `--focus-ring`; never bare `outline: none` | Tokens + component |
| 2.4.11 | Focus not obscured (2.2) | Sticky chrome and overlays must not fully hide the focused element | App shell |
| 2.5.7 | Dragging (2.2) | Map/draw tools need non-drag alternative | App (map) |
| 2.5.8 | Target size min (2.2) | **≥24×24** absolute min; UDS controls 32/40/48; touch ≥44 | Component |

---

## Understandable

| ID | Criterion (summary) | UDS rule | Owner |
|----|---------------------|----------|-------|
| 3.2.1 | On focus | Focus doesn’t surprise-navigate | Component |
| 3.2.2 | On input | Changing a control doesn’t auto-submit without warning | Forms |
| 3.3.1 | Error identification | Describe error in text | Forms |
| 3.3.2 | Labels or instructions | Visible labels (not placeholder-only) | Forms |
| 3.3.3 | Error suggestion | Actionable next step | Content |
| 3.3.7 | Redundant entry (2.2) | Reuse or let users select data already supplied in the same process instead of asking them to re-enter it | Forms + app |
| 3.3.8 | Accessible auth (2.2) | Prefer non-puzzle auth patterns where possible | App auth |

---

## Robust

| ID | Criterion (summary) | UDS rule | Owner |
|----|---------------------|----------|-------|
| 4.1.2 | Name, role, value | Native elements + Radix; expose state | Component |
| 4.1.3 | Status messages | Use one appropriate live announcement for a dynamic update; component supplies semantics while app controls timing, copy and deduplication | Component + app |

---

## Component bake-in matrix

| Component type | Must ship with |
|----------------|----------------|
| Button | Focus ring, disabled, loading `aria-busy`, keyboard |
| Input / Textarea | Label hook, `aria-invalid`, error text id |
| Checkbox / Switch / Radio | Name/role/state, keyboard |
| Dialog / Sheet | Focus trap, Esc, restore focus, labelled title |
| Menu / Select | Arrow keys, typeahead if applicable, aria expanded |
| Tooltip | Hover **and** focus trigger; dismissible |
| Badge / Alert (status) | Icon + text; not color alone |

---

## Motion & vestibular

| Rule | Detail |
|------|--------|
| Reduced motion | Honor `prefers-reduced-motion` (CSS + JS) |
| No flashing | Avoid seizures (2.3.x) |
| Safety status | Instant (0ms) — never decorative delay |

---

## Testing minimum

| Layer | Tooling |
|-------|---------|
| Unit/component | Testing Library + axe where practical |
| Storybook | a11y addon on stories |
| E2E critical flows | Playwright + axe |
| Token changes | Manual contrast spot-check light/dark |

---

## PR checklist (a11y)

- [ ] Keyboard path verified  
- [ ] Focus visible  
- [ ] Status not color-only  
- [ ] Labels present  
- [ ] Overlay Esc + focus restore  
- [ ] Touch targets adequate for surface  
- [ ] Reduced motion not broken  
