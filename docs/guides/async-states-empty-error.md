# Async UI: empty, loading, error

**Purpose:** Ship the **mandatory trio** — loading, empty, error — on every list, table, detail, and query surface using `@uds/react` (`Skeleton`, `EmptyState`, `Alert`, `Button`) and TanStack Query status mapping.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Decision defaults:**

| State | UI pick ⭐ |
|-------|-----------|
| Loading (content) | **Layout-matching skeleton** |
| Loading (mutation) | **Control pending** (`Button isPending`) |
| Empty (first-run) | **EmptyState + one primary CTA** |
| Empty (filtered) | **Different copy + clear filters** |
| Error | **what / why / next** + retry when safe |
| Offline | **Non-blocking banner** + degrade |

**Companions:**

- Research: [`docs/research/top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md)
- Decisions: [`agents/decisions/ux.md`](../../agents/decisions/ux.md) · [`agents/decisions/content.md`](../../agents/decisions/content.md) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) · [`agents/decisions/hci.md`](../../agents/decisions/hci.md)
- Forms submit states: [`forms-rhf-zod.md`](./forms-rhf-zod.md)
- Tables: [`data-tables.md`](./data-tables.md)
- PR: [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)

---

## 0. Hard rules

1. **Trio mandatory** — loading / empty / error are different contracts. Never reuse a spinner for empty or a blank for error.
2. **Skeleton > full-page spinner** for route content.
3. **Empty has one primary action** (Hick’s law). Secondary links optional.
4. **Error has recovery** — retry, fix, support, or navigate. Dead ends are debt.
5. **Status = icon + label + color** — never color alone; no emoji status.
6. **Semantic tokens** — `bg-muted`, `border-destructive`, status tokens — no raw red hex.
7. **Partial failure** — section error over full-app block when the rest still works.
8. **Live regions carefully** — polite status; avoid assertive spam on every refetch.
9. **Motion** — skeleton pulse respects `prefers-reduced-motion` (honor in CSS/theme).
10. **No dual feedback kits** — one toast system + UDS `Alert`, not three.

---

## 1. Components you already have (`@uds/react`)

| Export | Role |
|--------|------|
| `Skeleton` | Layout placeholder; always `aria-hidden` — pair with a live-region loading label |
| `EmptyState` | `title`, `description?`, `action?`, `icon?` |
| `Alert` | `variant`: danger \| warning \| success \| neutral \| info; optional `title`, `icon` |
| `Button` | `isPending` / `pendingLabel` for mutations |
| Status icons | `StatusDanger`, `StatusWarning`, `StatusSuccess`, `StatusNeutral`, `StatusInfo` |

```tsx
import {
  Skeleton,
  EmptyState,
  Alert,
  Button,
  StatusDanger,
  StatusInfo,
} from "@uds/react";
```

---

## 2. Skeleton vs spinner (when to use which)

| Technique | Use when | Avoid when |
|-----------|----------|------------|
| **Layout skeleton ⭐** | First load of list, table, detail, dashboard cards | Mutation of a single field |
| **Local spinner / Button pending ⭐** | Save, delete, refresh icon, small widget reload | Entire page content load |
| **Full-page spinner** | Auth boot / hard app gate only | Default content loading |
| **Progress bar** | Real determinate uploads / long jobs | Fake 99% forever |
| **Blank white** | Never | — |

### Skeleton pattern

`Skeleton` is decorative (`aria-hidden`). Always expose **accessible busy** on a region:

```tsx
function ProjectsLoading() {
  return (
    <div
      className="flex flex-col gap-3"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading projects"
    >
      <span className="sr-only">Loading projects…</span>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-md border border-border bg-card p-3">
          <Skeleton className="size-10 rounded-md" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
```

**Do:** Match approximate density (rows ≈ final list).  
**Don’t:** Skeleton a 3-column grid that becomes a single column list.

### Mutation pending

```tsx
<Button
  type="submit"
  isPending={mutation.isPending}
  pendingLabel="Saving…"
>
  Save
</Button>
```

Do **not** unmount the whole form for a save spinner.

---

## 3. Empty states

### First-run (zero data)

```tsx
function ProjectsEmpty({ onCreate }: { onCreate: () => void }) {
  return (
    <EmptyState
      title="No projects yet"
      description="Create a project to invite teammates and track work."
      icon={/* optional product SVG — not emoji */}
      action={
        <Button type="button" onClick={onCreate}>
          Create project
        </Button>
      }
    />
  );
}
```

### Filtered empty (search / filters → 0)

**Different copy and recovery** — never reuse first-run “Create project”:

```tsx
function ProjectsFilteredEmpty({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState
      title="No matching projects"
      description="Try a different search or clear filters to see all projects."
      action={
        <Button type="button" variant="secondary" onClick={onClear}>
          Clear filters
        </Button>
      }
    />
  );
}
```

### No access / not found

| Type | Title focus | Primary action |
|------|-------------|----------------|
| No permission | Honest permission | Request access / switch org |
| Entity 404 | Missing or no access (avoid enumeration leaks if sensitive) | Back to list |
| Offline empty cache | Cannot load while offline | Retry when online |

---

## 4. Error panel: what / why / next

Every hard failure should answer:

1. **What** happened (user language)
2. **Why** it matters or known cause (optional, honest)
3. **Next** step (retry, edit, support, go back)

```tsx
function ProjectsError({
  onRetry,
  detail,
}: {
  onRetry: () => void;
  detail?: string;
}) {
  return (
    <Alert
      variant="danger"
      title="Could not load projects"
      icon={<StatusDanger />}
      className="max-w-lg"
    >
      <p className="mb-3">
        {detail ??
          "The server did not return project data. Your list may be temporarily unavailable."}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={onRetry}>
          Try again
        </Button>
        <Button type="button" size="sm" variant="outline" asChild>
          <a href="/support">Contact support</a>
        </Button>
      </div>
    </Alert>
  );
}
```

| Severity | UI | Recovery |
|----------|-----|----------|
| Section query fail | Section `Alert` + retry | `refetch()` |
| Page query fail | Page error state | Retry / back |
| Mutation fail | Inline or toast + **keep form values** | Retry submit |
| 401 | Re-auth flow | Sign in |
| 409 conflict | Explain version | Reload / merge |
| 429 | Wait guidance | Retry after |
| Offline | Banner (below) | Queue or read-only |

**Copy anti-pattern:** bare “Something went wrong” with no next step.

---

## 5. Offline

```tsx
function OfflineBanner({ online }: { online: boolean }) {
  if (online) return null;
  return (
    <div
      role="status"
      className="border-b border-status-warning/35 bg-status-warning/10 px-4 py-2 text-sm text-foreground"
    >
      <span className="inline-flex items-center gap-2 font-medium">
        <StatusInfo aria-hidden />
        You’re offline
      </span>
      <span className="text-muted-foreground">
        {" "}
        — showing cached data when available. Changes may not save until you reconnect.
      </span>
    </div>
  );
}
```

Rules:

- Prefer **non-blocking banner** over full-page offline dead end.
- If you have cache: show **stale** data + subtle “Last updated…” when product needs it.
- Mutations: disable or queue with clear copy — silent fail is banned.

---

## 5.1 Live-region governance

Live regions are for **new, meaningful updates**. They are not a substitute for visible copy, a loading skeleton, or focus management.

| Situation | Semantic | Rules |
|-----------|----------|-------|
| Urgent, short error requiring immediate awareness | `Alert variant="danger"` → `role="alert"` | Do not move focus just to announce it; do not auto-dismiss before the user can act; use an alert dialog only when acknowledgement must interrupt the flow |
| Non-blocking success, warning, offline or background update | Non-danger `Alert` → `role="status"` | Announce once when the state changes; preserve the visible message and recovery action where needed |
| Initial/static content on page load | No automatic live region by default | Render semantic visible text; screen readers do not need every static panel re-announced |
| Field validation | Associated visible error text | Announce at a meaningful validation boundary such as submit; do not announce every keystroke or duplicate the same error in a page-level region |
| Page-level failure | Named error region plus conditional focus management | Move focus to the error heading only when it is the most useful next step; otherwise preserve the user's current context |

**Ownership boundary:** UDS components provide correct roles, keyboard/focus behaviour and visible structure. Application code decides whether an update is newly inserted, its urgency, user-facing copy, retry action and deduplication across retries/refetches.

**Never:** nest live regions, put `aria-live` on skeletons/spinners, announce background polling repeatedly, or auto-dismiss actionable errors. One meaningful state change should produce at most one announcement.

## 6. TanStack Query → UDS UI mapping

**Default server data:** TanStack Query ⭐ ([`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md)).

```tsx
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Button,
  EmptyState,
  Skeleton,
  StatusDanger,
} from "@uds/react";

type Project = { id: string; name: string };

function ProjectsPage({
  search,
  onCreate,
  onClearFilters,
}: {
  search: string;
  onCreate: () => void;
  onClearFilters: () => void;
}) {
  const query = useQuery({
    queryKey: ["projects", search],
    queryFn: () => fetchProjects(search),
  });

  // 1) Initial load (no data yet)
  if (query.isPending) {
    return <ProjectsLoading />;
  }

  // 2) Hard error with no usable data
  if (query.isError && !query.data) {
    return (
      <ProjectsError
        onRetry={() => void query.refetch()}
        detail={query.error instanceof Error ? query.error.message : undefined}
      />
    );
  }

  const rows = query.data ?? [];

  // 3) Empty branches
  if (rows.length === 0) {
    if (search) {
      return <ProjectsFilteredEmpty onClear={onClearFilters} />;
    }
    return <ProjectsEmpty onCreate={onCreate} />;
  }

  // 4) Success (+ optional background refetch)
  return (
    <div className="relative flex flex-col gap-3">
      {query.isFetching ? (
        <p className="sr-only" aria-live="polite">
          Refreshing projects…
        </p>
      ) : null}

      {/* Soft error while showing stale data */}
      {query.isError && query.data ? (
        <Alert variant="warning" title="Could not refresh" icon={<StatusDanger />}>
          Showing last loaded projects.{" "}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="ml-2"
            onClick={() => void query.refetch()}
          >
            Retry
          </Button>
        </Alert>
      ) : null}

      <ul className="divide-y divide-border rounded-md border border-border bg-card">
        {rows.map((p) => (
          <li key={p.id} className="px-3 py-2 text-sm text-card-foreground">
            {p.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Status cheat sheet

| Query flag / case | UI |
|-------------------|-----|
| `isPending` (no data) | Skeleton region |
| `isError` && !data | Error panel + retry |
| `isSuccess` && data.length === 0 && !filters | First-run `EmptyState` |
| `isSuccess` && data.length === 0 && filters | Filtered empty |
| `isSuccess` && data.length > 0 | Render list/table |
| `isFetching` && data | Keep UI; optional subtle refresh / sr-only live region |
| `isError` && data (stale) | Inline warning + keep list |
| `isPlaceholderData` | Treat as showing data; don’t flash empty |

### Mutations

```tsx
const save = useMutation({
  mutationFn: saveProject,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
});

// UI
<Button
  type="button"
  isPending={save.isPending}
  pendingLabel="Saving…"
  onClick={() => save.mutate(payload)}
>
  Save
</Button>

{save.isError ? (
  <Alert variant="danger" title="Save failed" icon={<StatusDanger />}>
    {save.error instanceof Error
      ? save.error.message
      : "Could not save. Check your connection and try again."}
  </Alert>
) : null}
```

| Mutation | UI |
|----------|-----|
| `isPending` | Button pending; disable double-submit |
| `isError` | Inline Alert near form **or** toast for global; **preserve field values** |
| `isSuccess` | Toast or inline success — not both aggressively |

---

## 7. Route-level recipe (AI screen order)

```
1. Structure / layout intent
2. Tokens & surfaces
3. Facade components
4. Typography roles
5. ★ Empty + loading + error (required)
6. Focus / keyboard / reduced-motion
7. BANNED-PATTERNS + PR checklist
```

Every new list/detail screen must implement step 5 **before** polish.

---

## 8. A11y notes for async UI

| Concern | Practice |
|---------|----------|
| Skeleton | `aria-hidden` on bones + named busy region / `sr-only` text |
| Status messages | `role="status"` or `aria-live="polite"` for non-critical; `Alert` danger uses `role="alert"` |
| Error focus | On page-level failure, move focus to error container when appropriate |
| Empty | Not an error — don’t use `role="alert"` for first-run empty |
| Spinners | Decorative `aria-hidden`; meaning from button label / `aria-busy` |
| Reduced motion | Don’t invent custom aggressive shimmer; rely on token/CSS motion tiers |

---

## 9. Anti-patterns

| Don’t | Do |
|-------|-----|
| Blank white panel while fetching | Skeleton |
| Spinner for “no rows” | `EmptyState` |
| Same empty for filter vs first-run | Distinct copy + CTA |
| “Something went wrong” only | what / why / next |
| Full-page spinner on every navigation | Layout skeleton |
| Emoji 🚫 as status | Status icon + label + color |
| Three toast libraries | One toast + UDS Alert |
| Unmount form on save | Button `isPending` |

---

## 10. PR self-check

- [ ] Loading state exists and matches layout
- [ ] Empty state exists with **one** clear next action
- [ ] Filtered empty differs from first-run empty (if filters exist)
- [ ] Error state has recovery
- [ ] Status uses icon + label + color
- [ ] Mutations use control pending, not page blank
- [ ] Offline considered if product needs it
- [ ] [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)

---

## 11. Decision block

```text
Decision: Skeleton loading · EmptyState + one CTA · Alert error (what/why/next) · TanStack Query status map
Default from: agents/decisions/ux.md § Async UI · docs/research/top-empty-loading-error-2026.md
Why: Layout stability, clear recovery, one feedback system
Not chosen: Full-page spinner default, blank empty, dual toast kits
Debt: Low if trio is mandatory in screen recipe
```

---

## See also

- [`forms-rhf-zod.md`](./forms-rhf-zod.md) — field/submit errors  
- [`data-tables.md`](./data-tables.md) — table skeleton / empty rows  
- [`a11y-verify.md`](./a11y-verify.md) — verify live regions and focus  
- [`docs/design/nielsen-heuristics.md`](../design/nielsen-heuristics.md) — system status  
