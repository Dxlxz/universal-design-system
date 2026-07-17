# Day one — pull and use this folder

**Purpose:** Clone/open Universal Design System and have a **working full-stack slice** without hunting.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

---

## 5 minutes

```bash
# from this repo root
pnpm install
pnpm day1
```

1. Open **http://127.0.0.1:5173**  
2. Find **Full-stack slice**  
3. You should see loading → empty (or list) → create an item  
4. If API is down: error Alert + Retry + hint to run `pnpm day1`

| Process | Port |
|---------|------|
| Vite playground | 5173 |
| `@uds/api` | 8787 |
| Proxy | UI `/api/*` → API `/*` |

---

## What you just proved

| Layer | Proof |
|-------|--------|
| Tokens + facade | `@uds/react` chrome on the page |
| Async trio | Skeleton / EmptyState / Alert error |
| JSON not UI | Items from API JSON only |
| Stable errors | Invalid create → `VALIDATION_ERROR` |
| One folder | No nested kit to copy |

---

## Verify before you change things

```bash
pnpm run verify
pnpm --filter @uds/playground-vite lint   # dual-kit ban
```

---

## Next

| Goal | Doc |
|------|-----|
| Longer golden path | [`golden-path-fullstack.md`](./golden-path-fullstack.md) |
| Greenfield product | [`greenfield-app.md`](./greenfield-app.md) · [`../start/GREENFIELD.md`](../start/GREENFIELD.md) |
| Agent rules | [`../../AGENTS.md`](../../AGENTS.md) |
| Laws on UI | [`../../agents/LAWS-CHEATCARD.md`](../../agents/LAWS-CHEATCARD.md) |

## Stop (day1)

`Ctrl+C` in the terminal running `pnpm day1` stops API + Vite.
