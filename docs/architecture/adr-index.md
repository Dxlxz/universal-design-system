# ADR index — Universal Design System

**Purpose:** How to write and find **Architecture Decision Records (ADRs)** for the UDS monorepo and for **Full-Stack UDS products** that consume it.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass / updated:** 2026-07-17  
**Home:** [`docs/architecture/README.md`](./README.md) · **ADR files:** [`docs/adr/`](../adr/)

**Companions:**  
[`DESIGN.md`](../../DESIGN.md) · [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) · [`docs/team/decision-ownership.md`](../team/decision-ownership.md) · [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) · [`docs/backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md)

---

## What an ADR is (here)

An **ADR** records a **durable, consequential “why”** that future humans and agents must not casually reverse:

- Package scope, registry, foundation tokens/radius
- Deploy topology defaults (e.g. modular monolith vs multi-service platform)
- Cross-cutting contracts that span packages or FE/BE
- Deprecations that change public consume paths

An ADR is **not**:

- Day-to-day UI chrome picks (use **Decision block** + decision tables)
- A research essay (use `docs/research/*`)
- A how-to guide (use `docs/guides/*` / `docs/backend/guides/*`)
- A substitute for updating SSOT (`docs/design/design-system.md`, runtime CSS)

```mermaid
flowchart TD
  C([Choice appears]) --> Q1{Durable across releases<br/>and teams?}
  Q1 -->|No — local / reversible| DB[Decision block in PR<br/>protocol]
  Q1 -->|Yes — foundation / topology / public contract| ADR[Write ADR in docs/adr]
  Q1 -->|Multi-package public API / deprecation| RFC[RFC then ADR if accepted]
  ADR --> SSOT[Update SSOT / DESIGN / packages]
  DB --> PR[Ship in PR description]
```

---

## Decision block vs ADR

| | **Decision block** | **ADR** |
|--|--------------------|---------|
| **Format** | Table in PR / chat ([protocol](../../agents/decisions/00-decision-protocol.md)) | Numbered file under `docs/adr/` |
| **Lifetime** | Days–months; reversible with low ceremony | Years; deliberate supersession |
| **Examples** | Vite vs Next for *this* app; Hono vs Fastify; Badge vs Alert | `@uds/*` scope; radius 2/6/8; no `@uds/server`; registry |
| **Who** | Implementing eng / agent | Eng lead / DS eng (+ consult per RACI) |
| **Index** | Not required | **This file** + folder listing |
| **Conflict** | Loses to SSOT / existing ADR | Becomes part of architecture memory |

**Rule of thumb:** If reversing the choice would require a **migration guide** or **break consumers**, write an ADR (or amend an existing one). If it’s “which default from the cheatsheet,” a Decision block is enough.

| Situation | Artifact |
|-----------|----------|
| Table has ⭐ and context matches | Decision block only |
| Changing UDS package public API | ADR (+ Changesets later) |
| Product extracts first microservice | Product ADR (in product repo) or monorepo ADR if it changes UDS guidance |
| New visual persona as **default** | ADR + design-system SSOT (escalate per agent-vs-human) |
| Dual UI kit “temporary” | **Forbidden** — not an ADR; reject ([BANNED-PATTERNS](../../agents/BANNED-PATTERNS.md)) |

---

## How to write an ADR (UDS monorepo)

### Location & naming

| Item | Convention |
|------|------------|
| Directory | `docs/adr/` |
| Filename | `NNNN-kebab-title.md` (4-digit, zero-padded) |
| Title | `# ADR-NNNN — Short title` |
| Next number | Max existing + 1 (see [index table](#index-of-known-adrs)) |

### Status lifecycle

```mermaid
stateDiagram-v2
  [*] --> Proposed
  Proposed --> Accepted
  Proposed --> Rejected
  Accepted --> Superseded
  Accepted --> Deprecated
  Deprecated --> Superseded
```

| Status | Meaning |
|--------|---------|
| **Proposed** | Under review; do not treat as binding yet |
| **Accepted** | Binding; implement and document |
| **Rejected** | Explicitly not chosen; keep for archaeology |
| **Deprecated** | Still true historically; do not extend |
| **Superseded** | Replaced by a newer ADR (link it) |

### Ownership

| Role | Duty |
|------|------|
| **Author** | Context, options, decision, consequences |
| **Eng lead / DS eng** | Accept for monorepo foundations |
| **Backend eng** | Consult when server topology / contracts |
| **Agents** | Draft ADR text; **do not** self-accept foundations — see [`agent-vs-human.md`](../team/agent-vs-human.md) |

---

## Template for new ADR

Copy into `docs/adr/NNNN-short-title.md`:

```markdown
# ADR-NNNN — <Short title>

| Field | Value |
|-------|--------|
| Status | Proposed \| Accepted \| Rejected \| Deprecated \| Superseded |
| Date | YYYY-MM-DD |
| Deciders | <names / roles> |
| Plan | [`DESIGN.md`](../../DESIGN.md) § … (if applicable) |
| Supersedes | ADR-XXXX or — |
| Superseded by | ADR-YYYY or — |

## Context

What force or problem requires a durable decision?
Constraints (team, a11y, publish, compatibility).

## Decision drivers

- Driver 1 (e.g. simplicity, no dual kit, agent clarity)
- Driver 2

## Options considered

| Option | Pros | Cons | Debt |
|--------|------|------|------|
| A | | | |
| B | | | |

## Decision

What we choose, in plain language. Bullet the binding rules.

## Consequences

### Positive
- …

### Negative / tradeoffs
- …

### Follow-up work
- [ ] Update SSOT / packages / AGENTS.md / cheatsheets
- [ ] Migration notes if breaking

## References

- Related ADRs
- Research (evidence only): `docs/research/…`, `docs/backend/research/…`
- Decision tables: `agents/decisions/…`, `docs/backend/decisions/…`
```

### Minimal header (accepted short form)

Existing style (see ADR-0001) is valid for small foundation locks:

```markdown
# ADR-NNNN — Title

| Field | Value |
|-------|--------|
| Status | Accepted |
| Date | YYYY-MM-DD |
| Plan | [`DESIGN.md`](../../DESIGN.md) |

## Context
…

## Decisions
1. …

## Consequences
…

## References
…
```

Use the **full template** when options were non-obvious or consequences span FE+BE.

---

## Index of known ADRs

| ID | Title | Status | Date | Summary |
|----|-------|--------|------|---------|
| [0001](../adr/0001-uds-foundations.md) | UDS foundations | Accepted | 2026-07-17 | `@uds/*` scope; GitHub Packages; tokens+CSS+React/TW facade; radius 2/6/8; OKLCH; status names; AI contract; hand CSS first |
| [0002](../adr/0002-owned-layer-scope.md) | Owned layer scope — own the seam, not every component | Accepted | 2026-09-13 | Semantic contract (tokens, `.uds-*`, status/a11y/error vocab, microcopy) is mandatory; extension ladder use → configure → compose → wrap → own source → system; re-export pass-through wrappers; vendor primitives allowed at rung 6 only with UDS tokens; dual kit still forbidden |

### Planned / likely future ADRs (not written yet)

| Topic | Trigger |
|-------|---------|
| Changesets + public semver policy | First external publish pipeline |
| Style Dictionary / DTCG export | Multi-platform token build |
| Headless `@uds/react` subpath | Non-Tailwind React demand proven |
| Vue/Svelte adapter packages | Post-1.0 ports |
| Product modular-monolith extract criteria (if elevated from research) | When UDS documents a *binding* split policy beyond research defaults |

*Do not create placeholder ADR files empty of decisions.*

---

## Product repos consuming UDS

Consumer products should keep **their own** `docs/adr/` (or `adr/`) for **product** topology (e.g. “Fly API + Vercel web”). Do **not** fork UDS ADRs into the product; **link** them:

```markdown
## References
- UDS ADR-0001 foundations — https://… or monorepo path
- UDS architecture — docs/architecture/README.md
```

| Decision lives in UDS monorepo when… | Decision lives in product when… |
|--------------------------------------|----------------------------------|
| Changes `@uds/*` public contract | Chooses Vite vs Next for that product |
| Changes default radius/status/token rules | Picks Hono on Fly + Neon |
| Changes agent hard rules / conflict order | Extracts billing service for that SaaS |

---

## ADR quality bar

| Pass | Fail |
|------|------|
| Context states **force** (why now) | “We like microservices” with no force |
| Options table with **debt** | Equal-weight laundry list, no pick |
| Consequences include **follow-up** | Decision with no SSOT update |
| Status + date accurate | Orphan “Accepted” with no implementation trail |
| Links research as **evidence** | Research silently overrides design-system SSOT |

---

## Relationship to other governance artifacts

```mermaid
flowchart TB
  subgraph Day2day["Day-to-day"]
    DT[Decision tables<br/>agents/decisions · backend/decisions]
    BLK[Decision block in PR]
    DT --> BLK
  end

  subgraph Durable["Durable"]
    ADR[docs/adr/*]
    DESIGN[DESIGN.md]
    SSOT[docs/design/* · runtime CSS]
  end

  subgraph Evidence["Evidence only"]
    RES[docs/research/*]
    BERES[docs/backend/research/*]
  end

  BLK -->|elevates when durable| ADR
  ADR --> DESIGN
  ADR --> SSOT
  RES -.->|informs| BLK
  RES -.->|informs| ADR
  BERES -.->|informs| ADR
```

Conflict order for implementers remains [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) — ADRs feed into DESIGN / SSOT; they do not outrank visual SSOT without updating it.

---

## Checklist — opening an ADR PR

- [ ] Next `NNNN` free; filename kebab-case  
- [ ] Status + date + deciders  
- [ ] Context and drivers  
- [ ] Options + **Decision** (decisive)  
- [ ] Consequences + follow-up checkboxes  
- [ ] This **index table** updated  
- [ ] SSOT / `AGENTS.md` / cheatsheet patches in same PR when binding  
- [ ] Supersession links both ways if replacing an ADR  

---

## Decision block example (meta)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | ADRs in docs/adr with template + index; Decision blocks for non-durable picks |
| **Domain** | DX \| Stack |
| **Why** | Durable why without turning every cheatsheet default into ceremony |
| **Rejected** | Wiki-only architecture lore — not reviewable or versioned |
| **Debt risk** | Low if index stays current |
| **Source table** | docs/architecture/adr-index.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Numbered, immutable history (supersede, don’t rewrite silently) | Edit Accepted ADR meaning without supersession |
| Link DESIGN.md and research | Paste entire research docs into ADR |
| Keep ADRs short and binding | Novels without a decision |
| Update index on every new ADR | Orphan files outside `docs/adr/` |
| Escalate foundation ADRs to humans | Agents accepting dual-kit or brand-status restyles |

**Last research pass / updated:** 2026-07-17
