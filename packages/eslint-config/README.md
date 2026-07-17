# `@uds/eslint-config`

Shared ESLint **flat config** for Universal Design System consumers.

## What it does

Bans raw UI kit imports in application code so screens go through the **`@uds/react` facade** (or `@uds/css` + `.uds-*` classes):

| Banned | Use instead |
|--------|-------------|
| `@heroui/*` | `@uds/react` |
| `@mui/*` | `@uds/react` |
| `antd` | `@uds/react` |
| `@chakra-ui/*` | `@uds/react` |
| `@radix-ui/*` in feature code | `@uds/react` |

The rule set ignores `packages/react` / `packages/css` so the design system itself can depend on Radix.

## Install

```bash
pnpm add -D @uds/eslint-config eslint
```

## Usage (ESLint 9 flat config)

```js
// eslint.config.js
import uds from "@uds/eslint-config";

export default [
  ...uds.configs.recommended,
  // your app rules…
];
```

Or import the array directly:

```js
import { recommended } from "@uds/eslint-config";

export default [...recommended];
```

## Notes

- Requires **ESLint ≥ 9** (flat config).
- This is **not** a full anti-slop / gradient AST ban — only import-path bans.
- Combine with product TypeScript strictness and `agents/BANNED-PATTERNS.md` for visual guardrails.
