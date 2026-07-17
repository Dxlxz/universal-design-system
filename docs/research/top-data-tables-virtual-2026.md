# Top data tables & virtualization (2026 research)

**Purpose:** Pick **table logic + virtualization** for dense UDS admin/data UIs — sort, filter, selection, huge lists — without shipping a second visual design system (MUI/AG Grid skins) beside `@uds/react`.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Prefer **headless logic + UDS table chrome**. Virtualize long lists. Grid **accessibility is hard** — document keyboard and SR patterns; don’t pretend a div-grid is a free `<table>`. Empty / skeleton / error are required for every data table view.  
**Default:** **TanStack Table + TanStack Virtual**. **AG Grid** only for heavy enterprise spreadsheet needs. Simple HTML tables for small data.

Sources: TanStack Table/Virtual docs, AG Grid capabilities, MUI DataGrid tradeoffs, Handsontable, ARIA grid patterns, inclusive table practices 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Tabular semantics** | Invoices, users, logs | Real `<table>` when possible |
| **Column logic** | Sort, filter, hide, pin | Headless table model |
| **Render cost** | 10k+ rows | Windowing / virtualization |
| **Spreadsheet UX** | Excel-like edit, fill | AG Grid / Handsontable |
| **Server pagination** | Millions of rows | Query + page/sort in API — not only client virtual |
| **Selection & bulk actions** | Multi-select toolbar | Headless selection + UDS toolbar |
| **A11y** | Keyboard, SR, sort announcements | Documented patterns; test with SR |

**Hard rule:** **Don’t buy a look.** If the library paints its own Material/Alpine skin, you either theme it to UDS tokens **fully** or you don’t adopt it. Dual visual systems are banned.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Headless + UDS chrome** | One design system |
| **Small data → simple table** | No TanStack ceremony for 5 rows |
| **Virtualize long lists** | Main-thread / DOM cost |
| **Server-driven when huge** | Virtual ≠ load 1M rows into memory |
| **Loading / empty / error** | Required product states |
| **Status cells** | Icon + label + color — never color alone |
| **Semantic tokens** | Borders, zebra, hover via UDS — no raw gray hex |
| **Radius** | Table chrome uses sm/md — not soft SaaS 16px cards inside cells ad-hoc |
| **One grid lib** | Don’t ship AG Grid + MUI DataGrid + TanStack for the same app without reason |
| **A11y plan written** | Grids fail quietly without SR testing |

---

## Top options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **[TanStack Table](https://tanstack.com/table)** | Headless table model | Sort/filter/select/pagination logic | ⭐ **Default logic** |
| **2** | **[TanStack Virtual](https://tanstack.com/virtual)** | Headless virtualization | Long lists/tables/grids | ⭐ **Default windowing** |
| **3** | **Semantic HTML `<table>`** | Platform | Small/medium static tables | ⭐ **Default simple data** |
| **4** | **[AG Grid](https://www.ag-grid.com)** | Full grid product | Enterprise spreadsheet-class | ⭐ Only heavy needs |
| **5** | **MUI DataGrid** | Opinionated grid | MUI-only apps | ❌ **Debt with UDS** |
| **6** | **[Handsontable](https://handsontable.com)** | Excel-like | Spreadsheet editing | Specialized; license |
| **7** | **TanStack Table + Query** | Data + logic | Server tables | ⭐ Standard stack pair |
| **8** | **CSS-only dense table** | `.uds-*` kit | Read-only reports | Fine for print-ish views |
| **9** | **Card list / responsive stack** | Not a grid | Mobile narrow layouts | Prefer over squished 12-col |
| **10** | **Legacy: react-table v7, fixed-data-table** | Old | Migrations only | ❌ No greenfield |

**Honorable:** GlueStack / Chakra table (kit-bound), Ant Design Table (dual system), Carbon DataTable (IBM stack), `react-virtuoso`, `react-window` / `react-virtualized` (legacy windowing — prefer TanStack Virtual), Excel export libs (separate from grid).

---

## Comparison matrix

| Option | Headless | Excel-class | Bundle / cost | Theming to UDS | A11y baseline | Debt with UDS |
|--------|----------|-------------|---------------|----------------|---------------|---------------|
| **TanStack Table** | **Yes** | DIY | **Small** | **Best** | You implement | **Low** |
| **TanStack Virtual** | **Yes** | N/A | **Small** | N/A | You implement | **Low** |
| **HTML table** | Native | No | **0** | Full control | **Strong** if correct markup | **Lowest** |
| **AG Grid** | Partial | **Best** | Large / license tiers | Work | Good enterprise effort | Med if unthemed |
| **MUI DataGrid** | No | Strong | Med + MUI | **Fights UDS** | OK in MUI tree | **High** |
| **Handsontable** | No | Strong | License | Work | Specialized | Med |
| **Ant Table** | No | Medium | Med | Dual kit | Varies | **High** |
| **react-window** | Yes | N/A | Small | N/A | DIY | Low but older API |

---

## Deep dives

### 1. TanStack Table ⭐ default logic

| | |
|--|--|
| **What** | Headless: columns, sorting, filtering, grouping, expansion, row selection, pagination models |
| **Pros** | No look lock-in; TS-friendly; works with any markup (`table` or div grid) |
| **Cons** | You build UI, keyboard, and a11y |
| **Debt** | **Low** |
| **Choose when** | Product admin tables with real interactions |
| **UDS** | Render with `@uds/react` Button/Checkbox/Input; tokens for header/row/hover |
| **Pair** | TanStack Query for data; Virtual for long client lists |

```text
column defs → useReactTable → header groups / rows / cells
UI = UDS chrome only
```

---

### 2. TanStack Virtual ⭐ default windowing

| | |
|--|--|
| **What** | Virtualize rows (and columns) — only mount visible window |
| **Pros** | Framework adapters; pairs with Table; lists, timelines, grids |
| **Cons** | Sticky headers, dynamic row height, SR still need care |
| **Debt** | **Low** |
| **Choose when** | Hundreds+ of DOM rows hurt; smooth scroll needed |
| **Avoid when** | 20-row settings table — complexity without gain |
| **Note** | Virtualization ≠ server pagination. Still page or infinite-query the network. |

---

### 3. Simple HTML tables ⭐ small data

| | |
|--|--|
| **What** | `<table>`, `<thead>`, `<th scope>`, `<tbody>`, `<caption>` |
| **Pros** | Best default a11y; zero deps; print-friendly |
| **Cons** | You hand-roll sort UX if needed |
| **Debt** | **Lowest** |
| **Choose when** | ≤ ~100 rows, few columns, light interaction |
| **UDS** | Typography roles, status cells, density tokens |

---

### 4. AG Grid ⭐ heavy enterprise only

| | |
|--|--|
| **What** | Full-featured data grid: pivoting, range selection, Excel export, cell editing, aggregation |
| **Pros** | Years of spreadsheet UX; performance modes; enterprise features |
| **Cons** | Bundle weight; licensing for enterprise modules; **default look ≠ UDS** |
| **Debt** | **Med** — isolate to “spreadsheet” routes; theme aggressively to tokens |
| **Choose when** | Users expect Excel-in-the-browser as a core workflow |
| **Avoid when** | CRUD admin list — TanStack Table is enough |
| **UDS rule** | Custom theme using semantic colors/radius/focus; no raw AG Alpine next to UDS nav |

---

### 5. MUI DataGrid — debt with UDS

| | |
|--|--|
| **What** | Powerful grid tightly bound to MUI |
| **Pros** | Fast if already MUI |
| **Cons** | **Second design system**; theme bridge hell with `@uds/react` |
| **Debt** | **High** in UDS apps |
| **Rule** | ❌ Don’t introduce DataGrid into UDS products. Greenfield = TanStack. Brownfield MUI = migrate or isolate forever. |

---

### 6. Handsontable

| | |
|--|--|
| **Pros** | Excel-like editing, sheets mental model |
| **Cons** | License; theming; a11y needs scrutiny |
| **Choose when** | Spreadsheet editing is the product |
| **Else** | AG Grid or custom cell editors on TanStack |

---

### 7. Server tables pattern (Query + Table)

```text
URL sort/page/filter
  → TanStack Query key
  → API page
  → TanStack Table (manual pagination/sort)
  → UDS table UI
  → empty / skeleton / error from Query status
```

| Concern | Practice |
|---------|----------|
| **Manual modes** | `manualSorting`, `manualPagination`, `manualFiltering` when server owns them |
| **Row count** | From API total — not `data.length` only |
| **Selection** | Selected ids across pages — explicit product decision |
| **Export** | Server export job for large sets — don’t only CSV the current page silently |

---

### 8. Virtualization patterns

| Pattern | When |
|---------|------|
| **Row virtualization** | Many rows, few columns |
| **Column virtualization** | Wide matrices |
| **Infinite query + virtual** | Append pages as user scrolls |
| **Fixed row height** | Easiest virtual math |
| **Dynamic measurement** | Variable content — harder; budget time |

**Sticky header:** Keep header outside virtual body or use documented sticky strategies; test scroll jank.

---

## Accessibility (grids are hard)

| Topic | Guidance |
|-------|----------|
| **Prefer `<table>`** | When layout is truly tabular — SR table navigation works |
| **div grids** | Require ARIA `role="grid"` patterns carefully — easy to get wrong |
| **Headers** | `scope="col"` / `scope="row"`; don’t rely on bold alone |
| **Sortable columns** | `aria-sort` on sorted column; visible sort indicator (not color only) |
| **Caption / summary** | `<caption>` or heading + `aria-labelledby` for the grid |
| **Keyboard** | Tab to grid; arrows within if application grid; don’t trap focus forever |
| **Selection** | Checkbox column with label; “select all” semantics clear |
| **Virtualization + SR** | SRs may only see mounted rows — provide count text (“Showing 1–50 of 12,400”) |
| **Density** | Don’t shrink hit targets below usable; row action buttons ≥ 24–44px targets |
| **Status cells** | Icon + text; see UDS status rules |
| **Live regions** | Announce sort/filter results politely when table updates |

**Document per product:** which tables are “read layout tables” vs “interactive application grids.”

---

## UDS table chrome checklist

| Element | UDS approach |
|---------|--------------|
| **Surface** | Card/table on `background`; header subtle elevated |
| **Borders** | Semantic border tokens |
| **Typography** | Mono for IDs; tabular nums for numbers |
| **Row hover/selected** | Tokenized; focus-visible rings on interactive cells |
| **Toolbar** | Bulk actions with Button variants; disabled reasons clear |
| **Empty** | Illustration optional; copy + primary action |
| **Skeleton** | Row placeholders — not blank flash |
| **Error** | Alert + retry; keep column headers if possible |
| **Mobile** | Card stack or horizontal scroll with sticky first col — decide per table |
| **No dual kit** | No MUI/Ant table styles in the same shell |

---

## Decision tree

```text
Rows few (≲100) and light interaction?
  → Semantic HTML table + UDS styles ⭐

Need sort/filter/selection/pagination models?
  → TanStack Table ⭐ + UDS chrome
       Data from server?
         → TanStack Query + manual table modes + URL state
       Many DOM rows client-side?
         → + TanStack Virtual ⭐

Users need Excel-grade grid (pivot, range, heavy edit)?
  → AG Grid ⭐ (theme to UDS; isolate routes)
  → or Handsontable if sheet-edit is the product

Already on MUI DataGrid?
  → Isolate; plan exit to TanStack for UDS consistency
  → Do not expand DataGrid usage

Mobile narrow?
  → Responsive card list for primary tasks; table for desktop density
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | TanStack Table + TanStack Virtual + UDS table chrome; Query for server pages |
| **Domain** | Tech stack / data display |
| **Why** | Headless = no dual design system; virtualize cost; matches ecosystem default |
| **Rejected** | MUI DataGrid — visual + dependency debt with UDS |
| **Debt risk** | Low (a11y work is owned, not avoided) |
| **Source** | docs/research/top-data-tables-virtual-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| MUI DataGrid + `@uds/react` | Dual design systems |
| AG Grid for simple CRUD | Weight + license overkill |
| Virtualize 15 rows | Ceremony |
| Load 100k rows then virtual only | Memory/network debt |
| Color-only status / sort | A11y fail |
| Unlabeled checkbox column | SR fail |
| Ant Table “just this screen” | Kit creep |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Headless logic + UDS look | Adopt grid for its default skin |
| Caption + empty + error | Silent empty `<tbody>` |
| `aria-sort` + visible affordance | Sort with no indication |
| Server page huge datasets | Only client virtual |
| Tabular nums for metrics | Proportional digits dancing |
| Test with keyboard + SR | Assume div grid is fine |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) | TanStack Table in top 10 |
| [`top-state-management-2026.md`](./top-state-management-2026.md) | Query + URL for table state |
| [`top-routing-2026.md`](./top-routing-2026.md) | Sort/page in search params |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | axe + SR testing for grids |

---

## References

- https://tanstack.com/table — headless tables  
- https://tanstack.com/virtual — virtualization  
- https://www.ag-grid.com — enterprise grid  
- https://mui.com/x/react-data-grid/ — DataGrid (avoid with UDS)  
- https://handsontable.com — spreadsheet UI  
- WAI-ARIA Grid Pattern · HTML table practices  
- Inclusive Components / smashing magazine data table a11y guidance  

**Last research pass:** 2026-07-17
