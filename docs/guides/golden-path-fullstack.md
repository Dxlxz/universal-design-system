# Golden path — full-stack slice on UDS

**Purpose:** Prove Full-Stack UDS in one sitting: **API + UI chrome + async states + verify**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Timebox:** ~30–90 minutes depending on familiarity.  
**Last updated:** 2026-07-17

**Entry:** this whole folder · [`AGENTS.md`](../../AGENTS.md) · [`../start/GREENFIELD.md`](../start/GREENFIELD.md)

---

## Outcome

You will have:

1. Reference API running (`@uds/api`) with list + create items  
2. Understanding of **JSON not UI** + stable error codes  
3. A UI surface (playground or your app) using **`@uds/react`** with empty/loading/error  
4. Green **`pnpm run verify`** (or documented subset)

---

## P0 — Open the folder

```bash
cd "Universal Design System"   # this repo root
pnpm install
pnpm day1                      # API :8787 + Vite :5173 together
```

Open **http://127.0.0.1:5173** → **Full-stack slice** (live items).

Read (skim): `AGENTS.md` · `agents/decisions/CHEATSHEET.md` · `agents/LAWS-CHEATCARD.md` · [`DAY1.md`](./DAY1.md)

---

## P1 — API (reference)

Already started by `pnpm day1`. Or alone:

```bash
pnpm dev:api
# http://127.0.0.1:8787
```

| Call | Expect |
|------|--------|
| `GET /health` | OK health JSON |
| `GET /v1/items` | `{ data: [...] }` |
| `POST /v1/items` `{"name":"Demo"}` | `201` + item |
| `POST /v1/items` `{}` | `400` + `VALIDATION_ERROR` |
| `pnpm smoke:api` | automated smoke (API running) |

**Rules to notice:**

- Envelope is **data**, not HTML/CSS  
- Errors use `@uds/validation` codes — [`../backend/guides/error-code-registry.md`](../backend/guides/error-code-registry.md)  
- UI uses **Vite proxy** `/api` → API (no CORS required for day-one)

Optional worker:

```bash
pnpm dev:worker
```

---

## P2 — UI playground (UDS facade)

```bash
pnpm day1
# or: pnpm dev:vite  (needs API in another terminal)
# http://127.0.0.1:5173
```

**Built-in demo:** `ItemsApiDemo` — loading skeleton, empty state, error+retry, list, create.

**Checklist on any screen you build:**

- [ ] Import from `@uds/react` only  
- [ ] Semantic tokens / no raw chrome hex  
- [ ] **One** primary CTA (Hick)  
- [ ] Empty + loading + error if fetching items  
- [ ] Status = icon + label + color if you show status  
- [ ] Laws card 30s pass — `agents/LAWS-CHEATCARD.md`

### Minimal mental model (items list)

```text
loading  → Skeleton
empty    → EmptyState
error    → Alert + retry (stable code in message)
data     → list + primary create
```

---

## P3 — Agent / PR discipline

When you change code:

1. UI: [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)  
2. API/data: [`agents/PR-CHECKLIST-FULLSTACK.md`](../../agents/PR-CHECKLIST-FULLSTACK.md)  
3. Decision block if you pick stack/library  

---

## P4 — Verify

```bash
pnpm run verify
```

Tokens → lint → typecheck → test → build.

Skill: `.grok/skills/uds-verify/SKILL.md`

---

## Done when

| Gate | Pass |
|------|------|
| API | health + items list/create + validation error shape understood |
| UI | facade-only surface with async trio (real or mocked) |
| Policy | CHEATSHEET + laws card applied |
| Verify | green (or noted failures with fix plan) |

---

## Next steps (after golden path)

| Goal | Open |
|------|------|
| Real product app | [`greenfield-app.md`](./greenfield-app.md) · [`vite-react-uds.md`](./vite-react-uds.md) / [`nextjs-uds.md`](./nextjs-uds.md) |
| Hono deeper | [`../backend/guides/hono-api-starter.md`](../backend/guides/hono-api-starter.md) |
| tRPC monorepo | [`trpc-query-uds.md`](./trpc-query-uds.md) |
| Brownfield | [`../start/BROWNFIELD.md`](../start/BROWNFIELD.md) |
| Compose Postgres/Redis | [`compose-fullstack-local.md`](./compose-fullstack-local.md) |

---

## Anti-patterns on the golden path

| Smell | Prefer |
|-------|--------|
| Skip empty/error “for demo” | Always show the trio |
| Return CSS from API | JSON only |
| Add MUI “just this once” | `@uds/react` |
| Microservices for items CRUD | Keep modular monolith demo |
