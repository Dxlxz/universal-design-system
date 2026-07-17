# @uds/playground-next

Minimal **Next.js App Router** consumer of `@uds/react`.

## Setup

From the monorepo root:

```bash
npx pnpm@9.15.0 install
npx pnpm@9.15.0 --filter @uds/playground-next dev
```

## Notes

- `transpilePackages: ['@uds/react']` in `next.config.ts`
- Global CSS imports `@uds/css` + `@uds/tailwind/theme-inline.css` with Tailwind v4 via `@tailwindcss/postcss`
- `ThemeProvider` lives in a client `Providers` boundary

If `next` fails to install due to network restrictions, skip this app and use `@uds/playground-vite` instead.
