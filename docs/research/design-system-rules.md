# Design system rules (research-distilled)

**Status:** Rules agents and humans must follow.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Evidence:** See [`references.md`](./references.md).  
**Conflict:** Visual literals → `design-system.md` / tokens; pick-among-options → `agents/decisions/*`.  
**Naming · SemVer · docs:** [`top-naming-standardization-versioning-docs-2026.md`](./top-naming-standardization-versioning-docs-2026.md) · [`../governance/versioning.md`](../governance/versioning.md).

---

## R0 — What a design system is (and is not)

| Is | Is not |
|----|--------|
| Principles + tokens + components + patterns + code + a11y + governance | A dump of Figma frames |
| Shared language that reduces redundancy (NN/g) | A second brand kit per team |
| Operating system for shipping UI (2026 framing) | Optional “when we have time” |

**Rule R0.1:** Every UDS change must name which layer it touches: **principle · token · component · pattern · docs · governance**.

---

## R1 — Principles before pixels

From USWDS-style evaluative principles (adapted for UDS, not government-only):

| # | Principle | UDS rule |
|---|-----------|----------|
| 1 | **Real user needs** | Wireframe/task first; no component tourism |
| 2 | **Earn trust** | Plain language; reliable status; no decorative safety animation |
| 3 | **Embrace accessibility** | WCAG 2.2 AA at source (components), not retrofit |
| 4 | **Promote continuity** | Same tokens/facade across apps; no dual kits |
| 5 | **Listen** | Empty/error telemetry-friendly copy; fix system bugs once |

**Rule R1.1:** If a visual choice conflicts with trust or a11y → visual loses.

---

## R2 — Token rules (three layers)

Industry default (Carbon / Atlassian / 2026 methodology): **primitive → semantic → component**. Each layer only references the layer below.

| Layer | May reference | Product UI may use? | Who edits |
|-------|---------------|---------------------|-----------|
| **Primitive** | raw values only | No (theme authors only) | System |
| **Semantic** | primitives | **Yes** | System + theme |
| **Component** | semantics | Yes (optional) | Component owners |

**Rules:**

| ID | Rule |
|----|------|
| R2.1 | No hard-coded hex/OKLCH in feature components |
| R2.2 | Themes override **brand surface** only — never status |
| R2.3 | Dark mode rebinds **semantics**, not new component trees |
| R2.4 | Prefer OKLCH for web runtime (UDS lock) |
| R2.5 | Hand CSS SSOT for 0.1; DTCG JSON dual-write later (DTCG 2025.10) |
| R2.6 | Alias chain only downward (no circular vars) |

---

## R3 — Component rules

From NN/g + enterprise docs practice:

Every **stable** component must document:

| Slot | Required |
|------|----------|
| Purpose (what) | Yes |
| When to use / when not | Yes |
| Variants & sizes | Yes |
| States (default, hover, focus, active, disabled, loading, error, empty if applicable) | Yes |
| A11y (keyboard, name/role/value, contrast notes) | Yes |
| Do / Don’t | Yes |
| Token references | Yes |
| Code example | Yes |

**Rules:**

| ID | Rule |
|----|------|
| R3.1 | Screens import **facade only** (`@uds/react` or `.uds-*`) |
| R3.2 | Status never color-only — icon + label + color |
| R3.3 | Form control fill = elevated surface (`card`), not canvas |
| R3.4 | One primary action emphasis per view |
| R3.5 | Component **status** labels: experimental \| stable \| deprecated (Pajamas-style) |
| R3.6 | Prefer composition over mega-props |

---

## R4 — State completeness (UX + quality)

Industry signal: AI/slop UIs omit empty/error; real usage needs off-path states.

| State | Required for async/list/table surfaces |
|-------|----------------------------------------|
| Loading | Skeleton preferred |
| Empty | Message + one CTA |
| Error | What + why + next action |
| Success | Inline or toast (non-blocking) |

**Rule R4.1:** PRs missing trio for async surfaces fail review.

---

## R5 — Accessibility floor (WCAG 2.2 AA)

| Topic | UDS rule | WCAG notes |
|-------|----------|------------|
| Level | **2.2 AA** default | Legal/common bar; 2.2 adds focus/target criteria |
| Text contrast | ≥ 4.5:1 normal text | 1.4.3 |
| UI component contrast | ≥ 3:1 non-text | 1.4.11 |
| Focus visible | `--focus-ring`; never remove without replacement | 2.4.7 / 2.4.11–13 family |
| Target size | Controls **32/40/48**; touch **≥44** where field | 2.5.8 min 24×24; Apple/Material recommend larger |
| Dragging | Provide non-drag alternative | 2.5.7 |
| Motion | Honor `prefers-reduced-motion` | 2.3.3 related |
| Name/role/value | Native + Radix facade | 4.1.2 |

**Rule R5.1:** Fix a11y in the **shared component** — compounds to all screens.

---

## R6 — Usability heuristics (Nielsen → UDS)

| # | Heuristic | UDS implementation rule |
|---|-----------|-------------------------|
| 1 | Visibility of status | Skeleton/toast/badge; never silent fail |
| 2 | Match real world | Plain language; domain words only when needed |
| 3 | User control & freedom | Esc/cancel; undo where possible; no trap modes |
| 4 | Consistency & standards | Tokens + facade; no ad-hoc radii |
| 5 | Error prevention | Disable invalid continue; confirm destructive |
| 6 | Recognition over recall | Labels visible; not icon-only nav without names |
| 7 | Flexibility & efficiency | ⌘K optional add-on; defaults for novices |
| 8 | Aesthetic & minimalist | Borders first; no decorative chrome noise |
| 9 | Error recovery | Actionable errors (what/why/next) |
| 10 | Help & documentation | Empty states teach; Storybook + AGENTS |

---

## R7 — Motion rules

| Tier | Duration | Allowed for |
|------|----------|-------------|
| 0 | 0ms | Safety, validation, blocking counts |
| 1 | ≤150ms | Hover, selection, chrome |
| 2 | ~200ms | Popover/menu |
| 3 | ~300ms | Dialog/sheet |
| 4 | 400–800ms | Map camera only |

**Rule R7.1:** Never animate truth (status flips) for “polish.”

---

## R8 — Documentation rules

| Depth | Include |
|-------|---------|
| Minimal | Name + screenshot |
| **UDS standard** ⭐ | Usage + variants + do/don’t + a11y + tokens + code |
| Comprehensive | + anatomy + content guidelines + migration |

**Rule R8.1:** Do/Don’t pairs are mandatory for stable components (highest leverage per research).

---

## R9 — Governance rules

From Nathan Curtis / industry models:

| Model | Use when |
|-------|----------|
| Solitary | Single product early |
| **Centralized** ⭐ | Multi-app org (typical) |
| Federated | Large multi-team with committee |

**Rules:**

| ID | Rule |
|----|------|
| R9.1 | Named owner for `@uds/*` |
| R9.2 | Contribution path published (even if “DS team only” for 0.x) |
| R9.3 | Breaking token renames = major semver |
| R9.4 | Deprecate before delete (window documented) |
| R9.5 | Changesets for publishable packages |

---

## R10 — Build vs adopt (stack)

| Strategy | UDS stance |
|----------|------------|
| Build 100% from zero | Waste for most teams |
| **Adopt primitives + own visuals** ⭐ | Radix + `@uds/react` facade |
| Fully adopt Material/Carbon look | Only if brand = that system |

**Rule R10.1:** Never run **two full UI kits** in one app.

---

## R11 — AI agent rules

| ID | Rule |
|----|------|
| R11.1 | Read `AGENTS.md` + `agents/decisions/*` before inventing UI |
| R11.2 | Emit Decision table; no equal-weight laundry lists |
| R11.3 | Prefer ⭐ defaults; state assumptions |
| R11.4 | Banned patterns file is hard fail |
| R11.5 | Simple · optimal · no hidden debt |

---

## Quick hard-fail list (review)

- [ ] Dual design systems (UDS + MUI/Ant/Chakra)  
- [ ] Hex in feature code  
- [ ] Color-only status / emoji status  
- [ ] Missing empty/loading/error  
- [ ] `outline: none` without focus ring  
- [ ] Ad-hoc radius / purple chrome gradients  
- [ ] Tailwind v3 with `@uds/react`  
- [ ] Raw Radix in feature screens  
