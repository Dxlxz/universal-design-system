## Summary

<!-- What changed and why (1–5 sentences). -->

## Type of change

- [ ] Docs / research only
- [ ] Design system packages (`@uds/*`)
- [ ] Playground / reference apps
- [ ] Backend reference API / worker / validation
- [ ] Agent policy / skills / checklists
- [ ] CI / tooling

## Checklists

### Always

- [ ] Motto held: *Simple. Optimal. No hidden debt.*
- [ ] No dual UI kit / dual error dialect / dual consume mode
- [ ] `pnpm run verify` green (or note why subset)

### UI (`agents/PR-CHECKLIST-UI.md`)

- [ ] N/A
- [ ] Facade / tokens only · async trio · status icon+label+color
- [ ] Laws card 30s (`agents/LAWS-CHEATCARD.md`)

### Full-stack API/data/jobs (`agents/PR-CHECKLIST-FULLSTACK.md`)

- [ ] N/A
- [ ] JSON not UI · stable error `code` · Zod at edge · server authz

### Public package API

- [ ] N/A
- [ ] Changeset added (or 0.x workspace-only note)

## Day-one smoke (if you touched playground/API)

```bash
pnpm day1
# UI http://127.0.0.1:5173 — Full-stack slice
# or: pnpm smoke:api (API already running)
```

- [ ] N/A
- [ ] Items list/create works via playground proxy

## Decision block

<!-- Paste if you chose among stack/UI options. Protocol: agents/decisions/00-decision-protocol.md -->

## Test plan

- [ ] 
