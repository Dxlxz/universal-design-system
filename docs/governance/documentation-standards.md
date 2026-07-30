# Documentation standards — public and product docs

**Purpose:** The canonical writing and review rules for public UDS documentation and product documentation that uses UDS. Write so a reader can understand the purpose, make the right decision, and act safely without relying on team context.
**Motto:** *Simple. Optimal. No hidden debt.*
**Scope:** Markdown documentation, guides, architecture records, runbooks, public API descriptions, and agent-facing instructions.
**Companions:** [`docs/INDEX.md`](../INDEX.md) · [`naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) · [`consistency.md`](../design/consistency.md) · [`reusability.md`](../design/reusability.md) · [`agents/decisions/content.md`](../../agents/decisions/content.md)

This policy owns **prose quality and documentation review**. The naming playbook owns document placement and filenames; decision tables own product choices; research provides evidence; runtime and design-system SSOTs own their respective rules.

---

## The standard

Public and product documentation **must** be accurate, scoped, actionable, and written in simple professional English. Prefer a short, precise explanation and a link to the source of truth over a long copy of rules owned elsewhere.

| Priority | Rule | What it means in practice |
|----------|------|---------------------------|
| **1. Truth and safety** | Do not hide uncertainty or risk. | State current status, owner, limitation, assumption, and safe next action. Never publish secrets, personal data, credentials, private URLs, or unverified claims. |
| **2. Reader and product outcome** | Write for a named reader and their task. | State who the document helps, what product outcome or decision it supports, and what is in/out of scope. Distinguish UDS reference material from a consumer product’s deployable system. |
| **3. Plain professional English** | Be direct, neutral, and respectful. | Prefer short sentences, active verbs, concrete nouns, and established product terms. Avoid hype, slang, jokes, filler, unexplained marketing language, and casual internal shorthand. |
| **4. Explicit meaning** | Make requirements and uncertainty testable. | Use `must` for a binding rule, `should` for the default with a stated exception, and `may` for an option. Replace vague claims such as “fast,” “secure,” or “scalable” with a scenario, boundary, target, owner, or validation method. |
| **5. Defined terms** | Explain jargon when it first matters. | Expand an acronym at first use, give a short plain-English definition, and link to the glossary when the term is stable or domain-specific. Expert vocabulary is allowed when it improves precision; unexplained vocabulary is not. |
| **6. One source of truth** | Link, do not duplicate. | Keep binding values, rules, and procedures in one canonical file. Entry-point summaries may state the rule briefly, but must link to its owner and must not fork the detail. |
| **7. Reusable knowledge** | Promote stable patterns; do not clone guidance. | Use shared templates, checklists, and decision tables. When the same guidance has two stable consumers, promote it to the appropriate UDS owner instead of creating near-duplicate docs. |
| **8. Progressive disclosure** | Let readers find detail without a wall of text. | Lead with purpose, decision, action, and safe default. Put examples, tables, diagrams, and deep implementation detail behind clear headings and links. |

---

## Required document header

Every living public or product document must make its reader and role clear near the top.

```markdown
# <Title>

**Purpose:** <reader task and product outcome>
**Primary readers:** <roles>
**Scope:** <included and excluded boundary>
**Status:** <draft / current / deprecated / reference>
**Canonical owner:** <path, team, or product repository>
**Related decisions / contracts:** <links when relevant>
```

Small files may combine fields in one short paragraph. Do not add metadata that has no maintenance owner.

---

## Language rules

### Use direct, plain wording

| Prefer | Avoid |
|--------|-------|
| “The API validates the tenant on every request.” | “The API is secure.” |
| “Use a worker when the task can outlive the request.” | “Consider asynchronous processing.” |
| “This guide is for product engineers adding a public REST API.” | “This guide explains APIs.” |
| “The job retries three times; it then records a failed state and alerts the owner.” | “The job handles failures robustly.” |
| “Choose the default unless this constraint applies.” | “It depends.” without the deciding condition |

### Define technical language at the boundary

Write `architecture decision record (ADR)` before later using `ADR`. Define a term in the first section where a non-specialist product reader must understand it—not after the decision depends on it.

Use a short term table when a document needs several technical concepts:

| Term | Plain definition |
|------|------------------|
| `<term>` | `<one-sentence meaning in this product>` |

Do not create a glossary for obvious general words. Add stable product vocabulary to [`docs/glossary.md`](../glossary.md) instead of defining it differently in each guide.

### Resolve ambiguity

- Name the actor: “the API,” “the worker,” “the product owner,” or “the user”—not an unclear “it” or “we.”
- Name the condition and consequence: “If the provider times out, the API returns `503` and records the request for retry.”
- State whether an item is current, proposed, optional, prohibited, or deferred.
- Turn open decisions into an explicit question with an owner and due point; do not leave a vague TODO in a canonical rule.
- Use examples with placeholders such as `<tenantId>`; never use live customer, secret, or private operational data.

---

## Product focus

Documentation is product-focused when it helps a product team ship, operate, or consume a capability correctly. It is not product-focused when it only describes internal tools, framework fashion, or repository history without a reader action.

| Do | Do not |
|----|--------|
| Start with the user, operator, integrator, or product-team outcome. | Start with a library or vendor because it is fashionable. |
| Explain the boundary: UDS dependency versus product-owned deployable system. | Blur the UDS demo/reference app with a consumer’s production system. |
| State a default, the constraint that changes it, and the follow-up action. | Present equal-weight options or hidden decision criteria. |
| Describe user-visible loading, empty, error, and recovery behavior alongside the contract. | Treat successful HTTP responses as the entire product experience. |
| Link to product-specific ADRs, contracts, runbooks, and owners. | Pretend generic UDS guidance replaces product accountability. |

---

## Non-redundancy and reuse

A summary is allowed at an entry point; a second normative system is not.

| Situation | Required action |
|-----------|-----------------|
| A rule already has a canonical owner | Link to it and state only the local consequence. |
| A guide repeats a stable procedure used twice | Extract or promote the checklist/template to the shared owner. |
| A decision changes a public contract or long-lived topology | Record the durable why in an ADR; update the relevant SSOT in the same change. |
| Two documents disagree | Follow [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md); fix the lower-priority copy or link. |
| A research source suggests a change | Treat it as evidence; update the governing policy only through a deliberate decision. |

Do not use copy-paste as a documentation distribution mechanism. Repetition that exists for navigation must be short, labelled as a summary, and linked to the owner.

---

## Review gate

Before merging a public or product-documentation change:

- [ ] The purpose, primary reader, scope, status, and canonical owner are clear.
- [ ] The document tells the reader what to decide, do, or verify.
- [ ] It uses simple professional English; jargon and acronyms are defined where they first affect understanding.
- [ ] Binding rules, defaults, exceptions, assumptions, and open questions are explicit.
- [ ] Claims have a scenario, evidence, link, owner, or validation method where accuracy matters.
- [ ] Product responsibilities are separate from UDS packages, demos, and reference guidance.
- [ ] It links to the existing SSOT instead of copying a competing rule or procedure.
- [ ] Templates, checklists, and stable language are reused rather than cloned.
- [ ] Examples use safe placeholders and contain no secrets, personal data, or private operations details.
- [ ] Its index, glossary, ADR, or related contract is updated when the change makes that necessary.

---

## Relationship to UI copy and research

[`agents/decisions/content.md`](../../agents/decisions/content.md) remains the canonical decision table for **in-product UI copy**: labels, errors, empty states, and localization. This policy governs documentation prose; it does not replace product content decisions.

[`docs/research/top-documentation-styles-2026.md`](../research/top-documentation-styles-2026.md) remains evidence for structure, human/agent audiences, and Diátaxis. Research does not override this policy.

---

## Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | One governance-owned documentation standard: plain professional English, explicit meaning, product focus, SSOT links, and reusable templates |
| **Domain** | Content |
| **Why** | It makes public documentation understandable and enforceable without duplicating UI-copy, naming, or architecture rules. |
| **Rejected** | Research-only writing guidance — authority remains ambiguous |
| **Debt risk** | Low — apply through the review gate and link from entry points |
| **Source table** | `docs/governance/documentation-standards.md` |
```
