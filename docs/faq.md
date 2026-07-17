# UDS FAQ

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

---

## Start

### What do I pull?
**This whole repository** (https://github.com/Dxlxz/universal-design-system). There is no nested mini-kit.

### Do I run my product inside this repo?
**Usually no.** Primary use is **reference** + install `@uds/*` into **your** product app. Playgrounds (`apps/*`) are demos. See [`guides/consume-overview.md`](./guides/consume-overview.md).

### Do I need `pnpm day1` every day?
**No.** Day1 proves demos. Reference/product work only needs the clone + packages + agents.

### Greenfield or brownfield?
| New product | Existing UI |
|-------------|-------------|
| [`start/GREENFIELD.md`](./start/GREENFIELD.md) | [`start/BROWNFIELD.md`](./start/BROWNFIELD.md) |

### Install only packages?
[`start/INSTALL.md`](./start/INSTALL.md) — monorepo `workspace:*` or published `@uds/*`.

### Prove full-stack in one sitting?
[`guides/golden-path-fullstack.md`](./guides/golden-path-fullstack.md)

---

## Motto & principles

### Why not put Consistency / Reusable in the motto?
They are **pressed principles** under the motto so the slogan stays three beats.  
→ [`design/consistency.md`](./design/consistency.md) · [`design/reusability.md`](./design/reusability.md)

### What does Optimal mean?
**Right-sized** — quality floor met; ⭐ default; no over-engineering unless forced or you ask. Not “best stack on the internet.”

---

## Design system

### React without Tailwind?
Use `@uds/css` + `.uds-*` only — **not** `@uds/react` (requires TW v4).

### Vue / Svelte?
Tokens + CSS + guides in v1. No `@uds/vue` yet.

### Can the API return CSS classes?
**No.** JSON not UI. Client paints with UDS.

### Dual kit “just for one screen”?
**Banned.** Dual design systems = hidden debt.

### Status color “error” vs “danger”?
Public vocab is **`danger`**. Map legacy `error` at boundaries.

---

## Agents

### What should an agent read first?
`AGENTS.md` → `agents/decisions/CHEATSHEET.md` → skill if matches → laws card for UI.

### Option laundry lists?
**Forbidden.** Open decision table → pick ⭐ → Decision block.

### Full-stack PR done means?
UI checklist **and** [`agents/PR-CHECKLIST-FULLSTACK.md`](../agents/PR-CHECKLIST-FULLSTACK.md) when API/data/jobs touch.

---

## Backend

### Is there `@uds/server`?
**No.** Backend is `docs/backend/*` + reference `apps/api` / `apps/worker` + `@uds/validation`.

### Default architecture?
**Modular monolith** + optional workers. Microservices only with measured force.

---

## Versioning & consume

### Workspace or npm?
| Product in this monorepo | Separate repo |
|--------------------------|---------------|
| `workspace:*` ⭐ | npm `@uds/*` ⭐ |

Git **submodule** ⚠️ only if you pin full UDS source and accept ops pain.

### Breaking change on 0.x?
Allowed between minors until 1.0 — **still** Changeset + changelog.  
→ [`governance/versioning.md`](./governance/versioning.md)

---

## Laws & a11y

### Must we be legally WCAG certified?
Ship **WCAG 2.2 AA intent** by default. Jurisdiction (ADA/EAA/508) is product-specific — not legal advice.  
→ [`research/top-frontend-laws-rules-books-2026.md`](./research/top-frontend-laws-rules-books-2026.md) · [`agents/LAWS-CHEATCARD.md`](../agents/LAWS-CHEATCARD.md)

---

## Where is X?

| Need | Path |
|------|------|
| Glossary | [`glossary.md`](./glossary.md) |
| Master index | [`INDEX.md`](./INDEX.md) |
| Folder map | [`STRUCTURE.md`](./STRUCTURE.md) |
| FE how-tos | [`guides/README.md`](./guides/README.md) |
| Backend | [`backend/README.md`](./backend/README.md) |
| Research | [`research/README.md`](./research/README.md) |
| Contribute | [`governance/contributing.md`](./governance/contributing.md) · root `CONTRIBUTING.md` |
| Security | root `SECURITY.md` |
