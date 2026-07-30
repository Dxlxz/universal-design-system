# UX — decision maker

**Domain:** User goals, flows, feedback, information structure.  
**Motto:** *Simple. Optimal. No hidden debt.*  
Pretty UI cannot fix a wrong flow.

---

## Primary pattern for a task

| Pattern | Pros | Cons | Feel | Debt | Choose when |
|---------|------|------|------|------|-------------|
| **Single page + progressive disclosure** ⭐ | Simple mental model | Long scroll if abused | Calm | Low | Most settings / forms |
| Multi-step wizard | Chunked cognitive load | Drop-off; state debt | Guided | Med | Onboarding, legal attest, long compliance |
| Modal for full task | Focus | Trap; history issues | Interruptive | Med | Short confirm / small edit |
| Full page for full task ⭐ | Shareable URL; back works | — | Honest | Low | Anything > ~1 minute |
| Bottom sheet (mobile) | Thumb reach | Desktop awkward | Mobile-native | Low | Field / phone primary |

**Rule:** Confirmations → Dialog. Primary work → page or wizard, not nested modals.

**Implementation:** For ordinary profile, notification, and workspace preference pages, use [`settings-preferences.md`](../../docs/guides/settings-preferences.md): one full page, heading-led sections, and explicit section saves. Do not substitute planned tabs for this pattern.

---

## Feedback & system status (Nielsen)

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Inline + toast for global** ⭐ | Contextual + non-blocking | Toast overuse | Low | Forms: inline; save OK: toast |
| Modal for every error | Hard to ignore | Rage clicks | High | Only blocking irreversible |
| Silent fail | — | Users lost | High | Never |

---

## Async UI states (mandatory trio)

| State | UI pick ⭐ | Avoid | Debt if missing |
|-------|-----------|-------|-----------------|
| **Loading** | Skeleton matching layout | Spinner-only full page | Med |
| **Empty** | Message + **one** next action | Blank white | High |
| **Error** | What / why / next step | “Something went wrong” | High |

**Decision:** Every list/table/query surface ships all three — not “later.”

---

## Navigation

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Sidebar + page header** ⭐ | B2B standard | Space on mobile | Work tool | Low | Multi-section apps |
| Top tabs only | Simple | Scales poorly | Light | Low | ≤5 peer sections |
| Hamburger everything | Clean chrome | Discoverability | Mobile web | Med | Small sites |
| Command palette (⌘K) | Power users | Hidden for new users | Pro | Low as **add-on** | B2B once IA exists |

**Implementation:** Apply the default through [`responsive-product-shell.md`](../../docs/guides/responsive-product-shell.md): one shared sidebar/header shell, a `Sheet` below `lg`, and bottom navigation only for its documented mobile exception.

---

## Forms

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Label above field + helper text** ⭐ | Clear; i18n | Vertical space | Low | Default |
| Placeholder-as-label | Compact | Disappears; a11y | High | Never |
| Validate on submit + field errors ⭐ | Less nagging | Late feedback | Low | Default |
| Validate every keystroke | Fast fix | Anxiety; noise | Med | Password strength only |
| Destructive without confirm | Fast | Data loss | High | Never |

---

## Defaults & choices (Hick’s law)

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Sensible default + advanced hidden** ⭐ | Faster start | Power users dig | Low | Most products |
| Show all options always | Transparent | Overload | Med | Expert-only tools |
| Empty required fields, no default | Forces intent | Friction | Low | Legal/consent critical |

---

## Onboarding

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Empty state with one CTA** ⭐ | In-product learning | — | Low | Default |
| 5-step product tour | Feels “complete” | Ignored; bitrot | High | Avoid unless research proves |
| Checklist widget | Progress | Nagging | Med | Complex setup only |

---

## UX decision tree

```text
Is the task irreversible or legal?
  → Explicit confirm (Dialog) + clear copy
Is the task long (>5 fields or multi-system)?
  → Wizard or sectioned page with save
Is data async?
  → Skeleton / Empty / Error required
Else
  → Single page form, progressive disclosure
```
