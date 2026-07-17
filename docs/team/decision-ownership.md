# Decision ownership

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

Domain → owner role map for UDS and companion backend decisions. Owners **maintain the tables** and **have final call** when a pick is contested. Agents and contributors still use the protocol; owners resolve exceptions and promote new defaults.

**Companions**

| Doc | Role |
|-----|------|
| [`agents/decisions/README.md`](../../agents/decisions/README.md) | FE / product decision makers index |
| [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md) | How to decide; when to ask |
| [`agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md) | One-screen FE defaults |
| [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) | One-screen BE defaults |
| [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md) | Full backend tables |
| [`docs/research/agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md) | Agent pick flow |
| [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) | What wins when docs disagree |
| [`docs/team/review-matrix.md`](./review-matrix.md) | Who approves PRs |
| [`docs/team/agent-vs-human.md`](./agent-vs-human.md) | Agent escalate list |
| [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) | RFC / ADR practices |

---

## 1. Domain → owner role

Roles are **functions**, not job titles. One person may wear several hats on a small team.

| Domain | Owner role | Source of defaults | Final call when contested |
|--------|------------|--------------------|---------------------------|
| **Taste & feel** | **Designer** (DS eng secondary) | [`agents/decisions/taste-and-feel.md`](../../agents/decisions/taste-and-feel.md) | Designer; eng lead if ship-block |
| **UI** (chrome, tokens use, components look) | **DS eng** | [`agents/decisions/ui.md`](../../agents/decisions/ui.md) · [`docs/design/design-system.md`](../design/design-system.md) | DS eng; visual SSOT wins over preference |
| **UX** (flows, states, feedback) | **Designer** + **PM** (product intent) | [`agents/decisions/ux.md`](../../agents/decisions/ux.md) | PM for *what* user must achieve; Designer for pattern quality |
| **HCI** | **Designer** / DS eng | [`agents/decisions/hci.md`](../../agents/decisions/hci.md) | DS eng if a11y/HCI vs density conflict |
| **A11y** | **A11y owner** (DS eng or designated FE) | [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) · [`wcag-checklist.md`](../design/wcag-checklist.md) | A11y owner — **not** overridable by “ship fast” |
| **DX** | **DX / DS eng** | [`agents/decisions/dx.md`](../../agents/decisions/dx.md) | DS eng for facade/repo shape |
| **Tech stack (FE)** | **Eng lead** + **DS eng** (UDS lock) | [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md) · [`frontend-decisions.md`](../design/frontend-decisions.md) | Eng lead for app stack; DS eng for UDS-imposed bans (no dual kit, TW4 for facade) |
| **Content** | **PM** / content owner; Designer for empty-state voice | [`agents/decisions/content.md`](../../agents/decisions/content.md) | PM for product voice; legal for regulated copy |
| **Backend architecture** | **Backend eng** / eng lead | [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md) · cheatsheet | Backend eng; eng lead on multi-service extract |
| **Security** | **Security** (or eng lead proxy) | Backend security research + authz guides | Security on exceptions; never agent-alone |
| **Ops / deploy** | **Ops** / platform eng | Backend ops research · release guides | Ops for prod; eng lead for CI policy |
| **Governance / versioning** | **Eng lead** + **DS eng** | [`docs/governance/*`](../governance/versioning.md) · [naming playbook](../guides/naming-standardization-versioning-playbook.md) | Eng lead for publish; DS eng for package API breaks |
| **Naming · file conventions** | **Eng lead** + **DS eng** | [naming research](../research/top-naming-standardization-versioning-docs-2026.md) | Agents follow CONFLICT-ORDER locks; humans own dialect exceptions |
| **Research (evidence)** | Author + domain owner to *promote* | [`docs/research/*`](../research/README.md) · [`docs/backend/research/*`](../backend/research/) | Domain owner must promote ⭐ into decision tables |

---

## 2. Decision artifact map

| Artifact | Path | Who writes | Who approves promotion to “default” |
|----------|------|------------|-------------------------------------|
| Protocol | `agents/decisions/00-decision-protocol.md` | DS eng | Eng lead |
| FE domain tables | `agents/decisions/{taste,ui,ux,hci,a11y,dx,tech-stack,content}.md` | Domain owner | Owner + DS eng if UDS-wide |
| FE cheatsheet | `agents/decisions/CHEATSHEET.md` | DS eng | DS eng |
| Backend tables | `docs/backend/decisions/backend.md` | Backend eng | Backend eng / eng lead |
| Backend cheatsheet | `docs/backend/decisions/CHEATSHEET.md` | Backend eng | Backend eng |
| ADR | `docs/adr/*` | Eng lead / DS eng | Eng lead |
| RFC | issue or `docs/` proposal | Anyone | Stakeholders per RFC scope |
| Decision block | PR description | Author (human or agent) | Reviewer of that PR |
| Visual SSOT | `docs/design/design-system.md` | Designer + DS eng | Designer + DS eng |
| Runtime tokens | `packages/tokens` | DS eng | DS eng (+ designer on visual) |

**Promotion rule:** A research `top-*` doc does **not** change product defaults until the matching **decision table / cheatsheet** row is updated and reviewed by the domain owner.

---

## 3. PM vs DS owner — who has final call?

Use this when product pressure and system integrity disagree.

| Question type | Final call | Why |
|---------------|------------|-----|
| **What problem are we solving?** / scope / priority | **PM** | Product outcome ownership |
| **Does this flow need a wizard vs single page?** (with equal a11y) | **PM** with Designer input | User journey |
| **Regulated or legal copy** | **PM + legal** | Liability |
| **Which plan unlocks which feature?** (billing product rules) | **PM** | Entitlements business rules |
| **May we use a second UI kit for speed?** | **DS eng** (almost always **no**) | Dual-kit ban; hidden debt |
| **Radius, type scale, status colors, motion tiers** | **DS eng / Designer** | Visual SSOT |
| **Soft-saas persona as default for all products?** | **Designer + eng lead**; not silent agent pick | Brand identity |
| **WCAG fail “acceptable for MVP”?** | **A11y owner** (default **no** on facade) | Merge gate |
| **Prop rename on `@uds/react`** | **DS eng** | Package contract |
| **App uses Vite vs Next** | **Eng lead** (constraints: SEO etc.) | Stack fit; UDS works on both |
| **Raw hex in one marketing page?** | **DS eng** may allow **exception** with debt note; not a new default | Prefer tokens still |
| **Authz model (roles, tenancy)** | **PM** for product roles; **Backend + Security** for enforcement design | Server truth |
| **Ship without empty/error states?** | **DS eng / UX** — **no** for product UI | Hard rule |
| **0.x breaking change this week?** | **DS eng + eng lead** | Consumer impact; still changelog |
| **Public npm vs GitHub Packages** | **Eng lead / exec** | Distribution policy |

### Tie-breakers

1. **Safety / a11y / security** beat schedule.  
2. **Conflict order** beats opinion ([`CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md)).  
3. **Lower debt** beats novelty (protocol scoring).  
4. **Documented ⭐ default** beats re-litigating in every PR.  
5. If still tied: **eng lead** records ADR and ships one path.

```text
Product intent (PM)
    ↓
Taste / UX pattern (Designer)
    ↓
A11y / HCI gate (A11y owner)     ← can veto
    ↓
UI + tokens (DS eng)             ← owns facade purity
    ↓
Stack (Eng lead)                 ← app-level; UDS bans still apply
    ↓
Backend enforcement (Backend + Security)
```

Agents walk a similar order via the decision protocol (constraints → taste → UX → HCI/a11y → UI → DX → stack).

---

## 4. Ownership of FE decision files (detail)

| File | Owns | Typical questions |
|------|------|-------------------|
| [`taste-and-feel.md`](../../agents/decisions/taste-and-feel.md) | Designer | Persona, density, premium vs consumer |
| [`ui.md`](../../agents/decisions/ui.md) | DS eng | Color roles, radius, elevation, chrome |
| [`ux.md`](../../agents/decisions/ux.md) | Designer + PM | Flows, feedback, navigation patterns |
| [`hci.md`](../../agents/decisions/hci.md) | Designer / DS eng | Cognitive load, Fitts, focus |
| [`a11y.md`](../../agents/decisions/a11y.md) | A11y owner | Contrast, status, reduced motion, WCAG picks |
| [`dx.md`](../../agents/decisions/dx.md) | DS eng | Facades, lint, repo shape for builders |
| [`tech-stack.md`](../../agents/decisions/tech-stack.md) | Eng lead + DS eng | Framework, state, packages |
| [`content.md`](../../agents/decisions/content.md) | PM / content | Tone, empty/error strings, i18n impact |

---

## 5. Ownership of backend decision surfaces

| Surface | Owner | Notes |
|---------|-------|-------|
| [`docs/backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) | Backend eng | Instant defaults |
| [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md) | Backend eng | Full comparison tables |
| Auth / sessions / RBAC guides | Backend eng + Security | [`rbac-server.md`](../backend/guides/rbac-server.md), sessions, RLS |
| Billing webhooks / ledger | Backend eng + PM (rules) | [`stripe-webhooks-ledger.md`](../backend/guides/stripe-webhooks-ledger.md) |
| Ops / deploy / preview | Ops + backend eng | Deploy, health, preview DB |
| Observability | Backend eng | Sentry / OTel defaults in cheatsheet |
| FE presentation of API data | FE eng + UDS | JSON in; UDS chrome out — no server-driven dual UI kit |

Backend picks still emit the same **Decision block** shape; set **Domain** to `Stack` or note `Backend` in Why/Source.

---

## 6. Changing a default (process)

```text
1. Problem / evidence (issue, research link, measured debt)
2. Draft new ⭐ row in the domain table (and cheatsheet if one-liner)
3. Domain owner review
4. If cross-cutting API or multi-package → RFC or ADR
5. Implement packages/docs/guides
6. PR with Decision block + review-matrix approvers
7. Changelog / Changeset if public contract moves
```

**Do not:** change only a research doc and assume agents will “just know.”

**Do not:** agent-edit cheatsheet defaults without human domain owner on the PR.

---

## 7. Escalation cheat sheet (agents + humans)

| Situation | Escalate to |
|-----------|-------------|
| Legal / compliance wording | PM + legal |
| Security exception | Security / eng lead |
| New default persona | Designer + eng lead |
| Dual kit pressure | DS eng (reject path) |
| Breaking `@uds/*` API | DS eng + eng lead |
| Publish / registry | Eng lead / Ops |
| Authz product roles | PM + backend |
| Billing plan meaning | PM + backend |
| A11y vs deadline | A11y owner (document residual risk if exec accepts) |

See also: [`agent-vs-human.md`](./agent-vs-human.md) § escalate list.

---

## 8. RACI (summary)

| Activity | PM | Designer | DS eng | FE eng | Backend | Eng lead | Agent |
|----------|----|----------|--------|--------|---------|----------|-------|
| Product scope | **A** | C | C | C | C | C | — |
| Visual SSOT | C | **A** | **R** | I | — | I | I (read) |
| Facade components | I | C | **A/R** | C | — | I | **R** (impl) |
| Product screens | **A** | C | C | **R** | I | I | **R** (impl) |
| Stack defaults (app) | C | I | C | C | C | **A** | **R** pick ⭐ |
| UDS stack bans | I | I | **A** | R | — | **A** | R (enforce) |
| Authz enforcement | C | — | — | I | **A/R** | C | R (impl only) |
| Billing ledger | **A** (rules) | — | — | I | **R** | C | R (impl) |
| Publish packages | I | I | **R** | I | — | **A** | — |
| Decision tables | C | **R** (taste/ux) | **A** (system) | C | **R** (BE) | **A** (cross) | propose only |

**R** = responsible · **A** = accountable · **C** = consulted · **I** = informed.

---

## 9. Related review severity

When ownership is clear, review severity still follows [`review-matrix.md`](./review-matrix.md):

- Tokens / CSS / `@uds/react` → **DS eng** blocking  
- Product UI → **FE eng** blocking  
- Authz / billing webhooks → **Backend + Security** blocking  
- Docs-only → domain author; research promote → domain owner  

---

## 10. One-page ownership card

| If the fight is about… | Call |
|------------------------|------|
| Brand / persona / “does it feel right?” | **Designer** |
| Token, facade, dual kit, radius, status | **DS eng** |
| What the user must accomplish | **PM** (+ Designer pattern) |
| Can users with disabilities use it? | **A11y owner** |
| Which framework/library in the app | **Eng lead** (within UDS bans) |
| Server authz / secrets / webhooks | **Backend + Security** |
| Ship / version / publish | **Eng lead** (+ DS eng for API) |
| Chatty agent options | **Nobody** — use ⭐ default + Decision block |
