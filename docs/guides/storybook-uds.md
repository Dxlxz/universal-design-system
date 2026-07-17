# Storybook for UDS (`@uds/react`)

**Purpose:** Run `apps/storybook`, write CSF stories for facade components, exercise dark mode, use the a11y addon, and document behavior with MDX notes.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Companions:**

- App: `apps/storybook`
- Package: `packages/react`
- Inventory: [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md)
- A11y tools: [`docs/research/top-a11y-tools-2026.md`](../research/top-a11y-tools-2026.md)
- Decisions: [`agents/decisions/dx.md`](../../agents/decisions/dx.md) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md)
- Authoring components: [`add-react-component.md`](./add-react-component.md)
- Verify a11y: [`a11y-verify.md`](./a11y-verify.md)

---

## 1. What is already wired

| Piece | Location / note |
|-------|-----------------|
| Package | `apps/storybook` (`@uds/storybook`) |
| Framework | Storybook 8 + `@storybook/react-vite` |
| Addons | essentials, **a11y**, links, interactions |
| Styles | `src/index.css` — Tailwind v4 + `@uds/css` + `@uds/tailwind/theme-inline.css` |
| Theme | `ThemeProvider` decorator in `.storybook/preview.tsx` |
| Alias | Vite resolves `@uds/react` → `packages/react/src/index.ts` (live source) |
| Stories | `apps/storybook/src/stories/*.stories.tsx` |
| Port | **6006** |

Existing examples: `Button`, `Input`, `Card`, `Dialog`, `Alert`, `Badge`.

---

## 2. Run Storybook

From the monorepo root:

```bash
# install once
pnpm install

# build tokens/css/react if your workspace needs dist for other apps
pnpm run build

# start Storybook
pnpm run dev:storybook
# equivalent:
pnpm --filter @uds/storybook dev
```

Open **http://localhost:6006**.

Build static:

```bash
pnpm --filter @uds/storybook build
# output: apps/storybook/storybook-static
```

---

## 3. CSS contract (do not reorder casually)

`apps/storybook/src/index.css`:

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";

@source "../../../packages/react/src/**/*.{ts,tsx}";
@source "../../../packages/react/dist/**/*.js";
@source "./**/*.{ts,tsx}";

body {
  margin: 0;
  font-family: var(--font-sans);
  background: var(--background);
  color: var(--foreground);
}
```

**Rules:**

- Stories use **semantic** utilities (`bg-background`, `text-primary`, `border-border`).
- Do not hardcode hex/OKLCH in stories for “pretty” demos.
- Content globs must include `packages/react` so CVA classes are generated.

---

## 4. Preview & decorators

`.storybook/preview.tsx` wraps every story:

```tsx
import type { Preview } from "@storybook/react";
import { ThemeProvider } from "@uds/react";
import "../src/index.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "padded",
    a11y: {
      // Fail CI on serious/critical when wired into pipelines
      test: "todo",
    },
  },
  decorators: [
    (Story) => (
      <ThemeProvider defaultTheme="light" storageKey={null}>
        <div className="min-h-[120px] bg-background p-4 text-foreground">
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],
};

export default preview;
```

`storageKey={null}` avoids polluting `localStorage` while developing stories.

---

## 5. Write a CSF story for `@uds/react`

### File naming

```
apps/storybook/src/stories/<Component>.stories.tsx
```

Optional docs:

```
apps/storybook/src/stories/<Component>.mdx
```

Config already picks up: `../src/**/*.mdx` and `../src/**/*.stories.@(js|jsx|mjs|ts|tsx)`.

### Template (mirror existing Button / Input)

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { EmptyState, Button } from "@uds/react";

const meta = {
  title: "Components/EmptyState",
  component: EmptyState,
  tags: ["autodocs"],
  args: {
    title: "No items yet",
    description: "Create an item to get started.",
  },
  argTypes: {
    // document controlled props when useful
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAction: Story = {
  args: {
    action: <Button type="button">Create item</Button>,
  },
};

export const FilteredEmpty: Story = {
  args: {
    title: "No matching items",
    description: "Try a different search or clear filters.",
    action: (
      <Button type="button" variant="secondary">
        Clear filters
      </Button>
    ),
  },
};
```

### Composition stories

When the component needs labels / providers:

```tsx
import { Input, Label } from "@uds/react";

export const WithLabel: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-1.5">
      <Label htmlFor="story-email">Email</Label>
      <Input id="story-email" type="email" {...args} />
    </div>
  ),
};
```

### Required story set (per interactive component)

| Story | Why |
|-------|-----|
| Default | Happy path |
| Variants / sizes | CVA matrix (or matrix story) |
| Disabled | Affordance check |
| Invalid / destructive | Error chrome (`isInvalid`, danger variants) |
| Pending | If control has busy (`Button isPending`) |
| Dark (via toolbar) | Theme regression |

---

## 6. Dark mode in Storybook

UDS toggles **`.dark`** on `document.documentElement` via `ThemeProvider`.

### Option A — Story-level decorator

```tsx
import { ThemeProvider } from "@uds/react";

export const Dark: Story = {
  decorators: [
    (Story) => (
      <ThemeProvider defaultTheme="dark" storageKey={null}>
        <div className="rounded-md bg-background p-4 text-foreground">
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],
};
```

### Option B — Global toolbar (recommended for suites)

Add a toolbar global in `preview.tsx`:

```tsx
const preview: Preview = {
  globalTypes: {
    theme: {
      name: "Theme",
      description: "UDS color mode",
      defaultValue: "light",
      toolbar: {
        icon: "circlehollow",
        items: [
          { value: "light", icon: "circlehollow", title: "Light" },
          { value: "dark", icon: "circle", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const mode = (context.globals.theme as "light" | "dark") ?? "light";
      return (
        <ThemeProvider defaultTheme={mode} storageKey={null}>
          <div className="min-h-[120px] bg-background p-4 text-foreground">
            <Story />
          </div>
        </ThemeProvider>
      );
    },
  ],
  // ...parameters
};
```

**Check both modes** for contrast on `Alert`, `Badge`, status cells, and form fills (`bg-card` on canvas).

---

## 7. Accessibility addon

Already installed: `@storybook/addon-a11y`.

### Daily use

1. Open a story.
2. Open the **Accessibility** panel.
3. Fix **serious / critical** before merge.
4. Re-run after interaction states (open Dialog, open Select, pending Button).

### Parameters

```tsx
// per-story or meta
parameters: {
  a11y: {
    // element: '#root',
    config: {
      rules: [
        // example: disable only with written justification
        // { id: 'color-contrast', enabled: false },
      ],
    },
    options: {},
  },
},
```

Do **not** disable contrast rules to greenwash stories. Fix tokens or composition instead.

### CI direction

`preview.tsx` sets `a11y.test: "todo"`. When CI is ready, move to fail on serious/critical (see research / Playwright + axe). Storybook addon is author-time; unit/CI still need axe-core (see [`a11y-verify.md`](./a11y-verify.md)).

---

## 8. MDX notes (docs pages)

Create companion docs for complex components:

```mdx
{/* apps/storybook/src/stories/Button.mdx */}
import { Meta, Canvas, Controls, Markdown } from "@storybook/blocks";
import * as ButtonStories from "./Button.stories";

<Meta of={ButtonStories} />

# Button

Owned facade control. Import from `@uds/react` only — never raw kit buttons.

## Rules

- Use semantic variants: `primary` | `secondary` | `outline` | `ghost` | `destructive` | `link`
- Pending: `isPending` + optional `pendingLabel` (sets `aria-busy`, disables)
- Motion: chrome transition ≤150ms; honor reduced motion via CSS tokens
- Do not invent new radii (`rounded-2xl` banned)

## Pending

<Canvas of={ButtonStories.Pending} />

## API

<Controls of={ButtonStories.Primary} />
```

**Autodocs:** stories with `tags: ["autodocs"]` already generate prop tables when types flow from the component.

Keep MDX **short and decisive** — link out to guides rather than pasting entire research docs:

- Forms: [`forms-rhf-zod.md`](./forms-rhf-zod.md)
- Async: [`async-states-empty-error.md`](./async-states-empty-error.md)
- SSOT: [`docs/design/design-system.md`](../design/design-system.md)

---

## 9. Interactions / play functions (optional)

```tsx
import { expect, userEvent, within } from "@storybook/test";

export const OpensDialog: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /open/i }));
    // assert dialog title in document (portal may be outside canvas)
  },
};
```

Use for focus-trap / keyboard smoke — not a full a11y audit.

---

## 10. Workflow when adding a `@uds/react` component

1. Implement in `packages/react` (see [`add-react-component.md`](./add-react-component.md)).
2. Export from `packages/react/src/index.ts`.
3. Add `apps/storybook/src/stories/<Name>.stories.tsx`.
4. Cover variants + invalid/pending + dark check.
5. Run a11y panel; fix issues in the **component**, not by hiding rules.
6. Update `agents/COMPONENT-INVENTORY.md`.
7. Optional MDX for non-obvious a11y or composition rules.

Because Storybook aliases **source**, you often do not need a full package rebuild to iterate — still run `pnpm --filter @uds/react test` and monorepo `verify` before PR.

---

## 11. Anti-patterns in stories

| Don’t | Do |
|-------|-----|
| Import `@radix-ui/*` in stories | Import `@uds/react` |
| Hardcoded purple gradients “for demo” | Semantic tokens |
| Inter as brand identity demo | `--font-sans` token |
| Emoji as status icons | Status icons / product SVG |
| Story-only one-off CSS that can’t ship | Reuse facade classes |
| Skip empty/error compositions | Document EmptyState / Alert stories |

---

## 12. PR self-check (Storybook slice)

- [ ] Story lives under `apps/storybook/src/stories`
- [ ] Imports from `@uds/react` only
- [ ] Semantic tokens; no hex
- [ ] A11y panel clean for serious/critical
- [ ] Dark mode spot-checked
- [ ] Inventory updated if new component
- [ ] [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)

---

## 13. Decision block

```text
Decision: Storybook 8 + Vite + addon-a11y; ThemeProvider decorator; CSF + optional MDX
Default from: apps/storybook scaffold · agents/decisions/dx.md
Why: Live source alias, token-true previews, author-time a11y
Not chosen: Separate docs-only site for 0.1 components
Debt: Low if stories stay facade-only
```

---

## See also

- [`add-react-component.md`](./add-react-component.md)  
- [`a11y-verify.md`](./a11y-verify.md)  
- [`docs/design/component-do-dont-template.md`](../design/component-do-dont-template.md)  
- [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md)  
