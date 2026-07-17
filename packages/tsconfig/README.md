# `@uds/tsconfig`

Shared TypeScript bases for UDS packages.

| Config | Use |
|--------|-----|
| `@uds/tsconfig/base.json` | Shared strict defaults |
| `@uds/tsconfig/react-library.json` | `@uds/react` and other React libraries |
| `@uds/tsconfig/node.json` | CLI / Node tooling packages |

```json
{
  "extends": "@uds/tsconfig/react-library.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

tsup consumers should preserve `"use client"` directives when bundling React client modules (do not strip them in the banner/footer).
