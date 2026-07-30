# Migrate from NDOS REVAMP → UDS

**Purpose:** Extract product UI from **NDOS REVAMP** onto Universal Design System without domain leakage or dual-kit debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Entry:** [`AGENTS.md`](../../AGENTS.md) · architecture: [`DESIGN.md`](../../DESIGN.md)  
**Generic migration:** [`migrate-to-uds.md`](./migrate-to-uds.md) (any kit → UDS)  
**Smoke after each phase:** [`consume-smoke-tests.md`](./consume-smoke-tests.md)  
**Governance / versioning:** [`docs/governance/versioning.md`](../governance/versioning.md) · [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md)  
**Peers:** [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md)

---

## What this guide is (and is not)

| Is | Is not |
|----|--------|
| Mapping NDOS design chrome → UDS packages | Moving maps, aviation labels, MyDigitalID, EN/BM product copy into UDS core |
| Phased strangler for tokens → facade | Pixel-perfect NDOS clone week one |
| Codemod / rename notes | Automatic one-click migration |

**NDOS domain stays in the product app or optional extension packs** (`extensions/`). UDS core is product-neutral.

Reference path called out in `DESIGN.md`: NDOS REVAMP (Next.js + Tailwind v4 + shadcn/Radix + OKLCH). UDS generalizes that stack into `@uds/*`.

---

## Goals

| Goal | Non-goal |
|------|----------|
| One facade (`@uds/react` or `.uds-*`) | Second kit beside UDS |
| Semantic tokens only in product UI | Hardcoded hex / dual token files |
| Brand via `data-brand` + `--brand-h` | Restyling `--status-*` for brand fashion |
| Radius uses semantic `--radius-*` tokens from the base configuration or a documented persona | Raw feature-local radius values or an undeclared scale |
| Empty / loading / error kept or added | Happy-path-only redesign |

Emit a **Decision** block when choosing big-bang vs strangler ([`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)).

---

## Path & package mapping

| NDOS path / concern | UDS home |
|---------------------|----------|
| `app/src/styles/tokens.css` (primitive → semantic) | `@uds/tokens` → re-exported by `@uds/css` |
| Foundation, motion, base chrome CSS | `@uds/css` foundation + motion |
| `.nds-*` / local kit classes (if any) | `.uds-*` kit in `@uds/css` |
| `components/ui/*` (shadcn/Radix facade) | `@uds/react` |
| Theme / brand surface | `@uds/css` themes + `themes/brands/*` + `[data-brand]` |
| Soft SaaS radius persona | `@import` soft-saas theme (import-based only — no `data-persona` in v1) |
| Design docs / agent skills (`ndos-design-ssot`, `ndos-ui-screen`) | `docs/design/*`, `AGENTS.md`, skills `uds-*` |
| Map / aviation / product domain chrome | **Stay in NDOS app** or `extensions/` — not UDS core |

### Install target (typical NDOS stack)

NDOS is already React + Tailwind v4-ish → consumer row:

| Install | Do not use |
|---------|------------|
| `@uds/css` + `@uds/tailwind` + `@uds/react` | Raw `@radix-ui/*` in features; dual shadcn copies |

Until registry publish is live: prefer **workspace / monorepo** consume ([`consume-monorepo.md`](./consume-monorepo.md)).

---

## Token & CSS mapping

### Semantic surfaces

| NDOS habit | UDS |
|------------|-----|
| Product hex / OKLCH in components | `var(--primary)`, `bg-background`, `bg-card`, … |
| Gray scales in features | Semantic only (`--muted-foreground`, etc.) — not raw `--gray-700` in product UI |
| Brand navy / product brand vars in core | Product/extension; UDS brand packs set `--brand-*` / `--brand-h` only |
| Map-specific tokens | App or extension pack |

### Status vocabulary

| NDOS / legacy | UDS canonical | Notes |
|---------------|---------------|-------|
| blocking | **danger** | CSS alias `--status-blocking` → danger kept for extract |
| clear | **success** | Prefer canonical names in new code |
| pending | **info** | Alias may exist; APIs use canonical |
| danger / warning / success / neutral / info | same | **Icon + label + color** always |

**Never** restyle `--status-*` for brand fashion. Brand = `--brand-*` / `--brand-h` only.

### Radius

| UDS current base configuration | Value |
|--------------------------------|--------|
| `--radius-sm` / item | **2px** |
| `--radius-md` | **6px** |
| `--radius-lg` | **8px** |
| Soft SaaS reference persona | Separate import (e.g. 6/12/16) — select only when the product brief calls for it |

No ad-hoc `rounded-2xl` / magic radii in features. Concentric: `inner ≈ outer − gap`. A migration may retain the base or select a documented persona, but must not mix scales by screen.

### Theme attribute

| NDOS extract caveat | UDS rule |
|---------------------|----------|
| Comments may say `data-theme` while runtime uses brand attrs | Use **`data-brand` only** on `<html>` (or root) |
| Brand blocks sometimes omitted `--brand-h` | **Every** brand pack **must** set `--brand-h` |

```html
<html lang="en" data-brand="teal" class="dark">
```

```css
@import "@uds/css";
/* optional brand after base: */
@import "@uds/css/themes/brands/teal.css";
```

### Import order (React + TW4)

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";

@source "...path to @uds/react src or dist...";
@source "./**/*.{ts,tsx}";
```

Matches playgrounds and [`uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md).

---

## Facade / component mapping

| NDOS `components/ui/*` (typical) | UDS `@uds/react` |
|----------------------------------|------------------|
| Button | `Button` |
| Input / Textarea / Label | `Input` / `Textarea` / `Label` |
| Card | `Card` (+ parts) |
| Dialog / Sheet | `Dialog` / `Sheet` |
| Select / Checkbox / Switch / Radio | same names |
| Popover / Tooltip / DropdownMenu | same |
| Badge / Alert | `Badge` / `Alert` |
| Separator | `Separator` |
| Skeleton / empty patterns | `Skeleton` / `EmptyState` |
| Heading / text primitives | `Heading` / `Text` |
| Theme provider | `ThemeProvider` |

**Facade only:** features import `@uds/react` (or thin local re-exports of `@uds/react`). Delete raw `@radix-ui/*` from feature screens. Inventory: [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md).

---

## Codemods & renames

### High-value renames

| NDOS | UDS | Notes |
|------|-----|-------|
| `variant="default"` (Button) | `variant="primary"` | UDS locks DOM-friendly primary |
| `data-theme` / comments | `data-brand` | Runtime attribute only |
| `--status-blocking` in **new** code | `--status-danger` / `danger` variant | Aliases remain in CSS for extract |
| `onPress` (react-aria-ish) | `onClick` | DOM events |
| `isDisabled` | `disabled` | Native |
| `isLoading` (if present) | `isPending` / pending pattern per component | Check Storybook |
| Local `@/components/ui/button` body | Re-export from `@uds/react` or replace call sites | Stop dual ownership |
| `className` with raw radius / hex | Semantic TW utilities + tokens | |

### Suggested codemod notes (jscodeshift / ast-grep / IDE)

Not shipped as a package yet — run project-local transforms:

1. **Button variant default → primary**

```text
// find:  <Button variant="default"
// replace: <Button variant="primary"
// also: variant: "default" in CVA call sites / stories
```

2. **Import path rewrite**

```text
// from: import { Button } from "@/components/ui/button"
// to:   import { Button } from "@uds/react"
// or keep path but re-export only from @uds/react in components/ui/*
```

3. **data-theme → data-brand** (HTML/JSX + CSS selectors)

```text
// [data-theme= → [data-brand=
// data-theme=" → data-brand="
```

4. **Status prop enums**

```text
// "blocking" → "danger" where component APIs expect canonical
// keep CSS var aliases during transition
```

5. **Grep gates after codemod**

```text
variant="default"
data-theme
@radix-ui/
from "@/components/ui/
--status-blocking   (new code — allow only in CSS alias layer)
```

### Prop dialect cleanup (shared with generic migrate)

| Old dialect | UDS |
|-------------|-----|
| `variant="contained"` / `"solid"` | `variant="primary"` etc. |
| `color="error"` | `variant="destructive"` or status components |
| `sx={{ … }}` / hex `style=` | semantic classes / tokens |
| `isDisabled` / `onPress` | `disabled` / `onClick` |

---

## Phased migration (recommended)

```text
Phase 0  Inventory & freeze dual kits / domain boundary
Phase 1  Tokens first     →  @uds/css variables on the page
Phase 2  CSS foundation   →  surfaces, motion, .uds-* where easy
Phase 3  Facade replace   →  @uds/react screen by screen
Phase 4  Delete old kit   →  remove local shadcn drift + raw Radix in features
Phase 5  Harden           →  lint, smoke, banned-pattern pass
```

**Strangler default:** new and touched screens go UDS first.  
**Big-bang** only if the NDOS UI surface is small or the old facade is already unmaintainable.

### Phase 0 — Inventory

- [ ] List `components/ui/*` and any second kit  
- [ ] Confirm Tailwind **v4** (required for `@uds/react`)  
- [ ] List domain-only tokens (map, aviation) → **exclude from UDS extract**  
- [ ] Find `data-theme` vs `data-brand` drift  
- [ ] Find brand packs missing `--brand-h`  
- [ ] Freeze **new** features on the old local facade  

### Phase 1 — Tokens first

1. Install / workspace-link `@uds/css` (tokens included).  
2. Import once at app root **before** feature CSS.  
3. Replace feature-level hex with semantic vars.  
4. Keep domain tokens in the product package.  
5. Smoke: canvas/foreground paint ([`consume-smoke-tests.md`](./consume-smoke-tests.md)).

**Exit:** New PRs may use semantic tokens; hex in chrome is rejectable.

### Phase 2 — CSS foundation & kit

1. Fixed import order (above).  
2. Adopt `.uds-btn`, `.uds-input`, `.uds-card` on transitional islands if needed.  
3. Body: `font-family: var(--font-sans); background: var(--background); color: var(--foreground);`  
4. Motion tiers; safety/validation stay **0ms**.  

**Exit:** Shell/chrome can render UDS surfaces without the old theme-only path.

### Phase 3 — Facade replace

1. Wire `ThemeProvider`.  
2. Optional: keep `components/ui/*` as **re-exports only** of `@uds/react` during transition.  
3. Codemod Button `default` → `primary`; event/prop dialect.  
4. Per screen: structure → tokens → facade → type → **empty/loading/error** → a11y → banned patterns.  

**Exit:** Touched routes import zero raw Radix for covered primitives.

### Phase 4 — Delete old kit ownership

- [ ] Remove duplicate CVA/Radix implementations under `components/ui/*` (or leave thin re-exports)  
- [ ] Grep CI gate for `@radix-ui/` outside `packages/react` / allowed paths  
- [ ] One icon set; one toast system  
- [ ] Domain chrome remains in app/extensions only  

### Phase 5 — Harden

- [ ] `pnpm run verify` (UDS monorepo) + NDOS app build/typecheck  
- [ ] [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  
- [ ] [`anti-slop-gallery.md`](../design/anti-slop-gallery.md)  
- [ ] Status never color-alone; focus/keyboard/reduced-motion  
- [ ] Time-boxed exceptions documented  

---

## Brand packs

| Rule | Detail |
|------|--------|
| Set **`--brand-h`** always | NDOS latent gap — UDS requires it |
| Override only `--brand-*` / hue | Never status |
| Attribute | `data-brand="…"` on root |
| Soft SaaS | Import persona CSS; do not fork components |

Shipped brand examples under `@uds/css` themes: teal, emerald, amber, default blue family (~hue 264).

---

## Consume strategy

1. **Workspace `@uds/*`** from the UDS monorepo (preferred while 0.x) — [`consume-monorepo.md`](./consume-monorepo.md)  
2. **GitHub Packages** when release CI publishes — [`consume-npm.md`](./consume-npm.md) · [`release-publish.md`](./release-publish.md)  
3. **Vendor-sync CSS** only as a short bridge — do not fork tokens long-term  

---

## Traps (NDOS-specific — read twice)

| Trap | Why it hurts | Do instead |
|------|--------------|------------|
| **Copy NDOS map/aviation into UDS core** | Product couples forever | Extensions / app-only |
| **`data-theme` left in CSS** | Theme packs never apply | `data-brand` only |
| **Brand without `--brand-h`** | Sidebar/accent math breaks | Every pack sets hue |
| **`variant="default"` remains** | Wrong CVA path / visual drift | `primary` |
| **Dual facade** (local shadcn + `@uds/react`) | A11y + token wars | Re-export or delete local |
| **TW3 “just for a bit”** | Unsupported peers | TW4 or CSS kit only |
| **Restyle status for brand** | Meaning + a11y break | Brand packs only |
| **Token fork** (`tokens.css` copy in NDOS) | Silent drift | Depend on `@uds/tokens` / `@uds/css` |
| **Soft SaaS radius as default** | Persona leakage | Import persona deliberately |
| **Migrate chrome, skip async states** | False done | Empty + loading + error mandatory |
| **Inter-only + purple gradient refresh** | AI slop | Authority-modern + banned list |
| **React Aria event names in new code** | Inconsistent DX | DOM `onClick` / `disabled` |

---

## Suggested Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Strangler: tokens → CSS → facade per touched NDOS route |
| **Domain** | DX |
| **Why** | Keeps aviation/map domain out of UDS; freezes dual facade growth |
| **Rejected** | Big-bang extract of all components/ui in one PR — review risk |
| **Debt risk** | Med — temporary re-export layer under components/ui; delete milestone dated |
| **Source table** | agents/decisions/dx.md · DESIGN.md NDOS extract caveats |
```

---

## Related

| Doc | Why |
|-----|-----|
| [`migrate-to-uds.md`](./migrate-to-uds.md) | Generic kit → UDS phases |
| [`greenfield-app.md`](./greenfield-app.md) | If rebuild is cheaper |
| [`upgrade-uds.md`](./upgrade-uds.md) | After you’re on UDS and versions move |
| [`docs/design/token-change-impact.md`](../design/token-change-impact.md) | Token rename impact |
| [`docs/design/frontend-decisions.md`](../design/frontend-decisions.md) | Stack + import order |
| [`playgrounds.md`](./playgrounds.md) | Visual reference apps |
| [`docs/governance/versioning.md`](../governance/versioning.md) | 0.x expectations |
