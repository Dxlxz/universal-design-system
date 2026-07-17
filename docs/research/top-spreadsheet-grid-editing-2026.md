# Top spreadsheet & grid editing (2026 research)

**Purpose:** Choose **Excel-in-the-browser** / cell-edit grid stacks for UDS products — when TanStack Table is not enough — without buying a second visual design system.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Spreadsheet grids are **a11y-hard**. Budget keyboard, SR, and focus plans. Theme chrome to UDS tokens; never ship Alpine/Material skins beside `@uds/react`. Empty / skeleton / error required. Status cells = **icon + label + color**.  
**Default:** **Reject spreadsheet engines by default.** Prefer **TanStack Table + cell editors** for product CRUD. **AG Grid** ⭐ only when Excel-class workflows are a product pillar.  
**Companion:** [`top-data-tables-virtual-2026.md`](./top-data-tables-virtual-2026.md) (default tables) · [`top-forms-validation-2026.md`](./top-forms-validation-2026.md)

Sources: AG Grid docs & licensing, Handsontable, Luckysheet / Univer lineage, Glide Data Grid, WAI-ARIA grid patterns, spreadsheet a11y critiques 2025–2026.

---

## Decide first: do you need a spreadsheet engine?

| You need… | Ship spreadsheet grid? |
|-----------|------------------------|
| Sort / filter / paginate admin rows | **No** — TanStack Table ⭐ |
| Inline edit one field per row | **No** — UDS Input in table cell |
| Range select, fill-down, multi-cell paste | **Yes** — AG Grid / Handsontable class |
| Pivot, grouping, Excel export as core job | **Yes** — AG Grid Enterprise territory |
| “Users live in Excel; we host a sheet” | **Yes** — sheet product (Univer / Handsontable / AG) |
| Pretty dense dashboard table | **No** — headless + UDS chrome |
| Collaborative multiplayer cells | **Maybe** — collab layer + grid; see CRDT doc |
| Compliance-critical a11y as primary constraint | **Caution** — native `<table>` / simpler patterns win |

**Rule of thumb:** If stakeholders say “like Excel” once in a mockup review, **do not** install AG Grid. Install when **range edit, formulas, or power-user grid ops** are written into the PRD and tested with real users.

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Tabular list UX** | Users, invoices, logs | TanStack Table + UDS |
| **Cell editing** | Single value change | Controlled Input / Select in cell |
| **Spreadsheet editing** | Range, fill, clipboard matrix | AG Grid / Handsontable |
| **Formula engine** | `=SUM()`, sheet refs | Full sheet stack (Univer / specialized) |
| **Canvas performance** | 100k cells paint | Canvas grids (Glide) — a11y tradeoffs |
| **Virtualization only** | Many rows, few interactions | TanStack Virtual — not a grid product |
| **A11y** | Keyboard, SR navigation | Documented patterns; honest limits |
| **Theming** | Match product chrome | Custom theme → UDS tokens or reject lib |

**Hard rule:** **Don’t buy a look.** Dual visual systems (AG Alpine + UDS nav) are banned. Isolate grid routes and theme aggressively — or don’t ship the library.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Reject spreadsheet by default** | Bundle, license, a11y, dual-skin debt |
| **One grid product per app** | AG + Handsontable + Glide = chaos |
| **Theme to semantic tokens** | `--primary`, surfaces, radius sm/md/lg only |
| **Never restyle status for brand** | `--status-*` fixed |
| **A11y plan written before purchase** | Grids fail silently without SR testing |
| **Loading / empty / error** | Required around the grid shell |
| **Server still owns huge data** | Client sheet ≠ 5M-row warehouse |
| **Clipboard & paste are product features** | Spec security (what can paste) |
| **Keyboard trap policy** | Esc exit; don’t imprison focus forever |
| **License compliance** | Enterprise modules tracked in legal |
| **No color-only validation** | Icon + label on cell errors |
| **Form fills elevated** | Cell editors on card surface, not wash |

---

## Top options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **TanStack Table + cell editors** | Headless + UDS | 95% of “editable tables” | ⭐ **Default — not a spreadsheet** |
| **2** | **[AG Grid](https://www.ag-grid.com)** Community / Enterprise | Full grid product | Excel-class enterprise data | ⭐ **Only heavy needs** |
| **3** | **[Handsontable](https://handsontable.com)** | Spreadsheet component | Sheet mental model, Excel paste | Specialized; commercial license |
| **4** | **[Glide Data Grid](https://grid.glideapps.com)** | Canvas-based grid | Huge cell counts, smooth scroll | Perf win; **a11y hardness** |
| **5** | **[Univer](https://univer.ai)** / Luckysheet lineage | Full workbook/sheet | Multi-sheet, formulas, Office-like | When product *is* a spreadsheet |
| **6** | **Luckysheet** (legacy OSS) | Sheet UI | Historical OSS sheet | Prefer Univer / maintained forks |
| **7** | **Semantic HTML `<table>` + editors** | Platform | Small editable matrices | ⭐ Simple cases |
| **8** | **AG Grid React / Vue wrappers** | Framework bindings | Typed integration | Same theme rules as AG |
| **9** | **Custom div/`role="grid"`** | DIY | Rare constrained UIs | High a11y ownership cost |
| **10** | **MUI DataGrid / Ant Table “edit mode”** | Kit grids | Kit-locked apps | ❌ **Debt with UDS** |

**Honorable:** jspreadsheet (jExcel), FortuneSheet, ReactDatasheet, editable react-window grids, ExcelJS/SheetJS (file IO — not interactive grid), HyperFormula (formula engine only), CanvasDatagrid, Tabulator (opinionated look).

---

## Comparison matrix

| Option | Excel-class | Bundle / cost | Theming → UDS | A11y baseline | Collab ready | Debt with UDS |
|--------|-------------|---------------|---------------|---------------|--------------|---------------|
| **TanStack + editors** | DIY light | **Small** | **Best** | You implement | DIY | **Low** |
| **HTML table** | No | **0** | Full control | **Strong** if correct | DIY | **Lowest** |
| **AG Grid Community** | Strong | Large free core | Work | Enterprise effort | Via app | Med if unthemed |
| **AG Grid Enterprise** | **Best** | License $ | Work | Stronger modules | Via app | Med license + theme |
| **Handsontable** | **Strong sheets** | Commercial | Work | Specialized | Via app | Med |
| **Glide Data Grid** | Medium–strong | OSS; canvas | Custom paint | **Hard** (canvas) | DIY | Med a11y |
| **Univer / sheet suite** | **Workbook** | Heavy | Work | Varies | Some paths | Med–High product scope |
| **Luckysheet** | Sheet-like | OSS legacy | Weak | Weak historically | DIY | High maintenance |
| **MUI DataGrid** | Strong | Med + MUI | **Fights UDS** | OK in MUI | DIY | **High** |

---

## Deep dives

### 1. TanStack Table + UDS cell editors ⭐ default path

| | |
|--|--|
| **What** | Headless columns/rows + `@uds/react` Input/Select/Checkbox inside cells |
| **Pros** | No dual design system; you control keyboard and validation; pairs with Query |
| **Cons** | Not range-select / fill-handle / pivot |
| **Debt** | **Low** |
| **Choose when** | Inline edit is occasional, not spreadsheet workflow |
| **Pattern** | Edit mode per cell or row; Zod validation; save on blur/Enter |

**Stop here** unless product needs multi-cell operations.

---

### 2. AG Grid ⭐ heavy enterprise only

| | |
|--|--|
| **What** | Full-featured data grid: editing, range selection, aggregation, pivoting (Enterprise), Excel export, row grouping, server-side row model |
| **Pros** | Years of spreadsheet UX; performance modes; React integration mature |
| **Cons** | Bundle weight; Enterprise license for best features; **default themes ≠ UDS** |
| **Debt** | **Med** — isolate routes; custom theme from semantic tokens |
| **Choose when** | Power users expect Excel-in-browser as a **core** daily workflow |
| **Avoid when** | CRUD admin list with occasional edit |
| **UDS rule** | Map AG theme params → `--background`, `--card`, `--primary`, `--border`, radius 2/6/8; focus rings match UDS; no purple chrome |

```text
/app/spreadsheet/*  → AG Grid themed island
/app/*              → TanStack + @uds/react only
```

| Feature tier | Typical home |
|--------------|--------------|
| Sort, filter, basic edit | Community often enough |
| Range, Excel export, pivot, charts modules | Enterprise — budget license |
| Server-side row model | Huge datasets; still need API design |

---

### 3. Handsontable

| | |
|--|--|
| **What** | Spreadsheet-like grid: Excel paste, cell types, context menus, sheets feel |
| **Pros** | Strong “spreadsheet component” mental model; formula plugins ecosystem |
| **Cons** | Commercial license; theming work; a11y needs product scrutiny |
| **Debt** | **Med** |
| **Choose when** | Product *is* a sheet editor embedded in SaaS (pricing grids, planning matrices) |
| **vs AG Grid** | Handsontable leans sheet UX; AG leans enterprise data grid + analytics |

---

### 4. Glide Data Grid

| | |
|--|--|
| **What** | High-performance **canvas**-rendered data grid |
| **Pros** | Excellent scroll/paint for enormous cell counts; TypeScript-friendly |
| **Cons** | Canvas is **hostile to default SR/table navigation**; custom a11y layer mandatory |
| **Debt** | **Med–High** if a11y is non-negotiable without budget |
| **Choose when** | Perf is the product risk and team will own accessibility tree / announcements |
| **Avoid when** | Regulated a11y without specialized engineering |

**Honest a11y note:** Canvas grids require explicit accessibility implementations (DOM overlay, aria live, keyboard model). Do not treat “keyboard works in demos” as WCAG done.

---

### 5. Univer / Luckysheet lineage

| | |
|--|--|
| **What** | Full workbook: multiple sheets, formulas, richer Office-like surface (Univer is the modern investment path; Luckysheet is older OSS DNA) |
| **Pros** | When users need a **document that is a spreadsheet**, not a data table |
| **Cons** | Product scope explosion; theming; security of formulas/scripts; a11y variance |
| **Debt** | **Med–High** — you are shipping a mini Excel |
| **Choose when** | Collaborative planning workbooks, internal modelers, “replace desktop Excel for this job” |
| **Luckysheet** | Prefer maintained successors (Univer et al.) for greenfield |

---

### 6. MUI DataGrid / kit grids — ❌ with UDS

| | |
|--|--|
| **Why reject** | Second design system, theme bridge hell |
| **Rule** | Don’t introduce into UDS products. Brownfield: isolate forever or migrate to TanStack/AG island |

---

## Accessibility (spreadsheet hardness)

Spreadsheet UIs combine **application grid** semantics, dense hit targets, and often canvas or heavy virtual DOM. Treat a11y as a **first-class cost**, not a polish pass.

| Topic | Guidance |
|-------|----------|
| **Role model** | `role="grid"` / `gridcell` / rowheaders carefully — or real `<table>` when possible |
| **Prefer table when simple** | Read-only and light-edit matrices: native table wins SR navigation |
| **Roving tabindex** | One tab stop into grid; arrows move cell focus |
| **Edit mode** | F2 / Enter enter edit; Esc cancel; Enter commit — document shortcuts |
| **Headers** | Sticky col/row headers announced; `aria-colindex` / row counts when virtualized |
| **Selection** | Range selection must be conveyable (not color wash only) |
| **Validation** | Error icon + text + `aria-invalid`; never red border alone |
| **Virtualization** | Announce “row x of y”; SRs may only see mounted cells |
| **Canvas (Glide etc.)** | Plan a11y budget explicitly or pick DOM grid |
| **Screen reader testing** | NVDA + VoiceOver minimum on edit/sort/filter flows |
| **Focus return** | After dialog (link cell, date picker), return to cell |
| **Reduced motion** | No decorative cell flash storms |
| **Density vs targets** | Power-user density OK; critical actions still reachable |

**Document per product:** which surfaces are “data tables” vs “application spreadsheets.” Procurement of AG Enterprise is not an a11y certificate.

---

## Editing & clipboard product rules

| Concern | Practice |
|---------|----------|
| **Paste from Excel** | Spec max rows/cols; sanitize types; reject formulas if not supported |
| **Copy out** | TSV/CSV for external Excel — intentional |
| **Undo** | Stack depth; collab-aware if multiplayer |
| **Types** | Number, date, enum, boolean — map to UDS inputs |
| **Readonly cells** | Visual + keyboard skip; don’t silently drop edits |
| **Conflict** | Server version wins vs last-write — show status |
| **Autosave** | UDS status: Saving / Saved / Error (icon+label) |
| **Permissions** | Cell/column RBAC from server; never UI-only |

---

## UDS chrome checklist for grid islands

| Element | UDS approach |
|---------|--------------|
| **Shell** | UDS app chrome outside; grid fills work area |
| **Theme** | Semantic tokens only inside grid CSS vars / theme API |
| **Radius** | 2 / 6 / 8 — no soft SaaS 16px cell chrome |
| **Toolbar** | `@uds/react` Button / ToggleGroup — not vendor default toolbar skin if avoidable |
| **Empty** | UDS empty state **above or replacing** grid when no rows |
| **Loading** | Skeleton or grid overlay with label |
| **Error** | Alert + retry; keep structure if possible |
| **Status cells** | Icon + label + color |
| **No dual kit** | Hide AG Alpine next to UDS marketing purple gradients (banned anyway) |

---

## Decision tree

```text
Is this a normal product table (CRUD, sort, filter)?
  → YES: TanStack Table + UDS ⭐  (see data-tables doc)
  → stop

Need multi-cell range edit, fill, Excel paste as daily work?
  → NO: stay headless + cell editors
  → YES:
       Full multi-sheet workbook + formulas as the product?
         → YES: Univer (or sheet suite) — theme & isolate
         → NO: extreme cell count / canvas perf primary?
              → YES: Glide Data Grid ⭐ only with a11y plan
              → NO: AG Grid ⭐ (Community first; Enterprise if pivot/export modules required)
                   or Handsontable if pure sheet-component fit

Already MUI DataGrid?
  → Isolate; do not expand; plan exit for UDS consistency

A11y is the top constraint and interactions are light?
  → Prefer HTML table / TanStack over canvas/sheet engines
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | AG Grid (custom UDS theme) isolated to /planning routes; TanStack elsewhere |
| **Domain** | Tech stack / data display |
| **Why** | Users require range edit + Excel export as core workflow; Community insufficient for export module needs |
| **Rejected** | AG Grid on every admin page — weight/a11y overkill; MUI DataGrid — dual system |
| **Debt risk** | Med (license + theme ownership + a11y plan) |
| **Source** | docs/research/top-spreadsheet-grid-editing-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| AG Grid for 3-column user list | Debt theater |
| Unstyled AG Alpine + UDS shell | Dual design systems |
| Canvas grid with no a11y budget | Exclusion by architecture |
| Luckysheet greenfield without maintainer plan | Abandonware risk |
| Two spreadsheet engines “for different screens” | Double theme/license/a11y |
| Color-only invalid cells | A11y fail |
| Client-only 1M-row sheet | Memory & integrity debt |
| Formula eval of unsanitized user input server-side | Security incident |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Start with TanStack + UDS editors | Default to AG Grid “just in case” |
| Write a11y + keyboard plan | Assume vendor demo = WCAG |
| Theme grid to semantic tokens | Ship default vendor skin |
| Isolate spreadsheet routes | Sprinkle Excel grids in every CRUD |
| Server-page huge datasets | Pretend virtualization replaces API design |
| Icon + label validation | Red border only |
| Track Enterprise license modules | “We’ll need pivot later” license fog |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-data-tables-virtual-2026.md`](./top-data-tables-virtual-2026.md) | **Default tables** — this doc is the Excel-class extension |
| [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) | Cell validation, Zod |
| [`top-collaborative-crdt-2026.md`](./top-collaborative-crdt-2026.md) | Multiplayer sheets / presence |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | SR / axe testing |
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | Column/cell entitlements |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Grid shell states |

---

## References

- https://www.ag-grid.com — enterprise data grid  
- https://handsontable.com — spreadsheet component  
- https://grid.glideapps.com — canvas data grid  
- https://univer.ai — modern workbook stack  
- https://tanstack.com/table — headless default path  
- WAI-ARIA Grid Pattern · APG examples  
- Spreadsheet accessibility research / inclusive data grid practices  

**Last research pass:** 2026-07-17
