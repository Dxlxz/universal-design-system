# UDS team docs

**Purpose:** How **people and squads** work with the Universal Design System — roles, points of view (POVs), RACI, operating cadence, and who decides what.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

This folder is **human org design** around UDS. It does **not** redefine visual tokens, radius, or stack locks. Those stay in design SSOT and [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md).

| Doc | Job |
|-----|-----|
| **This index** | Start-here by company size + monorepo links |
| [`roles-and-povs.md`](./roles-and-povs.md) | Visual vs human personas, roles, POV tables, RACI, examples, team shapes |
| [`operating-model.md`](./operating-model.md) | Consume path, component/token requests, cadence, escalation |
| [`review-matrix.md`](./review-matrix.md) | Who must approve which PR type; required checks |
| [`agent-vs-human.md`](./agent-vs-human.md) | What AI agents may decide alone vs escalate |
| [`stakeholder-map.md`](./stakeholder-map.md) | Exec / eng / design / agent / enterprise readers |
| [`decision-ownership.md`](./decision-ownership.md) | Domain → accountable role (Taste, A11y, Backend…) |

**Count:** 7 docs in `docs/team/`.

---

## Start here by company size

Hats can stack — solo founders wear every role.

| Size | Who you are | Start with | Shape |
|------|-------------|------------|--------|
| **Solo / tiny (1–3)** | Founder + optional contractor | [`roles-and-povs.md`](./roles-and-povs.md) · [`operating-model.md`](./operating-model.md) · playgrounds | One human is DS owner + product eng. **Compose first.** |
| **Startup (1 squad)** | FE + BE + design part-time | Roles + operating model · [`greenfield-app.md`](../guides/greenfield-app.md) | Name a **DS steward** (even 20%). Facade only. Backend via [`docs/backend`](../backend/README.md). |
| **Multi-squad** | Feature teams + platform | Full RACI · review matrix · release train | Platform/DS owns packages. Squads request; they do not fork kits. |
| **Agency / multi-brand** | Many client skins | [`personas.md`](../design/personas.md) · [`theming-brands.md`](../guides/theming-brands.md) | One UDS core; brand packs per client; never restyle `--status-*`. |

### First-hour checklist

1. [`AGENTS.md`](../../AGENTS.md) — consumer matrix  
2. Visual vs human persona ([below](#two-kinds-of-persona))  
3. [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md)  
4. Product UI: `@uds/react` / `.uds-*` only — never raw Radix/MUI in features  
5. Server: [`docs/backend/README.md`](../backend/README.md) — JSON not UI  
6. New component? Compose → request DS → RFC ([`operating-model.md`](./operating-model.md))  
7. Agents: [`agent-vs-human.md`](./agent-vs-human.md)

---

## Two kinds of "persona"

| Kind | Meaning | SSOT |
|------|---------|------|
| **Visual persona** | Look/feel (radius, elevation) | [`docs/design/personas.md`](../design/personas.md) |
| **Human role / POV** | Who decides, builds, reviews | [`roles-and-povs.md`](./roles-and-povs.md) |

**Brand packs** (`data-brand`) recolor brand surfaces only — not personas, never status tokens.

---

## Folder map

```text
docs/team/
  README.md
  roles-and-povs.md
  operating-model.md
  review-matrix.md
  agent-vs-human.md
  stakeholder-map.md
  decision-ownership.md
```

---

## Related monorepo entrypoints

| Area | Link |
|------|------|
| Agent entry | [`AGENTS.md`](../../AGENTS.md) |
| Architecture | [`DESIGN.md`](../../DESIGN.md) |
| Decisions | [`agents/decisions/`](../../agents/decisions/README.md) · [cheatsheet](../../agents/decisions/CHEATSHEET.md) |
| FE guides | [`docs/guides/README.md`](../guides/README.md) |
| Backend | [`docs/backend/README.md`](../backend/README.md) |
| Research | [`docs/research/README.md`](../research/README.md) |
| Governance | [`docs/governance/contributing.md`](../governance/contributing.md) · [versioning](../governance/versioning.md) · [naming playbook](../guides/naming-standardization-versioning-playbook.md) |

---

## Snapshot: minimum seats

| Goal | Minimum humans |
|------|----------------|
| Maintain UDS packages | DS owner + DS eng (can be one person) |
| Ship product on UDS | PM + FE + BE (+ design part-time) |
| Multi-squad healthy | + platform + named a11y/security reviewers |
| Always present | AI agent as **implementer** with strict AGENTS — not taste architect |

Detail: [`roles-and-povs.md`](./roles-and-povs.md) · autonomy: [`agent-vs-human.md`](./agent-vs-human.md) · approvals: [`review-matrix.md`](./review-matrix.md).
