# UDS hard rules (agent quick list)

**Motto:** *Simple. Optimal. No hidden debt.*  
**Optimal** = right-sized (floor met; no over-engineering unless forced or user asks).  
**Pressed:** **Consistency** — [`docs/design/consistency.md`](../docs/design/consistency.md) · **Reusability** — [`docs/design/reusability.md`](../docs/design/reusability.md).  
**Laws cheat card:** [`LAWS-CHEATCARD.md`](./LAWS-CHEATCARD.md) · full catalog [`docs/research/top-frontend-laws-rules-books-2026.md`](../docs/research/top-frontend-laws-rules-books-2026.md).  

Full research: `docs/research/design-system-rules.md`.  
Decide with: `agents/decisions/`.  
Banned detail: [`BANNED-PATTERNS.md`](./BANNED-PATTERNS.md) · gallery: [`docs/design/anti-slop-gallery.md`](../docs/design/anti-slop-gallery.md).  
Full-stack research: [`docs/research/full-stack-design-system-2026.md`](../docs/research/full-stack-design-system-2026.md) · AI slop: [`docs/research/ai-slop-anti-patterns-2026.md`](../docs/research/ai-slop-anti-patterns-2026.md).

---

## Non-negotiables

| # | Rule |
|---|------|
| 1 | **Owned seam, ladder not mandate** — own semantic tokens + `.uds-*` + status/a11y/error vocabulary; **compose before wrapping**; re-export a pass-through wrapper; a second kit stays banned (§11). Ladder + scope: [ADR 0002](../docs/adr/0002-owned-layer-scope.md) |
| 2 | **Semantic tokens only** in product UI — no hex / no primitive ramps |
| 3 | **Brand ≠ status** — themes change brand; status vocabulary fixed |
| 4 | **Semantic radius contract** — use `--radius-*` tokens and one documented product scale; current base is 2/6/8, not a mandatory persona; no magic radii |
| 5 | **Motion tiers** — 0 / ≤150 / 200 / 300; safety = 0ms |
| 6 | **Status = icon + label + color** — never color-only or emoji |
| 7 | **Async trio** — loading + empty + error on data surfaces |
| 8 | **WCAG 2.2 AA** intent — focus ring, keyboard, labels, targets |
| 9 | **One primary CTA** per view |
| 10 | **Decide** — Decision table from protocol; no option laundry lists |
| 11 | **No dual design systems** in one app |
| 12 | **Form fill = card surface** on canvas background |
| 13 | **Anti-slop** — no generic default-kit chrome, glow-orb decoration, template-card layouts, badge spam, cardocalypse, or vague SaaS copy |
| 14 | **JSON not UI** — APIs return stable data/errors; client owns chrome via UDS |
| 15 | **Server authz + secrets** — never UI-only permission; never secrets in the client |
| 16 | **One ORM · one job system** per product workload — no dual platforms |
| 17 | **Naming dialect** — camelCase TS · Pascal components · kebab CSS/packages · snake_case DB · camelCase JSON · map at boundary |
| 18 | **Standardize policy · normalize data** — one facade/status/lint; canonical shapes at Zod/API edge |
| 19 | **SemVer honesty** — public token/class/prop renames need Changeset + deprecation; see `docs/governance/versioning.md` |
| 20 | **Docs SSOT in git** — README + AGENTS + llms.txt + CHEATSHEET; research informs, decisions win |
| 21 | **Reuse first** — use/extend `@uds/*`, shared modules, stable contracts before inventing local chrome or snowflake APIs |
| 22 | **Compose → system PR → domain-local** — promote shared primitives when 2+ uses; no forked `components/ui` drift |
| 23 | **Optimal = right-sized** — never below quality floor (async trio, authz, tokens); never above ceiling without force or user ask |
| 24 | **Consistency first** — one facade, one status vocab, one error shape, one naming dialect; dual systems = debt |
| 25 | **HCI floor** — Fitts (targets), Hick (one primary), Jakob (familiar patterns), Nielsen status/errors; WCAG 2.2 AA intent |

Naming / version playbook: [`docs/guides/naming-standardization-versioning-playbook.md`](../docs/guides/naming-standardization-versioning-playbook.md).  
Consistency: [`docs/design/consistency.md`](../docs/design/consistency.md).  
Reusability: [`docs/design/reusability.md`](../docs/design/reusability.md).

---

## Before you code

1. `AGENTS.md`  
2. `agents/decisions/CHEATSHEET.md` + domain table (FE) · `docs/backend/decisions/CHEATSHEET.md` (BE)  
3. Emit **Decision** block if choosing among options  
4. Implement with tokens/facade (and server truth for authz/data)  
5. Match naming matrix for the layer you touch (TS / CSS / DB / API / files)  

---

## Before you claim done

1. `agents/PR-CHECKLIST-UI.md` (+ full-stack checklist in anti-slop gallery when API/auth/jobs touch)  
2. No banned patterns (`BANNED-PATTERNS.md`)  
3. A11y smoke (keyboard + focus)  
4. Empty/loading/error if async  
5. No option spam / invented components outside inventory  
6. Names + file paths match package dialect; no second JSON/status dialect  
7. Public package API change → Changeset intent (when publish path applies)  
8. Agent/docs paths updated if you moved SSOT  
