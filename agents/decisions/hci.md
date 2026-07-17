# HCI — decision maker

**Domain:** Human–computer interaction — cognition, motor, attention, feedback timing.  
**Motto:** *Simple. Optimal. No hidden debt.*  
If HCI fails, UI polish is noise.

**Agent one-screen:** [`../LAWS-CHEATCARD.md`](../LAWS-CHEATCARD.md) (Fitts · Hick · Jakob · Nielsen · WCAG).  
**Full catalog + books/legal:** [`docs/research/top-frontend-laws-rules-books-2026.md`](../../docs/research/top-frontend-laws-rules-books-2026.md).  
**Consistency:** [`docs/design/consistency.md`](../../docs/design/consistency.md) · **Nielsen map:** [`docs/design/nielsen-heuristics.md`](../../docs/design/nielsen-heuristics.md) · **WCAG:** [`docs/design/wcag-checklist.md`](../../docs/design/wcag-checklist.md).

---

## Law index → this file

| Law / standard | Section below | UDS default |
|----------------|---------------|-------------|
| **Hick’s Law** | [Cognitive load](#cognitive-load--hicks-law) | One primary CTA ⭐ |
| **Nielsen #6** | [Recognition vs recall](#recognition-vs-recall--nielsen-6) | Visible labels + icons ⭐ |
| **Fitts’s Law** | [Targets](#fitts-law--targets) | ≥40 desktop / ≥44 touch ⭐ |
| **Doherty + motion** | [Feedback timing](#feedback-timing--doherty--motion-tiers) | Safety 0ms; tiers ≤150/200/300 |
| **Nielsen #3 / #5** | [Modes & errors](#modes--errors--nielsen-3--5) | Modeless when possible; confirm destructive |
| **Jakob + scent** | [Information scent & IA](#information-scent--ia--jakobs-law) | Plain verb+noun labels ⭐ |
| **Nielsen #1 / Peak–End** | [Interruption & attention](#interruption--attention--nielsen-1) | Toast non-blocking; never auto-dismiss errors |
| **Gestalt** | [Grouping](#gestalt--grouping-fields) | Label + field + error as one unit |
| **WCAG 2.2 AA** | [A11y cross-rules](#wcag-cross-rules-hci--a11y) | Pair with `a11y.md` |
| **Nielsen ship gate** | [Ship gate](#ship-gate) | No fail on 1, 3, 4, 5, 9 |

---

## Cognitive load — **Hick’s Law**

**Law:** Decision time rises with number and complexity of choices.  
**Also:** Von Restorff (one thing should stand out as primary).

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **One primary action per view** ⭐ | Clear goal; Hick OK | Feels sparse to stakeholders | Low | **Almost always** |
| Many equal CTAs | Flexible | Hick tax; nothing primary | Med | Expert multi-tools only + justify |
| Everything emphasized | — | Nothing emphasized | High | **Never** |

**Rule:** One `primary` button. Others `outline` / `ghost` / menu.  
**Agent parallel:** CHEATSHEET ⭐ — don’t dump five equal stack options.

**Fail smells:** Save + Publish + Delete all solid primary; 12 equal nav items with no hierarchy.

---

## Recognition vs recall — **Nielsen #6**

**Heuristic:** Prefer recognition over recall — don’t force users to memorize.

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Visible labels + icons** ⭐ | Recognition | Slightly wider chrome | Low | Nav, actions, status |
| Icon-only toolbar | Compact | Must memorize | Med | Power desktop + **tooltips + aria-label** required |
| Gesture-only | Sleek | Undiscoverable | High | **Never** as sole path |

**Also WCAG:** icon-only controls need accessible names.  
**Fail smells:** Mystery-meat icons; status as color dot only (also fails WCAG + Nielsen #1).

---

## Fitts’s Law — targets

**Law:** Time to acquire a target is a function of distance and size.  
**Also WCAG:** target size / spacing intent (2.5.8 and related — use UDS control sizes).

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **≥40px controls desktop; ≥44px touch** ⭐ | Easy hits | Less density | Low | **UDS control tokens** |
| Tiny icon hit areas | Dense | Misses; rage clicks | High | **Never** without expanding hit padding |
| Full-width mobile primary CTA ⭐ | Easy reach (thumb) | — | Low | Phone flows |

**UDS tokens:** control heights **32 / 40 / 48**; prefer 40 default.  
**Fail smells:** 16×16 icon-only Delete; tightly packed icon row with no padding.

---

## Feedback timing — **Doherty** + motion tiers

**Doherty threshold:** ~400ms — systems that respond faster feel interactive.  
**UDS motion:** 0 / ≤150 / 200 / 300 — safety and validation stay **0ms**.

| Tier | Duration | HCI role | Choose when |
|------|----------|----------|-------------|
| **Instant** ⭐ for safety | **0ms** | Trust in truth | Validation, blocking, status flips |
| Fast chrome | ≤150ms | “Alive” without wait | Hover, selection |
| Popover | ~200ms | Orient to new layer | Menus, tooltips |
| Overlay | ~300ms | Notice mode change | Dialog, sheet |
| Long motion | >400ms | Feels slow / decorative | Map camera only; **never forms** |

**Also:** `prefers-reduced-motion` (WCAG / a11y.md).  
**Fail smells:** Animated “validating…” delay; blocking spinner for local validation; fake premium wait.

See also `a11y.md` → reduced motion.

---

## Modes & errors — **Nielsen #3 + #5**

**#3 User control & freedom:** cancel, Esc, undo, avoid forced traps.  
**#5 Error prevention:** stop bad outcomes before they happen.

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Modeless when possible** ⭐ | Less trapped | — | Low | Prefer page edits |
| Modal mode | Focus | Interrupts flow | Med | Confirm / short capture only |
| Modes without indicator | — | Mode errors | High | **Never** (always show state) |

**Rules:**

| Situation | Pattern |
|-----------|---------|
| Destructive | Confirm dialog + clear consequence copy |
| Overlay open | Focus trap + **Esc** closes + restore focus |
| Invalid form | Disable primary **or** inline errors before submit |
| Error message | What + why + **next action** (Nielsen **#9**) |

**Fail smells:** No Esc on dialog; auto-dismiss error toast; delete without confirm.

---

## Information scent & IA — **Jakob’s Law**

**Law:** Users spend most time on *other* sites — prefer familiar patterns.  
**Also:** plain language (Nielsen #2 match real world).

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Plain labels (verb + noun)** ⭐ | Scent clear | Longer | Low | Nav, buttons, forms |
| Clever / branded nav words | Brand | Lost users | Med | Marketing only — not app chrome |
| Nested >2 levels deep | Scales orgs | Wayfinding tax | Med | Breadcrumbs + search required |

**UDS:** facade patterns (forms, dialogs, empty states) stay familiar — don’t invent orb-nav.  
**Fail smells:** “Activate nexus” instead of “Save changes”; dual kit unfamiliar widgets.

→ Consistency pressed: [`docs/design/consistency.md`](../../docs/design/consistency.md)

---

## Interruption & attention — **Nielsen #1** (+ Peak–End)

**#1 Visibility of system status:** keep users informed.  
**Peak–End:** endings and peaks dominate memory — errors and success matter.

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Toast non-blocking** ⭐ | Soft notice | Missed if overused | Low | Success / background complete |
| Blocking dialog | Must acknowledge | Costly | Med | Destructive / legal / irreversible |
| Auto-dismiss error <5s | Clean UI | User misses fix | High | **Never** for errors |

**Async trio (required):** loading (skeleton) + empty + error on every data surface.  
**Status:** icon + label + color (not color alone).

**Fail smells:** Silent fail; empty white page; error toast that vanishes before read.

---

## Gestalt — grouping fields

**Laws:** Proximity, similarity, common region — grouped things feel related.  
**Prägnanz:** prefer simple clear structure.

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Label + control + error as one unit** ⭐ | Clear association | Slightly more space | Low | **All forms** |
| Errors dumped at page top only | Compact | Weak field mapping | Med | Only as supplement to field errors |
| Random gaps / mixed alignment | — | Cognitive tax | High | Never |

**UDS:** form fields on **card** surface; spacing from tokens.

---

## WCAG cross-rules (HCI ∩ a11y)

HCI choices must not violate WCAG 2.2 AA intent. Details: `a11y.md` + `wcag-checklist.md`.

| HCI choice | WCAG angle |
|------------|------------|
| Fitts large targets | Target size / pointer accessibility |
| Visible labels | 1.3.1 / 4.1.2 name role value |
| Focus ring | 2.4.7 Focus Visible |
| Icon + label status | 1.4.1 Use of Color |
| Esc / keyboard | 2.1.1 Keyboard |
| Reduced motion | 2.3.3 Animation from Interactions (and related) |

**Not legal advice:** ADA/EAA may apply by product/jurisdiction — still ship AA patterns. See research Part D.

---

## Ship gate

Before claiming a screen done:

| Check | Law |
|-------|-----|
| [ ] One primary CTA | Hick |
| [ ] Targets use control sizes; focus visible | Fitts + WCAG |
| [ ] Facade only; familiar patterns | Jakob + Nielsen #4 |
| [ ] Loading + empty + error if async | Nielsen #1 |
| [ ] Destructive confirm + Esc | Nielsen #3 / #5 |
| [ ] Errors: what + why + next | Nielsen #9 |
| [ ] Status not color-only | WCAG + Nielsen |
| [ ] Keyboard path works | WCAG |

**Production flows:** no **Fail** on Nielsen **1, 3, 4, 5, 9**.

---

## HCI decision tree

```text
Is this safety / validation?
  → Instant feedback (0ms), no animation, icon+label status
  → Nielsen #1 + Doherty + WCAG color

Is this a new layer (menu/dialog)?
  → Motion tier 200/300 + focus trap + Esc
  → Nielsen #3

Is the target touch?
  → ≥44px (Fitts + WCAG)

Can the user undo?
  → Prefer soft path; else hard confirm with clear copy
  → Nielsen #3 / #5

Many actions on one view?
  → One primary; rest secondary (Hick)
  → Menu for overflow

Building chrome?
  → @uds/react / .uds-* only (Jakob + consistency)
```

---

## Decision block (example)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | One primary Save; Cancel ghost; control height md (40); field-level errors |
| **Domain** | HCI |
| **Why** | Hick one primary; Fitts targets; Nielsen #9 recovery |
| **Rejected** | Three primaries + icon-only delete — Hick/Fitts fail |
| **Source table** | `agents/decisions/hci.md` § Cognitive load · Fitts |
```
