# Migrate to UDS

**Purpose:** Cookbook for moving product UI onto Universal Design System without dual-kit debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Entry:** this whole UDS folder · [`docs/start/BROWNFIELD.md`](../start/BROWNFIELD.md) · [`AGENTS.md`](../../AGENTS.md)  
**Decisions:** [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md) · [`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)  
**Phases · modules:** [`consistency-phases-modules-playbook.md`](./consistency-phases-modules-playbook.md)  
**Naming · status vocab · SemVer:** [`naming-standardization-versioning-playbook.md`](./naming-standardization-versioning-playbook.md)  
**NDOS-specific notes:** [`migrate-from-ndos.md`](./migrate-from-ndos.md)  
**Smoke after each phase:** [`consume-smoke-tests.md`](./consume-smoke-tests.md)

---

## Goals

| Goal | Non-goal |
|------|----------|
| One facade, one token system | Pixel-perfect clone of old kit in week one |
| Semantic tokens in product UI | Rewriting business logic |
| TW **v4** if using `@uds/react` | Supporting TW3 + facade forever |
| Empty / loading / error kept or added | Happy-path-only “redesign” |

Emit a **Decision** block when choosing migration shape (big-bang vs strangler).

---

## Phased approach (recommended)

```text
Phase 0  Inventory & freeze dual kits
Phase 1  Tokens first     →  @uds/css variables on the page
Phase 2  CSS foundation   →  surfaces, motion, .uds-* where easy
Phase 3  Facade replace   →  @uds/react (or kit-only) screen by screen
Phase 4  Delete old kit   →  remove MUI/Chakra/raw Radix/shadcn drift
Phase 5  Harden           →  lint, smoke, banned-pattern pass
```

**Strangler default:** new screens and touched screens go UDS first; don’t rewrite the whole app dark.  
**Big-bang only** if the app is small or the old kit is already unmaintainable.

---

## Phase 0 — Inventory

- [ ] List UI kits in use (MUI, Chakra, Ant, HeroUI, raw Radix, shadcn copies, custom SCSS)  
- [ ] Note Tailwind major (**v3 vs v4**)  
- [ ] Note React major and router (Next App Router vs Pages vs Vite)  
- [ ] Map design debt: hardcoded hex, Inter-only brand, purple gradients, missing empty states  
- [ ] Choose consumer row:

| Current app | Target |
|-------------|--------|
| React + will run TW4 | `@uds/css` + `@uds/tailwind` + `@uds/react` |
| React, no Tailwind | `@uds/css` + `.uds-*` (no facade until TW4) |
| Vue / Svelte / HTML | `@uds/css` only |
| CSS-in-JS primary | Host keeps runtime; **variables** from `@uds/css` |

- [ ] Freeze **new** feature work on the old kit (policy, not hope)

---

## Phase 1 — Tokens first

1. Install `@uds/css` (pulls / re-exports `@uds/tokens`).  
2. Import once at the app root **before** feature CSS.  
3. Replace global brand colors gradually with semantic vars:

| Old habit | UDS |
|-----------|-----|
| `#2563eb` in components | `var(--primary)` / `bg-primary` |
| `theme.palette.error.main` | `var(--status-danger)` / status components |
| Ad-hoc gray text | `var(--muted-foreground)` / `text-muted-foreground` |
| Random radii | `--radius-sm/md/lg` (2 / 6 / 8) |

4. Brand: override **`--brand-*` / `--brand-h`** via theme pack — **never** restyle `--status-*` for fashion.  
5. Smoke: page paints with UDS canvas/foreground ([`consume-smoke-tests.md`](./consume-smoke-tests.md)).

**Exit criteria:** Any new PR may use semantic tokens; hex in features is rejectable.

---

## Phase 2 — CSS foundation & kit

1. Keep import order ([`frontend-decisions.md`](../design/frontend-decisions.md)):

```css
@import "tailwindcss";           /* if TW4 */
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css"; /* if TW4 */
```

2. Adopt `.uds-btn`, `.uds-input`, `.uds-card`, etc. on non-React or transitional islands.  
3. Align body: `font-family: var(--font-sans); background: var(--background); color: var(--foreground);`  
4. Motion: use UDS tiers; safety/validation stay **0ms**.  

**Exit criteria:** Global chrome (header/shell) can be UDS surfaces without the old theme provider.

---

## Phase 3 — Facade replace (React)

### 3a. Enable Tailwind v4 (required for `@uds/react`)

- [ ] Upgrade `tailwindcss` to **^4**  
- [ ] Replace v3 `tailwind.config` content workflow with CSS-first + `@source`  
- [ ] Add `@uds/tailwind` theme bridge  
- [ ] Remove dual v3/v4 setups  

### 3b. Wire React package

- [ ] Install `@uds/react`  
- [ ] `ThemeProvider` at root  
- [ ] Optional: `components/ui/*` re-exports that only wrap `@uds/react` (facade of the facade is OK; raw Radix is not)

### 3c. Component map (typical)

| Old | UDS |
|-----|-----|
| MUI `Button` / Chakra `Button` | `Button` from `@uds/react` |
| MUI `TextField` | `Input` + `Label` |
| MUI `Dialog` / Chakra `Modal` | `Dialog` |
| MUI `Drawer` | `Sheet` |
| MUI `Select` / Chakra `Select` | `Select` |
| MUI `Switch` / Checkbox | `Switch` / `Checkbox` |
| MUI `Tooltip` | `Tooltip` |
| MUI `Alert` / toast libs mixed | `Alert` + one toast system (e.g. Sonner) |
| shadcn local `components/ui/button` | Replace body with UDS Button **or** re-export UDS |
| Raw `@radix-ui/react-*` in features | Delete — use facade |

### 3d. Prop dialect cleanup

| Old dialect | UDS |
|-------------|-----|
| `isDisabled` / `isLoading` (React Aria-ish) | `disabled` / `isPending` |
| `variant="contained"` / `"solid"` | `variant="primary"` etc. |
| `color="error"` | `variant="destructive"` or status components |
| `onPress` | `onClick` |
| `sx={{ … }}` / `style={{ color: '#…' }}` | semantic classes / tokens |

### 3e. Screen order (each migrated view)

Follow [`AGENTS.md`](../../AGENTS.md) recipe: structure → tokens → facade → type → **empty/loading/error** → focus/keyboard → banned patterns.

**Exit criteria:** Touched routes import zero raw Radix/MUI/Chakra for covered primitives.

---

## Phase 4 — Remove the old kit

- [ ] Uninstall MUI / Chakra / Ant / HeroUI / emotion peers if unused  
- [ ] Delete dead theme providers  
- [ ] Grep CI gate:

```text
@mui/  @chakra-ui/  antd  @heroui/  @radix-ui/  (in apps/*, allow packages/react only)
```

- [ ] Ensure one icon set (Lucide default)  
- [ ] Ensure one toast system  

**Exit criteria:** Bundle and package.json no longer carry a second full UI kit.

---

## Phase 5 — Harden

- [ ] `pnpm run verify` (monorepo) or consumer build + typecheck  
- [ ] [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) pass  
- [ ] [`anti-slop-gallery.md`](../design/anti-slop-gallery.md) PR checklist  
- [ ] A11y: focus rings, labels, status ≠ color alone  
- [ ] Document remaining exceptions (time-boxed)

---

## Source-specific notes

### From MUI

| Trap | Mitigation |
|------|------------|
| `ThemeProvider` + `sx` everywhere | UDS tokens + TW utilities; no parallel MUI theme for chrome |
| Dense `DataGrid` | Keep AG Grid / TanStack Table; style chrome with UDS — don’t force MUI grid forever |
| Icons (`@mui/icons-material`) | Migrate to Lucide (or one set) |

### From Chakra

| Trap | Mitigation |
|------|------------|
| Style props (`bg="gray.200"`) | Semantic tokens only |
| `useDisclosure` modal patterns | UDS `Dialog` / `Sheet` composition |

### From raw Radix

| Trap | Mitigation |
|------|------------|
| Copy-pasted primitives per app | `@uds/react` owns behavior + tokens |
| Inconsistent focus/z-index | Facade + CSS foundation |

### From shadcn (dual or many copies)

| Trap | Mitigation |
|------|------------|
| Registry sprawl / unowned forks | Single facade package; stop `npx shadcn add` for covered components |
| TW3 assumptions | Upgrade TW4; use `@uds/tailwind` |
| “We’ll sync later” | Later never comes — re-export UDS now |

### From custom CSS / SCSS

| Trap | Mitigation |
|------|------------|
| Global class collisions | Prefer `.uds-*` + semantic vars; namespace leftovers |
| Hardcoded spacing/radius | 4px space grid + 2/6/8 radius |

### From CSS-in-JS (styled-components / Emotion)

| Trap | Mitigation |
|------|------------|
| Runtime theme objects as SSOT | CSS variables from `@uds/css` are SSOT; JS theme reads vars if needed |
| Using `@uds/react` without TW | Not supported — kit path or adopt TW4 |

---

## Common traps (read twice)

| Trap | Why it hurts | Do instead |
|------|--------------|------------|
| **TW3 + `@uds/react`** | Unsupported peers; broken theme bridge | TW4 or CSS kit only |
| **Dual kits** (“MUI forms + UDS buttons”) | Inconsistent a11y, density, focus | One facade per primitive |
| **Token fork** | Drift from `@uds/tokens` | Depend on package; theme packs only |
| **Restyle status for brand** | Accessibility & meaning break | Brand packs → `--brand-*` only |
| **Big-bang visual polish first** | Misses structure/states | Phases 1–3 + empty/error |
| **Raw Radix “just this once”** | Hidden debt | Facade or local re-export of facade |
| **Inter-only + generic gradient refresh** | Template slop | Neutral foundation or documented brand/persona treatment + banned list |
| **Migrate chrome, skip async states** | False “done” | Skeleton + empty + error mandatory |

---

## Suggested Decision block (migration shape)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Strangler: tokens → CSS → facade per touched route |
| **Domain** | DX |
| **Why** | Limits dual-kit window; new work cannot expand MUI surface |
| **Rejected** | Big-bang rewrite — schedule risk, long dual branch |
| **Debt risk** | Med — temporary dual kit until Phase 4; tracked delete milestone |
| **Source table** | `agents/decisions/dx.md` § Code ownership model |
```

---

## Related

| Doc | Why |
|-----|-----|
| [`greenfield-app.md`](./greenfield-app.md) | If rebuild is cheaper than migrate |
| [`consume-monorepo.md`](./consume-monorepo.md) / [`consume-npm.md`](./consume-npm.md) | Install paths |
| [`docs/design/token-change-impact.md`](../design/token-change-impact.md) | After you’re on UDS and tokens move |
| [`docs/research/agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md) | Stack picks during migration |
| [`docs/governance/versioning.md`](../governance/versioning.md) | 0.x semver expectations |
