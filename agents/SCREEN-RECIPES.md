# Screen recipes (AI)

## App shell (multi-section product)

```text
body
  Skip link → #main-content
  Header (solid card surface + border)
    Product identity · global actions
    Mobile: visible, wrapping primary navigation (≤5 peers)
  Page container (`.uds-page`, runtime max = `--page-max` / 72rem)
    Aside navigation (desktop `lg+` only)
      `nav[aria-label]` with visible text labels
    main#main-content
      Page header / breadcrumbs / one primary action
      Content region: skeleton → data → empty or actionable error
```

**Responsive contract:** start single-column; show the desktop aside at `lg`; use a drawer or bottom navigation only when the mobile IA requires more than a short wrapping nav. At the WCAG Reflow target (320 CSS px / 400% zoom), ordinary content must remain readable with vertical scrolling only; tables, maps and other genuinely two-dimensional regions may own their local horizontal scroll.

**A11y:** skip link is the first focusable element; use `header`, `nav`, `main` and optional `aside`; DOM order follows reading order; no sticky surface may fully obscure focus. This is an app composition recipe, **not** a public `AppShell` component.

## Settings form

```
PageShell
  Heading h1 "Settings"
  Text muted description
  Card
    form stack gap-4
      Label + Input (name)
      Label + Input (email) aria-invalid on error
      Label + Select (timezone)
      Alert if server error
      Button primary Save + Button outline Cancel
  EmptyState if no org loaded
  Skeleton while loading
```

Tokens: `bg-background` page, fields `bg-card`, primary CTA only once per view.

## Dashboard glance

```
Heading + Text
  grid of Cards (KPI) using highlight tokens sparingly
  Card table region: Skeleton → Data → EmptyState
  Badge status with icon+label
```

No three-icon marketing cards. No purple gradients.

## Confirm dialog

```
Dialog
  title, description
  Button outline Cancel + Button destructive Confirm
```

Motion: overlay 300ms; reduced-motion respected by Radix/CSS.

## Search and filtered list

```text
Page header: h1 · count when useful · one primary Create action
  Search and filters: labelled controls; URL owns shareable query state
  Result region: skeleton → data list → first-run empty | filtered empty | actionable error
  Pagination or “load more”: predictable position after results
```

**Rules:** first-run empty may offer **Create**; filtered empty instead offers **Clear filters**. Keep a background refresh non-blocking while results remain visible. Do not add a generic filter-shell component before two stable consumers; see [`async-states-empty-error.md`](../docs/guides/async-states-empty-error.md).

## Record detail and safe actions

```text
Breadcrumbs (when hierarchy is real) → h1 + status Badge → one primary action
  Summary Card / key facts
  Sections in reading order
  Secondary actions grouped near their affected content
  Destructive action → Confirm dialog with consequence and irreversible wording
```

**Rules:** use a visible status icon + label + color; preserve a safe route back to the list; never hide a destructive action behind an unexplained icon-only control. The confirm button is destructive and the cancel button is outline.

## Data table and bulk selection

```text
h1 + count + Create
  Filters / search
  Table region: named semantic table → skeleton | rows | filtered empty | error + retry
    caption · column headers · real sort buttons · labelled row selection
  Pagination
  Bulk bar appears only after explicit selection; destructive bulk work requires confirmation
```

**Responsive:** table shell may own `overflow-x-auto` because it is genuinely two-dimensional; the surrounding page must still meet 320 CSS-pixel / 400% Reflow. Prefer a list/card presentation only when it preserves the task better than hiding columns. Use the detailed table contract in [`data-tables.md`](../docs/guides/data-tables.md).

## Authentication, no access, and recovery

```text
Auth boot (only hard-gate exception): minimal named loading state
  Sign in / verification form: Label + Input + field error + one primary submit
  Auth failure: Alert with what / why / next; retain safe input where appropriate
  No access: honest explanation + request access, switch organization, or back action
```

**Rules:** backend enforces authz, tenancy, and entitlements; the client only reflects server truth. Do not reveal sensitive resource existence in a 404/no-access state. A full-page spinner is permitted only during an unavoidable auth boot, not ordinary route data.

## Mobile action and navigation contract

```text
Single-column content first
  Header: product identity + essential global action
  Short primary navigation: visible wrapping links (≤5 peers)
  Page header: title + one primary action; secondary actions follow content
  Long forms / tables: vertical stack; local table scroll only when required
```

**Rules:** preserve source order and the same named landmarks across breakpoints; do not rely on hover; keep action labels visible unless the icon is uniquely named; sticky controls may not obscure focus. Mobile is a composition rule, not a second runtime layout kit.
