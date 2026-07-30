# Decision protocol

**Motto:** *Simple. Optimal. No hidden debt.*  
**Optimal** = **right-sized** — meet the quality floor; prefer ⭐; add complexity only with measured force **or** user request (“unless told so”). Not “best on the internet.” Not underbuilt.  
**Consistency (pressed):** One facade/status/error/naming — [`docs/design/consistency.md`](../../docs/design/consistency.md).  
**Reusability (pressed):** Prefer shared `@uds/*` / modules / contracts over one-off chrome — [`docs/design/reusability.md`](../../docs/design/reusability.md).  
**Laws/heuristics:** Fitts · Hick · Jakob · Nielsen · WCAG — card [`../LAWS-CHEATCARD.md`](../LAWS-CHEATCARD.md) · research [`docs/research/top-frontend-laws-rules-books-2026.md`](../../docs/research/top-frontend-laws-rules-books-2026.md) · tables [`hci.md`](./hci.md).

Agents must **pick**, not list five options forever. Use this protocol every time a design or stack choice appears.

---

## 1. Decision output format (required)

When choosing, write **exactly** this block (markdown):

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | <one option name> |
| **Domain** | UI \| UX \| HCI \| A11y \| DX \| Stack \| Taste \| Content |
| **Why** | <one sentence, concrete> |
| **Rejected** | <main alternative> — <why rejected in ≤8 words> |
| **Debt risk** | Low \| Med \| High — <one mitigation if not Low> |
| **Source table** | `agents/decisions/<file>.md` § <heading> |
```

If the user already locked a choice, say: `Decision: locked by user — <choice>`.

---

## 2. When to decide vs when to ask

| Situation | Action |
|-----------|--------|
| Table has a **Default** and context matches | **Decide** — do not ask |
| Two options equal and **debt differs** | Pick **lower debt** |
| Product brand/identity not specified | Use **Taste → Neutral foundation**; note that no persona is selected |
| Persona would materially change the intended product experience | **Ask user** once, with a recommended persona |
| Legal/compliance/safety ambiguity | **Ask user** once, with 2 options max |
| Table says “needs product input” | **Ask** with recommended default marked |
| User said “surprise me” / “you choose” | **Decide** with protocol block |

**Rule:** Prefer deciding with an explicit assumption over blocking on preference. A neutral foundation assumption must not silently become a product persona.

---

## 3. Scoring (how to pick “optimal” = right-sized)

Score candidates 1–5 each. **Pick highest total.** Ties → lower debt → **more reusable** → simpler → UDS default.

| Criterion | 5 means | 1 means |
|-----------|---------|---------|
| **Simplicity** | Few moving parts, obvious | Many concepts, special cases |
| **Clarity** | Users/devs understand immediately | Requires tribal knowledge |
| **Fit** | Matches product + users | Forced aesthetic/stack |
| **A11y** | WCAG path built-in | Retrofits later |
| **Reusability** | Shared facade/module/contract; next app reuses | One-off; next app will re-copy |
| **Debt** *(invert)* | Easy to change later | Hard lock-in / dual systems |
| **Perf** | Light, predictable | Heavy runtime / bundle |

**Right-sized guardrails**

| Below floor (not Optimal) | Above ceiling (not Optimal unless forced/told) |
|---------------------------|--------------------------------------------------|
| Missing empty/loading/error | Microservices day one |
| No server authz | Dual kits / dual ORMs |
| Raw hex / dual status words | Platform framework for one feature |
| Snowflake API errors | Abstract “for future apps” with zero second consumer |

**Hidden debt checklist** (if any is yes → debt ≥ Med):

- [ ] Second UI kit or dual token systems  
- [ ] CSS-in-JS *and* Tailwind as peers  
- [ ] Copy-paste components with no facade  
- [ ] Local generic Button/Empty when `@uds/*` has it  
- [ ] Unowned magic (CLI registry sprawl without versions)  
- [ ] “Temporary” hex colors in feature code  
- [ ] Animating safety/validation states  
- [ ] Missing empty/error/loading states  
- [ ] Dual naming dialects (e.g. snake + camel JSON for same API)  
- [ ] Public rename without SemVer / Changeset  
- [ ] Second status synonym or free-text error codes  
- [ ] Docs only outside git (Notion-only SSOT)  
- [ ] Premature abstraction sold as “reuse” with one consumer  

---

## 4. Decision order (run top → bottom)

```text
1. Constraints (a11y, platform, team skills, time)
2. Taste / product personality (taste-and-feel.md)
3. UX pattern (ux.md) — what the user must accomplish
4. HCI / a11y (hci.md, a11y.md) — can they do it safely?
5. UI chrome (ui.md) — how it looks in UDS tokens
6. DX (dx.md) — how we implement without debt
7. Tech stack (tech-stack.md) — only if stack not locked
```

Do **not** pick a pretty UI that fails HCI/a11y. Do **not** pick a stack that fails DX simplicity.

---

## 5. Language rules for agents

| Do | Don't |
|----|--------|
| “Use documented UDS radius tokens from the selected base/persona” | “Add a one-off `rounded-[13px]` for this screen” |
| “Pick React + TW v4 + @uds/react” | “MUI or Chakra or shadcn all work…” |
| “Status = Badge with icon+label” | “Maybe emoji for speed” |
| One recommended path | Equal-weight laundry lists |

---

## 6. Debt severity legend

| Level | Meaning | Policy |
|-------|---------|--------|
| **Low** | Local, reversible | Proceed |
| **Med** | Needs follow-up issue | Proceed + note |
| **High** | Dual systems / hard lock-in | Avoid unless user accepts |

---

## 7. Example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Neutral foundation (current base radius 2/6/8) |
| **Domain** | Taste |
| **Why** | The product brief does not establish a visual persona yet. |
| **Rejected** | Authority-modern persona — no product constraint yet |
| **Debt risk** | Low |
| **Source table** | `agents/decisions/taste-and-feel.md` § Personas |
```
