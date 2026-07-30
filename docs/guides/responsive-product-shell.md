# Responsive product shell

| Field | Value |
|-------|-------|
| **Purpose** | Build one responsive product layout for a multi-section application so navigation, page context, and main content stay coherent across phones, tablets, and desktop screens. |
| **Primary readers** | Product engineers, designers, and reviewers building or assessing UDS consumer applications. |
| **Scope** | Product-root layout, navigation behavior, responsive reflow, and accessibility. This guide does not add a UDS `AppShell` component, choose a product visual persona, or define API, authorization, or route contracts. |
| **Status** | Current for UDS 0.1. |
| **Canonical owner** | `docs/guides/responsive-product-shell.md` |
| **Related decisions / contracts** | [`agents/decisions/ux.md`](../../agents/decisions/ux.md#navigation) · [`agents/decisions/ui.md`](../../agents/decisions/ui.md#layout-chrome) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) · [`docs/research/top-layout-responsive-2026.md`](../research/top-layout-responsive-2026.md) · [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md) |

A **product shell** is the persistent page structure around a route: global header, primary navigation, and main content. A **sidebar** is the persistent desktop navigation region. A **Sheet** is the UDS overlay panel used for the same navigation below the desktop breakpoint. A **viewport** is the browser’s visible width.

## Default: one mobile-first sidebar shell

Use one shell for the whole product: a solid, bordered header; a labelled sidebar at `lg` and wider; and a left-side `Sheet` opened from the header below `lg`. Build pages inside its `main` region. Use the shared UDS breakpoint scale, mobile-first media queries for the shell, and container queries only when a reusable component must adapt to its own slot.

### Decision
| Field | Value |
|-------|--------|
| **Pick** | Mobile-first sidebar + solid header product shell |
| **Domain** | UX |
| **Why** | It gives multi-section products one familiar navigation model without duplicate mobile and desktop layouts. |
| **Rejected** | Top-nav-only shell — scales poorly past five sections |
| **Debt risk** | Low |
| **Source table** | `agents/decisions/ux.md` § Navigation; `agents/decisions/ui.md` § Layout chrome |

The visual system remains owned by [`docs/design/design-system.md`](../design/design-system.md). This guide applies those rules to product layout; it does not replace token, radius, motion, status, or component contracts.

## What to use—and when

| Product condition | Required shell choice |
|-------------------|-----------------------|
| Multi-section work product, settings area, admin tool, or dashboard | **Default:** sidebar + page header; keep the sidebar at `lg` and wider and use a navigation `Sheet` below `lg`. |
| Five or fewer truly peer destinations, with no deeper information hierarchy | Use a top navigation bar. Do not force a sidebar only because it is the default. |
| Mobile or field-first product with five or fewer high-frequency peer destinations | A bottom navigation may replace the mobile `Sheet`. Keep the desktop shell decision separate and keep labels visible. |
| Many sections for expert users with a proven space constraint | A collapsible icon rail may be introduced through a documented product decision. It is not the default and must provide tooltips, accessible names, and a labelled mobile `Sheet`. |
| Marketing or campaign site | This guide does not choose its navigation. Reuse UDS tokens and components without presenting marketing chrome as the product-app default. |

Do not use a second mobile shell, a route-local sidebar, or a feature-specific breakpoint. One information architecture must have one navigation source and one shared breakpoint scale.

## Composition boundary

UDS 0.1 deliberately has no stable `AppShell`, `Breadcrumbs`, or `IconButton` facade export. Do not create a generic UDS shell component from this guide. Instead:

- A product **must** compose semantic `header`, `nav`, and `main` elements once at its application root or framework route-layout boundary.
- A product **may** keep that composition in one product-private layout module when its routes need it. It must not become a second UI kit or a set of feature-local shell copies.
- A product **must** use stable facade primitives such as `Button`, `Sheet`, `Separator`, `Heading`, `Text`, `Skeleton`, `EmptyState`, and `Alert` where their roles apply. Feature code must not import raw Radix primitives.
- A product **should** promote a shell abstraction to UDS only after at least two stable consumers demonstrate the same public contract. Follow [`docs/design/reusability.md`](../design/reusability.md) before proposing that change.

Navigation links remain semantic links (or the framework router’s link primitive). Use a `Button` for an action, including the mobile navigation trigger; do not make route navigation out of click-only `div` elements.

## Shell structure

Use this landmark order. The skip link must be the first focusable item and must target the `main` element.

```text
body
└─ product shell
   ├─ skip link → #main
   ├─ header
   │  ├─ product identity / context
   │  ├─ mobile navigation trigger (< lg)
   │  └─ global actions
   └─ shell body
      ├─ nav (persistent sidebar at lg+)
      └─ main#main
         ├─ page header
         └─ route content: loading | empty | error | ready
```

Use `aside` only when a region is complementary to `main`, such as filters or supporting context. Do not label the primary navigation as an `aside` instead of `nav`.

### Copyable React + Tailwind v4 frame

The following frame uses only stable `@uds/react` exports. It is an application-root composition, not a new component API. Replace example destinations and text with product-owned route data.

```tsx
import type { ReactNode } from "react";
import {
  Button,
  Heading,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Text,
} from "@uds/react";

function PrimaryNavigation({ closeSheet = false }: { closeSheet?: boolean }) {
  const links = [
    { href: "/overview", label: "Overview", current: true },
    { href: "/projects", label: "Projects" },
    { href: "/settings", label: "Settings" },
  ];

  return (
    <nav aria-label="Primary navigation" className="flex flex-col gap-1">
      {links.map((link) => {
        const item = (
          <a
            href={link.href}
            aria-current={link.current ? "page" : undefined}
            className="rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {link.label}
          </a>
        );

        return closeSheet ? (
          <SheetClose key={link.href} asChild>
            {item}
          </SheetClose>
        ) : (
          <span key={link.href}>{item}</span>
        );
      })}
    </nav>
  );
}

export function ProductRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a
        href="#main"
        className="sr-only fixed left-4 top-4 z-50 rounded-sm bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only"
      >
        Skip to main content
      </a>

      <header className="border-b border-border bg-card">
        <div className="uds-page flex min-h-12 items-center justify-between gap-3 py-2">
          <a href="/" className="min-w-0">
            <Heading level="h1" className="truncate text-lg">
              Product name
            </Heading>
            <Text size="caption" tone="muted">
              Current workspace
            </Text>
          </a>

          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button type="button" variant="outline">
                  Open navigation
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>Navigation</SheetTitle>
                  <SheetDescription>Choose a product area.</SheetDescription>
                  <SheetClose asChild>
                    <Button type="button" variant="outline">
                      Close navigation
                    </Button>
                  </SheetClose>
                </SheetHeader>
                <div className="p-2">
                  <PrimaryNavigation closeSheet />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Product-global actions belong here. */}
        </div>
      </header>

      <div className="grid min-h-0 lg:grid-cols-[max-content_minmax(0,1fr)]">
        <aside className="hidden border-r border-border bg-card lg:block">
          <div className="sticky top-0 p-2">
            <PrimaryNavigation />
          </div>
        </aside>

        <main
          id="main"
          tabIndex={-1}
          className="min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="uds-page py-6 sm:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
```

The `Sheet` facade manages modal focus behavior. The product still must check that opening the trigger moves focus into the sheet, `Esc` closes it, and closing it restores focus to the trigger. When a single-page application does not replace the full document on navigation, wrap each mobile navigation link with `SheetClose` as shown so route selection also closes the overlay.

For CSS-only, Vue, or Svelte consumers, preserve the same landmarks, route-link semantics, breakpoint behavior, and keyboard outcomes. `Sheet` is a React facade export; do not claim it exists in another adapter.

## Responsive behavior

The UDS product scale is `base` (0), `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px), and `2xl` (1536px). Use it centrally through Tailwind’s shared screens or the product’s one shared stylesheet. Do not add route-local names such as `bp-sidebar`.

| Range | Required behavior |
|-------|-------------------|
| `base` through `md` | One main content column. Hide the persistent sidebar. Make the labelled `Sheet` trigger visible in the header. Do not substitute icon-only mystery navigation. |
| `lg` | Show the persistent labelled sidebar and hide the mobile trigger. Keep `main` as the primary reading and working region. |
| `xl` and `2xl` | Add an optional supporting `aside` only when the task needs it. Cap ordinary reading and work content at the shared `--page-max` (72rem); do not make text and forms stretch indefinitely. |

Use CSS Grid for the shell and two-dimensional page regions. Use flexbox inside header clusters, navigation stacks, toolbars, and action groups. A reusable card or toolbar that can live in several widths should use a container query; it must not infer its width from the entire viewport.

Use the comfortable density default. Compact density is not a feature-level styling shortcut: UDS 0.1 has no compact-density runtime contract. A table-heavy product that needs it must make and document a system-level decision before adding product-wide compact behavior.

## Main-content contract

The shell must remain stable while a route fetches or changes state. Put state presentation inside `main`, not in the header or navigation.

| Route state | Required presentation |
|-------------|-----------------------|
| Initial load | A layout-matching `Skeleton` region with an accessible busy label. Do not replace the entire shell with a spinner. |
| No data | `EmptyState` with one clear next action. |
| Failed data load | `Alert` with what happened, an honest reason when known, and a recovery action such as retry or back. |
| Table or genuinely two-dimensional data | Keep ordinary page content reflowed. Put only the necessary table region in local horizontal scrolling; follow [`data-tables.md`](./data-tables.md). |
| Background refresh | Preserve usable content and use a low-noise status update when it helps. |

Follow [`async-states-empty-error.md`](./async-states-empty-error.md) for component composition and live-region decisions. The server returns data and error envelopes; the client owns their loading, empty, error, and success presentation.

## Sticky regions, safe areas, and motion

A sticky header, filter bar, or table header is optional. If used, it must have an opaque semantic surface (`bg-background`, `bg-card`, or the matching component surface) and a border where separation is needed. Do not use a default glass or blur header.

- Keep one primary document scroll region. A table or code-like two-dimensional surface may have its own local scroll region when necessary.
- Sticky chrome **must not** fully obscure keyboard focus. Test focused links and controls after scrolling.
- Apply `env(safe-area-inset-*)` at the shell edge or fixed bottom-navigation edge, not independently on every card.
- Shell hover and collapse motion must remain within the 150ms chrome tier. `Sheet` motion is an overlay and must remain within the 300ms overlay tier. Every motion path must honor `prefers-reduced-motion`.
- Use semantic surfaces, borders, type roles, and radius tokens only. Do not introduce raw colours, ad-hoc radii, a purple-gradient sidebar, or a second layout library.

## Implementation sequence

1. List the product’s top-level destinations and choose the navigation exception only if its documented condition applies.
2. Add the root `header` / `nav` / `main` composition before building route chrome.
3. Implement the mobile `Sheet` and the persistent `lg` sidebar from the same navigation data source.
4. Add the page header and content container. Keep one primary action per view and route-specific actions inside `main`.
5. Build route loading, empty, error, and ready states before visual polish.
6. Use Grid for shell/page structure, flexbox for chrome, and container queries only for portable components.
7. Test keyboard navigation, focus restoration, reduced motion, reflow, and safe-area behavior before release.

## Review gate

Before merging a product-shell change:

- [ ] The product has one root shell and one shared breakpoint scale; no feature copies the sidebar, header, or mobile navigation.
- [ ] The default is sidebar + solid `border-b` header unless a documented condition selected another pattern.
- [ ] The first focusable item is a skip link to `main`; landmarks use `header`, `nav`, `main`, and an `aside` only when it is complementary.
- [ ] Active navigation uses `aria-current="page"`; navigation labels are understandable without colour or icons alone.
- [ ] Below `lg`, the persistent sidebar is replaced by an accessible `Sheet`, or the documented bottom-navigation exception applies.
- [ ] The mobile `Sheet` opens from a real `Button`, traps focus, closes with `Esc`, restores trigger focus, and closes after in-app route selection.
- [ ] DOM order matches the visual reading order; focus rings remain visible and sticky chrome does not obscure them.
- [ ] Normal content reflows at 320 CSS pixels / 400% zoom. Horizontal scrolling is local to genuinely two-dimensional data.
- [ ] Touch targets are at least 44px where used by touch; desktop controls are at least 40px.
- [ ] Loading, empty, and error states are present in `main`; status always uses icon, label, and colour.
- [ ] Semantic UDS tokens and stable facade primitives are used. No raw Radix, MUI, Ant, Chakra, hardcoded colour, raw radius, glass blur, or feature-local breakpoint exists.
- [ ] The change passes [`a11y-verify.md`](./a11y-verify.md) and [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md).

## Validation

For this documentation change, run:

```bash
git diff --check
corepack pnpm run test:tokens
```

For a consuming product, also complete the keyboard, reduced-motion, and screen-reader checks in [`a11y-verify.md`](./a11y-verify.md). Exercise the shell at the `lg` boundary, at 320 CSS pixels / 400% zoom, with a long navigation label, and with loading, empty, error, and table routes. A passing token test does not prove a product shell is accessible; the manual checks are required.

## Related guidance

- [`docs/research/top-layout-responsive-2026.md`](../research/top-layout-responsive-2026.md) — canonical responsive-layout evidence and breakpoint details
- [`agents/decisions/ux.md`](../../agents/decisions/ux.md#navigation) — navigation default and exceptions
- [`agents/decisions/ui.md`](../../agents/decisions/ui.md#layout-chrome) — solid-header chrome default
- [`async-states-empty-error.md`](./async-states-empty-error.md) — route-state composition and recovery
- [`data-tables.md`](./data-tables.md) — accessible table and local-scroll rules
- [`a11y-verify.md`](./a11y-verify.md) — keyboard, focus, zoom, motion, and screen-reader verification
- [`docs/design/reusability.md`](../design/reusability.md) — promotion rules for shared abstractions
