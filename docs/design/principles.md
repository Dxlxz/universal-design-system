# UDS design principles

**Purpose:** Evaluative lens for every UI decision (inspired by [USWDS design principles](https://designsystem.digital.gov/design-principles/), adapted for product teams).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Pressed:** [**Consistency**](./consistency.md) · [**Reusability**](./reusability.md).  
**Evidence:** laws/heuristics/WCAG/books — [`../research/top-frontend-laws-rules-books-2026.md`](../research/top-frontend-laws-rules-books-2026.md).  
**Optimal** = right-sized (not underbuilt, not over-engineered unless forced or asked).

Use these to **decide**, not decorate. If a proposal fails a principle, reject or redesign.

---

## P0a — Consistent by default

| Ask | Pass looks like |
|-----|-----------------|
| Same tokens / facade / status as rest of product? | Yes |
| Second kit or second error shape? | Fail — debt |
| Same naming dialect for the layer? | Yes |

**Do:** one system of records. **Don’t:** “just this screen.”  
**Deep:** [`consistency.md`](./consistency.md) · Nielsen #4.

---

## P0b — Reuse before invent

| Ask | Pass looks like |
|-----|-----------------|
| Does `@uds/*` / inventory already cover this? | Use or compose it |
| Is this generic chrome or product domain? | Generic → system; domain → app OK |
| Will the next app/agent re-copy this? | Fail — promote or use package |
| Dual kit / forked ui folder? | Fail — hidden debt |

**Do:** facade, tokens, shared contracts, promote at 2+ uses.  
**Don’t:** one-off Button, copy-paste kits, abstract platforms for one screen.  
**Deep:** [`reusability.md`](./reusability.md).

---

## P1 — Start with real tasks

| Ask | Pass looks like |
|-----|-----------------|
| What job is the user doing? | Named task + success criterion |
| Did we invent chrome without a task? | Fail |
| Is this progressive disclosure or clutter? | 1 primary action |

**Do:** wireframe → tokens → components.  
**Don’t:** start from a trendy dashboard template.

---

## P2 — Earn trust

| Ask | Pass looks like |
|-----|-----------------|
| Is status honest and instant when safety-related? | No fake delay animations |
| Is copy plain and specific? | What / why / next |
| Can the user reverse mistakes? | Cancel, Esc, undo where possible |

**Do:** borders, restraint, status badges.  
**Don’t:** hype gradients, emoji verdicts, silent failures.

---

## P3 — Accessibility is default

| Ask | Pass looks like |
|-----|-----------------|
| Keyboard-only path? | Yes |
| Focus visible? | `--focus-ring` |
| Status without color alone? | Icon + label |
| Reduced motion? | Honored |

Target: **WCAG 2.2 AA**. Fix in the system component so all apps inherit.

---

## P4 — Continuity over novelty

| Ask | Pass looks like |
|-----|-----------------|
| Same tokens across apps? | Yes |
| Same facade import path? | `@uds/react` / `.uds-*` |
| New radius “just this once”? | Fail — extend tokens or use persona |
| Reuse path clear for next consumer? | Package/module — not tribal copy |

Consistency ≠ identical marketing and app chrome. Shared **foundations**; persona for marketing if needed.  
Reuse without consistency is drift — see [`reusability.md`](./reusability.md).

---

## P5 — Clarity over cleverness

| Ask | Pass looks like |
|-----|-----------------|
| Can a new teammate understand the control? | Labels, not icon-only mystery meat |
| Is copy scannable? | Verb + object |
| Hidden debt? | No dual kits / dual token graphs |

---

## P6 — Feedback is continuous

| Ask | Pass looks like |
|-----|-----------------|
| Loading / empty / error present? | All three for async |
| Metrics/copy improvable without rewrite? | Tokens + message keys |

---

## Principle → decision domain

| Principle | Open |
|-----------|------|
| P1 Tasks | `agents/decisions/ux.md` |
| P2 Trust | `taste-and-feel.md`, `content.md` |
| P3 A11y | `a11y.md`, `docs/design/wcag-checklist.md` |
| P4 Continuity | `ui.md`, `dx.md` |
| P5 Clarity | `hci.md`, `content.md` |
| P6 Feedback | `ux.md`, Nielsen map |

---

## Scoring a proposal (30 seconds)

| Score | Meaning |
|-------|---------|
| 2 | Strengthens principle |
| 1 | Neutral |
| 0 | Weakens principle |

**Reject** if any principle scores **0** without an explicit, time-boxed exception in the Decision block.
