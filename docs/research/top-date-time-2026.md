# Top date & time libraries (2026 research)

**Purpose:** Pick **date/time handling** for UDS apps — parsing, formatting, time zones, calendars, duration math — without Moment debt or dual libraries.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Dates are **content + chrome**. Use semantic typography tokens; locale-aware formatting; never ship ambiguous `01/02/2026` without locale context. Pickers and calendars style with `@uds/react`, not unthemed third-party skins.  
**NDOS path:** Prefer **Temporal** where runtime supports it (or polyfill); **date-fns** or **Luxon** for pragmatic app code; **@internationalized/date** when building accessible calendar widgets aligned with React Aria patterns.

Sources: TC39 Temporal docs, date-fns v3/v4 guides, Day.js, Luxon vs Moment migration, Adobe `@internationalized/date`, chrono-node NLP, tz database notes, `Intl.DateTimeFormat`, SuperJSON serialization 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Instant in time** | Created-at, event start UTC | Absolute instant (`Instant` / `Date` / epoch) |
| **Civil date** | Birthday, invoice date “2026-07-17” | Calendar date **without** accidental TZ shift |
| **Zoned wall time** | Meeting 09:00 in `Asia/Kuala_Lumpur` | Zoned date-time type |
| **Format for humans** | “17 Jul 2026”, relative “3h ago” | `Intl` / library formatters |
| **Parse messy input** | “next Tuesday”, “17/7/26” | chrono-node / strict parsers |
| **Serialize over wire** | tRPC/JSON payloads | ISO-8601 + SuperJSON or explicit strings |
| **Duration / interval** | SLA 48h, booking length | Duration types — not raw ms soup everywhere |

**Hard rule:** A JS `Date` is an **instant**. Using it as a “local calendar day” is a classic bug source (off-by-one across TZ).

---

## Top date/time options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **Temporal API** (TC39; polyfill if needed) | Language standard | Correct civil/zoned/instant model long-term | ⭐ **Strategic default** |
| **2** | **[date-fns](https://date-fns.org)** | Functional utils | Tree-shakeable app formatting/math on `Date` | ⭐ **Pragmatic default** |
| **3** | **[Day.js](https://day.js.org)** | Moment-like chain API | Small bundle, familiar Moment DX | ⭐ Lightweight Moment escape |
| **4** | **[Luxon](https://moment.github.io/luxon/)** | DateTime objects (Moment team) | Zones, intervals, serious DT domain | ⭐ Domain-heavy apps |
| **5** | **Moment.js** | Legacy monolith | Existing code only | ❌ **No new code** |
| **6** | **[@internationalized/date](https://react-spectrum.adobe.com/internationalized/date/)** | Calendar date types | A11y pickers, React Aria/Spectrum lineage | ⭐ **Picker / calendar UI** |
| **7** | **[chrono-node](https://github.com/wanasit/chrono)** | NLP parse | “tomorrow 3pm”, natural language | When NLP input is a feature |
| **8** | **IANA TZDB** (via runtime / luxon / temporal) | Zone rules | DST-safe conversions | ⭐ Always use real TZ ids |
| **9** | **`Intl.DateTimeFormat` / `Intl.RelativeTimeFormat`** | Platform Intl | Locale formatting without heavy libs | ⭐ Display layer default |
| **10** | **SuperJSON** (dates in JSON) | Serialization | Preserve `Date` across tRPC/RSC boundaries | ⭐ Full-stack TS apps |

**Honorable:** `date-fns-tz`, Temporal polyfill (`@js-temporal/polyfill`), `temporal-polyfill`, ts-date, Day.js plugins (`utc`, `timezone`), `space-time`, `moment-timezone` (legacy), Nuqs for URL date params, Zod `z.coerce.date()` / ISO string schemas.

---

## Comparison matrix

| Lib | Model quality | Bundle | TZ strength | Tree-shake | Mutable footgun | Debt |
|-----|---------------|--------|-------------|------------|-----------------|------|
| **Temporal** | **Best** | Polyfill cost if needed | Excellent | N/A (std) | Immutable | **Low** long-term |
| **date-fns** | Good (on `Date`) | **Excellent** | Via `date-fns-tz` | **Best** | Immutable style | **Low** |
| **Day.js** | OK | **Tiny** | Plugins | Plugin-based | Mostly immutable API | Low–Med plugin sprawl |
| **Luxon** | **Strong** objects | Med | **Excellent** | Good | Immutable | **Low** |
| **Moment** | Legacy | **Large** | moment-timezone | Poor | **Mutable** | **High** |
| **@internationalized/date** | Calendar-first | Mod | Good | Good | Immutable | **Low** for UI |
| **chrono-node** | Parse only | Med | Limited | N/A | N/A | Med if sole validator |
| **Intl.*** | Format only | **0** | Locale/TZ display | N/A | N/A | **Low** |
| **SuperJSON** | Wire format | Small | N/A | N/A | N/A | Low if consistent |
| **TZDB** | Rules data | Via host/lib | **Source of truth** | N/A | N/A | High if hardcode offsets |

---

## Deep dives

### 1. Temporal API ⭐ strategic standard

| | |
|--|--|
| **What** | TC39 modern date/time types: `Instant`, `PlainDate`, `PlainDateTime`, `ZonedDateTime`, `Duration`, etc. |
| **Pros** | Separates calendar date from instant; immutable; first-class zones; designed to replace Moment-era pain |
| **Cons** | Runtime support still uneven in some environments — polyfill may be required in 2026 apps |
| **Debt** | **Low** if adopted carefully with polyfill policy |
| **Choose when** | New domain logic, scheduling products, anything TZ-heavy greenfield |
| **Avoid when** | You only need “format createdAt” once — `Intl` may suffice |
| **Pair with** | `Intl` for display; Zod transforms to/from ISO strings at boundaries |

```text
PlainDate  → “2026-07-17” (no TZ)
Instant    → absolute point (UTC epoch)
ZonedDateTime → Instant + time zone interpretation
```

---

### 2. date-fns ⭐ pragmatic app default

| | |
|--|--|
| **What** | Functional helpers: `format`, `addDays`, `differenceInHours`, … operating on `Date` |
| **Pros** | Tree-shakeable; immutable style; huge adoption; great with React |
| **Cons** | Still `Date`-centric — civil-date pitfalls remain unless disciplined |
| **Debt** | **Low** |
| **Choose when** | Most SaaS UIs: relative times, add/subtract, format helpers |
| **Pair with** | `date-fns-tz` when zones matter; prefer ISO strings in APIs |
| **UDS** | Format in one `formatDate()` helper — don’t scatter `yyyy-MM-dd` magic |

---

### 3. Day.js ⭐ tiny Moment-shaped API

| | |
|--|--|
| **What** | 2KB-ish Moment-like API with plugins for UTC/timezone/relative |
| **Pros** | Easy Moment migrations; small core |
| **Cons** | Plugin surface area; model still weaker than Temporal/Luxon |
| **Debt** | **Low–Med** (plugin discipline) |
| **Choose when** | Team wants chainable API and minimal bytes |
| **Avoid when** | Complex scheduling domain — prefer Luxon/Temporal |

---

### 4. Luxon ⭐ serious DateTime objects

| | |
|--|--|
| **What** | Immutable `DateTime`, `Duration`, `Interval` from Moment’s maintainers’ modern line |
| **Pros** | Excellent zones/DST; clear API; intervals for booking-like domains |
| **Cons** | Heavier than date-fns cherry-picks |
| **Debt** | **Low** |
| **Choose when** | Rosters, bookings, multi-zone products |
| **vs Temporal** | Luxon production-ready object model today; plan mental overlap with Temporal long-term |

---

### 5. Moment.js — legacy only

| | |
|--|--|
| **What** | Historic standard; mutable API; large bundle |
| **Pros** | Familiar in old codebases |
| **Cons** | Mutable bugs; size; project in maintenance mode for years |
| **Debt** | **High** for new modules |
| **Choose when** | Touching legacy only — wrap and don’t spread |
| **New code** | **Don’t** |

---

### 6. @internationalized/date ⭐ calendars & pickers

| | |
|--|--|
| **What** | Adobe Internationalized date types (`CalendarDate`, `ZonedDateTime`, …) used by React Aria / React Spectrum |
| **Pros** | Correct calendar math; i18n calendars; designed for accessible date pickers |
| **Cons** | Not a general “format everything” Swiss army knife alone |
| **Debt** | **Low** for UI layer |
| **Choose when** | Building DatePicker/RangeCalendar with React Aria headless + UDS chrome |
| **UDS** | Own the visuals; use this for **behavior and calendar correctness** |

---

### 7. chrono-node — natural language parse

| | |
|--|--|
| **What** | Parse “next Friday”, “in 2 hours”, locale-ish natural phrases → Date |
| **Pros** | Great for command palettes, chat scheduling UX |
| **Cons** | Ambiguity; always confirm with user-visible normalized result |
| **Debt** | **Med** if you trust parse without confirmation UI |
| **Choose when** | NLP entry is a product feature |
| **UDS** | Show parsed result as chip/preview before commit |

---

### 8. IANA Time Zone Database (tzdb)

| | |
|--|--|
| **What** | Canonical zone rules (`Asia/Kuala_Lumpur`, `America/New_York`) — DST history included |
| **Pros** | Correct conversions; political/DST updates via runtime/lib updates |
| **Cons** | Data must stay updated (browsers/Node/libs) |
| **Debt** | **High** if you hardcode `UTC+8` forever for “Malaysia” |
| **Rule** | Store **UTC instants** + **IANA zone id** when wall time matters |
| **Never** | Store only local strings without zone for global users |

---

### 9. Intl.DateTimeFormat / RelativeTimeFormat ⭐ display

| | |
|--|--|
| **What** | Platform locale formatting built into JS engines |
| **Pros** | Zero/low dependency; respects user locale; good default display |
| **Cons** | Not a parsing/math library |
| **Debt** | **Low** |
| **Choose when** | Rendering timestamps and relative “3 days ago” |
| **Pair with** | date-fns/Luxon/Temporal for math; Intl for strings |
| **UDS i18n** | Align with app locale from i18n stack (see `top-i18n-libraries-2026.md`) |

```js
new Intl.DateTimeFormat(locale, {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: userTz,
}).format(instant);
```

---

### 10. SuperJSON dates ⭐ wire fidelity

| | |
|--|--|
| **What** | Serialization layer that preserves `Date` (and more) across JSON boundaries — common with tRPC |
| **Pros** | Avoids “date became string” bugs in monorepos |
| **Cons** | Clients must agree on SuperJSON; public open APIs prefer plain ISO strings |
| **Debt** | **Low** inside TS monorepo; **Med** if public API consumers aren’t SuperJSON-aware |
| **Choose when** | tRPC/RSC internal app protocol |
| **Public REST** | ISO-8601 strings in payloads; document TZ expectations |

---

## Storage & API contracts (any library)

| Store | Recommendation |
|-------|----------------|
| **Timestamps** | UTC instant (timestamptz / ISO with `Z`) |
| **All-day dates** | `YYYY-MM-DD` string or Temporal `PlainDate` — **not** midnight local `Date` |
| **User zone** | IANA string on profile (`Asia/Kuala_Lumpur`) |
| **Recurrence** | Explicit RRULE or domain model — don’t invent half-cron |
| **APIs** | ISO-8601; document whether field is date-only vs instant |
| **Zod** | Prefer `z.string().datetime()` / branded date-only; coerce carefully |

---

## UI patterns + UDS

| UI | Guidance |
|----|----------|
| **Absolute + relative** | Show absolute on hover/title; relative primary only if useful |
| **Pickers** | Headless a11y (`@internationalized/date` / React Aria) + UDS inputs |
| **Range errors** | Validation status: icon + label + color |
| **Loading** | Skeleton for timezone-resolved schedules |
| **Empty** | “No date selected” — not blank broken control |
| **Motion** | Calendar open ≤200–300ms overlay tier; honor reduced motion |

---

## Decision tree

```text
New greenfield, can polyfill Temporal, TZ-heavy domain?
  → Temporal (+ Intl for display)

Typical SaaS formatting & date math on instants?
  → date-fns (+ date-fns-tz if needed) + Intl display

Need Moment-like DX, tiny bundle?
  → Day.js + explicit plugins only

Bookings, intervals, multi-zone business logic?
  → Luxon (or Temporal)

Building accessible DatePicker / Calendar?
  → @internationalized/date + UDS chrome

Natural language entry?
  → chrono-node + confirmation UI

tRPC monorepo Date fidelity?
  → SuperJSON (internal) + ISO at public boundaries

Legacy Moment module?
  → Don’t expand; wrap; migrate to date-fns/Luxon/Temporal

Only need “format this timestamp”?
  → Intl.DateTimeFormat alone is enough
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | date-fns + Intl for app UI; @internationalized/date for pickers; ISO + timestamptz in DB |
| **Domain** | Stack |
| **Why** | Tree-shakeable math; zero-dep display; correct calendar widgets; no Moment |
| **Rejected** | Moment for new screens — mutable + bundle debt |
| **Debt risk** | Low; revisit Temporal polyfill when runtime baseline is firm |
| **Source** | docs/research/top-date-time-2026.md |
```

---

## Recommended stacks with UDS

| App shape | Date stack |
|-----------|------------|
| **Default SaaS (Next/Vite)** | **date-fns** + **Intl** + ISO APIs |
| **Scheduling / multi-zone** | **Luxon** or **Temporal** |
| **Design-system date picker** | **@internationalized/date** + `@uds/react` |
| **tRPC monorepo** | **SuperJSON** dates internal |
| **Command-palette times** | **chrono-node** + preview |
| **Legacy** | Isolate Moment; no new imports |

| Layer | Pick |
|-------|------|
| **DB** | `timestamptz` for instants; date-only columns for civil dates |
| **Validation** | Zod at boundaries |
| **Display helper** | One `formatDateTime(value, locale, tz)` wrapping Intl/date-fns |
| **UI** | UDS; never raw browser `input type=date` skin as brand without styling |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Store UTC instants + IANA zone when needed | Hardcode `UTC+8` as “Asia” forever |
| Use date-only types for birthdays | `new Date('2026-07-17')` as local day everywhere |
| One primary library for math | date-fns + Day.js + Luxon + Moment together |
| Intl for locale display | Hand-rolled month name arrays |
| Confirm chrono-node parses in UI | Silent wrong “next Friday” commits |
| SuperJSON in private tRPC | SuperJSON-only public partner API |
| Immutable Temporal/Luxon/date-fns style | Moment mutates in shared helpers |

---

## Common bugs checklist

- [ ] Off-by-one day when serializing `YYYY-MM-DD` through `Date`  
- [ ] Server UTC vs browser local mismatch in charts  
- [ ] DST gap/overlap for “add 1 day” vs “add 24 hours”  
- [ ] SSR hydration mismatch from `formatDistanceToNow` without fixed now  
- [ ] Sorting strings `DD/MM/YYYY` lexicographically  
- [ ] Email “9:00 AM” without zone for global attendees  

---

## References

- TC39 Temporal proposal / docs; `@js-temporal/polyfill`  
- https://date-fns.org — date-fns  
- https://day.js.org — Day.js  
- https://moment.github.io/luxon/ — Luxon  
- Moment project status (maintenance / not for new projects)  
- https://react-spectrum.adobe.com/internationalized/date/ — `@internationalized/date`  
- chrono-node GitHub  
- IANA Time Zone Database  
- MDN — `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`  
- SuperJSON + tRPC serialization guides  

**Last research pass:** 2026-07-17
