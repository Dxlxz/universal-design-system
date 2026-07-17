# Top component & code generation tooling (2026 research)

**Purpose:** Decide when to **generate** UI components, routes, API types, and scaffolding in a UDS monorepo — and when generation creates **drift** worse than hand-written code.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS stance:** Prefer **`@uds/cli` + documented recipes** over proliferating Plop/Hygen/Nx generator forests. The **facade pattern** means: **do not codegen raw Radix (or MUI) duplicates** into apps. **Tokens stay SSOT** — generators may *consume* tokens/docs, never invent parallel color/radius systems.  
**Companions:** [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`top-api-2026.md`](./top-api-2026.md) · [`top-typescript-tooling-2026.md`](./top-typescript-tooling-2026.md) · [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) · [`top-lint-format-2026.md`](./top-lint-format-2026.md) · [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) · `agents/COMPONENT-INVENTORY.md` · `DESIGN.md`

Sources: Plop/Hygen docs; Turborepo generators; Nx generators; shadcn/ui CLI model; Orval/OpenAPI codegen; jscodeshift & ts-morph codemod practice; UDS package/CLI intent in monorepo docs.

---

## Decide first: generate or write?

| Situation | Generate? |
|-----------|-----------|
| New app wired to UDS (tailwind, css order, peers) | **Yes** — `@uds/cli` / bootstrap recipe |
| New feature screen using existing `@uds/react` | **Usually no** — compose facade; agents follow `uds-ui-screen` |
| New primitive missing from inventory | **No codegen of raw Radix** — add to `@uds/react` properly |
| OpenAPI/tRPC router → TS types & fetchers | **Yes** — API codegen ⭐ |
| One-off rename across monorepo | **Codemod** (ts-morph/jscodeshift) |
| “Generate 50 nearly identical CRUD pages” | **Maybe** — template only if domain is truly uniform |
| Copy entire shadcn registry into app | **Only** if not on UDS facade — otherwise **debt** |
| Tokens as TypeScript consts from CSS | **Careful** — single export path from `@uds/tokens`; no second SSOT |

**Rule of thumb:** Generate **boundaries and types**. Hand-own **design-system components**. Scaffold **apps**, don’t fork **kits**.

---

## Hard rules (UDS)

| Rule | Detail |
|------|--------|
| **Facade only** | Apps import `@uds/react` or thin `components/ui/*` re-exports — never codegen raw `@radix-ui/*` feature usage |
| **Tokens SSOT** | Generators must not emit hard-coded hex/OKLCH or new radius scales |
| **One CLI story** | Prefer `@uds/cli` commands + docs over 5 repo-local Plop configs |
| **No dual kits** | Don’t generate MUI/Chakra/shadcn trees beside UDS |
| **Inventory first** | New components update `agents/COMPONENT-INVENTORY.md` + package, not only app copies |
| **Recipes > magic** | Documented steps beat opaque generators nobody can debug |
| **Generated files marked** | Header comment `// generated — do not edit` + generate script in `package.json` |
| **CI freshness** | `pnpm generate && git diff --exit-code` for API types when practical |
| **Codemods are migrations** | Run once (or versioned); don’t leave half-applied AST experiments |
| **Loading/empty/error** | Screen templates must include UDS state trio, not happy-path only |
| **A11y in templates** | Labels, focus, keyboard — not emoji status |
| **Simple. Optimal. No hidden debt.** | A generator you fear to run is debt |

---

## Top tools & approaches

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **`@uds/cli` + recipes** | First-party DX | Bootstrap, add app, check peers, documented scaffolds | ⭐ **Default** |
| **2** | **shadcn-style CLI (copy components)** | Copy-in registry | Own source in app when *not* using a facade package | ⚠️ Conflict if dual with UDS |
| **3** | **OpenAPI → Orval / openapi-typescript** | API codegen | Types + clients from schema | ⭐ API default |
| **4** | **tRPC / Zod inference** | Type share | End-to-end types without OpenAPI | ⭐ When on tRPC |
| **5** | **Turborepo generators** | Monorepo scaffold | Packages/apps in Turbo repos | Good if already Turbo-native |
| **6** | **Nx generators** | Monorepo scaffold | Large Nx workspaces | When org is Nx |
| **7** | **Plop** | Micro-generator | Small custom file templates | OK thin wrappers |
| **8** | **Hygen** | Template generator | Fast CLI scaffolds | OK thin wrappers |
| **9** | **ts-morph** | TS-aware codemod | Safe refactors, renames, import rewrites | ⭐ Complex codemods |
| **10** | **jscodeshift** | AST codemod | Large JS/TS fleet migrations | ⭐ Bulk migrations |

**Honorable:** Angular schematics (Angular-only); Yeoman (legacy feel); Snaplet/Seed codegen; GraphQL Code Generator; Prisma/Drizzle kit generators (data layer — not UI); **Changesets** (versioning, not components); **ESLint autofix** as micro-codegen; AI agents using `agents/*` skills (**prefer decisive recipes over novel generators**); ScaffoldHub-class commercial tools (usually dual-kit risk).

---

## Comparison matrix

| Approach | UI kit risk | Drift risk | Best output | Maintainer cost | UDS fit |
|----------|-------------|------------|-------------|-----------------|---------|
| **`@uds/cli` recipes** | **Low** | Low if versioned | Apps, config, checks | Centralized | ⭐ |
| **shadcn copy CLI** | **High if +UDS** | Med (forked components) | Local components | App owns forks | Only without facade |
| **Orval / OAS types** | None | Low with CI | API client/types | Schema ownership | ⭐ |
| **tRPC infer** | None | Low | Router types | Router discipline | ⭐ |
| **Turbo generators** | Depends on template | Med | Packages | Template quality | Good |
| **Nx generators** | Depends | Med | Full workspace | Nx expertise | Org-dependent |
| **Plop/Hygen** | Depends | **High** if many | Files | Many templates rot | Thin only |
| **ts-morph** | None | One-shot | Refactors | Script skill | ⭐ migrations |
| **jscodeshift** | None | One-shot | Fleet transforms | Script skill | ⭐ migrations |
| **AI freeform codegen** | **High** | **High** | Anything | Review burden | Constrain with agents rules |

---

## Deep dives

### 1. `@uds/cli` + documented recipes ⭐ default

| | |
|--|--|
| **What** | First-party CLI for Universal Design System consumers and monorepo tasks |
| **Jobs** | Bootstrap app, verify peer/CSS order, scaffold allowed patterns, print decision pointers |
| **Pros** | Single entry; aligned with `AGENTS.md` / facade; versioned with `@uds/*` |
| **Cons** | Must stay small — not a second Nx |
| **Rule** | CLI scaffolds **wiring** and **examples**; does not dump a parallel component library |
| **When generator grows** | Add a **recipe doc** first; automate only after the third identical human run |

**Desired commands (illustrative product direction):**

| Command | Intent |
|---------|--------|
| `uds init` / bootstrap | Wire `@uds/css`, `@uds/tailwind`, `@uds/react`, peers |
| `uds check` | Peer compatibility, banned imports (raw Radix in features) |
| `uds add screen` (optional) | Thin page stub with loading/empty/error regions |
| `uds doctor` | Node/pnpm/TW v4 expectations |

Align with [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md).

---

### 2. shadcn-style CLI (copy components) ⚠️

| | |
|--|--|
| **What** | CLI copies component source into the consumer repo (ownership model) |
| **Pros** | Full control; great for kit authors; popular DX |
| **Cons** | **Fork sprawl**; updates are manual merges; second visual system if mixed with UDS |
| **UDS conflict** | UDS **is** the facade package — apps should **depend**, not re-copy Radix+CVA for every primitive |
| **When OK** | Building a *new* kit, or app explicitly not on `@uds/react` |
| **When forbidden** | `npx shadcn add button` beside `@uds/react` Button without a migration plan |
| **If you need a missing primitive** | Contribute/extend `@uds/react` + inventory — don’t copy-// paste a twin |

---

### 3. OpenAPI codegen (Orval, openapi-typescript) ⭐ API

| | |
|--|--|
| **What** | Schema → TypeScript types, fetchers, sometimes React Query hooks |
| **Pros** | Contract SSOT; eliminates hand-typed DTO drift |
| **Cons** | Bad schemas → bad clients; generator config bikeshedding |
| **UDS** | UI still hand-composed; **never** generate form UI that bypasses facade |
| **Pick** | **Orval** when you want hooks+client; **openapi-typescript** when types-only is enough |
| **CI** | Fail on dirty generated output |

See [`top-api-2026.md`](./top-api-2026.md).

---

### 4. tRPC / Zod inference ⭐ when on tRPC

| | |
|--|--|
| **What** | Share router types to client; Zod at boundaries |
| **Pros** | No separate OpenAPI step for internal apps |
| **Cons** | External partners may still need OpenAPI |
| **UI** | Infer form types from Zod; components remain `@uds/react` |
| **Don’t** | Codegen a second validation layer that disagrees with Zod |

---

### 5. Turborepo generators

| | |
|--|--|
| **What** | `turbo gen` workspace scaffolds for apps/packages |
| **Pros** | Fits Turbo monorepos; consistent package.json/tsconfig |
| **Cons** | Templates must be maintained; easy to clone obsolete stack pins |
| **UDS** | Generator templates should pin **current** peers from version matrix docs |
| **Choose when** | Frequently add packages with identical skeleton |

---

### 6. Nx generators

| | |
|--|--|
| **What** | Plugin ecosystem of official/custom schematics for large monorepos |
| **Pros** | Powerful, consistent at enterprise scale |
| **Cons** | Nx cognitive load; overkill if Turbo+pnpm already enough |
| **Choose when** | Org standard is Nx |
| **Avoid** | Introducing Nx **only** to get generators |

---

### 7. Plop

| | |
|--|--|
| **What** | Microgenerator: prompts → templates → files |
| **Pros** | Simple; good for `feature/index.tsx` stubs |
| **Cons** | Template rot; multi-Plop configs per package = chaos |
| **UDS** | At most **one** Plop (or none if `@uds/cli` covers it) |
| **Template must include** | Empty/loading/error placeholders; semantic token classes; no raw hex |

---

### 8. Hygen

| | |
|--|--|
| **What** | Fast file generator with template hierarchy |
| **Pros** | Quick; composable templates |
| **Cons** | Same rot risk as Plop |
| **Stance** | Equivalent class to Plop — pick **one** micro-generator if any |

---

### 9. ts-morph ⭐ TypeScript codemods

| | |
|--|--|
| **What** | TS compiler API wrapper for reading/writing ASTs |
| **Pros** | Type-aware renames, import path updates, prop renames on facade components |
| **Cons** | Scripts are code; need fixtures/tests |
| **Choose when** | `@uds/react` breaking rename (`Button` variant enum, etc.) across apps |
| **Pattern** | Versioned script `tools/codemods/2026-xx-rename-foo.ts` + README |

---

### 10. jscodeshift ⭐ fleet AST

| | |
|--|--|
| **What** | Facebook-era codemod runner; large community transforms |
| **Pros** | Scales across many files; CI-able |
| **Cons** | Weaker “types” than ts-morph unless careful; regex codemods are traps |
| **Choose when** | Org-wide mechanical migrations (import path `@company/ui` → `@uds/react`) |
| **Avoid** | Parsing HTML/CSS with jscodeshift — wrong tool |

---

## When codegen helps vs creates drift

### Helps (do)

| Generation | Why it’s healthy |
|------------|------------------|
| **API types/clients** | Schema is SSOT; UI consumes types |
| **App bootstrap** | Identical peer wiring prevents support matrix bugs |
| **Package skeleton** | eslint/tsconfig/vite identical |
| **One-shot codemods** | Mechanical facade renames |
| **Locked recipe screens** | Rare, domain-uniform (e.g. internal admin resource with strict pattern) |

### Creates drift (don’t)

| Generation | Why it hurts |
|------------|--------------|
| **Copy of every Radix primitive per app** | Divergent Button/Input; breaks facade |
| **Per-feature Plop of “Design System v2”** | Second kit |
| **Token TS emitted differently in 3 packages** | Color drift |
| **AI-generated one-off components** outside inventory | Inconsistent a11y/radius/status |
| **CRUD generators with baked MUI** | Visual dual system |
| **Unmarked generated files edited by hand** | Next generate wipes or forks |
| **Generators encoding soft SaaS radius 6/12/16** | Violates UDS radius authority |

---

## Facade-safe scaffolding template (screen)

If you scaffold a screen at all, force the UDS recipe:

```text
1. Layout structure (wireframe)
2. Surfaces via semantic tokens
3. @uds/react components only
4. Typography roles
5. loading + empty + error (required)
6. Focus / keyboard / reduced-motion notes
7. No raw Radix, no hex, no emoji-only status
```

```tsx
// Example shape only — prefer hand composition; CLI may stub this.
export function ExampleScreen() {
  // data: loading | empty | error | success
  return (
    <main>
      {/* Header */}
      {/* Body: table/form via @uds/react */}
      {/* Explicit state regions — not happy path only */}
    </main>
  );
}
```

---

## Decision tree

```text
Bootstrapping app onto UDS?
  → @uds/cli / uds-bootstrap recipe
     Not: random create-react-app + manual kit copy

Need API types from HTTP schema?
  → Orval or openapi-typescript (+ CI check)

Internal tRPC only?
  → Infer types; no UI codegen

Missing Button/Dialog primitive?
  → Extend @uds/react + inventory
     Not: shadcn add / codegen Radix into app

Need 10 similar packages?
  → Turbo/Nx generator or monorepo template
     Keep templates updated to version matrix

Need rename import paths / prop API?
  → ts-morph or jscodeshift one-shot codemod

Want Plop for every feature folder?
  → Prefer docs + agent skill; one thin generator max
     Reject generator sprawl

Using shadcn CLI while on @uds/react?
  → Stop. Dual kit debt.
     Exception: migrating toward UDS with explicit deletion plan

Unsure?
  → Write it twice by hand. Third time, document recipe. Fourth, automate in @uds/cli.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | @uds/cli bootstrap + Orval for public API types; no Plop UI kit |
| **Domain** | DX / Stack |
| **Why** | Facade + token SSOT; API schema is the only high-churn generate surface |
| **Rejected** | shadcn copy-in components — dual kit with @uds/react |
| **Debt risk** | Low |
| **Source** | docs/research/top-component-codegen-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | ts-morph codemod to rewrite `@radix-ui/react-dialog` feature imports → `@uds/react` Dialog |
| **Domain** | DX |
| **Why** | Mechanical facade enforcement across apps; one-shot migration |
| **Rejected** | Manual PR per file — error-prone at scale |
| **Debt risk** | Low if fixtures + CI sample |
| **Source** | docs/research/top-component-codegen-2026.md |
```

---

## Anti-patterns

| Anti-pattern | Fix |
|--------------|-----|
| **Generator emits raw Radix** | Emit `@uds/react` or nothing |
| **Three micro-generators** | Consolidate into `@uds/cli` or one Plop |
| **Generated tokens diverge from CSS** | Single export from `@uds/tokens` |
| **Scaffold without empty/error** | Template fails review |
| **shadcn + UDS dual** | Delete one path |
| **“AI generated 40 components” PR** | Map to inventory; reject orphans |
| **Edited `// generated` files** | Put custom code outside generate boundary |
| **Nx introduced only for `g c`** | Use Turbo/cli recipes |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Generate API clients from schema | Generate a second Button |
| Bootstrap with `@uds/cli` | Copy random GitHub UI folders |
| Mark generated files + CI check | Silent drift of OpenAPI types |
| Codemod facade migrations | Leave raw Radix in features |
| Document recipe before automating | Automate the first attempt |
| Keep templates on version matrix | Pin Tailwind v3 in 2026 generators |
| Include a11y + states in screen stubs | Happy-path-only scaffolds |

---

## Recommended with UDS

| Need | Pick |
|------|------|
| **Default DX** | **`@uds/cli` + recipes + agent skills** |
| **HTTP API types** | **Orval** or **openapi-typescript** |
| **Internal RPC** | **tRPC + Zod** inference |
| **Monorepo package stub** | Turbo generator **or** CLI |
| **Enterprise Nx org** | Nx generators aligned to UDS templates |
| **Thin file prompts** | Single Plop/Hygen **if** CLI doesn’t cover |
| **Breaking renames** | **ts-morph** / **jscodeshift** |
| **Component source ownership model** | Depend on **`@uds/react`**, don’t shadcn-copy primitives |

---

## References

- UDS `AGENTS.md`, `DESIGN.md`, `agents/COMPONENT-INVENTORY.md`, `agents/BANNED-PATTERNS.md`  
- Turborepo generators documentation  
- Nx custom generators  
- Plop.js / Hygen docs  
- shadcn/ui CLI model (copy-in ownership)  
- Orval / openapi-typescript / GraphQL Code Generator  
- ts-morph / jscodeshift guides  
- [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`top-api-2026.md`](./top-api-2026.md) · [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md)  

**Last research pass:** 2026-07-17
