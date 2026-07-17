# Add a React component to `@uds/react`

**Purpose:** Author a new facade component in `packages/react` the UDS way — **CVA**, **Radix only when needed**, **semantic tokens only**, export, tests, inventory, Storybook, Changeset.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Companions:**

- Inventory: [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md)
- Rules: [`agents/RULES.md`](../../agents/RULES.md) · [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)
- Design: [`docs/design/component-rules.md`](../design/component-rules.md) · [`docs/design/design-system.md`](../design/design-system.md) · [`docs/design/token-rules.md`](../design/token-rules.md)
- Decisions: [`agents/decisions/ui.md`](../../agents/decisions/ui.md) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) · [`agents/decisions/dx.md`](../../agents/decisions/dx.md)
- Storybook: [`storybook-uds.md`](./storybook-uds.md)
- Contributing: [`docs/governance/contributing.md`](../governance/contributing.md) · [`docs/governance/versioning.md`](../governance/versioning.md)
- Conflict order: [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md)

---

## 0. Decide before coding

Use the decision protocol ([`00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)):

| Question | Guidance |
|----------|----------|
| Does it belong in **core**? | Cross-product, brand-agnostic. Domain chrome stays in apps. |
| Planned in inventory? | Prefer rows in **React 0.2** / roadmap before random widgets. |
| Primitive vs composition? | Composition of Button/Input in the app is often enough. |
| Need Radix? | Dialogs, menus, select, checkbox, focus traps → yes. Simple layout → no. |
| CSS kit parity? | If HTML consumers need it, add `.uds-*` in `@uds/css` too (separate concern). |

**Do not invent:** second UI kit, soft SaaS radius as default, purple gradient “premium,” Inter-only brand face, emoji status.

---

## 1. Package layout (real structure)

```
packages/react/
  src/
    index.ts              # public exports
    lib/cn.ts             # clsx + tailwind-merge
    theme-provider.tsx
    icons/status.tsx
    ui/
      button.tsx
      input.tsx
      ...
  test/
    button.test.tsx
    cn.test.ts
  tsup.config.ts
  package.json
```

| Path | Rule |
|------|------|
| `src/ui/<name>.tsx` | Component implementation |
| `src/index.ts` | Barrel export only public API |
| `src/lib/cn.ts` | Shared `cn` — do not fork class merge helpers |
| `test/*.test.tsx` | Vitest + static markup or Testing Library |
| Storybook | `apps/storybook/src/stories/<Name>.stories.tsx` |

---

## 2. Implementation recipe

### Step A — file + client directive

Interactive / Radix components that run hooks or browser APIs should start with:

```tsx
"use client";
```

(tsup prepends `"use client"` on dist for Next; keep source accurate for Storybook source alias.)

### Step B — tokens only

Use Tailwind **semantic** classes bridged by `@uds/tailwind` / CSS variables:

| Use | Avoid |
|-----|-------|
| `bg-primary`, `text-primary-foreground` | `bg-[#6366f1]`, raw OKLCH |
| `bg-card`, `border-input` | Transparent wash inputs on canvas |
| `rounded-sm` / `rounded-md` / `rounded-lg` (2/6/8) | `rounded-2xl`, ad-hoc `rounded-[14px]` |
| `focus-visible:ring-2 focus-visible:ring-ring` | `outline-none` without replacement |
| `duration-150` chrome | Multi-second decorative motion |
| Status: `destructive`, `status-warning`, etc. | Brand hue on danger/success |

Form fills: elevated **card** surface (`bg-card`) — see `inputBaseClass` in `input.tsx`.

### Step C — CVA for variants

Follow `button.tsx` / `badge.tsx` / `alert.tsx`:

```tsx
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

const calloutVariants = cva(
  "uds-callout relative w-full rounded-md border px-3 py-2.5 text-sm",
  {
    variants: {
      variant: {
        neutral: "border-border bg-muted text-foreground",
        info: "border-primary/25 bg-primary/5 text-foreground",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export type CalloutProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof calloutVariants> & {
    title?: ReactNode;
    icon?: ReactNode;
  };

export function Callout({
  className,
  variant = "neutral",
  title,
  icon,
  children,
  ...props
}: CalloutProps) {
  return (
    <div
      data-slot="callout"
      role="status"
      className={cn(calloutVariants({ variant }), className)}
      {...props}
    >
      <div className="flex gap-2">
        {icon ? (
          <span className="mt-0.5 inline-flex shrink-0 [&_svg]:size-4" aria-hidden>
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1 leading-relaxed">
          {title ? <p className="mb-0.5 font-medium">{title}</p> : null}
          {children}
        </div>
      </div>
    </div>
  );
}

export { calloutVariants };
```

**Conventions:**

- Export `*Variants` when other packages may compose classes.
- Export explicit `*Props` types.
- Set `data-slot="<name>"` for testing and CSS hooks.
- Prefer `forwardRef` when the root must attach to RHF / focus management (see Label, Checkbox, Select).
- Icons: optional `icon?: ReactNode` — **no mandatory icon library peer**.

### Step D — Radix when needed

| Need | Radix package pattern |
|------|------------------------|
| Checkbox / Switch / Radio | Existing packages under dependencies |
| Dialog / Sheet | `@radix-ui/react-dialog` |
| Select / Menu / Popover / Tooltip | Matching `@radix-ui/react-*` |
| Slot / asChild | `@radix-ui/react-slot` |

```bash
# from packages/react or workspace root with filter
pnpm --filter @uds/react add @radix-ui/react-<primitive>
```

Rules:

- Feature apps import **`@uds/react`**, never raw `@radix-ui/*`.
- Style the Radix parts with UDS tokens; do not ship default unthemed look.
- Preserve keyboard behavior and ARIA from Radix; don’t strip roles.

### Step E — a11y bake-in (required)

| Control type | Must ship with |
|--------------|----------------|
| Button-like | Focus ring, disabled, optional `isPending` + `aria-busy` |
| Input-like | Works with Label; `isInvalid` → `aria-invalid`; invalid border via tokens |
| Toggle | Name, role, state; keyboard |
| Overlay | Focus trap, Esc, restore focus, labelled title |
| Status | Icon slot + **visible text** — never color alone |
| Skeleton | `aria-hidden`; document pairing with live region |

Target: WCAG 2.2 AA ([`docs/design/wcag-checklist.md`](../design/wcag-checklist.md)).

### Step F — motion tiers

| Tier | Budget |
|------|--------|
| Safety / validation | 0ms |
| Chrome (hover, button) | ≤150ms |
| Popover | ~200ms |
| Overlay | ~300ms |

Honor `prefers-reduced-motion` via CSS foundation — don’t add custom infinite shimmer that fights reduced motion.

---

## 3. Export public API

`packages/react/src/index.ts`:

```ts
export { Callout, calloutVariants, type CalloutProps } from "./ui/callout";
```

- Only export what consumers should use.
- Keep tree-shake friendly named exports.
- New entry points (like `./icons`) require `package.json` `exports` + `tsup` entry — prefer main barrel for most UI.

---

## 4. Tests

`packages/react` uses **Vitest**. Pattern from `test/button.test.tsx`:

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Callout } from "../src/ui/callout";

describe("Callout", () => {
  it("renders title and status role", () => {
    const html = renderToStaticMarkup(
      <Callout title="Note">Body copy</Callout>,
    );
    expect(html).toContain("Note");
    expect(html).toContain("Body copy");
    expect(html).toContain('role="status"');
    expect(html).toContain("data-slot=\"callout\"");
  });

  it("applies info variant classes", () => {
    const html = renderToStaticMarkup(
      <Callout variant="info">Hi</Callout>,
    );
    expect(html).toContain("bg-primary/5");
  });
});
```

Run:

```bash
pnpm --filter @uds/react test
pnpm --filter @uds/react typecheck
pnpm --filter @uds/react build
```

Prefer testing **behavior contracts** (roles, invalid attrs, pending disable) over brittle full class strings when possible.

Optional: axe in unit tests later — see [`a11y-verify.md`](./a11y-verify.md).

---

## 5. Storybook

Add `apps/storybook/src/stories/Callout.stories.tsx` per [`storybook-uds.md`](./storybook-uds.md):

- Default + variants
- With icon (status triple demo)
- Dark decorator or toolbar check
- A11y panel clean

---

## 6. Component inventory

Update [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md):

```md
| Callout | **stable** | PR-XX |
```

Statuses: `planned` | `experimental` | `stable` | `deprecated`.

Do not leave inventory stale — it is agent SSOT for “what exists.”

---

## 7. CSS kit parity (optional but preferred)

If HTML / Vue / Svelte consumers need the same chrome:

1. Add `.uds-callout` (and modifiers) under `packages/css`.
2. Align class names with React (`uds-btn`, `uds-input`, …).
3. Document in inventory **CSS kit** table.
4. Keep tokens as SSOT — no second color story.

React may use both utility classes **and** `uds-*` hooks for parity (see Button `uds-btn`).

---

## 8. Changeset

Versioning tool: **Changesets** ([`docs/governance/versioning.md`](../governance/versioning.md)).  
Until `.changeset/` is fully wired in CI, still **author the intent** on every public API PR:

```bash
# when changesets CLI is installed in repo:
pnpm changeset
```

Example changeset body:

```md
---
"@uds/react": minor
---

Add Callout feedback component (neutral/info) with optional icon slot.
```

| Bump | When |
|------|------|
| **patch** | Bugfix, a11y fix, no API break |
| **minor** | New component / additive props (0.x may still break — be honest in notes) |
| **major** | Prop/rename/remove (required at 1.0+; in 0.x document clearly) |

Also note peer dependency changes (`@radix-ui/*` additions) in the PR description.

---

## 9. PR checklist (component author)

```text
1. Design decision recorded (inventory row / PR description)
2. src/ui/*.tsx — tokens, CVA, a11y, data-slot
3. src/index.ts export
4. test coverage for contracts
5. Storybook stories + a11y panel
6. COMPONENT-INVENTORY.md
7. Changeset (or explicit versioning note)
8. Optional @uds/css parity
9. pnpm run verify (or package-scoped + root verify)
10. agents/PR-CHECKLIST-UI.md
```

UI checklist excerpt:

- Facade only (no raw kit leak)
- No hardcoded hex/OKLCH
- Radius from tokens
- Empty/loading/error if the component owns async UI
- Status = icon + label + color
- Focus visible; keyboard usable
- Reduced motion not broken
- Form fills use card surface when applicable

---

## 10. Anti-patterns inside `packages/react`

| Don’t | Do |
|-------|-----|
| Import MUI/Chakra/Ant | Radix headless + UDS styles |
| Accept `color="#ff0000"` public API | Variants + semantic tokens |
| Mandatory `lucide-react` peer | `icon?: ReactNode` slots |
| Domain NDOS/aviation chrome | Extensions / apps |
| Giant prop soup “for flexibility” | Small decisive API |
| Skip `data-slot` | Stable slots for tests/CSS |
| Export experimental without inventory | Inventory + experimental status |

---

## 11. Decision block

```text
Decision: New facade in packages/react via CVA + optional Radix; tokens only; export + test + Storybook + inventory + changeset
Default from: DESIGN.md · agents/RULES.md · component-rules.md
Why: One owned API for apps; a11y baked once
Not chosen: App-local fork of Radix styled ad hoc; second kit
Debt: Low if inventory and tokens stay SSOT
```

---

## See also

- [`storybook-uds.md`](./storybook-uds.md)  
- [`a11y-verify.md`](./a11y-verify.md)  
- [`forms-rhf-zod.md`](./forms-rhf-zod.md) — Field composition lives in apps until promoted  
- [`docs/design/component-do-dont-template.md`](../design/component-do-dont-template.md)  
