# ADR 0001: UDS foundations

| Field | Value |
|-------|--------|
| Status | Accepted |
| Date | 2026-07-17 |
| Plan | [`DESIGN.md`](../../DESIGN.md) |

## Context

We need a reusable design system that:

- Works across apps and tech stacks (honest: tokens/CSS first; React adapter first)
- Teaches AI agents how to build UI without generic SaaS slop
- Generalizes lessons from NDOS REVAMP without embedding product domain

## Decisions

1. **Package scope:** `@uds/*`
2. **Registry:** GitHub Packages (private); `0.x` workspace until 1.0
3. **Core split:** `@uds/tokens` + `@uds/css` universal; `@uds/react` is a Tailwind v4 adapter
4. **Radius contract:** product UI uses semantic `--radius-*` tokens. The v1 base is 2 / 6 / 8 for runtime compatibility; personas are explicit, documented product choices.
5. **Color:** OKLCH CSS variables; brand themable; status fixed
6. **Status names:** `danger | warning | success | neutral | info` (+ NDOS aliases)
7. **AI contract first-class:** `AGENTS.md`, conflict order, banned patterns, skills
8. **Hand CSS first;** Style Dictionary later (not day-0)

## Consequences

- Vue/Svelte full adapters deferred; guides only in v1
- Non-Tailwind React apps must use CSS kit, not `@uds/react`
- Public rename of scope after publish is painful — scope locked now
- A feature must not introduce a local radius scale; it uses the base or a documented persona token override.

## References

- `DESIGN.md` Key Decisions KD-1…KD-37
- NDOS: `docs/design/design-system.md`, `app/src/styles/tokens.css`
