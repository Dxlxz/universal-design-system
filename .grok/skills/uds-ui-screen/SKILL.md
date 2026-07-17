---
name: uds-ui-screen
description: >
  Builds UI screens the UDS way — wireframe → facade/tokens → empty/skeleton/error
  → anti-slop checklist. Use when adding pages, dashboards, forms, dialogs, or
  when the user says "new screen", "build the UI", or "match the design system".
---

# UDS UI screen playbook

## Build order

1. Structure (layout regions)
2. Surfaces (`bg-background`, cards `bg-card`)
3. Components from `@uds/react` or `.uds-*`
4. Typography (`Heading` / `Text` or `.uds-type-*`)
5. Empty + loading + error states (**required**)
6. Focus / keyboard / reduced-motion
7. `agents/BANNED-PATTERNS.md` + `agents/PR-CHECKLIST-UI.md`
8. Names: Pascal components · status vocab fixed · no raw hex · file paths kebab/package dialect
9. **Reuse:** `@uds/react` / inventory first; compose; no local generic Button/Empty if facade has it (`docs/design/reusability.md`)
10. **Consistency:** same tokens/status/facade (`docs/design/consistency.md`)
11. **Laws card 30s review:** `agents/LAWS-CHEATCARD.md` (Fitts · Hick · Jakob · Nielsen · WCAG)

## Import rules

```tsx
// ✅
import { Button, Card, Input } from "@uds/react";

// ❌
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@mui/material";
```

## Consumer matrix

| Stack | Use |
|-------|-----|
| React + Tailwind v4 | `@uds/css` + `@uds/tailwind` + `@uds/react` |
| No Tailwind | `@uds/css` + `.uds-*` only |
| CSS-in-JS | CSS vars from `@uds/css` only |

## Recipes

See `agents/SCREEN-RECIPES.md` (settings form, dashboard, confirm dialog).
