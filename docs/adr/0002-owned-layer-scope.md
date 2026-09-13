# ADR-0002 — Owned layer scope: own the seam, not every component

- **Status:** Accepted
- **Date:** 2026-09-13
- **Decision owner:** Dale (UDS maintainer)
- **Scope:** every UDS consumer
- **Related:** [`agents/RULES.md`](../../agents/RULES.md) rule 1 · [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) · [`docs/design/consistency.md`](../design/consistency.md) · [`docs/design/reusability.md`](../design/reusability.md) · [ADR-0001](0001-uds-foundations.md)

## Context

Rule 1 read: *"**Facade only** — `@uds/react` or `.uds-*`; never raw
Radix/MUI/Ant/Chakra in features."* Read as written, it requires an owned
component for every shared element in a feature screen.

That contradicts UDS's own reuse rules. Rule 22 says *"promote shared primitives
when 2+ uses"*; rule 23 says *"Optimal = right-sized … never above ceiling"*;
[`docs/design/reusability.md`](../design/reusability.md) states the same
promotion rule. For a leaf component used once, rule 1 demands an owned
component and rules 22/23 forbid creating one without cause. **Both cannot
hold**, and rule 1 is the one an agent reads first.

A consumer repository reported the conflict directly. It is not a preference
disagreement — it is a self-contradiction in the rule set.

External evidence was gathered before deciding — twelve primary sources, each
verified in its own page body; the consolidated note lives in the CLEAR framework
([Facade scope research](https://github.com/Dxlxz/CLEAR-AI-Native-Software-Delivery-Framework/pull/3),
`docs/reference/facade-scope-research.md`):

- **UDS is not an anti-corruption layer against Radix.** Microsoft's pattern is
  for subsystems that *"don't share the same semantics"* and is *"not suitable"*
  without significant semantic difference. UDS's primitive layer is documented as
  *Radix owned* — UDS and Radix **share** semantics by construction. The layer's real job
  is the brand/a11y/status contract, which Microsoft says must stay
  *translation-only*.
- **Coverage is a documented choice, not a mandate.** The same page: *"Consider
  whether the anti-corruption layer needs to handle all communication between
  different subsystems, or just a subset of features."*
- **Every source reached describes a ladder.** MUI states one explicitly —
  *"From narrowest to broadest use case"*: one-off `sx` → reusable `styled()` →
  global theme overrides → global CSS. GitHub Primer documents three mechanisms
  (*"Each suits a different shape of problem"*) and rules *"Re-export when the
  wrapper adds nothing."* Radix prefers composition (`asChild`) and endorses
  wrapping an *unstyled* primitive. IBM Carbon gates **entry to the system** by a
  quality ladder, not by coverage.
- **No source found** states that all UI must originate from a design system, or
  limits how many component libraries may coexist.

## Decision

**Own the semantic contract. Do not mandate ownership of every component.**

The seam every consumer must honour:

> semantic tokens · `.uds-*` classes · status vocabulary · accessibility
> behaviour · error and async shapes · microcopy · naming

Extending shared UI is an ordered **ladder**:

| Rung | Reach for it when |
| --- | --- |
| 1 · Use the UDS component | It exists and fits |
| 2 · Configure | Tokens, theme, variants, or a class serve one instance |
| 3 · Compose | The composition mechanism (`asChild`, polymorphic prop, slots) reaches it |
| 4 · Wrap | You are layering behaviour, defaults, or context |
| 5 · Own the source | The vendor is opinionated and styled, and behaviour must change |
| 6 · Add to the system | It is a product-wide rule, or stable and repeated (rule 22) |

Additional decisions:

1. **Re-export when a wrapper adds nothing.** A wrapper that only renames is a
   pass-through: it costs a layer and returns nothing.
2. **Direct vendor use is rung 6 in the ladder, not a banned act** — permitted
   where UDS has no component and composition cannot reach it, and only when the
   primitive consumes UDS tokens/classes. A vendor primitive carrying vendor
   defaults is still a defect.
3. **The dual-kit ban is unchanged and is now the load-bearing rule.** A second
   UI kit for the same primitives remains forbidden, not-ADR-able, rejected.
   That rule protects the design *language*; it is not a rule about wrapping.
4. **Promotion to the system is a decision with a cost**, not a default. UI for a
   single product purpose may stay local.

## Consequences

### Positive

- The rule set no longer contradicts itself; the rule an agent reads first is one
  it can satisfy.
- The rule now matches every external source reached instead of resting on an
  absolutism none supports.
- The seam — tokens, a11y, status, errors, microcopy — is stated explicitly,
  which is where consistency was always enforced in practice.
- Consumers get a decision order (which rung) instead of a prohibition (never).

### Negative / costs accepted

- **Enforcement weakens.** "Never import a vendor API" is machine-checkable;
  "choose the right rung" is a review question. Accepted deliberately: the
  mechanical rule was being satisfied by pass-through wrappers that added
  nothing — compliance without the intended effect.
- **Agents may misread the scope as permission.** This is the principal risk; the
  mitigations are that the seam, rules 22/23 and the dual-kit ban stay on the
  same pages as the ladder, and that "styled by vendor defaults" remains a banned
  pattern.
- Reviewers must now judge rung selection. Recorded as debt.

### Risks

- Unwrapped vendor primitives appearing in features *without* UDS token
  conformance. Already a review finding (raw values in feature code); the rules
  restating the seam is what keeps it visible.

## Validation

- Updated in the same change: [`agents/RULES.md`](../../agents/RULES.md) rule 1 ·
  [`AGENTS.md`](../../AGENTS.md) rule 1 · [`agents/decisions/ui.md`](../../agents/decisions/ui.md)
  (the *Raw Radix in screens* row) · [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)
  (both architecture rows, narrowed to what is actually banned).
- Rules 18 and 24 (*one facade / one status vocab / one naming dialect*) and
  rule 11 (no dual design systems) are **unchanged** — they describe the seam, not
  a wrapping mandate.
- Consumers carrying a vendored copy of this doctrine must re-align; that is a
  separate change in their repositories.

## Revisit triggers

- Wrappers that add nothing appear in review (rung 4 used where rung 2 or 3
  would do).
- Feature code imports vendor primitives **without** UDS token/class conformance.
- A second kit is introduced anywhere, with or without an ADR.
- A source is published stating a hard single-system mandate for product code
  (none found; the one platform-mandate case found covers surfaces whose
  implementation the platform owner does not control).
