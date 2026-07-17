# Top drag-and-drop & file upload (2026 research)

**Purpose:** Choose **list reorder / board DnD** and **file drop/upload** stacks for UDS products without dual systems, broken keyboard paths, or emoji-only status.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS note:** Keyboard-accessible reorder; visible drop zones; progress + error states required; status is always **icon + label + color** (never color or emoji alone).  
**Companions:** [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) · [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) · `docs/design/wcag-checklist.md` · `agents/BANNED-PATTERNS.md`

Sources: dnd-kit docs & maintainership 2025–2026; Atlassian Pragmatic drag and drop; react-beautiful-dnd deprecation path; react-dropzone / Uppy / FilePond comparisons; tus resumable protocol; S3/R2 presigned upload patterns.

---

## Two problems (don’t conflate them)

| Problem | User job | Default building blocks |
|---------|----------|-------------------------|
| **Reorder / boards** | Move items in lists, columns, trees | Pointer + keyboard sensors, collision, sortable |
| **File intake** | Select / drop files, validate, upload, show progress | Dropzone UI, accept rules, progress, server protocol |

**Rule:** A file dropzone is *not* a list reorder library. Use DnD libs for structure; use upload libs (or native + fetch) for bytes.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Keyboard path required** | Pointer-only DnD fails WCAG 2.2 operable criteria |
| **One DnD stack per app** | Mixing dnd-kit + Pragmatic + HTML5 native ad-hoc = event hell |
| **Clear drop targets** | Dashed/focus-visible zone + “Drop files here” copy; not invisible full-page traps |
| **Progress + error states** | Upload is a journey: idle → accepting → uploading → success / error / cancelled |
| **Status = icon + label + color** | No green check emoji alone; use UDS status semantics |
| **Validate client *and* server** | MIME/extension checks are hints; server is authority |
| **Presign for large/private** | Don’t proxy multi-MB blobs through Next API by default |
| **Honor reduced motion** | Reorder animations snap or minimal under `prefers-reduced-motion` |
| **Don’t block safety UI on animation** | Drop success/fail verdicts are **0ms** (UDS instant tier) |

---

## Top building blocks

### A. Drag and drop (reorder / structure)

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[@dnd-kit](https://dndkit.com)** | Modular React | Sortable lists, multi-container, sensors | ⭐ **Default list/board DnD** |
| **2** | **[Pragmatic drag and drop](https://github.com/atlassian/pragmatic-drag-and-drop)** (Atlassian) | Framework-agnostic | Complex trees, performance, multi-platform DNA | ⭐ When scale/perf > React-first DX |
| **3** | **HTML5 Drag and Drop API** | Platform | Simple cross-window / file drops | File drop OK; **weak** for list reorder a11y |
| **4** | **react-beautiful-dnd** | Legacy React | Existing codebases | **Maintain only** — not greenfield |
| **5** | **React Aria / useDragAndDrop** (Adobe) | Headless a11y | Aria-first reorder patterns | Consider if already on React Aria stack |
| **6** | **SortableJS** (+ react bindings) | Mature vanilla | Non-React or quick lists | Fine outside UDS React facade apps |

### B. File upload / dropzone

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[react-dropzone](https://react-dropzone.js.org)** | React hooks | Simple–medium drop UI, accept filters | ⭐ **Default simple dropzone** |
| **2** | **[Uppy](https://uppy.io)** | Full uploader | Multi-file, providers, resumable, dashboard | ⭐ **Default complex multi-file** |
| **3** | **Native `<input type="file">` + label** | Platform | Single file, forms, zero dep | ⭐ Always offer; drop is enhancement |
| **4** | **[FilePond](https://pqina.nl/filepond/)** | UI widget | Polished single/multi with previews | Good UX; watch license/branding fit |
| **5** | **[tus](https://tus.io)** (+ tus-js-client / Uppy tus) | Resumable protocol | Large files, flaky networks | ⭐ Protocol when size > ~5–10MB or resume needed |
| **6** | **S3 / R2 presigned PUT/POST** | Storage pattern | Direct-to-object upload | ⭐ **Default cloud path** |
| **7** | **Multipart / chunked** (S3 multipart, R2) | Storage pattern | Very large assets (video) | When single PUT limits hit |
| **8** | **Server proxy upload** | API route | Tiny files, virus-scan pipeline, secrets | Small only; not bulk media |

**Honorable:** `react-dnd` (legacy mindshare — prefer dnd-kit), `@hello-pangea/dnd` (rbd fork — only if stuck on rbd API), Dropzone.js (vanilla), fine-uploader (legacy), Cloudflare Images direct upload, UploadThing (opinionated Next helper — product choice, not UDS core).

---

## Comparison matrix — DnD

| Tool | React DX | Keyboard | Multi-container | Bundle | Maintained 2026 | Debt if misused |
|------|----------|----------|-----------------|--------|-----------------|-----------------|
| **dnd-kit** | **Best** | Sensors + a11y hooks | Strong | Modular | Yes | Over-nested contexts |
| **Pragmatic D&D** | Good (agnostic) | First-class design | Strong | Lean core | Yes (Atlassian) | Learning curve / adapters |
| **HTML5 DnD** | Manual | **Poor** for lists | Awkward | Zero | Platform | Using for kanban without a11y |
| **react-beautiful-dnd** | Familiar | Good historically | Limited vs modern | Med | **Legacy** | New features on dead path |
| **React Aria DnD** | Good if RA stack | **Excellent** | Growing | With RA | Yes | Dual with dnd-kit |
| **SortableJS** | Bindings | Varies | OK | Small | Yes | Fighting React reconciliation |

---

## Comparison matrix — upload

| Tool / pattern | Complexity | Multi-file UI | Resumable | Theming to UDS | Debt if misused |
|----------------|------------|---------------|-----------|----------------|-----------------|
| **Native input** | Lowest | Browser UI | No | Full control | Hidden input, no errors |
| **react-dropzone** | Low | You build UI | Via your code | **Best** (you own chrome) | No progress unless you add it |
| **Uppy** | High power | Dashboard built-in | Plugins (tus, etc.) | Theme with tokens | Shipping default Uppy look + dual toast |
| **FilePond** | Med | Excellent | Plugins | CSS theming | Visual brand mismatch |
| **tus** | Protocol | N/A | **Yes** | N/A | Server not tus-capable |
| **Presigned S3/R2** | Med (backend) | N/A | With multipart | N/A | Long-lived public URLs / bad ACL |
| **API proxy** | Simple start | N/A | Rare | N/A | Timeouts, body size, server RAM |

---

## Deep dives

### 1. @dnd-kit ⭐ list / board default

| | |
|--|--|
| **What** | Modular toolkit: core, sortable, multiple sensors (pointer, keyboard, touch) |
| **Pros** | React-native mental model; tree-shake; accessible keyboard sortable patterns; huge community for kanban |
| **Cons** | You assemble pieces; complex boards need careful ID/data design |
| **Debt** | **Low–Med** |
| **Choose when** | Sortable tables, nav order, simple kanban, settings lists |
| **UDS** | Pair with `prefers-reduced-motion`; announce reorder via live region; don’t invent status colors |

```tsx
// Pattern: keyboard sensor + sortable — never pointer-only
import { KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";

const sensors = useSensors(
  useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
);
```

---

### 2. Pragmatic drag and drop ⭐ scale / agnostic

| | |
|--|--|
| **What** | Atlassian’s successor mindset to rbd — low-level, performant, framework-agnostic |
| **Pros** | Designed for large trees/boards; fewer React re-render traps; portable concepts |
| **Cons** | Less “one hook and done” than dnd-kit for simple lists; more adapter code |
| **Debt** | Low if team invests once |
| **Choose when** | Enterprise boards, mixed framework, performance-critical DnD |
| **Avoid** | Installing *both* Pragmatic and dnd-kit in the same surface |

---

### 3. HTML5 DnD

| | |
|--|--|
| **What** | `draggable`, `dragstart`, `dragover`, `drop` |
| **Pros** | Zero dep; good for **file** drop onto a zone; OS integration |
| **Cons** | List reorder a11y is painful; browser quirks; touch historically weak |
| **Debt** | High for kanban; low for file drop enhancement |
| **UDS** | Acceptable under a labeled dropzone that also has a file picker button |

---

### 4. react-beautiful-dnd (legacy)

| | |
|--|--|
| **Status** | Effectively frozen for greenfield; community forks exist |
| **Rule** | **Do not start new features** on rbd; migrate to dnd-kit or Pragmatic |
| **Debt** | **High** long-term |
| **If stuck** | Isolate behind a thin adapter; plan migration |

---

### 5. react-dropzone ⭐ simple upload UI

| | |
|--|--|
| **What** | Hook + getRootProps/getInputProps for accessible file selection + drag |
| **Pros** | You own UDS styling; accept/reject; small surface |
| **Cons** | No upload engine — wire `fetch`/presign yourself |
| **Debt** | **Lowest** for simple forms |
| **UDS UI** | Card elevated surface for the zone; focus-visible ring; explicit Browse button |

```tsx
// Required product states — not optional
// idle | active (drag over) | rejecting | uploading | success | error
```

---

### 6. Uppy ⭐ complex multi-file

| | |
|--|--|
| **What** | Modular uploader: Dashboard, Webcam, remote sources, XHR/tus/S3 plugins |
| **Pros** | Production features fast; resumable; progress built-in |
| **Cons** | Heavier; default chrome can look “Uppy” not product; CSS override work |
| **Debt** | Med if theming half-done |
| **Choose when** | Many files, large files, retry/resume, provider import |
| **UDS** | Theme Dashboard with semantic tokens; route toasts through **one** toast system; status rows use icon+label |

---

### 7. FilePond

| | |
|--|--|
| **Pros** | Excellent micro-interactions and file item UI |
| **Cons** | Another visual system to brand; plugin ecosystem to curate |
| **Debt** | Med |
| **Choose when** | Design wants FilePond-like affordances and will invest in theme |

---

### 8. Native input ⭐ always available

| | |
|--|--|
| **Rule** | Every dropzone must remain usable without drag (keyboard + click) |
| **Pattern** | Visually hidden input + labeled button; `accept` + `multiple` as needed |
| **A11y** | Name the control; describe limits (type, size, count) in helper text |

---

### 9. tus resumable ⭐ large / flaky

| | |
|--|--|
| **What** | Open protocol for resumable uploads (chunked, offset-based) |
| **Pros** | Resume after network drop; server ecosystem (tusd, etc.) |
| **Cons** | Needs tus-capable endpoint or Uppy/companion setup |
| **Choose when** | Video, large CSVs, field networks, mobile |
| **UDS** | Show **% or bytes** + cancel; error = retry CTA + message (not emoji) |

---

### 10. S3 / R2 presigned patterns ⭐ cloud default

| | |
|--|--|
| **Flow** | Client asks API for short-lived URL → `PUT`/`POST` direct to object storage → client confirms to app API |
| **Pros** | Offloads bandwidth; scales; works with R2/S3/GCS-compatible |
| **Cons** | AuthZ design, content-type enforcement, virus scan async, CORS |
| **Security** | Short expiry; prefix by `userId`; validate `Content-Type`/`Content-Length` server-side on complete |
| **R2 note** | Cloudflare R2 S3-compatible — same presign shape, watch public bucket mistakes |

```text
1. POST /api/uploads/presign { filename, contentType, size }
2. Server checks quota + MIME allowlist → returns { url, key, headers }
3. Client PUT file to url (progress via XHR/fetch streams)
4. POST /api/uploads/complete { key } → server verifies object exists / head
5. UI: success state with open/remove actions
```

**Avoid:** Returning permanent public URLs for private docs; trusting client-only size checks.

---

## UDS UI contract (upload & DnD)

| Element | Requirement |
|---------|-------------|
| **Drop zone** | Min hit target; dashed or elevated card; idle vs active styles from tokens |
| **Browse control** | Real button + associated input |
| **Constraints copy** | Types, max size, max count — before failure |
| **Item row** | Filename, size, progress bar, cancel, status |
| **Status** | `danger \| warning \| success \| neutral \| info` with icon + label |
| **Reorder list** | Focusable items; keyboard instructions (e.g. space to pick up, arrows to move) |
| **Live region** | Announce “Moved X to position N” / “Upload failed: …” |
| **Empty** | Explicit empty state when no files yet |
| **Error** | Recoverable: retry / remove / choose another file |

**Banned:** emoji-only success/fail; invisible full-viewport drop hijack without escape; progress without cancel on long uploads.

---

## Decision tree

```text
Need to reorder list/board items?
  → Keyboard required?
      → Yes (always) → @dnd-kit (simple/medium) or Pragmatic (heavy boards)
  → Existing react-beautiful-dnd only?
      → Maintain; plan migrate — no new boards on rbd

Need users to attach files?
  → Single/small, form field?
      → Native input + optional react-dropzone chrome
  → Multi-file, previews, retries, large files?
      → Uppy (+ tus if resume) + presigned S3/R2
  → Designer wants FilePond aesthetics and will theme?
      → FilePond OK

Cloud storage?
  → Private product files → presigned PUT + complete callback
  → Tiny admin CSV → API proxy acceptable
  → >~10MB or mobile field → tus or multipart
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | @dnd-kit for sortable lists; react-dropzone + S3/R2 presign for attachments; Uppy when multi-file/resume |
| **Domain** | Tech stack / UX |
| **Why** | Modular, accessible sensors, owns UDS chrome for simple cases; scales to Uppy only when needed |
| **Rejected** | react-beautiful-dnd greenfield; emoji-only upload status; dual DnD libraries |
| **Debt risk** | Low if one stack per problem domain |
| **Source** | docs/research/top-dnd-file-upload-2026.md |
```

---

## Do / Don’t (anti-patterns)

| Do | Don’t |
|----|-------|
| Pointer **and** keyboard sensors | Mouse-only drag handles |
| Visible drop zone + Browse | Drag-only with no file picker |
| Progress, cancel, error, retry | Spinner forever with no failure path |
| Icon + label + color status | ✅❌ emoji as sole feedback |
| Server MIME/size enforcement | Trust `accept` alone |
| Short-lived presigned URLs | Public bucket for private PII |
| One DnD library | dnd-kit + Pragmatic + HTML5 list hacks |
| Announce reorder to AT | Silent visual-only moves |
| Reduced-motion friendly reorder | Forced 400ms layout thrash animation |

---

## Accessibility checklist

| Check | Detail |
|-------|--------|
| **Name** | Dropzone and file button have accessible names |
| **Keyboard reorder** | Documented key pattern; focus remains sensible |
| **Focus visible** | Active drop target and focused row use UDS focus ring |
| **Errors** | Linked to control; not toast-only for form-blocking errors |
| **Motion** | Honor `prefers-reduced-motion` |
| **Touch** | Activation distance / handle so scroll still works |

---

## UDS defaults (summary)

| Need | ⭐ Default |
|------|-----------|
| Sortable lists / simple boards | **@dnd-kit** |
| Heavy / multi-framework boards | **Pragmatic drag and drop** |
| Simple file field / drop | **react-dropzone** or **native + label** |
| Complex multi-file / resume | **Uppy** (+ **tus** as needed) |
| Object storage | **S3/R2 presigned** + complete verify |
| Legacy rbd | Maintain only → migrate |

---

## References

- dnd-kit documentation — sensors, sortable, accessibility  
- Atlassian Pragmatic drag and drop — design notes & packages  
- react-beautiful-dnd repository status / community migration guides  
- react-dropzone — hooks and accept patterns  
- Uppy docs — Dashboard, AWS S3, tus plugins  
- FilePond — plugins and accessibility notes  
- tus.io protocol specification  
- AWS S3 / Cloudflare R2 presigned URL documentation  
- WCAG 2.2 operable + status messages guidance  
- UDS: status semantics, motion tiers, banned emoji-as-status  

**Last research pass:** 2026-07-17
