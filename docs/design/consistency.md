# Consistency (pressed principle)

**Motto (unchanged):** *Simple. Optimal. No hidden debt.*  
**This doc:** How UDS **presses consistency** without a fourth motto word.  
**Last updated:** 2026-07-17

**Related:** [`reusability.md`](./reusability.md) · [`principles.md`](./principles.md) · [`nielsen-heuristics.md`](./nielsen-heuristics.md) · [`../guides/consistency-phases-modules-playbook.md`](../guides/consistency-phases-modules-playbook.md) · research [`../research/top-consistency-phases-modules-2026.md`](../research/top-consistency-phases-modules-2026.md) · laws/books [`../research/top-frontend-laws-rules-books-2026.md`](../research/top-frontend-laws-rules-books-2026.md) · agent card [`../../agents/LAWS-CHEATCARD.md`](../../agents/LAWS-CHEATCARD.md)

---

## One-liner

**Same tokens, components, status words, error shapes, and naming dialect everywhere. Inconsistency is hidden debt.**

Consistency is **Nielsen heuristic #4** (“Consistency and standards”) and **Jakob’s Law** (users expect your product to work like others — and like *itself* yesterday).  
Without consistency, **reusability collapses** into copy-paste drift.

---

## How consistency maps to the motto

| Motto beat | Consistency implication |
|------------|-------------------------|
| **Simple** | One way to do each job — fewer paths to learn |
| **Optimal** | Right-sized sameness: lock foundations; allow brand/persona where documented |
| **No hidden debt** | Dual kit / dual status / dual JSON / half-migrated UI = debt that compounds |

| With reusability | |
|------------------|--|
| **Consistent + reusable** | Package/facade you can trust across apps |
| **Reusable without consistent** | Forked “shared” code that drifts — **debt** |
| **Consistent without reusable** | Style guide nobody ships — incomplete |

---

## What must stay consistent

| Layer | Lock | Enforced by |
|-------|------|-------------|
| **Visual** | Radius 2/6/8, motion tiers, semantic colors, status vocab | tokens · design-system.md · bans |
| **Components** | One facade API, same states | `@uds/react` / `.uds-*` · inventory |
| **UX** | Empty + loading + error on async | UX decisions · PR checklist |
| **Copy** | What + why + next action | content decisions |
| **Naming** | Layer dialects (TS/CSS/DB/JSON) | naming playbook |
| **API** | Error `code`, pagination shape, JSON not UI | api-design-playbook |
| **Data** | One OLTP, one ORM, tenant rules | backend cheatsheet |
| **Agent policy** | AGENTS + CHEATSHEET ⭐ | CONFLICT-ORDER |

**May vary (documented only):** brand packs (`data-brand`), persona CSS, density, product domain chrome — **not** status colors or second kits.

---

## Consistency mechanisms (ranked)

| # | Mechanism | UDS |
|---|-----------|-----|
| 1 | Runtime tokens + packages | ⭐ |
| 2 | Facade-only imports | ⭐ |
| 3 | Decision tables + ⭐ defaults | ⭐ |
| 4 | BANNED-PATTERNS + anti-slop | ⭐ |
| 5 | PR checklist + verify | ⭐ |
| 6 | Storybook / playgrounds | ⭐ |
| 7 | ADR for foundations | ⭐ |
| 8 | SSOT skills / design review | Good |
| 9 | Visual regression CI | When mature |

Full research: [`top-consistency-phases-modules-2026.md`](../research/top-consistency-phases-modules-2026.md).

---

## Types of consistency (don’t confuse them)

| Type | Meaning | UDS example |
|------|---------|-------------|
| **Internal** | Product matches itself | Same Button, status, forms every screen |
| **External** | Matches platform conventions | Familiar patterns (Jakob’s Law) — e.g. standard form labels |
| **Temporal** | Matches last week’s product | SemVer honesty; no silent breaks |
| **Cross-surface** | UI + API + jobs speak same vocab | Status + error codes align |

---

## Agent checklist (every PR)

- [ ] Semantic tokens only (no raw chrome hex)  
- [ ] Facade / `.uds-*` only — no dual kit  
- [ ] Status = `danger|warning|success|neutral|info` + icon + label  
- [ ] Async trio if data  
- [ ] Naming dialect matches layer  
- [ ] API errors stable `code` (if API PR)  
- [ ] No second pattern for an existing job  
- [ ] `pnpm run verify` (or app gate) green  

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| “Just this one hex / radius” | Token or brand pack |
| Second button in app | Extend facade |
| `error` vs `danger` dual | Fixed vocab |
| Different error JSON per endpoint | Shared envelope |
| Docs say A, code does B | CONFLICT-ORDER + fix SSOT |
| Dual kits “temporarily” | Freeze + kill date (brownfield) |

---

## Decision block (example)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Status vocab danger/warning/success/neutral/info only; map legacy "error" at boundary |
| **Domain** | UI · Consistency |
| **Why** | Internal + temporal consistency; agents stop inventing synonyms |
| **Rejected** | Per-screen status labels — drift |
| **Source** | docs/design/consistency.md · DESIGN KD-23 |
```

---

## Summary

| Do | Don’t |
|----|--------|
| One facade, one status set, one error shape | Dual systems “for speed” |
| Same dialect per layer | Random case styles |
| Lock foundations; theme brand only | Override status for fashion |
| Pair with reusability | Call forked copy “consistent” |
