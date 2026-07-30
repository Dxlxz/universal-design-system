# Agent stack-pick playbook

**Purpose:** One-page flow so agents **decide** stack/UI choices instead of dumping equal-weight option lists.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Protocol:** [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)  
**Cheatsheet:** [`agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md)  
**Research index:** [`docs/research/README.md`](./README.md)  
**Entry:** [`AGENTS.md`](../../AGENTS.md) · plan: [`DESIGN.md`](../../DESIGN.md)

---

## One-page flow

```text
1. Constraints
      → a11y, SEO, team skills, timeline, existing lock-ins
2. Version / peer SSOT
      → docs/research/frontend-version-matrix-2026.md
      → docs/research/uds-peer-compatibility-2026.md
3. Cheatsheet defaults
      → agents/decisions/CHEATSHEET.md
4. Domain table (one file)
      → taste → ux → hci/a11y → ui → dx → tech-stack
      → Pick the ⭐ Default unless table forces another row
5. Topic research (only if needed)
      → docs/research/README.md → ONE top-* guide for edge cases
6. Decision block
      → emit protocol table (Pick / Why / Rejected / Debt / Source)
7. Implement with UDS
      → @uds/css + (@uds/tailwind + @uds/react | .uds-* only)
      → semantic tokens · facade only · empty/loading/error
8. Self-check
      → agents/BANNED-PATTERNS.md · agents/PR-CHECKLIST-UI.md
      → naming dialect (TS/CSS/DB/JSON) · SemVer if public package change
      → docs/guides/naming-standardization-versioning-playbook.md when creating many files/APIs
```

**Stop rule:** After step 6, implement. Do not re-open five alternatives in the user reply.

**Cross-cutting:** naming · normalize · version · docs → [`top-naming-standardization-versioning-docs-2026.md`](./top-naming-standardization-versioning-docs-2026.md) · playbook [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md).

---

## Step details

### 1. Constraints (answer first)

| Question | If yes… |
|----------|---------|
| Need SEO / RSC / marketing routes? | Prefer **Next App Router** + same UDS UI |
| SPA / internal tool, no SEO? | Prefer **Vite + React** |
| Vue / Svelte / plain HTML? | **`@uds/css` only** — no `@uds/react` |
| Tailwind v3 locked forever? | Do **not** force `@uds/react`; use CSS kit or plan TW4 upgrade |
| Legal / compliance copy ambiguity? | Ask user once (protocol §2) |

Hard stack bans: dual React majors, dual UI kits, TW3 + facade, raw Radix in features. See [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md).

### 2. Version matrix + peers

| Need | Doc |
|------|-----|
| Target majors (React 19, TW 4, Node 20+/22, Next 15, Vite 6…) | [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) |
| Install order, peers, content globs, common failures | [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) |

Living pins age — re-verify with `pnpm view` / CI. Cadence: [`research-freshness-cadence.md`](./research-freshness-cadence.md).

### 3. Cheatsheet

Skim [`CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md). If the answer is already there (forms = RHF+Zod, icons = Lucide, etc.), **pick it** and emit the Decision block.

### 4. Domain tables (decision order)

From protocol — run top → bottom:

| Order | Domain file | Owns |
|-------|-------------|------|
| 1 | Constraints (above) | Feasibility |
| 2 | [`taste-and-feel.md`](../../agents/decisions/taste-and-feel.md) | Persona (default **neutral foundation**) |
| 3 | [`ux.md`](../../agents/decisions/ux.md) | What the user must accomplish |
| 4 | [`hci.md`](../../agents/decisions/hci.md) + [`a11y.md`](../../agents/decisions/a11y.md) | Can they do it safely? |
| 5 | [`ui.md`](../../agents/decisions/ui.md) | Chrome in UDS tokens |
| 6 | [`dx.md`](../../agents/decisions/dx.md) | Implementation without debt |
| 7 | [`tech-stack.md`](../../agents/decisions/tech-stack.md) | Only if stack not locked |
| + | [`content.md`](../../agents/decisions/content.md) | Copy / empty / error text |

### 5. Topic top-* (optional)

Open **one** guide from [`README.md`](./README.md) when:

- Cheatsheet has no row for the topic  
- Table says “see research”  
- User named a specific library family  

Do **not** paste the full top-10 into the answer.

### 6. Decision block (required)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | <one option name> |
| **Domain** | UI \| UX \| HCI \| A11y \| DX \| Stack \| Taste \| Content |
| **Why** | <one sentence, concrete> |
| **Rejected** | <main alternative> — <why rejected in ≤8 words> |
| **Debt risk** | Low \| Med \| High — <mitigation if not Low> |
| **Source table** | `agents/decisions/<file>.md` § <heading> |
```

### 7. Implement with UDS

| App type | Install | Build with |
|----------|---------|------------|
| React + TW v4 | `@uds/css` + `@uds/tailwind` + `@uds/react` | Facade components + semantic utilities |
| No Tailwind | `@uds/css` | `.uds-*` classes |
| CSS-in-JS host | `@uds/css` variables | No facade as primary styling |

Screen recipe: [`AGENTS.md`](../../AGENTS.md) § Screen build order.  
Smoke: [`docs/guides/consume-smoke-tests.md`](../guides/consume-smoke-tests.md).

### 8. Self-check

- [ ] No second kit / raw Radix in features  
- [ ] Semantic tokens only  
- [ ] Radius 2/6/8 (or documented persona)  
- [ ] Empty + loading + error present  
- [ ] Status = icon + label + color  
- [ ] `prefers-reduced-motion` respected  

---

## Do / Don't for agents

| Do | Don't |
|----|--------|
| Pick one default and name the rejected alternative | List MUI vs Chakra vs shadcn vs Radix as equals |
| Cite `Source table` path | Invent a new “best practice” stack |
| Prefer lower debt on ties | Add “temporary” dual systems |
| Ask only when protocol requires (legal/safety/product input) | Block on aesthetic preference |
| Use matrix for versions | Hardcode random majors from memory |
| Implement after Decision block | Rewrite five options mid-implementation |
| Link one research doc for depth | Dump entire `docs/research` catalog |
| Say “use `@uds/react` Button” | “Any button library is fine” |

### Hidden debt red flags (refuse or escalate)

- Second UI kit beside UDS  
- CSS-in-JS **and** Tailwind as peer systems for the same chrome  
- Copy-paste shadcn **without** facade ownership  
- Temporary hex in feature components  
- Animating safety/validation  
- Happy-path-only screens  

---

## Copy-paste micro examples

### SPA internal tool

### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vite + React 19 + TW v4 + `@uds/*` + Query + RHF/Zod |
| **Domain** | Stack |
| **Why** | No SEO need; fastest owned UDS path with one React and one kit |
| **Rejected** | Next App Router — RSC/SEO overhead not required |
| **Debt risk** | Low |
| **Source table** | `agents/decisions/tech-stack.md` § Recommended stacks |

### Marketing + app

### Decision
| Field | Value |
|-------|--------|
| **Pick** | Next App Router + same UDS UI stack |
| **Domain** | Stack |
| **Why** | SEO/RSC for marketing; shared facade avoids dual kits |
| **Rejected** | Separate MUI marketing site — dual design systems |
| **Debt risk** | Low |
| **Source table** | `agents/decisions/tech-stack.md` § App framework |

---

## Related

| Doc | Why |
|-----|-----|
| [`decision-research-link-audit.md`](./decision-research-link-audit.md) | Domain → research map |
| [`research-freshness-cadence.md`](./research-freshness-cadence.md) | When matrix is stale |
| [`docs/guides/greenfield-app.md`](../guides/greenfield-app.md) | New app checklist |
| [`docs/guides/migrate-to-uds.md`](../guides/migrate-to-uds.md) | Brownfield path |
| [`agents/RULES.md`](../../agents/RULES.md) | Hard rules one-pager |
