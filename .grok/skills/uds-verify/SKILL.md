---
name: uds-verify
description: >
  Runs and fixes the Universal Design System verification gate
  (test:tokens → lint → typecheck → test → build). Use when the user says
  verify, green build, CI fail, typecheck, or before considering a change done.
---

# UDS verify skill

**Motto:** *Simple. Optimal. No hidden debt.*

## Command (repo root)

```bash
pnpm run verify
```

Order: `test:tokens` → `lint` → `typecheck` → `test` → `build`.

## When verify fails

1. Read the **first** error block — fix root cause, not symptoms.  
2. Re-run the **single** failing script if faster:
   - `pnpm run test:tokens`
   - `pnpm run lint`
   - `pnpm run typecheck`
   - `pnpm run test`
   - `pnpm run build`
3. Do not claim “done” while verify is red.  
4. UI changes: also [`agents/PR-CHECKLIST-UI.md`](../../../agents/PR-CHECKLIST-UI.md).  
5. API/data/jobs: also [`agents/PR-CHECKLIST-FULLSTACK.md`](../../../agents/PR-CHECKLIST-FULLSTACK.md).

## Token failures

- Required CSS variables missing → `packages/tokens` + fixture list  
- See `packages/tokens/test/required-vars.test.mjs`

## Scope

| Context | Action |
|---------|--------|
| Whole monorepo | `pnpm run verify` |
| Single package | `pnpm --filter @uds/<name> <script>` if defined |
| Playground only | Still prefer root verify before merge |

## Related

- Golden path: `docs/guides/golden-path-fullstack.md`  
- Contributing: `docs/guides/contributing-day1.md`
