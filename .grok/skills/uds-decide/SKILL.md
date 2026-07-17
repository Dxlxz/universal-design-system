---
name: uds-decide
description: >
  Makes decisive design and tech-stack choices using UDS decision tables
  (UI/UX/HCI/A11y/DX/taste/content/tech-stack). Use when choosing look & feel,
  patterns, libraries, frameworks, or when the user says "decide", "which
  should we use", "pick a stack", "pros cons", or the agent is listing too many
  options without committing.
---

# UDS decide skill

**Motto:** *Simple. Optimal. No hidden debt.*

## Steps

1. Read `agents/decisions/00-decision-protocol.md`
2. Open the domain file:
   - Personality → `taste-and-feel.md`
   - Look/chrome → `ui.md`
   - Flow/states → `ux.md`
   - Interaction science → `hci.md`
   - Accessibility → `a11y.md`
   - Implementation quality → `dx.md` (includes naming · version · docs)
   - Libraries/frameworks → `tech-stack.md`
   - Copy → `content.md`
   - Naming / SemVer / docs placement → `docs/guides/naming-standardization-versioning-playbook.md` + `CHEATSHEET` rows
3. Prefer ⭐ **DEFAULT** rows unless constraints force another row
4. Emit the **Decision** block (table) from the protocol
5. Implement — do not re-open the decision mid-task without new constraints

## Forbidden

- Equal-weight laundry lists of MUI vs Chakra vs shadcn vs …
- “It depends” without a pick and a default assumption
- Adding dependencies that fail the package-add rule in `tech-stack.md`

## Stack shortcuts

| Context | Pick |
|---------|------|
| React app, no SEO need | Stack A — Vite + `@uds/*` |
| SEO / marketing + app | Stack B — Next + `@uds/*` |
| Vue/Svelte team | Stack C — `@uds/css` only |
