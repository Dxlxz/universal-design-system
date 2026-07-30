# UDS glossary

**Motto:** *Simple. Optimal. No hidden debt.*  
**Purpose:** One vocabulary for humans and agents.  
**Last updated:** 2026-07-17

| Term | Meaning in UDS |
|------|----------------|
| **UDS** | Universal Design System — this whole folder (packages + agents + docs + apps) |
| **Full-Stack UDS** | FE runtime `@uds/*` **plus** backend patterns/decisions/guides and team multi-POV — **not** `@uds/server` |
| **Motto** | *Simple. Optimal. No hidden debt.* — identity slogan |
| **Simple** | Few paths; one facade; modular monolith; boring defaults |
| **Optimal** | **Right-sized** — meet quality floor; prefer ⭐; no over-engineering unless forced or user asks |
| **No hidden debt** | No dual kits, dual dialects, silent breaks, copy-paste drift, “temporary forever” |
| **Consistency** (pressed) | Same tokens, facade, status, errors, naming everywhere — [`design/consistency.md`](./design/consistency.md) |
| **Reusability** (pressed) | Build once in system/contracts; consume many — [`design/reusability.md`](./design/reusability.md) |
| **⭐ Default** | CHEATSHEET / decision-table recommended pick |
| **Decision block** | Required markdown table when choosing among options — `agents/decisions/00-decision-protocol.md` |
| **Facade** | Owned `@uds/react` (or app re-export) — features never import raw Radix/MUI/Ant |
| **`.uds-*`** | CSS kit class API for non-React / non-TW consumers |
| **Token** | CSS variable; layers primitive → semantic → component |
| **Semantic token** | Purpose-named (`--primary`, `--status-danger`) — product UI uses these |
| **Primitive token** | Raw ramp (`--blue-700`) — theme authors only |
| **Status vocab** | `danger` · `warning` · `success` · `neutral` · `info` only |
| **Brand vs status** | Brand themable; status fixed (never recolor danger for fashion) |
| **Base configuration** | Current v1 token values: radius **2/6/8**; compatible starter, not a visual persona |
| **Authority-modern** | Reference persona: radius **2/6/8**, boundaries-led hierarchy; select explicitly when it fits the product |
| **Soft SaaS** | Reference persona CSS (larger radius) — import only, don’t rewrite tokens ad hoc |
| **Async trio** | Loading + empty + error on every data surface |
| **JSON not UI** | APIs return data/error envelopes; client owns chrome via UDS |
| **AppError** | Stable server error with `code` + HTTP status — `@uds/validation` |
| **Error code** | Machine-stable string (`VALIDATION_ERROR`, …) — see error registry |
| **Modular monolith** | One deployable API + in-process modules; extract services only with force |
| **Module** | Code boundary (billing, identity) with public ports — **not** git submodule |
| **Submodule** | Git nested repo — ⚠️ not default UDS consume mode |
| **Consume modes** | `workspace:*` ⭐ · npm `@uds/*` ⭐ · git submodule ⚠️ |
| **Normalize** | Canonical data shape at boundary (UTC, money, Zod, snake→camel) |
| **Standardize** | One policy (facade, lint, status) |
| **Strangler** | Brownfield: new = UDS; freeze old kit; migrate touches; delete old |
| **SSOT** | Single source of truth (CONFLICT-ORDER decides winners) |
| **CONFLICT-ORDER** | Priority of docs when they disagree — `agents/CONFLICT-ORDER.md` |
| **CHEATSHEET** | One-screen ⭐ defaults — FE `agents/decisions/`, BE `docs/backend/decisions/` |
| **Diátaxis** | Docs types: tutorial / how-to / reference / explanation |
| **ADR** | Architecture Decision Record — durable topology/foundation choices |
| **Changesets** | Monorepo version + changelog tool for `@uds/*` |
| **0.x policy** | Breaking allowed between minors until 1.0 — still changelog |
| **Verify** | `pnpm run verify` — tokens → lint → typecheck → test → build |
| **Laws card** | Fitts · Hick · Jakob · Nielsen · WCAG — `agents/LAWS-CHEATCARD.md` |
| **Golden path** | One full-stack slice: API + UI + async states + verify — [`guides/golden-path-fullstack.md`](./guides/golden-path-fullstack.md) |
| **Reference use** | Clone UDS as SSOT; product lives elsewhere; install `@uds/*` — [`guides/consume-overview.md`](./guides/consume-overview.md) |
| **Day1** | Optional `pnpm day1` demos (Vite + API) — not required for reference use |
| **SSOT repo** | https://github.com/Dxlxz/universal-design-system |

**Related:** [FAQ](./faq.md) · [INDEX](./INDEX.md) · [STRUCTURE](./STRUCTURE.md)
