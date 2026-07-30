---
name: uds-design-ssot
description: >
  Audits and fixes Universal Design System consistency — semantic radius tokens and
  documented base/persona scales, motion tiers, facade rules, CSS pipeline, and
  doc/code drift. Use when the user mentions design system, tokens, radius, theme
  bridge, foundation, anti-slop, or "design SSOT"; or after UI kit changes.
---

# UDS design SSOT playbook

## Conflict order

1. `docs/design/design-system.md` — visual tokens
2. `docs/design/frontend-decisions.md` — stack / anti-slop
3. Runtime CSS — `packages/tokens` → `@uds/css`
4. `DESIGN.md` — architecture
5. Research / NDOS — evidence only

## Locked constants

| Topic | Lock |
|-------|------|
| Scope | `@uds/*` · GitHub Packages |
| Kit | `@uds/react` facade (Radix); screens never import raw kits |
| CSS | tokens → foundation → components → themes |
| Radius | Semantic `--radius-*` tokens; current base is 2 / 6 / 8, while persona is product-selectable |
| Motion | 0 · ≤150 · 200 · 300 ms |
| Brand vs status | brand themable; status fixed |
| React | Tailwind v4 **required** peer |
| Status | danger/warning/success/neutral/info |
| CSS / tokens | kebab `--*` · `.uds-*` |
| JSON / packages | camel JSON · `@uds/kebab` |

## Audit checklist

```
- [ ] AGENTS.md + conflict order still accurate
- [ ] tokens.css exposes the documented base radii and --brand-h
- [ ] Features use semantic radius tokens; no product-local magic scale
- [ ] Persona selection, when present, is documented and uses token overrides
- [ ] No unbranded default-kit chrome, Inter-only identity, or emoji status in samples
- [ ] No second status synonym (error vs danger)
- [ ] Public token/class renames have deprecation + version note
- [ ] COMPONENT-INVENTORY matches exports
- [ ] Playgrounds import @uds/css (+ tailwind for React)
- [ ] Naming playbook dialects respected in packages/
```

Naming · version: `docs/guides/naming-standardization-versioning-playbook.md`

## Output format

```
Design SSOT: PASS | DRIFT
- Kit/pipeline: …
- Radius/motion: …
- Fixes: …
```
