# Top TypeScript tooling (2026 research)

**Purpose:** Choose TypeScript **compiler options, transpile path, and runtime validation** for UDS packages and consumer apps — without dual type systems or silent `any`.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** TypeScript **5.8+**, `strict: true`, `noUncheckedIndexedAccess: true`, shared bases via **`@uds/tsconfig`**, `target`/`lib` **ES2022**. Typecheck with **`tsc --noEmit`**; ship JS with bundler (tsup / Vite / Next).  
**Companions:** [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`top-testing-2026.md`](./top-testing-2026.md) · [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) · `packages/tsconfig/*`

Sources: TypeScript 5.x release notes (5.0–5.8+), TS handbook (`satisfies`, `verbatimModuleSyntax`, project references), Zod / Valibot docs, SWC / esbuild / oxc / tsgo ecosystem notes 2025–2026, type-fest / ts-reset caveats.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One typecheck authority** | `tsc` (or `vue-tsc` / `svelte-check` for those stacks) owns correctness — not the bundler alone |
| **Strict + noUncheckedIndexedAccess** | Catches real product bugs; UDS base already enables both |
| **Transpile ≠ typecheck** | SWC/esbuild/oxc strip types fast; they do **not** replace `tsc --noEmit` in CI |
| **Semantic types at boundaries** | Zod/Valibot at I/O; don’t trust JSON/network shapes as TS types only |
| **Shared tsconfig bases** | Extend `@uds/tsconfig/*` — don’t fork 12 slightly different configs |
| **Path aliases disciplined** | One alias map; mirror in bundler; prefer package exports over deep relative soup |
| **No dual React types** | Align `@types/react` with React major; monorepo peer discipline |

---

## Top tools

| # | Tool | Role | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[TypeScript](https://www.typescriptlang.org)** 5.x + **tsc** | Language + typecheck | All packages & apps | ⭐ **SSOT for types** |
| **2** | **`@uds/tsconfig`** | Shared compiler bases | Monorepo packages & playgrounds | ⭐ **Default bases** |
| **3** | **tsup / Vite / Next** (SWC/esbuild under the hood) | Emit / bundle | Ship library & app JS | ⭐ **Build path**; pair with tsc |
| **4** | **[Zod](https://zod.dev)** | Runtime schema + inferred types | API/forms/env boundaries | ⭐ **Default runtime validation** |
| **5** | **[Valibot](https://valibot.dev)** | Lighter schema lib | Bundle-sensitive clients | Alt when Zod weight hurts |
| **6** | **[type-fest](https://github.com/sindresorhus/type-fest)** | Utility types | Advanced mapped types | ⭐ Use sparingly, high value |
| **7** | **vue-tsc / svelte-check** | Framework typecheck | Vue/Svelte consumers of CSS/tokens | Required on those stacks |
| **8** | **Typedoc** | API docs from types | Public package docs later | Optional; Storybook first for UI |
| **9** | **oxc / tsgo (buzz)** | Faster parse/check experiments | Watch for CI speedups | ⚠️ Evaluate; not UDS CI default yet |
| **10** | **ts-reset** | Ambient type patches | Soften DOM/lib footguns | ⚠️ **Caution** — team-wide opt-in only |

**Honorable:** ESLint `@typescript-eslint` (via `@uds/eslint-config`), tsx (run TS scripts), `tsc -b` project references, API Extractor (heavy public APIs), arktype, typia (codegen validators), total-typescript tips as training not SSOT.

---

## Comparison matrix — check vs transpile

| Tool | Typechecks? | Emits JS? | Speed | Correctness gate | Debt if sole tool |
|------|-------------|-----------|-------|------------------|-------------------|
| **tsc --noEmit** | **Yes** | No | Med | **CI gate** | N/A |
| **tsc emit** | Yes | Yes | Slowest | Strong | Slow monorepo builds |
| **SWC** | No | Yes | **Fast** | None alone | Type errors ship |
| **esbuild** | No | Yes | **Fast** | None alone | Type errors ship |
| **tsup** | Optional (tsc path) | Yes | Fast | If `dts` + separate tsc | Skipping typecheck |
| **Vite / Next** | Via plugins / separate | Yes | Fast | App must run tsc | “It built” ≠ “types OK” |
| **oxc** (ecosystem) | Partial / evolving | Yes (tools) | Very fast | Not UDS gate yet | Premature lock-in |
| **tsgo** (experimental) | Goal: faster tsc | TBD | Buzz | Watch | Not production gate 0.1 |

**Rule:** CI = **typecheck (tsc) + test + build**. Never “build succeeded” without typecheck on TS packages.

---

## TypeScript 5.x features worth using

| Feature | Since (approx) | Use when | UDS note |
|---------|----------------|----------|----------|
| **`satisfies`** | 4.9+ | Keep literal inference *and* constrain to a type | ⭐ Config maps, CVA-adjacent tables, token maps in TS |
| **`const` type params** | 5.0 | Preserve literal tuples/objects in generics | Component prop helpers, route tables |
| **Decorators (stage 3)** | 5.0 | Only if framework requires | Prefer not in UDS facade |
| **`using` / Explicit Resource Management** | 5.2 | Disposable resources | Rare in UI; fine in Node tools |
| **`import type` + verbatimModuleSyntax** | 5.0 flag | Enforce type-only import erasure | ⭐ Strong for libraries |
| **NoInfer** | 5.4 | Stop excess inference on defaults | API design for facade helpers |
| **Regular expression `v` flag types** | 5.5 | Modern regex | When validating strings |
| **Isolated Declarations readiness** | 5.5+ | Faster `.d.ts` emit pipelines | Future tsup/dts speed |
| **ESM / bundler resolution** | ongoing | `moduleResolution: "Bundler"` | ⭐ UDS base default |

### `satisfies` (prefer over double assertions)

```ts
const radii = {
  sm: 2,
  md: 6,
  lg: 8,
} as const satisfies Record<string, number>;
// radii.sm is 2 (literal), object still checked against Record
```

### `verbatimModuleSyntax` ⭐ libraries

Forces clear type-only imports so bundlers never leave ghost runtime imports:

```ts
import type { ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
```

Enable in package tsconfigs when the toolchain is ESM-clean (UDS packages are). Apps can follow once import hygiene is consistent.

---

## Strictness profile (UDS default)

From `packages/tsconfig/base.json` (0.1):

| Option | Value | Why |
|--------|-------|-----|
| `strict` | `true` | Full strict family |
| `noUncheckedIndexedAccess` | `true` | `arr[i]` is `T \| undefined` — forces real guards |
| `target` / `lib` | `ES2022` | Matches modern browsers baseline |
| `module` | `ESNext` | Bundler world |
| `moduleResolution` | `Bundler` | Vite/Next/tsup-friendly |
| `isolatedModules` | `true` | Safe transpile-by-file |
| `skipLibCheck` | `true` | CI speed; don’t typecheck all of node_modules |
| `noEmit` | `true` (bases) | Typecheck-only; emit is bundler’s job |
| `jsx` | `react-jsx` (react-library) | Modern JSX transform |

### `noUncheckedIndexedAccess` — live with it

| Pattern | Prefer |
|---------|--------|
| `map[key]` assume defined | Guard, `in`, or `??` default |
| `array[0]` as `T` | `array.at(0)`, length check, or non-null only when proven |
| Record lookups | Zod parse at boundary; typed maps with `satisfies` |

**Do not** turn it off “for speed of writing.” Fix the access.

---

## Project references in monorepos

| Approach | When | UDS 0.1 stance |
|----------|------|----------------|
| **Single package `tsc --noEmit`** | Small packages (`@uds/react`) | ⭐ Current default |
| **Solution style `tsc -b`** | Many interdependent TS packages, composite builds | Adopt when package graph + emit of `.d.ts` needs orchestration |
| **Turbo `typecheck` task** | Always | ⭐ Orchestrate per-package typecheck (already) |
| **Path to workspace packages** | `workspace:*` + package `exports` | ⭐ Prefer over brittle relative aliases |

**Guidance:** Don’t introduce `composite` + references until emit of declarations across packages is a real pain. Until then: **pnpm workspace + Turbo typecheck + `@uds/tsconfig` extends** is enough.

```text
Need faster cross-package .d.ts?
  → composite + project references + tsc -b

Only need “does this package typecheck?”
  → tsc --noEmit per package (UDS now)

Need app + lib path aliases?
  → package exports first; paths only for app src/*
```

---

## Path aliases

| Practice | Detail |
|----------|--------|
| **Prefer package names** | `import { Button } from "@uds/react"` not `../../../packages/react/src` |
| **App `@/` alias** | Map `@/*` → `./src/*` only inside one app |
| **Mirror in bundler** | Vite `resolve.alias` / TS `paths` must match |
| **Avoid** | Alias into another package’s `src` from apps (breaks publish story) |
| **Monorepo** | Workspace protocol + exports > mega `paths` map in root |

---

## Runtime types: Zod ⭐ vs Valibot

| | Zod | Valibot |
|--|-----|---------|
| **DX** | Ubiquitous, great infer | Tree-shake oriented API |
| **Bundle** | Heavier | Lighter |
| **UDS product apps** | ⭐ Default | When client bundle is tight |
| **Design system core** | Rarely needed in `@uds/react` | Same |
| **Pairing** | tRPC, RHF resolvers, env (`T3 env` style) | Same patterns |

```ts
import { z } from "zod";

const ThemeName = z.enum(["default", "soft-saas"]);
type ThemeName = z.infer<typeof ThemeName>;

// Boundary
const parsed = ThemeName.parse(input);
```

**Rule:** TypeScript types are erased. **Anything crossing trust boundaries** (HTTP, localStorage, query params, CMS) gets a schema.

---

## `@uds/tsconfig` bases

| Export | Use |
|--------|-----|
| `@uds/tsconfig/base.json` | Shared strict Node-less defaults |
| `@uds/tsconfig/react-library.json` | React packages (`DOM` + `jsx`) |
| `@uds/tsconfig/node.json` | CLI / Node tools |

```json
{
  "extends": "@uds/tsconfig/react-library.json",
  "include": ["src", "test"],
  "compilerOptions": {
    "rootDir": "."
  }
}
```

**Don’t** copy-paste compiler options into every app. Extend, then override only what differs (`paths`, `plugins`, Next-specific).

---

## Framework checkers (non-React)

| Stack | Typecheck | Notes |
|-------|-----------|-------|
| **React** | `tsc --noEmit` | UDS default |
| **Vue** | `vue-tsc --noEmit` | Tokens + `@uds/css` only in v1 (no Vue facade) |
| **Svelte** | `svelte-check` | Same CSS/tokens path |
| **Solid / others** | Their checker + tsc | Stay on CSS contract |

---

## Typedoc vs Storybook

| Need | Tool |
|------|------|
| Component visuals, a11y, controls | ⭐ **Storybook** |
| Pure function / package API reference | Typedoc (optional later) |
| Design token docs | Design docs + CSS SSOT — not Typedoc |

Don’t run two full doc platforms for the kit in 0.1.

---

## type-fest vs ts-reset

### type-fest ⭐

Utility types (`Simplify`, `SetRequired`, `LiteralUnion`, etc.). Add dependency **when a type is real and reused**. Don’t invent one-off 40-line conditional types if type-fest already solved it.

### ts-reset ⚠️ caution

Patches built-in lib types (e.g. stricter `JSON.parse`, array filter predicates). **Pros:** fewer footguns. **Cons:** ambient, repo-wide behavior change; surprising for contributors and downstream.

| Decision | Rule |
|----------|------|
| UDS packages | **No** ts-reset by default |
| Product app | Only with team agreement + docs in README |
| Prefer | Local helpers / Zod over global lib mutation |

---

## oxc / tsgo (2026 buzz)

| Project | Claim | UDS action |
|---------|-------|------------|
| **oxc** | Rust parser/linter/transformer speed | Watch for lint/transform; **don’t** drop tsc typecheck yet |
| **tsgo** / native ports | Faster typecheck experiments | Track maturity; pilot in throwaway branch before CI swap |
| **SWC / esbuild** | Production transpile | ⭐ Already via Vite/tsup/Next |

**Decision:** Performance tools welcome for **lint/emit**. **Correctness gate stays tsc** until a native checker is proven on UDS packages.

---

## Decision tree

```text
Writing @uds/* library code?
  → extends @uds/tsconfig/react-library or node
  → strict + noUncheckedIndexedAccess
  → tsc --noEmit in CI; tsup/vite for emit

App (Vite/Next) on UDS?
  → same strictness; React 18|19 peers
  → tsc in CI; bundler for dev/build

Need runtime safety on input?
  → Zod (default) or Valibot (bundle)

Vue/Svelte app using tokens/CSS only?
  → vue-tsc / svelte-check — not @uds/react

Tempted to skip tsc because esbuild is green?
  → Stop. Typecheck is mandatory.

Want ts-reset?
  → Default no. Document if app opts in.

Monorepo typecheck slow?
  → Turbo cache typecheck first
  → then consider project references / isolated declarations
  → then evaluate native checker pilots
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | TypeScript 5.8 + `@uds/tsconfig` strict/`noUncheckedIndexedAccess`; tsc typecheck + bundler emit; Zod at I/O |
| **Domain** | Tech stack / DX |
| **Why** | Correctness without hidden debt; matches repo bases; transpile tools don’t replace types |
| **Rejected** | Bundler-only “typecheck”; loose indexed access; ts-reset in core packages |
| **Debt risk** | Low |
| **Source** | docs/research/top-typescript-tooling-2026.md |
```

---

## Anti-patterns

| Don’t | Why | Do instead |
|-------|-----|------------|
| `// @ts-ignore` to ship | Hides real breaks | Fix types or narrow with Zod |
| Dual `tsc` configs that disagree on strict | Inconsistent quality | One base + small overrides |
| `paths` into other packages’ `src` | Broken when published | Workspace package imports |
| Trusting API JSON as interface only | Runtime lies | Zod parse |
| Jest + Vitest + two tsconfigs fighting | CI soup | One runner, one TS base |
| Enabling every `compilerOptions` flag from blogs | Noise, churn | UDS base + justified deltas |
| `any` for “just this component props” | Contagion | `unknown` + narrow; or proper props type |
| Shipping `@uds/react` without `tsc` in verify | Facade regressions | `pnpm run typecheck` in verify |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| `satisfies` for config objects | `as Type` wiping inference |
| `import type` for type-only | Side-effecty type imports under verbatim |
| Schema at network/env boundaries | `JSON.parse` → cast to interface |
| Extend `@uds/tsconfig/*` | Fork unrelated strictness per package |
| Keep ES2022 target aligned with browser baseline | Downlevel to ES5 “just in case” for UDS web |

---

## UDS implementation notes

| Area | Practice |
|------|----------|
| **`@uds/react`** | `tsc --noEmit` + tsup build; Vitest for unit |
| **CSS/token packages** | No TS emit required; skip or minimal |
| **CLI** | `@uds/tsconfig/node.json` |
| **Playgrounds** | App-level tsconfig extends shared bases |
| **Verify** | Root `pnpm run verify` includes typecheck |

---

## References

- TypeScript Handbook — `satisfies`, modules, project references  
- TypeScript 5.0–5.8 release notes  
- Zod / Valibot documentation  
- SWC, esbuild, tsup docs (transpile vs types)  
- type-fest, ts-reset READMEs (scope carefully)  
- UDS: `packages/tsconfig/base.json`, `react-library.json`, `node.json`  

**Last research pass:** 2026-07-17
