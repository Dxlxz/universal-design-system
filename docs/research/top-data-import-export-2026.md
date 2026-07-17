# Top data import & export (2026 research)

**Purpose:** Design **CSV/JSON (and file) import wizards, column mapping, validation errors, progress, and bulk export** for UDS apps — without silent partial failures or browser-freezing “download all.”  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Import/export is a **multi-step product flow** using UDS forms, tables, dialogs, and status — not a hidden admin script. Every run has **queued / running / succeeded / failed** (icon + label + color). Mapping and errors are **first-class UI**, not console logs.  
**Default:** **Wizard: upload → map → validate preview → commit**; heavy work on **server job + progress**; export via **async file + notify** when large. One import domain model; don’t invent a second CSV tool per feature team.

Sources: SaaS import UX (HubSpot, Stripe, Linear patterns), CSV/RFC 4180 pitfalls, Papa Parse / workers notes, bulk API & job queue practices, WCAG forms & error identification, OWASP file upload risks 2025–2026. Companions: [`top-dnd-file-upload-2026.md`](./top-dnd-file-upload-2026.md) · [`top-background-job-ux-2026.md`](./top-background-job-ux-2026.md) · [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) · [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) · [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md).

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **One-shot template fill** | “Download template, upload once” | Template + wizard |
| **Column mapping** | User headers ≠ schema | Explicit map step ⭐ |
| **Validation at scale** | 50k rows, 200 bad | Preview errors + download error report |
| **Partial success** | 9k OK, 1k fail | Report counts + failed rows file |
| **Long running import** | Minutes of work | Background job + progress UI |
| **Bulk export** | Full tenant dump | Async export job + signed download |
| **Format chaos** | Excel, CSV, JSON, TSV | Declare support; convert server-side |
| **Security** | Zip bombs, formulas, XSS in CSV | Allowlist + parse server-side |

**Hard rule:** **Never** treat “HTTP 200 on upload” as “import succeeded.” Commit is a separate phase with a durable job result.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Server parses & validates** | Client CSV parsers are convenience only |
| **Preview before commit** | Prevents mass corruption |
| **Idempotent import keys** | Retries must not duplicate entities |
| **Row-level error report** | Users fix data, not guess |
| **Progress is real or indeterminate** | Fake % is trust debt |
| **Export authz = data authz** | No “export all” bypassing RLS |
| **Async when large** | Threshold e.g. >N rows or >T ms → job |
| **Status = icon + label + color** | Job and row outcomes |
| **Empty/loading/error** on history list | Import/export runs are entities |
| **Secrets never in export URLs long-lived** | Signed URLs + expiry |
| **One wizard pattern** | Don’t rebuild mapping UX per resource |
| **UTF-8 + BOM awareness** | Excel CSV footguns |

---

## Top patterns & tools (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **Upload → map → validate → commit wizard** | UX flow | Most SaaS imports | ⭐ **Default** |
| **2** | **Template download (CSV/XLSX)** | Onboarding | Known schema | ⭐ Always offer |
| **3** | **Server-side parse + job** | Architecture | Any non-trivial file | ⭐ **Required at scale** |
| **4** | **Error report file (CSV)** | Recovery | Bad rows after validate/commit | ⭐ Default recovery |
| **5** | **Async bulk export + notify** | UX + job | Large datasets | ⭐ Default for big export |
| **6** | **Papa Parse / worker parse** | Client assist | Sniff headers, quick preview | Optional; not SSOT |
| **7** | **SheetJS / ExcelJS** | XLSX | Excel-first customers | When XLSX is real requirement |
| **8** | **JSON import (schema Zod)** | Format | Dev/tools, integrations | ⭐ Strong for structured |
| **9** | **Incremental / upsert by external id** | Data model | Re-import & sync | ⭐ Prefer over blind insert |
| **10** | **Integration sync (API not file)** | Alternative | Ongoing systems of record | Prefer for continuous sync |

**Honorable:** Flatfile / OneSchema / Osmos (embedded data onboarding — buy when import *is* the wedge), CSVBox, Dromo, Cloudflare/R2 staged uploads, PostgreSQL `COPY`, DuckDB for heavy transforms, stream parsers (never buffer 1GB in memory).

---

## Comparison matrix — formats

| Format | Human edit | Schema | Excel-friendly | Stream parse | UDS stance |
|--------|------------|--------|----------------|--------------|------------|
| **CSV** | High | Weak | High (quirks) | Yes | ⭐ **Default interchange** |
| **TSV** | High | Weak | Med | Yes | OK if declared |
| **XLSX** | High | Weak | **Best** | Harder | Support if customers demand |
| **JSON** (array/NDJSON) | Low–Med | Strong w/ schema | Poor | NDJSON yes | ⭐ API & power users |
| **Parquet** | No | Strong | No | Yes | Analytics pipelines only |

**Hard rule:** Document **delimiter, encoding, date format, timezone** expectations next to the template. Silent locale date parse is debt.

---

## Comparison matrix — sync vs async

| Path | When | UI | Risk if wrong |
|------|------|-----|---------------|
| **Sync request** | Small file, &lt; few seconds, &lt; N rows | Wizard spinner / button pending | Timeouts, gateway kills |
| **Async job** ⭐ | Above threshold, multi-step transforms | Progress page/panel + notify | “Looks stuck” without UX |
| **Client-only parse** | Demo / throwaway | Fake progress | Security + lying about success |

Pair [`top-background-job-ux-2026.md`](./top-background-job-ux-2026.md) for progress, cancel, failure recovery.

---

## Wizard steps (canonical)

```text
1. Context     → what you’re importing; permissions check
2. Upload      → file dropzone; type/size validate
3. Map         → source columns → target fields (+ transforms)
4. Validate    → dry-run; error table + counts
5. Commit      → enqueue job; show run id
6. Result      → success / partial / failed + downloads
```

| Step | Primary action | Secondary |
|------|----------------|-----------|
| Upload | Continue | Download template |
| Map | Continue | Reset to auto-map |
| Validate | Import / Commit | Download errors; back to map |
| Result | View records / Done | Download error report; retry failed |

**Never skip map** when headers are free-text. Auto-map with confidence highlighting is OK; require confirm.

---

## Column mapping

| Pattern | Notes |
|---------|-------|
| **Auto-map by name** | Case-insensitive, alias table (`email`, `e-mail`) |
| **Required fields** | Mark required; block continue if unmapped |
| **Ignore column** | Explicit “Do not import” |
| **Static value** | Optional: set constant for missing column |
| **Transform** | Trim, lower email, parse date format picker |
| **Unique key** | Which field is upsert key — show clearly |

| Mapping UI | Debt |
|------------|------|
| Dropdown per target field ⭐ | Low — clear |
| Spreadsheet grid map | Med — powerful, heavier a11y |
| AI “guess mapping” only | High if no confirm |

**UDS:** Mapping on **card** surface; validation errors under fields; table for preview uses same data-table patterns as app.

---

## Validation & errors

### Layers

| Layer | Where | Examples |
|-------|-------|----------|
| **File** | Edge / API | Type, size, virus, zip bomb |
| **Structure** | Parser | Bad quotes, inconsistent columns |
| **Schema** | Row validate | Missing required, bad email, enum |
| **Referential** | DB / services | Unknown `project_id`, FK |
| **Business** | Domain | Duplicate SKU policy, quota |

### Error UX matrix

| Situation | UI |
|-----------|-----|
| **File rejected** | Inline error on dropzone; how to fix |
| **N row errors in preview** | Summary counts + filterable error table + download CSV |
| **Commit partial** | Status **warning**: “Imported X, failed Y” + error file |
| **Commit total fail** | Status **danger** + retry + support ref |
| **Success** | Status **success** + link to list + counts |

**Hard rule:** Show **row number** (and stable row id if any), **field**, **message**, **raw value**. “Invalid row” alone is useless.

```text
Error report columns (recommended)
  row_number | field | code | message | raw_value | suggested_fix?
```

---

## Progress & bulk operations

| Concern | Practice |
|---------|----------|
| **Determinate progress** | Only if server reports processed/total |
| **Indeterminate** | Unknown total (stream) — still show phase label |
| **Phases** | Uploading → Parsing → Validating → Writing → Indexing |
| **Cancel** | Cooperative cancel; define partial commit policy |
| **Idempotency** | `importRunId` + upsert keys |
| **Concurrency** | One active import per resource type per tenant (or clear queue) |

| Export size | Pattern |
|-------------|---------|
| **Small** | Sync download (button pending) |
| **Large** ⭐ | Job → “Preparing export” → ready toast/inbox + signed URL |
| **Recurring** | Scheduled export + delivery channel (email link) |

**Never** build multi-million-row HTML tables as “preview.” Cap preview (e.g. first 50 rows + error samples).

---

## Deep dives

### 1. CSV realities ⭐

| Pitfall | Mitigation |
|---------|------------|
| Excel `;` vs `,` | Detect / allow delimiter choice |
| UTF-8 BOM | Strip BOM server-side |
| Formulas (`=cmd`) | Sanitize; don’t execute; spreadsheet formula injection awareness |
| Embedded newlines | RFC 4180 parser only |
| Numbers as phones | Keep as strings when needed |
| Dates | Explicit format; store ISO in system |
| Max rows | Enforce limit; point to API/integration |

---

### 2. JSON import

| | |
|--|--|
| **What** | Array of objects or NDJSON stream |
| **Validate** | Zod/Valibot schema ⭐ same as API |
| **Pros** | Types, nested objects, less mapping |
| **Cons** | Non-technical users struggle |
| **UI** | File upload or paste (size-capped); schema errors with paths |

---

### 3. Upsert & re-import ⭐

| Strategy | When |
|----------|------|
| **Insert only** | First load; fail duplicates |
| **Upsert by external id** ⭐ | Spreadsheet is system of edit |
| **Replace set** | Dangerous — confirm + backup |
| **Diff import** | Advanced — show will create/update/skip |

Always preview **create / update / skip / error** counts before commit when upserting.

---

### 4. Embedded import platforms (Flatfile-class)

| | |
|--|--|
| **What** | Packaged mapping, cleaning, embed |
| **Choose when** | Import quality is a product differentiator or constant support burden |
| **Avoid when** | One simple CSV of 5 columns yearly |
| **UDS risk** | **Dual chrome** — iframe skins; budget theming or accept isolation |

---

### 5. Export design

| Concern | Practice |
|---------|----------|
| **Column picker** | Default useful set; allow all if permitted |
| **Filters honor** | Export matches current list filters *or* explicit “all” toggle — label clearly |
| **Format** | CSV default; JSON for power |
| **PII** | Permission-gate sensitive columns; audit export |
| **Filename** | `{resource}-{date}-{filter?}.csv` |
| **History** | List past exports with expiry status |

---

## Security

| Rule | Why |
|------|-----|
| **Authz on import/export** | Same as `resource:write` / `export` permission |
| **Tenant scope** | Every written row forced to tenant |
| **Size & row limits** | DoS protection |
| **Malware scanning** | When files are stored/shared |
| **No executable results** | CSV formula injection to admins downloading errors |
| **Signed download URLs** | Time-boxed; GET audit |
| **Rate limit** | Import runs per hour |

---

## Decision tree

```text
Continuous sync from another system?
  → Prefer API integration over file ping-pong

One-time or occasional bulk load?
  → Wizard: template → upload → map → validate → commit ⭐

File large or validate heavy?
  → YES: background job + progress UI
  → NO: sync only if reliably < timeout budget

Need Excel round-trip?
  → XLSX support or educate CSV template; don’t half-support

Partial failures expected?
  → YES: counts + error report download always

Export > threshold?
  → Async job + notification + signed URL ⭐
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | CSV wizard (map + validate preview) + server job commit + error CSV; async export |
| **Domain** | Data import / export |
| **Why** | Preview prevents mass corruption; jobs avoid timeouts; error files make recovery possible |
| **Rejected** | Client-only parse as truth; sync import of unbounded files; silent partial success |
| **Debt risk** | Low if one shared wizard shell |
| **Source** | docs/research/top-data-import-export-2026.md |
```

---

## UDS UI notes

| Concern | Practice |
|---------|----------|
| **Wizard** | Steps with clear current index; back doesn’t lose file if possible |
| **Dropzone** | UDS patterns from upload research; card surface |
| **Tables** | Preview + errors use app table primitives; virtualize if long |
| **Status** | Run history: success / warning (partial) / danger / info (running) |
| **Progress** | Determinate bar only for real %; else phase + spinner label |
| **Toasts** | “Export ready” optional; durable state in page/inbox |
| **Forms** | Map dropdowns elevated; field errors icon + text |
| **Empty** | “No import runs yet” + Start import |
| **Motion** | Progress animation respects reduced motion |
| **No emoji status** | No ✅❌ only rows |

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Upload 200 = full success | Lie |
| No mapping step on arbitrary CSV | Mis-filed data |
| Errors only in server logs | Users can’t fix |
| Unbounded sync parse in request | Timeouts / OOM |
| Export ignores authz filters | Data leak |
| Fake 100% progress jump | Distrust |
| Different CSV dialect per module | Support nightmare |
| Storing forever exports without expiry | Storage + PII sprawl |
| iFrame importer with third-party fonts as only path | Dual chrome without decision |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Offer template | Make users guess columns |
| Dry-run validate | Write then apologize |
| Upsert keys explicit | Blind duplicate inserts |
| Cap preview rows | Render 100k DOM rows |
| Async large work | Block UI tab for 10 minutes |
| Downloadable error report | “Some rows failed” toast only |
| Document encoding/dates | Locale roulette |
| Audit exports | Silent bulk PII extract |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| **Stepper** | Name steps; current step in heading |
| **Dropzone** | Keyboard activatable; input labeled |
| **Mapping** | Each select labeled by target field name |
| **Error table** | Headers; row errors associated; summary before table |
| **Progress** | `aria-valuenow` if determinate; live region for phase changes (polite, throttled) |
| **Result** | Focus result heading on completion |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-dnd-file-upload-2026.md`](./top-dnd-file-upload-2026.md) | Upload primitive, presigned PUT |
| [`top-background-job-ux-2026.md`](./top-background-job-ux-2026.md) | Progress, cancel, toast vs page |
| [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) | BullMQ/Inngest runners |
| [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) | Schema validation mindset |
| [`top-object-storage-2026.md`](./top-object-storage-2026.md) | Staged files, signed downloads |
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | `import` / `export` permissions |
| [`top-data-tables-virtual-2026.md`](./top-data-tables-virtual-2026.md) | Preview/error grids |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | Prefer sync integrations when continuous |

---

## References

- RFC 4180 — CSV format  
- OWASP — unrestricted file upload & formula injection notes  
- Papa Parse, streaming CSV parsers — client assist patterns  
- Flatfile / OneSchema product models — mapping & cleaning UX  
- SaaS import wizards (CRM/billing) — template + map + error report  
- Zod JSON schema validation — shared API/import types  
- Job queue progress reporting patterns 2025–2026  

**Last research pass:** 2026-07-17
