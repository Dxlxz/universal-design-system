# Nielsen’s 10 heuristics → UDS patterns

**Source:** [NN/g — 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) (Jakob Nielsen).  
Heuristics are **rules of thumb** for evaluation and design. UDS maps each to concrete system rules.

**Broader catalog** (Fitts, Hick, Jakob’s Law, WCAG, books, legal standards):  
[`../research/top-frontend-laws-rules-books-2026.md`](../research/top-frontend-laws-rules-books-2026.md) · consistency pressed: [`consistency.md`](./consistency.md).  
**Agent one-screen:** [`../../agents/LAWS-CHEATCARD.md`](../../agents/LAWS-CHEATCARD.md) · HCI tables: [`../../agents/decisions/hci.md`](../../agents/decisions/hci.md).

---

| # | Heuristic | UDS pattern / rule | Decision doc |
|---|-----------|--------------------|--------------|
| 1 | **Visibility of system status** | Loading skeletons; badges; toasts; never silent fail; safety status instant | `ux.md`, `hci.md` |
| 2 | **Match system & real world** | Plain language; familiar icons; domain jargon only when necessary | `content.md` |
| 3 | **User control & freedom** | Cancel/Esc; back; undo; avoid forced modes; confirm destructive | `ux.md`, `hci.md` |
| 4 | **Consistency & standards** | Tokens, facade, 2/6/8 radius, same button semantics | `ui.md`, `dx.md` |
| 5 | **Error prevention** | Disable invalid primary actions; constraints before submit; confirm delete | `ux.md` |
| 6 | **Recognition rather than recall** | Visible labels; menus over memorized commands; icon+text status | `hci.md`, `ui.md` |
| 7 | **Flexibility & efficiency** | Defaults for novices; shortcuts/⌘K as progressive enhancement | `ux.md` |
| 8 | **Aesthetic & minimalist design** | Borders first; one primary CTA; no decorative chrome noise | `taste-and-feel.md` |
| 9 | **Help users recognize, diagnose, recover from errors** | What + why + next action; field-level errors | `content.md`, `ux.md` |
| 10 | **Help & documentation** | Empty states teach; Storybook; AGENTS + decision tables for builders | `dx.md` |

---

## Heuristic evaluation cheat sheet (for agents)

When reviewing a screen, score each heuristic:

| Score | Meaning |
|-------|---------|
| Pass | Pattern present and correct |
| Weak | Partial |
| Fail | Missing or inverted |

**Ship gate:** no **Fail** on 1, 3, 4, 5, 9 for production flows.

---

## Anti-patterns (heuristic violations)

| Smell | Heuristic broken |
|-------|------------------|
| Spinner with no context for 10s | 1 |
| Internal codenames in UI | 2 |
| Modal stack with no cancel | 3 |
| New button style per page | 4 |
| Easy to click destructive | 5 |
| Icon-only unlabeled toolbar | 6 |
| Power features forced on everyone | 7 |
| Purple gradient + 12 competing CTAs | 8 |
| “Error 500” only | 9 |
| No empty-state guidance | 10 |
