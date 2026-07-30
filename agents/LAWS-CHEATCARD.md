# Frontend laws cheat card (agents — one screen)

**Motto:** *Simple. Optimal. No hidden debt.*  
**Use:** Every UI screen / PR. Full catalog + books/legal: [`docs/research/top-frontend-laws-rules-books-2026.md`](../docs/research/top-frontend-laws-rules-books-2026.md).  
**Decisions:** [`decisions/hci.md`](./decisions/hci.md) · [`decisions/a11y.md`](./decisions/a11y.md) · [`decisions/CHEATSHEET.md`](./decisions/CHEATSHEET.md)

---

## The five you must apply

| Law / standard | Plain | UDS do | UDS never |
|----------------|-------|--------|-----------|
| **Fitts’s Law** | Bigger/closer = easier to hit | Controls **32/40/48**; touch **≥44**; full-width mobile primary; focus ring | Tiny icon-only critical actions; 12px hit targets |
| **Hick’s Law** | More choices = slower decisions | **One** primary CTA; progressive disclosure; CHEATSHEET ⭐ | 5 equal primaries; option spam to users/agents |
| **Jakob’s Law** | Users expect familiar patterns | Facade patterns; plain labels; standard forms | Invented chrome “for brand”; second UI kit |
| **Nielsen heuristics** | 10 usability rules of thumb | Status visible; cancel/Esc; consistency; prevent + recover errors | Silent fail; color-only status; trap modes |
| **WCAG 2.2 AA** | Accessibility technical floor | Labels, keyboard, contrast, focus, name/role; icon+label status | Color-only meaning; keyboard traps; missing alt/name |

**Ship gate (production flow):** no fail on Fitts targets · Hick one-primary · Jakob facade · Nielsen **1, 3, 4, 5, 9** · WCAG AA intent.

---

## Fitts’s — targets

```text
Desktop control height  →  40 default (32 compact / 48 large OK)
Touch critical control →  ≥44×44 CSS px
Primary mobile CTA     →  full-width or large thumb zone
Spacing between targets →  enough to avoid mis-tap
Focus                  →  visible --focus-ring always
```

| Pass | Fail |
|------|------|
| Button uses UDS size tokens | Icon 16×16 with no padding as only Delete |
| Row actions have adequate hit area | Adjacent 20px icons touching |

→ `hci.md` § Fitts · tokens control heights

---

## Hick’s — choices

```text
Per view     →  exactly ONE primary button
Other actions →  outline / ghost / menu
Long forms   →  steps or progressive disclosure
Agent stacks →  one ⭐ pick, not five equals
```

| Pass | Fail |
|------|------|
| Save primary; Cancel ghost | Save + Publish + Share all `primary` |
| Settings in one grouped card | 20 equal nav items, no hierarchy |

→ `hci.md` § Cognitive load · `ux.md` primary action

---

## Jakob’s — familiarity + consistency

```text
Chrome     →  @uds/react or .uds-* only
Patterns   →  label above field; standard dialogs; expected Esc/Cancel
Status     →  danger/warning/success/neutral/info only
Cross-app  →  same facade = same muscle memory
```

| Pass | Fail |
|------|------|
| Familiar form + facade Button | Custom “orb nav” + MUI beside UDS |
| Same empty/error patterns | Each page invents loading UX |

→ `docs/design/consistency.md` · Nielsen #4 · facade only

---

## Nielsen — production must-not-fail

| # | Heuristic | Quick check |
|---|-----------|-------------|
| **1** | Visibility of status | Loading / empty / error / badge — not silent |
| **3** | User control & freedom | Cancel, Esc, back, undo where possible |
| **4** | Consistency & standards | Tokens + facade + fixed status vocab |
| **5** | Error prevention | Disable invalid submit; confirm destructive |
| **9** | Error recovery | What + why + **next action** |

Full ten → [`docs/design/nielsen-heuristics.md`](../docs/design/nielsen-heuristics.md)

---

## WCAG 2.2 AA — minimum agent checks

| Check | Pass looks like |
|-------|-----------------|
| Name | Every control has accessible name (label / aria) |
| Keyboard | Tab order; no trap; Esc closes overlay |
| Focus | Visible focus ring on interactive |
| Status | Not color alone — **icon + label + color** |
| Contrast | Text/icons meet AA vs surface (system tokens) |
| Target | Adequate size (aligns Fitts) |
| Motion | `prefers-reduced-motion` honored; safety = 0ms |
| Images | Meaningful img has alt; decorative empty alt |

### WCAG 2.2 review add-ons (when the feature uses them)

| Feature | Pass looks like |
|---------|-----------------|
| Sticky shell / overlay | The focused control is never fully obscured |
| Character-key shortcut | Disabled, remappable, or active only while its control has focus |
| Multi-step form | Previously supplied data is reused or selectable, not needlessly re-entered |
| Live update | Exactly one appropriate `alert` or `status` announcement; no nested regions, polling spam, or auto-dismissed actionable error |
| Drag interaction | A non-drag alternative exists |

Deep → [`docs/design/wcag-checklist.md`](../docs/design/wcag-checklist.md)  
Legal map (not advice) → research Part D

---

## 30-second screen review

```text
1. One primary?                         (Hick)
2. Targets big enough + focus visible?  (Fitts + WCAG)
3. Facade only + same status vocab?     (Jakob + Nielsen #4)
4. Loading + empty + error if data?     (Nielsen #1)
5. Errors: what + why + next?           (Nielsen #9)
6. Keyboard + label + not color-only?   (WCAG)
7. Destructive: confirm + Esc?          (Nielsen #3/#5)
```

Any **no** → fix before “done.”

---

## Map to motto

| Motto | Laws support |
|-------|----------------|
| **Simple** | Hick (fewer choices); Jakob (don’t invent) |
| **Optimal** | Right-sized targets/feedback — not underbuilt a11y, not motion theater |
| **No hidden debt** | Nielsen #4 + WCAG baked in system = no dual kit / retrofit lawsuits later |

**Consistency** + **reusability** pressed principles enforce Jakob + Nielsen #4 in packages.

---

## Related

| Doc | Role |
|-----|------|
| [`decisions/hci.md`](./decisions/hci.md) | Full HCI decision tables (law-tagged) |
| [`PR-CHECKLIST-UI.md`](./PR-CHECKLIST-UI.md) | PR gate |
| [`RULES.md`](./RULES.md) | Hard rules 6–9, 25 |
| Research | [`top-frontend-laws-rules-books-2026.md`](../docs/research/top-frontend-laws-rules-books-2026.md) |
