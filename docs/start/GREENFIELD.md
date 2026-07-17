# Greenfield — new app on UDS

Everything you need is **in this repository folder**.

```text
1. Read ../../AGENTS.md
2. INSTALL.md (workspace or npm packages)
3. Scaffold app under apps/ (or external repo + packages)
4. CHEATSHEET → first screens with empty/loading/error
5. Backend: docs/backend/ if you have an API
6. pnpm run verify (from root)
```

## Defaults

| Layer | Pick |
|-------|------|
| UI | `@uds/react` + TW v4 |
| Host | Vite (tools) or Next (SEO) |
| Data UI | TanStack Query |
| Forms | RHF + Zod |
| API | tRPC internal / REST public |
| DB | Postgres + one ORM |

Cheatsheet: [`../../agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md).  
Full phase templates + modules/consume: [`../guides/consistency-phases-modules-playbook.md`](../guides/consistency-phases-modules-playbook.md).  
Naming · files · SemVer · docs placement: [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md).  
**Prove first:** [`../guides/golden-path-fullstack.md`](../guides/golden-path-fullstack.md).

### Phase plan (copy)

```text
P0  Open this UDS folder · AGENTS · INSTALL
P1  App shell + ThemeProvider + CSS order
P2  Auth + layout chrome (UDS only)
P3  Core CRUD screens + empty/loading/error
P4  API contracts (errors, cursor lists)
P5  Jobs/webhooks if needed
P6  Hardening (a11y, verify, monitoring)
```

## First screen order

1. Layout  
2. Tokens / surfaces  
3. Facade components  
4. Empty + loading + error  
5. [`../../agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  
6. [`../../agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)

## Don’t

- Second UI kit  
- Skipping async states  
- Ignoring this folder’s `AGENTS.md`

**Done when:** one real screen on UDS + agents use root `AGENTS.md`.
