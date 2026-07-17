# Top empty, loading & error patterns (2026 research)

**Purpose:** A **pattern library** for async UI states in UDS apps — skeletons, empties, errors, offline, partial failure — so agents never ship blank white panels or spinner-only “loading experiences.”  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Every list/table/query surface ships **loading + empty + error**; status = **icon + label + color**; semantic tokens; motion tiers + `prefers-reduced-motion`; radius 2/6/8; no emoji-as-status; no purple-gradient empty illustrations as product chrome.  
**Default:** **Layout-matching skeleton** for content load; **empty = message + one primary next action**; **error = what / why / next step** (+ retry when safe); offline = **non-blocking banner** + degrade gracefully.

Sources: Nielsen “system status,” Baymard / SaaS empty-state studies, skeleton vs spinner research (perceived perf), WCAG status messages & error identification, TanStack Query UI patterns, offline-first UX notes 2025–2026.

**Companions:** [`agents/decisions/ux.md`](../../agents/decisions/ux.md) · [`agents/decisions/content.md`](../../agents/decisions/content.md) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) · [`docs/design/nielsen-heuristics.md`](../design/nielsen-heuristics.md) · [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) · [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md)

---

## Core problems (don’t mix them)

| Problem | User thinks | Prefer |
|---------|-------------|--------|
| **First load / navigation** | “Is it broken?” | Skeleton matching layout |
| **Zero data** | “Where do I start?” | Empty + **one** CTA |
| **Filtered to zero** | “Did search fail?” | Filtered-empty + clear filters |
| **No permission** | “Bug?” | No-access empty + request/escape |
| **Hard failure** | “What now?” | Error panel + retry/support |
| **Soft / partial failure** | “Is half wrong?” | Inline section error; rest usable |
| **Offline** | “App died?” | Banner + cached/read-only affordance |
| **Mutation pending** | “Did click work?” | Control pending; avoid full-page spinner |
| **Validation** | “What do I fix?” | Field errors (forms research) — not this doc’s page-empty |

**Hard rule:** Loading, empty, and error are **different UI contracts**. Reusing a spinner for empty or a blank for error is hidden UX debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Trio mandatory** | Loading / empty / error on every async surface |
| **Skeleton > full-page spinner** | Preserves layout; lower perceived wait |
| **Empty has one primary action** | Hick’s law; onboarding without tours |
| **Error has recovery** | Retry, fix, support, or navigate — never dead end |
| **Status = icon + label + color** | WCAG; themes safe |
| **Semantic tokens** | Alerts use status/surface tokens — no raw red hex |
| **Don’t block whole app** for section failure | Partial failure pattern |
| **Live regions carefully** | Polite for status; avoid assertive spam |
| **Motion** | Skeleton shimmer ≤ chrome; honor reduced motion (static pulse or none) |
| **Copy is product UI** | Specific verbs; no “Something went wrong” alone |
| **No emoji status** | Banned pattern |
| **No dual feedback kits** | One toast system + UDS Alert — not three |

---

## Pattern index (ranked defaults)

| # | Pattern | When | UDS stance |
|---|---------|------|------------|
| **1** | **Layout-matching skeleton** | Initial fetch, route content | ⭐ **Default loading** |
| **2** | **Empty + single CTA** | Zero entities (first-run) | ⭐ **Default empty** |
| **3** | **Error panel (what / why / next)** | Query/mutation hard fail | ⭐ **Default error** |
| **4** | **Filtered empty + clear** | Search/filters → 0 rows | ⭐ Required with filters |
| **5** | **Inline / section error** | Partial failure | ⭐ Prefer over full-page |
| **6** | **Button / row pending** | Mutations | ⭐ Default mutation UX |
| **7** | **Toast for global success / low-severity** | Save OK, background | ⭐ With inline for forms |
| **8** | **Offline banner** | Network loss | ⭐ When offline matters |
| **9** | **Progressive / streaming reveal** | Large dashboards, RSC | Strong when available |
| **10** | **Full-page spinner only** | Auth gate / hard boot | ⚠️ Rare — not content default |

**Honorable:** Optimistic UI with rollback error, stale-while-revalidate subtle refresh, table row skeletons, image LQIP, “retry with backoff” copy, support deep links with correlation id, empty illustrations (simple, not purple blob).

---

## Comparison matrix — loading techniques

| Technique | Layout stability | Perceived speed | A11y | Debt if overused | Choose when |
|-----------|------------------|-----------------|------|------------------|-------------|
| **Skeleton matching UI ⭐** | **Best** | High | Label busy region | Med if inaccurate shape | Lists, dashboards, detail |
| **Spinner (local)** | OK | OK | Needs name | Low | Buttons, small widgets |
| **Spinner (full page)** | Poor | Low–Med | Traps attention | **High** as default | Auth boot only |
| **Progress bar (determinate)** | Good | High if true % | Good | Med if fake % | Uploads, long jobs |
| **Progressive sections** | Excellent | **Best** | Focus care | Med complexity | Independent queries |
| **Blank white** | Fail | Fail | Fail | **Critical** | Never |
| **Blocking modal loader** | Poor | Anxiety | Focus trap | High | Avoid |

---

## Comparison matrix — empty types

| Empty type | Message focus | Primary action ⭐ | Secondary |
|------------|---------------|-------------------|-----------|
| **Zero data (first run)** | Value of creating first item | Create / Import | Learn more (docs) |
| **Filtered empty** | “No matches” + filter context | **Clear filters** | Adjust query |
| **No access** | Permission honest | Request access / switch org | Back home |
| **Not found (404 entity)** | Doesn’t exist or no access (careful w/ enumeration) | Back to list | Support |
| **Folder / parent empty** | Scope is empty | Create in place | Change scope |
| **Search global empty** | Query + tips | Clear search | Browse categories |

**Rule:** Do not use the same illustration and “No data” string for **filtered** vs **first-run** — wrong recovery action is worse than plain copy.

---

## Comparison matrix — error recovery

| Severity | UI | Recovery | Example |
|----------|-----|----------|---------|
| **Field validation** | Inline field | Fix input | Forms doc |
| **Section query fail** | Section Alert + retry | Retry fetch | Widget 500 |
| **Page query fail** | Page error state | Retry / back | Detail load fail |
| **Mutation fail** | Inline or toast + keep form values | Retry submit | Save conflict |
| **Auth expired** | Redirect or modal | Re-auth | 401 mid-session |
| **Conflict (409)** | Explain version | Reload / merge | Optimistic clash |
| **Rate limit** | Wait guidance | Retry after | 429 |
| **Offline** | Banner | Queue or read-only | Network down |

---

## Deep dives — loading

### 1. Layout-matching skeleton ⭐

| | |
|--|--|
| **What** | Placeholder blocks mirror final cards/rows/columns |
| **Pros** | Reduces layout shift; teaches structure; feels faster |
| **Cons** | Wrong skeleton misleads; over-animation annoys |
| **Debt** | Low if reusable `Skeleton` primitives |
| **UDS** | `bg-muted` / semantic pulse; radius **sm/md** matching final; **no** purple shimmer |

```text
Table route:
  → Header real (or thin skeleton)
  → Toolbar skeleton or real
  → Row skeletons (N≈5–10)
  → Avoid fake charts that never appear
```

| Do | Don’t |
|----|-------|
| Match approximate density | Skeleton a 3-column grid that becomes a list |
| Respect reduced motion | Infinite aggressive shimmer |
| Announce busy on region | Silent forever spinner with no text alternative |

---

### 2. Local spinner / pending ⭐ mutations

| | |
|--|--|
| **Use** | Button submit, icon refresh, small panel reload |
| **Pair** | `aria-busy`, disable double-submit, keep label (“Saving…”) |
| **UDS** | Button pending state from facade — not a second loader lib |

---

### 3. Progressive loading ⭐ multi-query pages

| | |
|--|--|
| **What** | Each widget skeletons/errors independently |
| **Pros** | Partial value fast; partial failure isolation |
| **Cons** | More states to implement |
| **UDS** | Default for dashboards — **not** one giant page spinner |

---

### 4. Full-page spinner — rare

| | |
|--|--|
| **OK** | Initial auth session resolve, hard app boot |
| **Not OK** | Every client navigation, every table filter |
| **Upgrade** | App shell stays mounted; only main skeletons |

---

## Deep dives — empty

### 5. Zero-data empty + one CTA ⭐

| | |
|--|--|
| **Anatomy** | Icon (optional) + title + body + **one** primary button + optional secondary link |
| **Copy** | Outcome-focused: “Create your first project” not “No data found” |
| **UX** | Best onboarding ([`ux.md`](../../agents/decisions/ux.md)) |
| **Visual** | Calm; card surface; **no** gradient blob heroes |

```text
[ icon ]
Title: No projects yet
Body: Projects group deployments and access.
Primary: Create project
Secondary: Import from template (optional)
```

---

### 6. Filtered empty ⭐

| | |
|--|--|
| **Title** | No results |
| **Body** | Reflect active filters/query |
| **Primary** | Clear all filters |
| **Avoid** | Same CTA as first-run create (confuses intent) |

---

### 7. No-access empty

| | |
|--|--|
| **Honesty** | “You don’t have access” vs lying 404 — product security policy decides |
| **Actions** | Request access, switch workspace, contact admin |
| **Status** | `neutral` or `warning` with icon+label — not danger theater |

---

## Deep dives — error & offline

### 8. Error panel anatomy ⭐

| Slot | Content |
|------|---------|
| **Icon + label** | Status `danger` or `warning` |
| **What** | Failed to load invoices |
| **Why** | Optional: timeout, permission, server (human language) |
| **Next** | Retry button; Back; Contact support with ref id |
| **Tech detail** | Collapsed “Details” for power users / support |

**Copy banlist:** “Unexpected error,” “Error 500,” “Null,” stack traces in primary UI.

---

### 9. Partial failure ⭐

| | |
|--|--|
| **What** | One dashboard widget fails; others render |
| **UI** | Inline error in widget slot with retry |
| **Don’t** | Replace entire page with failure for one chart |

---

### 10. Offline banner ⭐

| | |
|--|--|
| **UI** | Sticky or top banner: icon + “You’re offline” + impact (“Changes will sync when back”) |
| **Behavior** | Don’t wipe existing content; mark mutations queued if supported |
| **Pair** | [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) — no PWA unless product needs it |
| **Status** | `warning` or `info` — icon + label + color |

---

### 11. Toasts vs inline

| Use toast ⭐ | Use inline / page ⭐ |
|-------------|---------------------|
| Save succeeded | Form field errors |
| Background refresh fail (low severity) | First load page failure |
| Non-blocking info | Permission denied on primary task |

**Rule from UX decisions:** forms → inline; global OK → toast; irreversible → dialog.

---

## State machine (per async surface)

```text
idle → loading → success
              ↘ empty (success + zero items)
              ↘ error
success → refreshing (optional subtle) → success | error
success + user filter → loading-lite or instant → filtered-empty | success
error → retry → loading → …

Offline may overlay any state (banner), not replace data already shown.
```

**Implement with:** TanStack Query (or router loaders) status flags — don’t invent parallel boolean soup (`isLoading && !error && data.length`).

---

## Mapping to UDS components & tokens

| Need | UDS approach |
|------|----------------|
| Skeleton | Facade `Skeleton` / `.uds-skeleton` — semantic muted |
| Empty | Composed Card + Heading + Text + Button |
| Error | `Alert` / status region — danger/warning + icon |
| Toast | One library (e.g. Sonner) via product shell — not raw |
| Offline | Banner using status tokens |
| Radius | sm/md only; concentric on nested cards |
| Motion | Shimmer/chrome ≤ 150ms feel; overlays 300ms; reduced motion |

---

## Content rules (empty / error)

| Do | Don’t |
|----|-------|
| Specific nouns (invoices, members) | “Items” / “Data” only |
| Active voice next step | Blame the user first |
| One primary action | Five equal buttons |
| i18n-ready strings | Concatenated half-translated errors |
| Optional correlation id | Dump raw exception as title |

See [`agents/decisions/content.md`](../../agents/decisions/content.md).

---

## Decision tree

```text
Is data async?
  → Yes: implement loading + empty + error (mandatory)

Loading:
  → Content region? Skeleton matching layout ⭐
  → Button/mutation? Local pending ⭐
  → Multi-widget page? Progressive per widget ⭐
  → Full-page spinner only for boot/auth

Empty:
  → Filters active? Filtered empty + clear ⭐
  → No permission? No-access pattern
  → Truly zero entities? Message + one CTA ⭐

Error:
  → Section only? Inline retry ⭐
  → Page primary data? Error panel what/why/next ⭐
  → Mutation? Keep user input; retry; toast if global
  → Offline? Banner + don’t wipe UI ⭐

Validation only?
  → Forms research — not page empty
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Skeleton + empty(one CTA) + error(what/why/next); section isolation |
| **Domain** | UX |
| **Why** | System status clear; recovery paths; no blank debt |
| **Rejected** | Full-page spinner default; blank empty; color-only error |
| **Debt risk** | Low |
| **Source** | docs/research/top-empty-loading-error-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Spinner for empty | Mis-signals “wait forever” |
| Empty CTA = “Contact support” on first-run | Wrong job |
| Color-only error text | WCAG fail |
| Emoji ❌ as status | Banned |
| Toast-only hard page failure | Easy to miss; no retry affordance |
| Skeleton that never ends | Need timeout → error |
| Three toast libraries | Dual feedback systems |
| Purple gradient empty hero | AI slop |
| Error wipes form values | User punishment |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Ship the trio on every query surface | “We’ll add empty later” |
| Match skeleton to layout | Generic three lines for every page |
| One primary empty action | Empty with only decorative art |
| Retry when idempotent/safe | Retry destructive without confirm |
| Partial failure isolation | One widget kills the dashboard |
| Icon + label + color | Red border only |
| Preserve form input on fail | Reset form on API error |
| Offline banner | Silent offline mutation loss |

---

## Accessibility checklist

| Concern | Practice |
|---------|----------|
| **Busy** | `aria-busy="true"` on loading regions; don’t leave forever |
| **Status messages** | WCAG status message patterns; polite live regions |
| **Errors** | Role/alert appropriately; focus management on page-level error when needed |
| **Empty** | Still a meaningful heading structure |
| **Motion** | `prefers-reduced-motion` disables shimmer |
| **Contrast** | Alert and banner on semantic surfaces AA |
| **Keyboard** | Retry and CTAs reachable; focus not lost in skeleton swap |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) | Field errors, submit pending |
| [`top-state-management-2026.md`](./top-state-management-2026.md) | Query cache statuses |
| [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) | SW/offline depth |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | Live region / axe checks |
| [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) | Perceived performance, CLS |
| [`top-data-tables-virtual-2026.md`](./top-data-tables-virtual-2026.md) | Row skeletons, empty tables |
| [`agents/decisions/ux.md`](../../agents/decisions/ux.md) | Mandatory trio decision table |

---

## References

- Nielsen Norman Group — visibility of system status; empty states  
- WCAG 2.2 — Error Identification, Status Messages, Focus  
- TanStack Query — status flags, `isPending` / `isError` / `isFetching`  
- Baymard / SaaS UX empty-state patterns  
- UDS principles: empty/loading/error required on async surfaces  
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) — emoji status, slop visuals  

**Last research pass:** 2026-07-17
