# Component Do / Don't template

**Purpose:** Standard page shape for every UDS component so agents and humans ship consistent anatomy, states, a11y, anti-slop, and tokens.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Rules:** [`component-rules.md`](./component-rules.md) · inventory: [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md)  
**Visual SSOT:** [`design-system.md`](./design-system.md) · anti-slop: [`anti-slop-gallery.md`](./anti-slop-gallery.md) · [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  
**Decisions:** [`agents/decisions/ui.md`](../../agents/decisions/ui.md) · [`AGENTS.md`](../../AGENTS.md) · [`DESIGN.md`](../../DESIGN.md)

---

## Where files should live

| Location | Use for | Status |
|----------|---------|--------|
| **`docs/design/components/<name>.md`** | Full Do/Don't + anatomy + a11y pages (human + agent deep docs) | **Preferred** for new per-component docs |
| **`agents/COMPONENT-INVENTORY.md`** | Status table only (`planned` / `stable` / …) — **not** full Do/Don't prose | SSOT for existence/status |
| **`apps/storybook` stories** | Interactive examples, a11y addon, visual QA | Required for stable React components |
| **`packages/css/src/components/*`** | `.uds-*` kit source | CSS kit parity subset |
| **`packages/react/src/ui/*`** | React facade source | Import surface `@uds/react` |

**Do not** put long Do/Don't only inside inventory — inventory stays a **table**.  
**Do not** invent a second docs tree outside `docs/design/components/` without updating this file.

Suggested layout:

```text
docs/design/components/
  README.md          # index linking inventory
  button.md
  input.md
  dialog.md
  …
```

---

## Blank template (copy this)

```markdown
# <ComponentName>

| Field | Value |
|-------|--------|
| **Package** | `@uds/react` and/or `@uds/css` |
| **Status** | experimental \| stable \| deprecated |
| **Inventory** | `agents/COMPONENT-INVENTORY.md` |
| **Story** | `apps/storybook/...` |
| **CSS kit** | `.uds-<x>` or — |
| **Last updated** | YYYY-MM-DD |

**Motto:** *Simple. Optimal. No hidden debt.*

---

## Purpose

One sentence: what user problem this solves.

## When to use

- …

## When not to use

- … → use **<Alternative>** instead

---

## Anatomy

| Part | Required | Notes |
|------|----------|-------|
| Root | Yes | Role / element |
| Label | | |
| Icon slot | | `icon?: ReactNode` if applicable |
| … | | |

```text
┌─────────────────────────────┐
│  [icon]  Label        …     │
└─────────────────────────────┘
```

---

## API (React)

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `variant` | | | |
| `size` | | | |
| `disabled` | boolean | false | DOM-first |
| `className` | string | | via `cn` |
| `asChild` | boolean | false | if Slot supported |

CSS kit modifiers (if any): `.uds-x--primary`, `--sm`, …

---

## Variants & sizes

| Variant | Use |
|---------|-----|
| | |

| Size | Control height / padding |
|------|---------------------------|
| sm / md / lg | map to tokens |

---

## States (matrix)

| State | Supported | Visual / behavior |
|-------|-----------|-------------------|
| Default | ✅ | |
| Hover | ✅ | |
| Focus-visible | ✅ | ring token |
| Active / pressed | | |
| Disabled | ✅ | |
| Loading / pending | | |
| Invalid | | |
| Empty | n/a or ✅ | |

---

## Tokens used (semantic only)

| Token | Role |
|-------|------|
| `--primary` / `bg-primary` | |
| `--ring` | focus |
| `--radius-md` | |
| … | |

**Never** hardcode hex/OKLCH or raw primitives in product usage examples.

---

## Accessibility

| Check | Requirement |
|-------|-------------|
| Keyboard | |
| Focus | `:focus-visible` ring; no `outline: none` without replacement |
| Name | accessible name (text, `aria-label`, or labelled control) |
| Role | native element preferred |
| Contrast | text/icon vs surface ≥ WCAG AA |
| Motion | no essential info only in animation; honor reduced-motion |
| SR | |

---

## Do / Don't

| Do | Don't |
|----|-------|
| | |
| | |

---

## Anti-slop

- [ ] No purple gradient chrome on this control  
- [ ] No emoji-as-status inside the component  
- [ ] No ad-hoc radius (`rounded-2xl`)  
- [ ] No second icon library mix in examples  
- [ ] Loading uses pending API / skeleton — not decorative pulse on whole card  

See [`anti-slop-gallery.md`](../design/anti-slop-gallery.md) · [`BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md).

---

## Code samples

### React (good)

\`\`\`tsx
import { Button } from "@uds/react";
// …
\`\`\`

### CSS kit (good)

\`\`\`html
<button type="button" class="uds-btn uds-btn--primary">Save</button>
\`\`\`

### Bad (reject)

\`\`\`tsx
import * as Radix from "@radix-ui/react-…"; // features must not do this
\`\`\`

---

## Related

- Composition: …
- Patterns: `agents/SCREEN-RECIPES.md`
- Decisions: `agents/decisions/ui.md`
```

---

## Example filled: Button

# Button

| Field | Value |
|-------|--------|
| **Package** | `@uds/react` + `.uds-btn` in `@uds/css` |
| **Status** | **stable** |
| **Inventory** | [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) |
| **Story** | `apps/storybook/src/stories/Button.stories.tsx` |
| **CSS kit** | `.uds-btn`, `.uds-btn--primary`, … |
| **Last updated** | 2026-07-17 |

**Motto:** *Simple. Optimal. No hidden debt.*

---

### Purpose

Trigger an action or navigation with clear hierarchy (one primary per view).

### When to use

- Confirm, submit, or perform a discrete action  
- Navigate when styled as a control (prefer real links via `asChild` + `Link`)  

### When not to use

- Multi-select filters → **Checkbox** / **Toggle group** pattern  
- Navigation-only text in a paragraph → **Text link** / router `Link` without button chrome  
- Destructive bulk ops without confirm → **Dialog** + destructive Button  

---

### Anatomy

| Part | Required | Notes |
|------|----------|-------|
| Root `<button>` | Yes | Or Slot child when `asChild` |
| Label (`children`) | Yes* | *Icon-only needs `aria-label` |
| Leading icon | No | `children` or nested SVG; size constrained by styles |
| Pending label | No | `pendingLabel` when `isPending` |

```text
┌──────────────────────────┐
│  [icon]  Save changes    │
└──────────────────────────┘
```

---

### API (React)

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `variant` | `primary` \| `secondary` \| `outline` \| `ghost` \| `destructive` \| `link` | `primary` | Explicit enums |
| `size` | `sm` \| `md` \| `lg` \| `icon` | `md` | Heights 32 / 40 / 48 / square |
| `disabled` | boolean | false | DOM-first |
| `isPending` | boolean | false | Blocks click; busy affordance |
| `pendingLabel` | `ReactNode` | — | Replaces children while pending |
| `asChild` | boolean | false | Radix Slot (e.g. Next `Link`) |
| `className` | string | — | Merged via `cn` |
| `type` | string | `button` recommended | Avoid accidental submit |

Import: `import { Button } from "@uds/react"` — **never** raw `@radix-ui/*` in features.

---

### Variants & sizes

| Variant | Use |
|---------|-----|
| `primary` | Main CTA — **one** per view |
| `secondary` | Supporting action |
| `outline` | Secondary emphasis with border |
| `ghost` | Low emphasis / toolbars |
| `destructive` | Irreversible / delete (confirm first) |
| `link` | Inline text action look |

| Size | Notes |
|------|--------|
| `sm` | Dense tables / compact toolbars |
| `md` | Default forms and dialogs |
| `lg` | Marketing / empty-state primary |
| `icon` | Icon-only; requires accessible name |

---

### States

| State | Supported | Behavior |
|-------|-----------|----------|
| Default | ✅ | Semantic surface per variant |
| Hover | ✅ | Slightly stronger fill / muted |
| Focus-visible | ✅ | `ring` + offset on background |
| Disabled | ✅ | Reduced opacity; no pointer |
| Pending | ✅ | `isPending` — no double submit |
| Invalid | n/a | Forms use Input/Field errors, not Button |

---

### Tokens used

| Token / utility | Role |
|-----------------|------|
| `bg-primary` / `text-primary-foreground` | Primary fill |
| `bg-destructive` / … | Destructive |
| `border-border` | Outline |
| `bg-muted` | Ghost/outline hover |
| `ring-ring` / `ring-offset-background` | Focus |
| `rounded-md` → radius scale | **md = 6px** authority-modern |
| `duration-150` | Chrome motion tier (not safety) |

---

### Accessibility

| Check | Requirement |
|-------|-------------|
| Keyboard | Enter / Space activate native button |
| Focus | Visible focus ring; never remove without replacement |
| Name | Visible text or `aria-label` for `size="icon"` |
| Pending | Don’t leave name empty; keep or set `pendingLabel` |
| Contrast | Primary/destructive foreground on fill AA |
| Reduced motion | Color transitions only; no required motion |

---

### Do / Don't

| Do | Don't |
|----|-------|
| One `primary` Button per view | Two competing primaries in the same footer |
| `import { Button } from "@uds/react"` | `import { Button } from "@mui/material"` or raw Radix |
| `type="button"` in dialogs unless submit | Implicit `submit` causing accidental posts |
| `isPending` on async save | Silence + double-click race |
| `asChild` + `Link` for navigational CTA | `<Button onClick={() => router.push()}>` without need |
| Destructive + confirmation Dialog | Red primary as the only “Delete” with no confirm |

---

### Anti-slop

- [x] Flat primary — no purple/pink gradient CTA  
- [x] Token radius — no `rounded-2xl`  
- [x] No emoji (“✅ Save”) as the only status  
- [x] Pending is functional, not `animate-pulse` decoration on the whole card  

---

### Code samples

**React (good)**

```tsx
import { Button } from "@uds/react";

export function SaveBar({ saving, onSave }: { saving: boolean; onSave: () => void }) {
  return (
    <Button type="button" variant="primary" isPending={saving} pendingLabel="Saving…" onClick={onSave}>
      Save changes
    </Button>
  );
}
```

**CSS kit (good)**

```html
<button type="button" class="uds-btn uds-btn--primary">Save changes</button>
```

**Bad (reject)**

```tsx
import * as Dialog from "@radix-ui/react-dialog"; // ok only inside packages/react
// feature screen:
<button className="rounded-2xl bg-gradient-to-r from-violet-500 to-pink-500">✨ Save</button>
```

---

### Related

- Dialog actions: confirm destructive with `@uds/react` Dialog  
- Forms: pair with Input + Label; submit Button `type="submit"`  
- Empty states: primary action on `EmptyState`  
- Decisions: [`agents/decisions/ui.md`](../../agents/decisions/ui.md) § Component source  
- Research: [`docs/research/top-ui-libraries-2026.md`](../research/top-ui-libraries-2026.md) (evidence only)

---

## PR checklist (new or changed component docs)

- [ ] Inventory row updated  
- [ ] Storybook story exists for stable React  
- [ ] Do/Don't ≥ 2 pairs  
- [ ] State matrix filled  
- [ ] Tokens listed (semantic)  
- [ ] A11y section complete  
- [ ] Anti-slop checklist ticked  
- [ ] No raw Radix/MUI in consumer examples  

---

## Related

| Doc | Why |
|-----|-----|
| [`component-rules.md`](./component-rules.md) | System-wide component law |
| [`token-rules.md`](./token-rules.md) | Semantic token law |
| [`docs/research/README.md`](../research/README.md) | Evidence index |
| [`agents/decisions/README.md`](../../agents/decisions/README.md) | Decision makers |
