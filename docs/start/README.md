# Start here

You already have **the one UDS folder** (this whole repository). Everything is inside it.

**Primary use:** **Reference** for your product + install `@uds/*` — not host production in playgrounds.  
**Overview diagram:** [`../guides/consume-overview.md`](../guides/consume-overview.md)

**Motto:** *Simple. Optimal. No hidden debt.*

---

## Which path am I on?

```mermaid
flowchart TD
  Start[Cloned UDS repo] --> Q1{Goal?}
  Q1 -->|Ship my product| Ref[Reference + packages]
  Q1 -->|See demos work| Day1[pnpm day1]
  Q1 -->|New greenfield app| GF[GREENFIELD]
  Q1 -->|Migrate old UI| BF[BROWNFIELD]
  Ref --> Install[INSTALL.md]
  Day1 --> Slice[Full-stack slice on :5173]
  GF --> Install
  BF --> Migrate[migrate-to-uds + freeze old kit]
```

| Mode | Open | Notes |
|------|------|--------|
| **How to consume** | [`../guides/consume-overview.md`](../guides/consume-overview.md) | Reference vs packages vs demos |
| **Install packages into an app** | [`INSTALL.md`](./INSTALL.md) | CSS order + peers |
| **New product** | [`GREENFIELD.md`](./GREENFIELD.md) | App outside or under `apps/` |
| **Existing product** | [`BROWNFIELD.md`](./BROWNFIELD.md) | Strangler; no dual kit |
| **Day one demos** | [`../guides/DAY1.md`](../guides/DAY1.md) · `pnpm day1` | Optional proof |
| **Golden path checklist** | [`../guides/golden-path-fullstack.md`](../guides/golden-path-fullstack.md) | Full-stack discipline |
| **Glossary / FAQ** | [`../glossary.md`](../glossary.md) · [`../faq.md`](../faq.md) | Vocabulary |
| **AI agents** | Root [`../../AGENTS.md`](../../AGENTS.md) | Point agents at this clone |
| **Map of this repo** | [`../STRUCTURE.md`](../STRUCTURE.md) | Tree + roles |
| **Consistency · phases · modules** | [playbook](../guides/consistency-phases-modules-playbook.md) | + research |
| **Naming · version · docs** | [playbook](../guides/naming-standardization-versioning-playbook.md) | + governance |
| **Docs style** | [`../research/top-documentation-styles-2026.md`](../research/top-documentation-styles-2026.md) | AGENTS + llms + Diátaxis |

---

## Default product shape (after install)

| Layer | Pick |
|-------|------|
| UI | `@uds/react` + TW v4 **or** `.uds-*` |
| API | Your server + `docs/backend` patterns |
| Errors | `@uds/validation` codes |
| Agents | This repo’s `AGENTS.md` |
