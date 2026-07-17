# Component rules

How every UDS component is designed, built, documented, and consumed.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Reuse:** Prefer inventory + facade; promote shared primitives — [`reusability.md`](./reusability.md).  
**Compose first** before adding a new component.

---

## Anatomy of a stable component

| Part | Required | Notes |
|------|----------|-------|
| Name | Yes | Stable public name |
| Purpose | Yes | One sentence |
| When to use | Yes | Tasks / contexts |
| When **not** to use | Yes | Point to alternative |
| Variants | Yes | e.g. primary / outline |
| Sizes | If applicable | sm / md / lg |
| States | Yes | See matrix below |
| Do / Don’t | Yes | At least 2 pairs |
| A11y | Yes | Keyboard, SR, contrast |
| Tokens used | Yes | Semantic names |
| Code sample | Yes | Minimal, copy-paste |
| Status | Yes | experimental \| stable \| deprecated |

---

## State matrix (minimum)

| State | Interactive controls | Overlays | Data views |
|-------|---------------------|----------|------------|
| Default | ✅ | ✅ | ✅ |
| Hover | ✅ (pointer) | — | rows optional |
| Focus-visible | ✅ | ✅ | ✅ |
| Active / pressed | ✅ | — | — |
| Disabled | ✅ | — | — |
| Loading / pending | buttons, submits | — | ✅ skeleton |
| Invalid / error | inputs | — | ✅ error region |
| Empty | — | — | ✅ required |

---

## Do / Don’t examples (system-wide)

| Do | Don’t |
|----|-------|
| Import from `@uds/react` | Import `@radix-ui/*` in features |
| `variant="primary"` for main CTA | Multiple primaries in one view |
| `bg-card` on inputs | `bg-background` on inputs (washes out) |
| StatusBadge-style icon+label | Color-only or emoji status |
| Radius tokens 2/6/8 | `rounded-2xl` / magic pixels |
| Skeleton shaped like content | Centered spinner for whole app shell |
| Error: what + why + next | “Something went wrong” |

---

## API rules (`@uds/react`)

| Rule | Detail |
|------|--------|
| DOM-first props | `onClick`, `disabled`, `className` |
| Variants | Explicit enums; default **primary** for Button |
| Composition | Prefer `Dialog` parts over 20 props |
| `asChild` | Allowed for link-as-button via Slot |
| Icons | `icon?: ReactNode` — no mandatory icon peer (0.1) |
| No kit dialect | No `onPress` / `isDisabled` on default entry |

---

## CSS kit rules (`.uds-*`)

| Rule | Detail |
|------|--------|
| BEM-like modifiers | `.uds-btn--primary`, `--sm` |
| States | `:disabled`, `:focus-visible`, `[aria-invalid]` |
| Parity | Visual parity with React for kit subset |
| Scope | btn, input, textarea, card, badge, alert (0.1) |

---

## Pattern vs component

| Use a **component** when | Use a **pattern** when |
|--------------------------|------------------------|
| Single reusable control/surface | Multi-component flow (wizard, empty list) |
| Needs strict a11y API | Documented composition of components |

Patterns live in `agents/SCREEN-RECIPES.md` + future `docs/patterns/`.

---

## Deprecation

1. Mark `deprecated` in inventory + Storybook  
2. Document replacement  
3. Keep ≥1 minor of warnings  
4. Remove in next major  

---

## PR gate (components)

- [ ] Inventory updated  
- [ ] Story or playground sample  
- [ ] States covered  
- [ ] A11y notes  
- [ ] No new banned patterns  
- [ ] Tokens only (no hex)  
