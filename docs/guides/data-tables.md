# Data tables: TanStack Table + UDS chrome

**Purpose:** Build admin/data tables with **TanStack Table** (logic) and **UDS** surfaces/controls — without shipping MUI DataGrid / AG Grid skins as a second design system.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Decision defaults:**

| Concern | Pick ⭐ |
|---------|--------|
| Table logic | **TanStack Table** |
| Virtualization | **TanStack Virtual** when rows hurt (≥ hundreds DOM rows) |
| Small data | Semantic **HTML `<table>`** only |
| Enterprise spreadsheet | **AG Grid** only when Excel-class is the product |
| Server data | **TanStack Query** |
| UI chrome | **`@uds/react`** + semantic tokens — never a second kit look |

**Companions:**

- Research: [`docs/research/top-data-tables-virtual-2026.md`](../research/top-data-tables-virtual-2026.md)
- Decisions: [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md) · [`agents/decisions/ux.md`](../../agents/decisions/ux.md) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) · [`agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md)
- Async trio: [`async-states-empty-error.md`](./async-states-empty-error.md)
- A11y: [`a11y-verify.md`](./a11y-verify.md) · [`docs/research/top-a11y-tools-2026.md`](../research/top-a11y-tools-2026.md)

---

## 0. Hard rules

1. **Headless + UDS chrome** — buy logic, not look.
2. **Small data → simple table** — no TanStack ceremony for 5 static rows.
3. **Virtualize long lists** — main-thread / DOM cost.
4. **Virtual ≠ load 1M rows** — server pagination / infinite query for huge sets.
5. **Loading / empty / error required** on every table view.
6. **Status cells** = icon + label + color.
7. **Semantic tokens** — borders, hover, header via UDS; no raw gray hex.
8. **Radius** — table chrome uses sm/md (2/6/8 system); no ad-hoc soft SaaS 16px inside cells.
9. **One grid stack** — don’t ship AG Grid + MUI DataGrid + TanStack without a written exception.
10. **A11y plan** — grids fail quietly without keyboard/SR testing.

---

## 1. Install

```bash
pnpm add @tanstack/react-table
# when needed:
pnpm add @tanstack/react-virtual @tanstack/react-query
```

---

## 2. Choose the right table shape

| Rows / needs | Approach |
|--------------|----------|
| ≤ ~100, light interaction | Semantic HTML table (+ optional local sort) |
| Sort / filter / select / pagination UI | TanStack Table + UDS |
| Hundreds–thousands in client | Table + **TanStack Virtual** |
| Millions | Server page/sort/filter + Table UI |
| Excel pivot / range select / fill | AG Grid isolated route + token theme |

---

## 3. UDS table chrome (markup contract)

Prefer a real **`<table>`** for semantics when not forced into div-grid by virtualization constraints.

```tsx
// styles: semantic tokens only
const thClass =
  "h-10 px-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground";
const tdClass = "px-3 py-2 text-sm text-card-foreground";
const trClass = "border-b border-border hover:bg-muted/50";
```

Shell:

```tsx
<div className="overflow-x-auto rounded-md border border-border bg-card">
  <table className="w-full caption-bottom border-collapse">
    <caption className="sr-only">Projects</caption>
    <thead className="bg-muted/40">
      {/* header row */}
    </thead>
    <tbody>{/* body rows */}</tbody>
  </table>
</div>
```

| Element | Token / control |
|---------|-----------------|
| Surface | `bg-card`, `border-border` |
| Header | `bg-muted/40`, `text-muted-foreground` |
| Row hover | `hover:bg-muted/50` |
| Sort control | `Button variant="ghost" size="sm"` |
| Selection | `Checkbox` from `@uds/react` |
| Status | `Badge` + optional status icon |
| Density | Comfortable default; dense is product choice, not new radius |

---

## 4. Minimal TanStack Table + sorting

```tsx
import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  Badge,
  Button,
  Checkbox,
  EmptyState,
  Skeleton,
  Alert,
  StatusDanger,
  StatusSuccess,
} from "@uds/react";

type Project = {
  id: string;
  name: string;
  owner: string;
  status: "active" | "paused" | "archived";
  updatedAt: string;
};

const statusLabel: Record<Project["status"], string> = {
  active: "Active",
  paused: "Paused",
  archived: "Archived",
};

function StatusCell({ status }: { status: Project["status"] }) {
  const variant =
    status === "active" ? "success" : status === "paused" ? "warning" : "neutral";
  const icon = status === "active" ? <StatusSuccess /> : undefined;
  return (
    <Badge variant={variant} icon={icon}>
      {statusLabel[status]}
    </Badge>
  );
}

export function ProjectsTable({
  data,
  isLoading,
  isError,
  onRetry,
  onCreate,
}: {
  data: Project[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onCreate: () => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});

  const columns = useMemo<ColumnDef<Project>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all rows"
            checked={
              table.getIsAllPageRowsSelected()
                ? true
                : table.getIsSomePageRowsSelected()
                  ? "indeterminate"
                  : false
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.name}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(!!v)}
          />
        ),
        enableSorting: false,
      },
      {
        accessorKey: "name",
        header: "Name",
        cell: (info) => (
          <span className="font-medium">{info.getValue<string>()}</span>
        ),
      },
      {
        accessorKey: "owner",
        header: "Owner",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: (info) => <StatusCell status={info.getValue<Project["status"]>()} />,
      },
      {
        accessorKey: "updatedAt",
        header: "Updated",
        cell: (info) => (
          <time dateTime={info.getValue<string>()} className="text-muted-foreground">
            {new Date(info.getValue<string>()).toLocaleDateString()}
          </time>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row) => row.id,
  });

  if (isLoading) {
    return (
      <div
        className="rounded-md border border-border bg-card p-3"
        aria-busy="true"
        aria-label="Loading projects table"
      >
        <span className="sr-only">Loading projects…</span>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="mb-2 h-10 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="danger" title="Could not load projects" icon={<StatusDanger />}>
        <p className="mb-3">Check your connection, then try again.</p>
        <Button type="button" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </Alert>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title="No projects yet"
        description="Create a project to populate this table."
        action={
          <Button type="button" onClick={onCreate}>
            Create project
          </Button>
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-border bg-card">
      <table className="w-full border-collapse">
        <caption className="sr-only">Projects</caption>
        <thead className="bg-muted/40">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id} className="border-b border-border">
              {hg.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sorted = header.column.getIsSorted();
                return (
                  <th key={header.id} scope="col" className={thClass}>
                    {header.isPlaceholder ? null : canSort ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="-ml-2 h-8 px-2 font-medium uppercase tracking-wide text-muted-foreground"
                        onClick={header.column.getToggleSortingHandler()}
                        aria-sort={
                          sorted === "asc"
                            ? "ascending"
                            : sorted === "desc"
                              ? "descending"
                              : "none"
                        }
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        <span className="text-muted-foreground" aria-hidden>
                          {sorted === "asc" ? " ↑" : sorted === "desc" ? " ↓" : " ↕"}
                        </span>
                      </Button>
                    ) : (
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className={trClass} data-state={row.getIsSelected() ? "selected" : undefined}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className={tdClass}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const thClass =
  "h-10 px-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground";
const tdClass = "px-3 py-2 text-sm text-card-foreground";
const trClass =
  "border-b border-border last:border-0 hover:bg-muted/50 data-[state=selected]:bg-primary/5";
```

### Sorting a11y notes

- Put **`aria-sort`** on the sort control or `th` (`none` | `ascending` | `descending`).
- Visible sort indicator is **not** enough alone for SR users — keep text/ARIA.
- Prefer button-in-header over clickable raw `th` without a role.

---

## 5. Empty / filtered / loading (table-specific)

| Case | UI |
|------|-----|
| Initial fetch | Row skeletons inside table chrome (or full skeleton block) |
| Zero entities | `EmptyState` **outside** empty tbody of 0 interaction |
| Filters → 0 | “No matches” + **Clear filters** (not Create) |
| Background refetch | Keep rows; optional dim/opacity or silent refresh |
| Partial column fail | Rare — prefer whole table error or section warning |

See full trio guide: [`async-states-empty-error.md`](./async-states-empty-error.md).

---

## 6. Virtualization pointer

Use **TanStack Virtual** when rendering all rows costs FPS or memory. Virtualization does **not** replace server pagination.

```bash
pnpm add @tanstack/react-virtual
```

Sketch (row windowing — adapt to sticky header carefully):

```tsx
import { useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";

function VirtualRows({ rows }: { rows: { id: string; height?: number }[] }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 44, // row height px — match UDS density
    overscan: 8,
  });

  return (
    <div ref={parentRef} className="h-[480px] overflow-auto rounded-md border border-border">
      <div
        className="relative w-full"
        style={{ height: `${virtualizer.getTotalSize()}px` }}
      >
        {virtualizer.getVirtualItems().map((vRow) => {
          const row = rows[vRow.index];
          return (
            <div
              key={row.id}
              className="absolute left-0 top-0 flex w-full items-center border-b border-border bg-card px-3 text-sm"
              style={{
                height: `${vRow.size}px`,
                transform: `translateY(${vRow.start}px)`,
              }}
            >
              {/* cells */}
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

**Tradeoffs:**

| Topic | Guidance |
|-------|----------|
| Markup | Div rows lose free `<table>` SR semantics — document keyboard model; consider `role="table"` pattern only with full cell roles |
| Sticky header | Measure header separately; pad virtual area |
| Dynamic height | Prefer fixed row height in 0.1 admin UIs |
| When not to | Settings tables with 20 rows — skip virtual |

Full research: [`top-data-tables-virtual-2026.md`](../research/top-data-tables-virtual-2026.md).

---

## 7. Server-driven tables (Query + Table)

```tsx
const query = useQuery({
  queryKey: ["projects", { page, sort, q }],
  queryFn: () => api.listProjects({ page, sort, q }),
  placeholderData: keepPreviousData, // v5: placeholdPreviousData / keepPreviousData per version
});

// columns remain presentational
// sorting → write sort state to URL/query key, not only client getSortedRowModel
```

| Scale | Sort/filter location |
|-------|----------------------|
| Small client set | `getSortedRowModel` / `getFilteredRowModel` |
| Large / multi-user truth | API + query key; Table only renders page |

---

## 8. Accessibility checklist (tables)

| Check | Pass criteria |
|-------|----------------|
| Caption | `<caption>` or `aria-label` on table |
| Headers | `<th scope="col">` (and `scope="row"` when needed) |
| Sort | Keyboard-activatable; `aria-sort` reflects state |
| Select all | Named checkbox; does not rely on color of selected rows alone |
| Selected row | Visual + `data-state` / selection not color-only meaning |
| Keyboard | Tab to sort/select; no keyboard trap in scroll container |
| SR | Spot-check NVDA/VoiceOver on sort toggle + empty state |
| Focus | Visible ring on buttons/checkboxes (`focus-visible:ring-*` from UDS) |
| Empty/error | Not announced as table with 0 mystery rows without explanation |

**Truth:** Automated axe catches some issues; keyboard + SR still required ([`top-a11y-tools-2026.md`](../research/top-a11y-tools-2026.md)).

---

## 9. What not to introduce

| Library | Stance with UDS |
|---------|-----------------|
| MUI DataGrid | ❌ Dual design system debt |
| Ant Design Table | ❌ Dual kit |
| Unstyled AG Alpine defaults next to UDS nav | ❌ Theme fully or isolate forever |
| react-table v7 | ❌ Legacy — use TanStack Table v8+ |

---

## 10. PR self-check

- [ ] Headless logic only; UDS chrome / tokens
- [ ] Loading + empty + error present
- [ ] Status cells not color-only
- [ ] Sort/selection keyboard operable
- [ ] Virtualization only when needed
- [ ] No second grid skin
- [ ] [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)

---

## 11. Decision block

```text
Decision: TanStack Table + UDS table chrome; Virtual when long; HTML table for simple
Default from: agents/decisions/CHEATSHEET.md · tech-stack.md · top-data-tables-virtual-2026.md
Why: One visual system; logic without look lock-in
Not chosen: MUI DataGrid, AG Grid for simple CRUD
Debt: Low if a11y patterns implemented; High if div-grid with no SR plan
```

---

## See also

- [`async-states-empty-error.md`](./async-states-empty-error.md)  
- [`forms-rhf-zod.md`](./forms-rhf-zod.md) — filter forms / bulk action confirms  
- [`a11y-verify.md`](./a11y-verify.md)  
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  
