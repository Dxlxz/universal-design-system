# Top search UI patterns (2026 research)

**Purpose:** A **UI pattern library** for product search — command palette results, faceted search, recent queries, no-results empties, keyboard UX, and hit highlighting — so agents don’t ship unstyled Algolia skins or spinner-only finders.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Search chrome is `@uds/react` / `.uds-*` + tokens; highlight with **semantic** mark styles (not random yellow hex); status = **icon + label + color** where relevant; **loading / empty / error / filtered-empty** mandatory; radius 2/6/8; no emoji-only result types; no dual InstantSearch + cmdk kits fighting focus.  
**Default:** **Debounced query + ranked results list**; **cmdk** for global jump; **facets** when catalog/filter density demands; **recent searches** local; **no-results** with clear + tips; keyboard-first.

Sources: Nielsen search UX, Baymard faceted nav studies, cmdk/kbar patterns, Algolia InstantSearch UX guidelines, WAI-ARIA combobox/listbox, highlight-mark a11y notes, Typesense/Meilisearch UI recipes, UDS command-palette research 2025–2026.

**Companions:** [`top-search-2026.md`](./top-search-2026.md) · [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md) · [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) · [`top-data-tables-virtual-2026.md`](./top-data-tables-virtual-2026.md) · [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) · [`agents/decisions/ux.md`](../../agents/decisions/ux.md)

---

## Core problems (don’t mix them)

| Problem | User intent | Prefer |
|---------|-------------|--------|
| **Global jump** | Go to page/action/entity | ⌘K command palette ⭐ |
| **Find in collection** | Filter large set | Search field + results + facets |
| **Filter table** | Narrow columns | Table filter (may not need FTS) |
| **Site docs search** | Read docs | Pagefind/Orama — docs research |
| **No hits** | Recover | Distinct empty + clear |
| **Slow index** | Feedback | Skeleton / progressive results |
| **Typo** | Still find | Engine-side tolerance + “Did you mean” |
| **Ambiguous types** | Mixed entities | Grouped results |

**Hard rule:** **Engine choice** ([`top-search-2026.md`](./top-search-2026.md)) ≠ **UI chrome**. Meilisearch/Algolia defaults are not your design system.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Trio states** | Loading / empty / error on every search surface |
| **Filtered empty ≠ zero data** | Different CTAs |
| **Debounce input** | ~150–300ms; abort in-flight |
| **Keyboard complete** | Arrows, Enter, Escape, Home/End where listbox |
| **Highlight semantic** | `<mark>` with tokens — contrast AA |
| **One overlay system** | cmdk + Radix via UDS — not Headless+MUI dual |
| **Recent privacy** | Local only or account-scoped; don’t leak cross-tenant |
| **Tenant scope** | Results never cross org |
| **Status not emoji** | Type icons from one icon set |
| **Don’t block typing** | Keep input responsive while fetching |
| **Announce results count** | Polite live region (carefully) |
| **No purple gradient empty** | Slop ban |

---

## Pattern index (ranked defaults)

| # | Pattern | When | UDS stance |
|---|---------|------|------------|
| **1** | **Debounced search field + results list** | Collection find | ⭐ **Default** |
| **2** | **Command palette (cmdk)** | Global nav/actions | ⭐ When product needs jump |
| **3** | **Grouped results by type** | Multi-entity | ⭐ |
| **4** | **No-results + clear + tips** | Zero hits | ⭐ |
| **5** | **Recent / suggested queries** | Return users | ⭐ Local or server |
| **6** | **Facets / filters sidebar** | Catalog, logs, multi-dim | ⭐ When density needs |
| **7** | **Highlight matches** | Scanability | ⭐ |
| **8** | **Keyboard listbox / combobox** | All finders | ⭐ |
| **9** | **Did you mean / typo hint** | Tolerant engines | Strong |
| **10** | **Saved searches** | Power ops users | When demanded |

**Honorable:** Infinite scroll vs pagination, voice input (rare), camera/barcode, multi-select bulk from results, search URL share (`?q=`), vector “similar” section below lexical hits.

---

## Comparison matrix — search surfaces

| Surface | Modal? | Scope | Primary pattern | Default tool |
|---------|--------|-------|-----------------|--------------|
| **Global ⌘K ⭐** | Often | Actions + entities | cmdk groups | cmdk |
| **Page search field** | No | Current collection | Combobox or split results | Input + list |
| **Table quick filter** | No | Visible columns | Client or server filter | Table meta |
| **Faceted catalog** | No | Full index | Field + facet chips | Engine facets |
| **Docs** | No | Static | Dedicated docs search | Pagefind |
| **Help center** | No | Articles | Same as docs | — |

**Rule:** Don’t force every list filter into a full-screen palette. Palette = **cross-cutting jump**; field = **in-context find**.

---

## Comparison matrix — empty & loading

| State | UI | Primary action |
|-------|-----|----------------|
| **Initial (no query)** | Placeholder + recents/suggestions | Start typing / pick recent |
| **Loading** | List skeleton or subtle pending on panel | — (keep prior results if refreshing) |
| **Results** | List + optional facets | Open item |
| **No results ⭐** | “No results for Q” + tips | Clear query / clear filters |
| **Filtered empty** | Filters called out | Clear filters ⭐ |
| **Error** | what/why/next + retry | Retry |
| **No permission** | Honest empty | Request access |

See [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) — **never** spinner-as-empty.

---

## Deep dives

### 1. Command palette results (cmdk) ⭐

| | |
|--|--|
| **Structure** | Input → optional recent → groups (Navigation, Projects, Actions…) → items |
| **Item anatomy** | Icon + title + optional subtitle/meta + shortcut |
| **Selection** | Highlighted row; Enter runs; ⌘Enter secondary if any |
| **Empty** | “No results” + suggest broader query — not first-run create unless intentional |
| **Loading** | Lightweight; don’t unmount input |
| **Style** | UDS tokens; Dialog overlay ≤300ms motion |
| **Pair** | [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md) |

```text
⌘K open → focus input → type → filter local and/or async
  → arrow navigate → Enter
  → Esc close + focus restore
```

| Do | Don’t |
|----|-------|
| Group by type | Flat 500 untyped rows |
| Show entity status carefully | Color-only “failed” project |
| Abort stale fetches | Race older results over newer |

---

### 2. Faceted search UI ⭐

| | |
|--|--|
| **When** | Many dimensions (status, tag, owner, date) |
| **UI** | Facet groups with counts; multi-select; URL-synced filters ⭐ |
| **Mobile** | Facets in sheet |
| **Counts** | Reflect query ∩ other facets (engine dependent) |
| **Clear** | Per-facet and clear-all |
| **Debt** | Client-only facets on huge sets without engine |

| Facet type | Control |
|------------|---------|
| Enum / status | Checkbox list or chips |
| Hierarchical | Nested disclose |
| Range / date | Dual input or calendar |
| Boolean | Toggle |

**Filtered empty:** Primary CTA **Clear filters**, not “Create new.”

---

### 3. Recent & suggested searches ⭐

| Source | Pros | Cons |
|--------|------|------|
| **localStorage recents** | Fast, simple | Device-bound; clear on privacy |
| **Server recents** | Cross-device | Privacy + tenant scope |
| **Editorial suggestions** | Onboarding | Stale if hardcoded |
| **Trending** | Discovery | Noise / privacy |

**Rules:** Cap N (5–10); allow delete-one; **never** show another tenant’s queries; respect “clear history.”

---

### 4. Highlighting ⭐

| | |
|--|--|
| **Markup** | Engine snippets or client wrap matches in `<mark>` |
| **Tokens** | `bg-muted` / dedicated `--highlight` semantic — **AA contrast** with text |
| **Don’t** | Yellow `#ffff00` on white; highlight entire row only |
| **Security** | Escape HTML; never `dangerouslySetInnerHTML` untrusted snippets without sanitizer |
| **Screen readers** | Highlight is visual; ensure title text still complete |

---

### 5. Keyboard & ARIA ⭐

| Key | Behavior |
|-----|----------|
| **↓ / ↑** | Move option |
| **Enter** | Activate |
| **Esc** | Close palette / clear optional |
| **Tab** | Per pattern — combobox vs modal dialog tradeoffs |
| **⌘K / Ctrl+K** | Open global |

| Role patterns | When |
|---------------|------|
| **combobox + listbox** | Inline autocomplete |
| **dialog + listbox** | Modal palette (cmdk common) |
| **search landmark** | Page-level search region |

**Focus:** Return to trigger on close; don’t lose focus into vanished results.

---

### 6. Async & performance UX

| Tactic | Notes |
|--------|-------|
| **Debounce 150–300ms** | Shorter for cmdk local filter |
| **AbortController** | Cancel outdated requests |
| **Stale-while-revalidate** | Keep showing previous hits with subtle refresh |
| **Minimum query length** | Optional `q.length ≥ 2` for heavy indexes |
| **Virtualize** | Long result lists — [`top-data-tables-virtual-2026.md`](./top-data-tables-virtual-2026.md) |
| **Skeleton** | Match row density |

---

### 7. Mixed entity results

```text
Projects
  Acme Redesign
  …
People
  Ada Lovelace
  …
Actions
  Create project
  …
```

| Do | Don’t |
|----|-------|
| Type icon + group heading | Identical rows with no type |
| Limit per group + “View all” | Infinite dump |
| Prefer actions when query matches verbs | Hide create when zero data product needs it |

---

### 8. “Did you mean” & zero results recovery

| Element | Example |
|---------|---------|
| **Title** | No results for “invoics” |
| **Suggestion** | Did you mean **invoices**? |
| **Tips** | Check spelling; try fewer filters |
| **Primary** | Clear search |
| **Secondary** | Clear filters / browse all |

---

## Mapping to UDS components & tokens

| Need | UDS approach |
|------|----------------|
| Palette | Dialog + cmdk styled with tokens |
| Field | Input / Command input |
| Results | List rows; hover/focus states |
| Facets | Checkbox, Toggle, Sheet mobile |
| Chips | Active filter chips + dismiss |
| Highlight | Semantic mark styles |
| Empty/error | Card/Alert patterns |
| Icons | One set (e.g. Lucide) via slots |
| Motion | Palette ≤300ms; chrome ≤150ms; reduced motion |

**Anti-dual:** Don’t mount Algolia InstantSearch default theme **and** UDS cmdk as competing globals.

---

## Decision tree

```text
Search need?
  → Jump to anything → cmdk palette ⭐
  → Find in collection → field + results ⭐
  → Many dimensions → add facets + URL state ⭐
  → Docs site → Pagefind path (engine doc)

Engine insufficient?
  → See top-search-2026 (PG FTS → Meili/Typesense…)

States:
  → Implement loading + no-results + error ⭐
  → Filters active? filtered-empty + clear ⭐

Highlight?
  → Semantic mark + sanitize ⭐

Recents?
  → Local cap N; tenant-safe ⭐

Keyboard?
  → Listbox/combobox pattern complete ⭐
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Debounced UDS-styled results; cmdk for global; facets when needed; recents; highlight+keyboard; distinct no-results |
| **Domain** | UX |
| **Why** | Fast find without dual kits or blank states |
| **Rejected** | InstantSearch default skin as brand; spinner-empty; cross-tenant recents |
| **Debt risk** | Low–Med (async races) |
| **Source** | docs/research/top-search-ui-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| No-results = first-run create always | Wrong when filters active |
| Unescaped HTML highlights | XSS |
| Color-only match emphasis | Low vision fail |
| Fetch on every key without debounce | API melt |
| Palette without Esc/focus restore | A11y debt |
| Emoji as result type | Banned |
| Showing other orgs’ hits | Security bug |
| Infinite spinner on zero | Lies about loading |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Debounce + abort | Racey result flicker |
| Group multi-type hits | Undifferentiated dump |
| Clear filters on filtered empty | Same empty as first-run |
| Semantic highlight | Raw yellow hex |
| URL-sync facets when shareable | Invisible filter state |
| One icon set | Random emoji kinds |
| Tenant-scope everything | Global recents leak |

---

## Accessibility checklist

| Concern | Practice |
|---------|----------|
| **Roles** | combobox/listbox/dialog per APG |
| **Count** | Optional polite “N results” — don’t spam each key |
| **Contrast** | Mark background AA with text |
| **Keyboard** | Full path without mouse |
| **Focus** | Restore on close |
| **Labels** | Search input named; facet groups labeled |
| **Motion** | Reduced motion on palette |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-search-2026.md`](./top-search-2026.md) | Engine pick (PG/Meili/Algolia…) |
| [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md) | cmdk + overlay a11y |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Empty/error contracts |
| [`top-data-tables-virtual-2026.md`](./top-data-tables-virtual-2026.md) | Table filter vs search |
| [`top-multi-tenancy-2026.md`](./top-multi-tenancy-2026.md) | Scoped indexes/results |
| [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) | Debounce, virtualize |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | Audit combobox |

---

## References

- Nielsen Norman Group — search UX & autocomplete  
- WAI-ARIA Authoring Practices — Combobox, Listbox, Dialog  
- cmdk documentation & patterns  
- Algolia InstantSearch UX principles (engine-agnostic lessons)  
- Baymard — faceted navigation  
- WCAG — contrast, status messages, keyboard  
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  

**Last research pass:** 2026-07-17
