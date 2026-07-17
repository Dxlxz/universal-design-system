# Day one — optional demos (prove the factory)

**Purpose:** Clone this repo and **prove** UI + reference API in minutes.  
**Not required** for everyday **reference** use of UDS in your product.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17  
**Consume model:** [`consume-overview.md`](./consume-overview.md)

---

## When to use day1

| Use day1 | Skip day1 |
|----------|-----------|
| Learning UDS / onboarding | Product already on `@uds/*` |
| Contributing to this monorepo | Agents only need AGENTS + packages |
| CI / smoke confidence | Pure docs reading |

---

## 5 minutes

```bash
# from this repo root
pnpm install
pnpm day1
```

```mermaid
sequenceDiagram
  participant H as You
  participant V as Vite :5173
  participant P as /api proxy
  participant A as API :8787

  H->>H: pnpm day1
  H->>V: Open Full-stack slice
  V->>P: GET/POST items
  P->>A: /v1/items
  A-->>V: JSON data or error code
  V->>V: Skeleton Empty Alert list
```

1. Open **http://127.0.0.1:5173**  
2. Find **Full-stack slice**  
3. Loading → empty (or list) → create an item  
4. If API is down: error Alert + Retry + hint to run `pnpm day1`

| Process | Port | Role |
|---------|------|------|
| Vite playground | 5173 | Demo UI (`@uds/react`) |
| `@uds/api` | 8787 | In-memory reference API |
| Proxy | `/api/*` → API | Same-origin, no CORS fight |

---

## What you just proved

| Layer | Proof |
|-------|--------|
| Tokens + facade | `@uds/react` chrome on the page |
| Async trio | Skeleton / EmptyState / Alert error |
| JSON not UI | Items from API JSON only |
| Stable errors | Invalid create → `VALIDATION_ERROR` |
| One folder SSOT | No nested mini-kit |

**Not proved:** production multi-tenant SaaS, real Postgres, published npm (use product architecture docs for that).

---

## Verify before you change UDS itself

```bash
pnpm run verify
pnpm --filter @uds/playground-vite lint   # dual-kit ban
pnpm smoke:api:ci                         # API one-shot smoke
```

| Command | Gate |
|---------|------|
| `pnpm run verify` | tokens → lint → typecheck → test → build |
| `pnpm smoke:api:ci` | health + list + create + validation error |
| playground lint | no MUI/Ant/raw Radix in demos |

---

## Next

| Goal | Doc |
|------|-----|
| Reference + packages in product | [`consume-overview.md`](./consume-overview.md) |
| Longer golden path | [`golden-path-fullstack.md`](./golden-path-fullstack.md) |
| Greenfield product | [`greenfield-app.md`](./greenfield-app.md) · [`../start/GREENFIELD.md`](../start/GREENFIELD.md) |
| Product C4 | [`../architecture/c4-default-saas.md`](../architecture/c4-default-saas.md) |
| Agent rules | [`../../AGENTS.md`](../../AGENTS.md) |
| Laws on UI | [`../../agents/LAWS-CHEATCARD.md`](../../agents/LAWS-CHEATCARD.md) |

## Stop (day1)

`Ctrl+C` in the terminal running `pnpm day1` stops API + Vite.
