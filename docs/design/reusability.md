# Reusability (pressed principle)

**Motto (unchanged):** *Simple. Optimal. No hidden debt.*  
**This doc:** How UDS **presses reusability** without adding a fourth motto word.  
**Last updated:** 2026-07-17

**Related:** [`consistency.md`](./consistency.md) · [`principles.md`](./principles.md) · [`component-rules.md`](./component-rules.md) · [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) · [`../guides/consistency-phases-modules-playbook.md`](../guides/consistency-phases-modules-playbook.md) · [`agents/RULES.md`](../../agents/RULES.md)

---

## One-liner

**Build once in the system. Consume many times in products. One-off chrome is hidden debt.**

Reusability is **not** “copy this folder into every app.”  
It is **shared packages + shared contracts + shared patterns** that stay **consistent** enough to trust.

---

## How reusability maps to the motto

| Motto beat | Reuse implication |
|------------|-------------------|
| **Simple** | One facade, one token path, one error shape — easier to reuse |
| **Optimal** | Right-sized shared surface: enough to reuse, not a mega-kit nobody trusts |
| **No hidden debt** | Forked Button / dual kit / snowflake API = reuse theater that decays |

**Rule:** Inconsistent “reuse” (copy-paste that drifts) is **debt**, not reuse.

---

## What must be reusable (by default)

| Layer | Reuse via | Do **not** |
|-------|-----------|------------|
| **Tokens** | `@uds/tokens` / `@uds/css` | Hex in features; per-app color ramps |
| **UI chrome** | `@uds/react` or `.uds-*` | Local `MyButton` forever; raw Radix/MUI in features |
| **Patterns** | Empty / loading / error, forms, status | Happy-path-only screens |
| **Decisions** | CHEATSHEET ⭐ + Decision blocks | Re-debate stack every PR |
| **API contracts** | Stable `code`, cursor lists, Zod boundary | Per-endpoint snowflake envelopes |
| **Domain modules** | Public ports; workers import same modules | Copy business logic into each route |
| **Docs / agents** | This folder’s `AGENTS.md` + skills | Notion-only rules agents never see |
| **Packages across apps** | `workspace:*` or npm `@uds/*` | Submodule + npm dual; vendored drift |

---

## Reuse ladder (prefer higher rungs)

```text
1. Use existing @uds/* / .uds-* / inventory component
2. Compose existing pieces (no new primitive)
3. Extend facade / tokens via system PR (versioned)
4. App-local feature UI that is truly domain-specific
5. ⚠️ One-off primitive in app — justify or promote later
```

| Rung | When |
|------|------|
| **1–2** | Almost always |
| **3** | Missing real primitive; a11y + API stable enough |
| **4** | Product domain only (e.g. aviation map chrome) — not generic Button |
| **5** | Exception; ticket to promote or delete |

---

## Optimal reuse (right-sized — not under, not over)

| Too little reuse | Optimal | Over-reuse / over-abstract |
|------------------|---------|----------------------------|
| New Button every screen | `@uds/react` Button | 40 props “god component” |
| Hex + magic radius | Tokens 2/6/8 | Theme engine for one app |
| Copy API error shape | Shared `AppError` / Problem Details | Universal RPC for three routes |
| Duplicate job handlers | Shared module + worker | Premature platform framework |

**Optimal** = smallest shared surface that multiple consumers will actually use without forking.

**Unless told so / forced:** user or measured multi-app need can justify a wider abstraction — Decision block + debt note. Agents must not invent a platform on day one.

---

## Promote vs keep local

| Promote into `@uds/*` / docs when… | Keep in app when… |
|------------------------------------|-------------------|
| Used (or clearly will be) in **2+** apps/surfaces | Single product domain chrome |
| Needs a11y + stable API | Experimental spike (time-box) |
| Visual system concern (radius, status, control) | Business workflow unique to product |
| Agents keep re-implementing it | One screen, unlikely to repeat |

**Compose first** — see design-system governance. Don’t add components for tourism.

---

## Agent checklist (every UI/API PR)

- [ ] Could this use `@uds/*`, `.uds-*`, or an existing module port?  
- [ ] Am I inventing a second Button / status / error shape?  
- [ ] If new shared primitive — system PR + inventory + (later) Changeset?  
- [ ] If app-local — is it **domain** chrome, not generic UI?  
- [ ] Will the next app/agent be able to reuse this without copy-paste?  
- [ ] Dual consume mode (submodule + npm)? → reject  

---

## Anti-patterns (reuse theater)

| Smell | Prefer |
|-------|--------|
| Copy `components/ui` into every repo and diverge | Package or workspace `@uds/react` |
| “Reusable” util with 12 product branches | Domain modules + thin shared helpers |
| Abstract too early (one consumer) | Ship local → promote when second use appears |
| Share by screenshot only | Tokens + facade + contract |
| Backend returns CSS class maps “for reuse” | JSON + client UDS presentation |
| God `shared/` dumping ground | Feature/module boundaries + public ports |

---

## Decision block (example)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Extend `@uds/react` EmptyState; do not ship app-local EmptyBox |
| **Domain** | DX · UI |
| **Why** | Second app will need same empty pattern; reuse via facade |
| **Rejected** | Copy-paste EmptyBox per feature — drift debt |
| **Debt risk** | Low |
| **Source** | docs/design/reusability.md · component inventory |
```

---

## Summary

| Do | Don’t |
|----|--------|
| Facade + tokens + stable contracts | Rebuild chrome per screen |
| Compose → extend system → then local domain | Dual kit “just for this app” |
| Promote when 2+ uses + stable API | Platform framework for one feature |
| Reuse **consistent** things only | Call drift “reuse” |
