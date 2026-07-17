# Top lint & format tooling (2026 research)

**Purpose:** Choose **lint + format** for UDS monorepo packages and consumer React/TS apps without dual engines fighting over the same files.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS note:** Monorepo ships **`@uds/eslint-config`** (ESLint 9 **flat** config) — facade import bans and shared rules. Align product apps to that package; extend, don’t fork randomly.  
**Companions:** [`top-testing-2026.md`](./top-testing-2026.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · `packages/eslint-config`

Sources: ESLint 9 flat config migration guides; typescript-eslint v8+; Biome 2.x positioning; oxlint roadmap; Prettier vs dprint; Stylelint + Tailwind v4; eslint-plugin-jsx-a11y; eslint-plugin-react-hooks (including React Compiler-aware rules where applicable).

---

## Jobs to be done

| Job | Question | Typical tools |
|-----|----------|---------------|
| **Static correctness** | Bugs, hooks misuse, a11y smells | ESLint, oxlint, Biome lint |
| **Type-aware lint** | Promise misuse, unsafe any patterns | typescript-eslint (type-checked) |
| **Format** | Tabs/semicolons/wrap fights | Prettier, Biome format, dprint |
| **CSS quality** | Invalid/unknown, order, a11y color | Stylelint |
| **DS guardrails** | No raw MUI/Radix in features | `@uds/eslint-config` |

**Rule:** One **format** owner and one **lint** owner per file set. Dual ESLint+Biome on the same globs = CI noise and editor wars.

---

## Hard rules

| Rule | Why |
|------|-----|
| **ESLint flat config (9+)** | Legacy `.eslintrc` is maintenance debt in 2026 |
| **One shared config package** | `@uds/eslint-config` (or app extend of it) — not 12 local copies |
| **Don’t dual ESLint + Biome lint** | Same concerns, conflicting autofix |
| **Format optional if Biome formats** | Prettier + Biome format dual is waste |
| **a11y lint for React UI** | jsx-a11y catches cheap regressions |
| **hooks plugin mandatory** | Rules of Hooks / exhaustive-deps (tuned, not noisy-blind) |
| **Type-aware where it pays** | On app packages; may skip for pure CSS packages |
| **CI = editor** | Same config both places; no “only red in CI” |
| **Ignore generated** | `dist`, `.next`, coverage, lockfile noise |

---

## Top 10 building blocks

| # | Name | Role | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[ESLint 9](https://eslint.org)** flat config | Lint platform | Ecosystem plugins, monorepos | ⭐ **Default lint platform** |
| **2** | **[typescript-eslint](https://typescript-eslint.io)** | TS rules | Type-aware + stylistic-ish safety | ⭐ **Default for TS packages** |
| **3** | **`@uds/eslint-config`** | DS guardrails | Ban raw UI kits; shared base | ⭐ **Required extend in UDS consumers** |
| **4** | **eslint-plugin-react-hooks** | React correctness | Hooks rules | ⭐ **On for all React** |
| **5** | **eslint-plugin-jsx-a11y** | A11y static | img alt, label, anchor validity | ⭐ **On for product UI** |
| **6** | **[Biome](https://biomejs.dev)** | Lint + format all-in-one | Speed, single tool teams | ⭐ **Alt default** if team wants one binary |
| **7** | **[Prettier](https://prettier.io)** | Format only | Universal format consensus | ⭐ Format if **not** using Biome format |
| **8** | **[oxlint](https://oxc.rs)** | Fast rust linter | Huge repos, CI speed layer | Optional **complement** (not dual full rulesets blindly) |
| **9** | **[Stylelint](https://stylelint.io)** | CSS/SCSS | Design-system CSS packages | ⭐ For `@uds/css` / large CSS |
| **10** | **[dprint](https://dprint.dev)** | Multi-language format | Polyglot monorepos | Alt to Prettier when multi-lang |

**Honorable:** ESLint `@eslint/js` recommended, `eslint-plugin-react` (modern JSX runtime configs), `eslint-plugin-import-x` / `eslint-plugin-unused-imports`, `eslint-config-prettier` (when Prettier owns format), Turbo remote cache for lint tasks, monorepo `globals` for browser/node, Knip (dead code — adjacent), Prettier Tailwind plugin (class sort — optional taste).

---

## Comparison matrix

| Tool | Lint | Format | TS depth | Speed | Plugin ecosystem | Dual-risk |
|------|------|--------|----------|-------|------------------|-----------|
| **ESLint 9 flat** | **Yes** | No (use Prettier) | Via TS-ESLint | Med | **Largest** | +Biome lint |
| **typescript-eslint** | Yes | No | **Best** | Slower if type-aware | Strong | Over-enabling stylistic |
| **Biome** | Yes | **Yes** | Good (growing) | **Fast** | Smaller than ESLint | +ESLint same files |
| **oxlint** | Yes (subset) | No | Growing | **Fastest** | Limited vs ESLint | Thinking it replaces a11y plugins fully |
| **Prettier** | No | **Yes** | N/A | Fast | Huge | +Biome format |
| **dprint** | No | **Yes** | N/A | Fast | Multi-lang | +Prettier |
| **Stylelint** | CSS | Partial | N/A | Fast | Good | Fighting Tailwind opinions blindly |
| **jsx-a11y** | A11y | No | N/A | Fast | ESLint | Treating as full WCAG audit |
| **react-hooks** | React | No | N/A | Fast | ESLint | Disabling exhaustive-deps globally |
| **@uds/eslint-config** | DS bans | No | N/A | Fast | UDS | Not extending it in apps |

---

## Recommended stacks (pick one)

### Stack A — UDS default (ecosystem + DS bans) ⭐

```text
ESLint 9 flat
  + @uds/eslint-config
  + typescript-eslint (recommended → type-checked on apps)
  + eslint-plugin-react-hooks
  + eslint-plugin-jsx-a11y
  + Prettier (optional but common) OR editor format
  + Stylelint on CSS packages
```

| Pros | Cons |
|------|------|
| Max plugin coverage; matches monorepo package | More config surface than Biome |
| Facade bans already packaged | Type-aware lint needs CI CPU |

### Stack B — single-toolchain teams ⭐ alt

```text
Biome (lint + format)
  + still run @uds/eslint-config OR port critical no-restricted-imports into CI ESLint-only pass
```

| Pros | Cons |
|------|------|
| One tool, blazing CI | Weaker for some React/a11y plugin niches |
| Less config | **Must not** also full-ESLint the same globs |

**UDS nuance:** Facade import bans today live in ESLint. Pure Biome shops should either: (1) keep a **thin ESLint pass** only for `@uds/eslint-config`, or (2) re-express bans as Biome `noRestrictedImports` / custom CI grep until equivalent.

### Stack C — speed layer (advanced)

```text
oxlint (PR fast fail) → ESLint type-aware (main / scheduled)
```

Only if CI time is proven pain. Don’t invent two sources of truth without documenting which rules live where.

---

## Deep dives

### 1. ESLint 9 flat config ⭐

| | |
|--|--|
| **What** | `eslint.config.js` (or `.mjs`) exporting config array |
| **Pros** | Native ignore, composable spreads, monorepo-friendly |
| **Cons** | Migration from eslintrc one-time cost |
| **Debt** | Low once migrated |
| **UDS** | `@uds/eslint-config` exports flat `recommended` |

```js
// eslint.config.js — consumer app
import uds from "@uds/eslint-config";
import tseslint from "typescript-eslint";

export default [
  ...uds.configs.recommended,
  ...tseslint.configs.recommended,
  // app-specific…
];
```

---

### 2. typescript-eslint ⭐

| | |
|--|--|
| **What** | Parser + rules for TypeScript on ESLint |
| **Pros** | Catches real bugs with type-checked configs |
| **Cons** | Type-aware = slower; needs `parserOptions.project` setup |
| **Debt** | Low |
| **Advice** | `recommended` everywhere; `recommendedTypeChecked` on apps; keep kit packages honest |

**Avoid:** enabling every stylistic type rule that fights Prettier/Biome.

---

### 3. `@uds/eslint-config` ⭐ monorepo SSOT

| | |
|--|--|
| **What** | Shared flat config: bans raw HeroUI/MUI/Ant/Chakra/`@radix-ui/*` in feature code |
| **Ignores** | Allows Radix inside `packages/react` / `packages/css` |
| **Not** | Full anti-slop AST ban (gradients etc.) — still need `BANNED-PATTERNS` + review |
| **Consumer duty** | `pnpm add -D @uds/eslint-config eslint` and spread `recommended` |

---

### 4. eslint-plugin-react-hooks ⭐

| | |
|--|--|
| **Rules** | `rules-of-hooks`, `exhaustive-deps` |
| **UDS** | Error on rules-of-hooks; exhaustive-deps warn→error as team matures |
| **React Compiler era** | Prefer compiler-compatible patterns; don’t disable hooks plugin “because compiler” without evidence |

---

### 5. eslint-plugin-jsx-a11y ⭐

| | |
|--|--|
| **Catches** | Missing labels, bad ARIA, click-only divs, img alt |
| **Does not replace** | axe, keyboard QA, screen reader smoke |
| **UDS** | Recommended for all product React apps; kit packages too where JSX ships |

---

### 6. Biome ⭐ one-tool alternative

| | |
|--|--|
| **What** | Rust toolchain: lint + format + organize imports |
| **Pros** | Speed; single `biome.json`; low bikeshed |
| **Cons** | Not full ESLint plugin universe; UDS bans need bridge |
| **Debt** | Low **if exclusive** |
| **Rule** | Biome format **or** Prettier — never both |

---

### 7. Prettier ⭐ format when ESLint stack

| | |
|--|--|
| **What** | Opinionated formatter |
| **Pros** | Ends style PR noise; universal |
| **Cons** | Another binary; Tailwind class sort needs plugin if desired |
| **With ESLint** | Use `eslint-config-prettier` to disable conflicting ESLint stylistic rules |
| **Skip when** | Biome already formats |

---

### 8. oxlint

| | |
|--|--|
| **What** | OXC-based extremely fast linter |
| **Pros** | Huge codebases, quick PR signal |
| **Cons** | Not a full substitute for typescript-eslint type-aware + jsx-a11y maturity in all teams |
| **UDS** | Optional accelerator; document rule ownership |

---

### 9. Stylelint ⭐ CSS packages

| | |
|--|--|
| **What** | Lint CSS / postcss / sometimes CSS-in-JS |
| **Pros** | Invalid property catch; design-system discipline |
| **Cons** | Config fight with Tailwind `@apply` / v4 if misconfigured |
| **UDS** | Useful on `packages/css` and large consumer global CSS; less critical if only utility classes |

---

### 10. dprint

| | |
|--|--|
| **What** | Pluggable formatter (TS, JSON, Markdown, Toml…) |
| **Pros** | Polyglot monorepo consistency |
| **Cons** | Smaller social consensus than Prettier in pure FE teams |
| **Choose when** | Repo is multi-language and wants one format driver |

---

## Monorepo layout (UDS-aligned)

```text
packages/eslint-config/     ← @uds/eslint-config (flat)
apps/*/eslint.config.js     ← extends UDS + app rules
packages/*                  ← package-level flat or root project references
```

| Practice | Detail |
|----------|--------|
| **One package** | Publish/version `@uds/eslint-config` with packages |
| **Root script** | `pnpm lint` via Turbo → each package |
| **Editor** | ESLint extension + format on save = same as CI |
| **Changesets** | Config package bumps when bans change |

---

## Decision tree

```text
React + TS app on UDS?
  → ESLint 9 flat + @uds/eslint-config + typescript-eslint + hooks + jsx-a11y
  → Format: Prettier (or editor) unless team standard is Biome

Team wants one tool only?
  → Biome lint+format
  → Keep thin ESLint for @uds/eslint-config OR reimplement import bans

CSS-heavy design system package?
  → + Stylelint

CI too slow on type-aware ESLint?
  → Split: non-type-aware on every PR; type-checked on main
  → or explore oxlint pre-pass carefully

Already Biome + ESLint on same files?
  → Stop. Pick one lint owner this week.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | ESLint 9 flat + typescript-eslint + jsx-a11y + react-hooks + @uds/eslint-config; Prettier for format (or Biome alone as alt) |
| **Domain** | Tech stack / DX |
| **Why** | Matches monorepo package, plugin depth for React a11y, single shared bans |
| **Rejected** | Dual ESLint+Biome lint; eslintrc legacy; no a11y lint on UI apps |
| **Debt risk** | Low–Med (type-aware CPU) |
| **Source** | docs/research/top-lint-format-2026.md |
```

---

## Do / Don’t (anti-patterns)

| Do | Don’t |
|----|-------|
| Flat config ESLint 9 | New `.eslintrc` in 2026 greenfield |
| Extend `@uds/eslint-config` | Copy-paste ban lists per app |
| One formatter | Prettier + Biome format both |
| One linter ownership map | ESLint and Biome autofix wars |
| jsx-a11y on UI | “We’ll catch a11y in design only” |
| Ignore `dist` / `.next` | Lint build output |
| `eslint-config-prettier` with Prettier | ESLint stylistic vs Prettier fights |
| Document oxlint vs ESLint split | Silent overlapping rules |

---

## CI checklist

| Gate | Command / note |
|------|----------------|
| Lint | `eslint .` / `biome check` — fail on error |
| Format | `prettier --check` or `biome check` — fail on drift |
| Types | `tsc -b` / package typecheck (lint ≠ typecheck) |
| UDS bans | Ensured via shared config in lint step |
| Cache | Turbo cache lint outputs for speed |

---

## UDS defaults (summary)

| Context | ⭐ Default |
|---------|-----------|
| Lint platform | **ESLint 9 flat** |
| TS | **typescript-eslint** |
| React | **react-hooks + jsx-a11y** |
| DS bans | **`@uds/eslint-config`** |
| Format | **Prettier** *or* **Biome format** (not both) |
| All-in-one alt | **Biome** (+ thin ESLint for UDS bans if needed) |
| CSS packages | **Stylelint** when non-trivial CSS ships |
| Monorepo | **One config package**, Turbo-wired |

---

## References

- ESLint — flat config documentation  
- typescript-eslint — getting started & type-checked configs  
- Biome — formatter/linter overview  
- oxc / oxlint — performance linter  
- Prettier — option philosophy  
- dprint — plugin system  
- Stylelint — standard config  
- eslint-plugin-jsx-a11y · eslint-plugin-react-hooks  
- UDS `packages/eslint-config` README — facade import bans  

**Last research pass:** 2026-07-17
