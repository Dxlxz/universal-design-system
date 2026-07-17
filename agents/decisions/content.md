# Content & copy — decision maker

**Domain:** Words, tone, empty/error strings, i18n impact on UI.  
**Motto:** *Simple. Optimal. No hidden debt.*  
Unclear copy creates support tickets no component can fix.

---

## Tone

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Plain language, direct** ⭐ | Fast comprehension | Less “brand voice” | Adult | Low | Product UI default |
| Marketing voice in app | Brand | Slows tasks | Salesy | Med | Landing only |
| Jargon-heavy | Precise for experts | Excludes | Insider | Med | Expert tools + glossary |
| Cute / meme | Fun | Trust loss | Immature | High | Never in safety/status |

---

## Error messages

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **What + why + one next action** ⭐ | Actionable | Slightly longer | Low | Always |
| “Something went wrong” | Easy | Useless | High | Never |
| Raw exception to UI | Debug | Scary / leaky | High | Dev-only overlays |

**Template:** `{what failed}. {why in plain words}. {Do X.}`

---

## Empty states

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Explain + single CTA** ⭐ | Teaches product | — | Low | Always |
| Illustration-only | Pretty | No action | Med | Optional art + still need CTA |
| Blank | — | Dead end | High | Never |

---

## Buttons & labels

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Verb + object** (“Save settings”) ⭐ | Clear | Longer | Low | Default |
| Vague (“OK”, “Submit”) | Short | Ambiguous | Med | Avoid |
| Clever puns | Brand | Confuses | Med | Marketing only |

---

## i18n

| Option | Pros | Cons | Debt | Choose when |
|--------|------|------|------|-------------|
| **Keys in message files from day one** ⭐ | No string scrape later | Discipline | Low | Multi-locale or likely |
| **next-intl** (Next App Router) ⭐ | RSC, small, routing | Next-only | Low | UDS Stack B |
| **react-i18next** ⭐ | Universal, plugins, RN | Heavier | Low–Med | Vite / multi-platform |
| **Lingui / react-intl** | ICU, extract / standards | Setup / verbosity | Low | ICU-first or lean compile |
| Hardcoded English | Fast | Rewrite tax | High | True single-locale throwaway |
| Layout fixed widths | Neat EN | Breaks DE/MS | High | Use flex; allow 30–40% growth |

**Research:** [`docs/research/top-i18n-libraries-2026.md`](../../docs/research/top-i18n-libraries-2026.md)

---

## Content decision tree

```text
Writing UI text?
  → Plain, specific, next action
Error?
  → what + why + do X
Empty?
  → explain + one CTA
Locale possible?
  → message keys, flexible layout
```
