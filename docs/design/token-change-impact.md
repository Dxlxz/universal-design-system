# Token change impact

**Purpose:** How a token **rename** or **value** change rolls through UDS packages and consumer apps — with semver, visual regression, and changelog expectations.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Token law:** [`token-rules.md`](./token-rules.md) · visual SSOT: [`design-system.md`](./design-system.md)  
**Versioning:** [`docs/governance/versioning.md`](../governance/versioning.md)  
**Runtime SSOT:** `packages/tokens` → re-exported by `@uds/css`  
**Entry:** [`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md) · research: [`docs/research/README.md`](../research/README.md)

---

## Roll-out pipeline (always this order)

```text
1. @uds/tokens          packages/tokens/src/tokens.css
2. @uds/css             re-export + foundation / components / themes that reference tokens
3. @uds/tailwind        packages/tailwind/src/theme-inline.css  (@theme inline bridge)
4. @uds/react           CVA/class strings using semantic utilities or CSS vars
5. Themes / personas    packages/css themes + /themes/* brand packs
6. Apps                 playgrounds, Storybook, consumer apps
7. Docs / inventory     design-system.md, decision tables if defaults change
8. Verify               pnpm run verify + visual smoke
```

**Never** change Tailwind theme or React classes without updating the token SSOT first (or you fork the system).

---

## Package-by-package impact

| Layer | Package | What breaks when tokens move | Owner action |
|-------|---------|------------------------------|--------------|
| **1. SSOT** | `@uds/tokens` | Missing vars fail `pnpm run test:tokens` / required-vars golden | Edit `tokens.css`; update fixtures in `packages/tokens/test` |
| **2. CSS contract** | `@uds/css` | Foundation, `.uds-*`, motion, themes resolve wrong or fallback | Re-export path stays; fix any hard-coded aliases in foundation/components/themes |
| **3. TW bridge** | `@uds/tailwind` | Utilities like `bg-primary` map to wrong/missing CSS vars | Update `@theme inline` entries to match semantic names |
| **4. React facade** | `@uds/react` | Class names referencing old utilities; visual mismatch | Grep `packages/react` for old token/utility strings; adjust CVA |
| **5. Themes** | brand / soft-saas CSS | Brand packs set removed vars; persona radius overrides drift | Update `themes/brands/*`, soft-saas persona |
| **6. Apps** | playground-*, storybook, consumers | Local CSS overrides, screenshots, hardcoded old names | Fix app CSS; run smoke ([`consume-smoke-tests.md`](../guides/consume-smoke-tests.md)) |

Dependency direction (consumers depend **down** the chain):

```text
app → @uds/react → @uds/css → @uds/tokens
app → @uds/tailwind (peer: tailwindcss)
app → @uds/css
```

---

## Safe change vs breaking change matrix

| Change type | Example | Semver (1.x intent)* | Consumer action | Visual regression? |
|-------------|---------|----------------------|-----------------|--------------------|
| **Additive semantic** | New `--accent-subtle` | **Minor** | Optional adopt | Low — additive |
| **Additive primitive** | New `--blue-250` step | **Minor** | None unless used | None if unused in UI |
| **Value tweak (semantic)** | `--primary` slightly adjusted hue | **Patch** (if a11y OK) or **Minor** if brand-visible | Re-QA brand surfaces | **Yes** — screenshot diff |
| **Value tweak (primitive only)** | Scale step used only via semantics | **Patch** if semantics unchanged | None | Only if semantics rebind |
| **Semantic rename** | `--primary` → `--action` | **Major** (1.x) / **Minor break in 0.x** | Codemod / search-replace | Yes if missed refs |
| **Semantic remove** | Drop `--foo` | **Major** / 0.x minor-break | Migrate to replacement | Yes |
| **Primitive rename** with semantic alias kept | `--gray-700` → `--neutral-700`, semantics still map | **Minor** if primitives not used in product | Product should not use primitives | Low if product compliant |
| **Status token meaning change** | danger hue → brand pink | **Forbidden** for fashion; **Major** if forced for a11y | Treat as product-wide a11y event | **Critical** |
| **Radius scale change** | 2/6/8 → 6/12/16 default | **Major** personality break (or persona file only) | Document persona vs default | **Critical** |
| **Motion duration change** | chrome 150 → 250 | **Minor** if tiers preserved; avoid safety ≠ 0 | Check reduced-motion | Medium |
| **CSS class rename** | `.uds-btn` → `.uds-button` | **Major** on `@uds/css` | Class codemod | Yes |
| **React prop rename** | `isPending` → `loading` | **Major** on `@uds/react` | Prop codemod | Low |

\* **0.x policy** ([`versioning.md`](../governance/versioning.md)): breaking changes may ship between **minors** until 1.0 — still **document** and prefer aliases.

### Alias strategy (prefer over hard break)

```css
/* tokens.css — temporary bridge */
--action: var(--primary); /* or reverse during rename window */
```

Keep aliases ≥ **one minor** with deprecation note; remove in next major (or next 0.x break window with changelog).

---

## Rename playbook

1. **Add** new name with correct value.  
2. **Alias** old → new (or new → old during dual-read).  
3. Update `@uds/tailwind` `@theme` keys if utility names change.  
4. Grep monorepo: `packages/`, `apps/`, `docs/`, `agents/`.  
5. Update required-vars test fixtures.  
6. Ship release notes: migration one-liner.  
7. After adoption window: remove alias (breaking).  

```bash
# from repo root — illustrative greps
# (use your IDE/rg; shell may differ)
```

Search targets: old CSS var name, old TW utility, old `.uds-*` modifier, Storybook titles.

---

## Value-change playbook (no rename)

1. Confirm layer: **primitive** vs **semantic** ([`token-rules.md`](./token-rules.md)).  
2. Product UI must keep using **semantics** only.  
3. Check **contrast** (text on surface, non-text UI ≥ 3:1 where required) — [`wcag-checklist.md`](./wcag-checklist.md).  
4. Brand packs: if changing brand source, ensure `--brand-h` still set.  
5. **Never** “fix” brand by editing `--status-*`.  
6. Run Storybook + playgrounds light/dark (+ one brand pack).  
7. Changelog: “visual: …” even for patch.

---

## Semver summary (packages)

| Package | Breaking | Additive / fix |
|---------|----------|----------------|
| `@uds/tokens` | Rename/remove public vars; meaning flip of semantics | New vars; backward-compatible value polish |
| `@uds/css` | Class renames; removed kit pieces; import path breaks | New classes; theme packs |
| `@uds/tailwind` | Theme keys removed/renamed | New `@theme` mappings |
| `@uds/react` | Prop/API removes; class contract that apps rely on via `className` hacks | New components/variants |

Coordinate **same release train** when a rename spans tokens → tailwind → react so consumers bump once.

Registry: GitHub Packages (`@uds/*`). Tooling intent: Changesets ([`top-package-publish-registry-2026.md`](../research/top-package-publish-registry-2026.md)).

---

## Visual regression checklist

After any semantic value change or rename:

- [ ] `pnpm run test:tokens`  
- [ ] `pnpm run verify`  
- [ ] Storybook: Button, Input, Alert, Badge, Dialog (light/dark)  
- [ ] `playground-vite` + `playground-next` manual smoke  
- [ ] `playground-html` if kit classes involved  
- [ ] One brand pack (e.g. teal) + default  
- [ ] Soft-saas persona **only if** radius/shadow tokens touched  
- [ ] Focus ring contrast on primary / destructive  
- [ ] Status row: danger / warning / success / info / neutral — icon+label still clear  
- [ ] Optional: Chromatic/Percy per [`top-visual-qa-2026.md`](../research/top-visual-qa-2026.md)  

---

## Changelog template

```markdown
### @uds/tokens

#### Breaking
- Renamed `--old-name` → `--new-name` (alias kept until x.y)

#### Visual
- Adjusted `--primary` lightness for AA on `--primary-foreground`

#### Migration
- Replace `var(--old-name)` / `bg-old-name` with `var(--new-name)` / `bg-new-name`
- Codemod: …
```

Link Decision block if the change alters a **default** in `agents/decisions/*` (e.g. radius philosophy).

---

## Consumer impact (apps on UDS)

| If you only use… | Rename of primitive | Rename of semantic | Value tweak semantic |
|------------------|---------------------|--------------------|----------------------|
| Semantic TW utilities + facade | Usually none | **You must update** classes/CSS | Re-QA only |
| `.uds-*` kit only | None | None if class API stable | Re-QA |
| Forked copy of tokens.css | **You are on your own** — stop forking | Same | Same |

Dual token systems during migration = **Med/High debt** — finish [`migrate-to-uds.md`](../guides/migrate-to-uds.md) Phase 1.

---

## Forbidden shortcuts

| Shortcut | Why not |
|----------|---------|
| Edit only `theme-inline.css` | Forks SSOT; CSS kit drifts |
| Edit only React CVA colors to hex | Bypasses themes/dark mode |
| Change status tokens for brand | Breaks meaning + a11y contract |
| Skip required-vars test | Silent missing vars in consumers |
| Ship rename without alias or codemod note | Hidden debt for every app |

---

## Agent checklist (token PR)

- [ ] Change starts in `@uds/tokens`  
- [ ] CSS → Tailwind → React → themes → apps  
- [ ] Safe vs breaking classified  
- [ ] Aliases if rename  
- [ ] Fixtures + `verify` green  
- [ ] Changelog + migration note  
- [ ] Visual smoke / Storybook  
- [ ] Update `design-system.md` if documented values changed  
- [ ] Decision block if defaults/personality changed  

---

## Related

| Doc | Why |
|-----|-----|
| [`token-rules.md`](./token-rules.md) | Layers, naming, brand vs status |
| [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md) | SemVer checklist + public rename policy |
| [`../governance/versioning.md`](../governance/versioning.md) | Package break vs additive |
| [`how-it-works.md`](./how-it-works.md) | Package layering |
| [`docs/research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md) | Install graph |
| [`docs/research/research-freshness-cadence.md`](../research/research-freshness-cadence.md) | When docs lag packages |
| [`docs/research/top-theming-multi-brand-2026.md`](../research/top-theming-multi-brand-2026.md) | Brand pack patterns |
| [`docs/research/top-design-system-governance-2026.md`](../research/top-design-system-governance-2026.md) | Semver / deprecation culture |
| [`agents/decisions/ui.md`](../../agents/decisions/ui.md) | Color/radius decisions |
| [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) | What wins when docs disagree |
