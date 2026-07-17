# Consume UDS from this monorepo

Until packages publish to GitHub Packages, most development uses **pnpm workspaces**.

## Layout

```
universal-design-system/
  packages/tokens   → @uds/tokens
  packages/css      → @uds/css
  packages/tailwind → @uds/tailwind
  packages/tsconfig → @uds/tsconfig
  apps/*
```

`pnpm-workspace.yaml` includes `packages/*` and `apps/*`.

## Add a consumer app

1. Create `apps/my-app` with its own `package.json`.
2. Depend on workspace packages:

```json
{
  "dependencies": {
    "@uds/css": "workspace:*",
    "@uds/tailwind": "workspace:*"
  }
}
```

3. From repo root:

```bash
npx pnpm@9.15.0 install
```

4. Import CSS from your app entry:

```ts
import "@uds/css";
import "@uds/tailwind/theme-inline.css"; // if Tailwind v4
```

## TypeScript bases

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

Add `"@uds/tsconfig": "workspace:*"` to `devDependencies` if needed.

## HTML without bundler

See [`plain-html-css.md`](./plain-html-css.md) and `apps/playground-html` (relative CSS imports).

## Scripts

| Command | Purpose |
|---------|---------|
| `pnpm run build` | Turborepo build all packages |
| `pnpm run test` | Package tests (includes tokens golden) |
| `pnpm run verify` | lint → typecheck → test → build |

## Submodule / nested clone

If you nest this repo inside another monorepo, either:

- Point pnpm workspace to `packages/*` here, or  
- Use `link:` / `workspace:` protocols from the parent — keep a **single** physical copy of `@uds/css` so CSS variables are not duplicated.
