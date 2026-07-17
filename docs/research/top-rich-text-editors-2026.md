# Top rich text editors (2026 research)

**Purpose:** Pick a **rich text / block editor** for UDS products — comments, CMS fields, docs — without XSS debt, inaccessible toolbars, or a second visual system.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Prefer editors that are **headless or themeable**. Style toolbars/menus with `@uds/react` and semantic tokens. Sanitize on the way out (and often in). Empty / loading / error for async save. **Default: TipTap or BlockNote for product; Lexical if Meta-style architecture fits; avoid a full editor if a markdown textarea suffices.**

Sources: TipTap / ProseMirror docs, Lexical (Meta), Plate, BlockNote, Slate, Quill, Editor.js comparisons, OWASP XSS / sanitize-html / DOMPurify guidance, editor a11y notes 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Plain notes** | Internal admin comment | `<textarea>` + markdown |
| **Light rich text** | Bold/italic/links in tickets | TipTap starter kit minimal |
| **Block document** | Notion-like pages | BlockNote / TipTap blocks |
| **Complex custom nodes** | Embeds, mentions, tokens | ProseMirror/TipTap or Lexical deep |
| **Collaborative editing** | Multiplayer docs | Editor + Yjs/CRDT story |
| **Security** | Stored HTML XSS | Sanitize; CSP; strict schema |
| **A11y** | Keyboard toolbar, labels | Test SR; prefer semantic output |

**Hard rule:** **Rich text is a product decision with security cost.** If markdown or plain text works, don’t ship ProseMirror.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Prefer the simplest input** | Textarea < markdown < rich text < full collab doc |
| **Sanitize HTML** | Stored XSS is a breach class |
| **Schema, not free HTML** | Allowlist nodes/marks |
| **One editor stack** | Don’t ship Quill + TipTap + Lexical |
| **UDS toolbar chrome** | No default purple/Inter editor skin as brand |
| **Controlled policy** | Know controlled vs uncontrolled + debounce saves |
| **Empty / saving / error** | Autosave UX is a product surface |
| **Motion tiers** | Toolbar popovers ≤200ms; honor reduced motion |
| **No emoji-as-status** | Save state uses icon+label tokens |
| **SSR care** | Many editors are client-only — dynamic import |

---

## Top options (2026)

| # | Name | Engine / model | Best for | UDS / product stance |
|---|------|----------------|----------|----------------------|
| **1** | **[TipTap](https://tiptap.dev)** | ProseMirror | Product rich text, extensions | ⭐ **Default product RTE** |
| **2** | **[BlockNote](https://www.blocknotejs.org)** | TipTap/ProseMirror | Block/Notion-like docs | ⭐ **Default block doc** |
| **3** | **[Lexical](https://lexical.dev)** | Meta custom | Custom editors, scale, Meta-style | ⭐ If architecture fit |
| **4** | **[ProseMirror](https://prosemirror.net)** | Core toolkit | Max control, custom UIs | Power users / foundations |
| **5** | **[Plate](https://platejs.org)** | Slate-based plugin kit | Extensible Slate apps | Alternative plugin ecosystem |
| **6** | **[Slate](https://docs.slatejs.org)** | Nested JS model | Fully custom editors | Flexible; you own more |
| **7** | **[Quill](https://quilljs.com)** | Delta model | Simple embeds, legacy | Maintenance / simple only |
| **8** | **[Editor.js](https://editorjs.io)** | Block JSON | Block-shaped storage | Block JSON fans |
| **9** | **Markdown-only** (textarea + preview) | MD | Devtools, docs-lite | ⭐ When rich UI unnecessary |
| **10** | **MDX / contentlayer** | Source files | Marketing/docs site content | ⭐ Dev-authored content, not end-user RTE |

**Honorable:** CKEditor 5 (enterprise), TinyMCE (legacy ubiquitous), Draft.js (legacy Meta — prefer Lexical), Novel (TipTap-based app shell), Milkdown (markdown WYSIWYG), CodeMirror 6 (code, not prose), Toast UI Editor.

---

## Comparison matrix

| Editor | Headless / theme | Learning curve | Collab ecosystem | Bundle | HTML risk if misused | Debt with UDS |
|--------|------------------|----------------|------------------|--------|----------------------|---------------|
| **TipTap** | **Strong** | Med | Good (open/cloud) | Med | Schema helps | **Low** |
| **BlockNote** | Good blocks UI | Lower | Growing | Med | Structured blocks | **Low** if themed |
| **Lexical** | Headless-first | Med–High | Yjs etc. | Med | You design nodes | **Low** |
| **ProseMirror** | Full control | **High** | Mature | DIY | Schema-centric | Low power/cost |
| **Plate** | Plugin UI kits | Med | Varies | Med | Depends | Low–Med |
| **Slate** | Full control | High | DIY | Med | DIY | Med ownership |
| **Quill** | Themed default | Low | Limited modern | Med | Delta/HTML pitfalls | Med look lock |
| **Editor.js** | Block UI | Low–Med | Limited | Med | JSON better than free HTML | Med |
| **Markdown textarea** | Full UDS | **Lowest** | N/A | **0** | Low if MD not HTML | **Lowest** |
| **CKEditor/TinyMCE** | Skinned | Low | Enterprise | Heavy | Config allowlists | **High** dual look |

---

## Deep dives

### 1. TipTap ⭐ default product rich text

| | |
|--|--|
| **What** | Friendly API over ProseMirror; extension system; React/Vue support |
| **Pros** | Productive; schema/extensions; headless enough to UDS-style; strong 2026 default |
| **Cons** | ProseMirror concepts still leak on hard custom nodes; some features paid cloud |
| **Debt** | **Low** |
| **Choose when** | Comments, descriptions, email-ish bodies, light docs |
| **UDS** | Custom BubbleMenu/FixedMenu with `@uds/react` Button/Toggle; tokens for surface |
| **Avoid** | Shipping full starter skin unchanged (AI-slop toolbar look) |

```text
Schema (marks/nodes) → TipTap editor → JSON or HTML serialize
                     → sanitize / validate on server
                     → render with allowlisted renderer
```

---

### 2. BlockNote ⭐ default block document UX

| | |
|--|--|
| **What** | Block-based editor experience (slash menus, drag blocks) on modern stack |
| **Pros** | Notion-like UX fast; structured blocks; React-friendly |
| **Cons** | Heavier product surface; theming still required for brand |
| **Debt** | **Low–Med** (feature gravity) |
| **Choose when** | End-user documents, knowledge base editing, block content |
| **UDS** | Theme editor chrome to semantic tokens; don’t keep default marketing demo theme |

---

### 3. Lexical ⭐ Meta-style / custom architecture

| | |
|--|--|
| **What** | Meta’s editor framework — highly customizable, performance-conscious |
| **Pros** | Designed for complex apps; plugin/node model; active investment |
| **Cons** | More DIY UI than TipTap for common cases; learning curve |
| **Debt** | Low if team commits; high if abandoned mid-custom |
| **Choose when** | Building a highly custom editor is a product pillar |
| **Avoid when** | You only need bold/italic/link — TipTap is faster to ship |

---

### 4. ProseMirror — foundation power

| | |
|--|--|
| **What** | Core toolkit TipTap sits on; schema, transactions, plugins |
| **Pros** | Correctness, control, battle-tested model |
| **Cons** | Steep; slow raw DX without TipTap |
| **Choose when** | Need capabilities beyond TipTap abstractions |
| **UDS** | Same chrome rules — you own every pixel |

---

### 5. Plate (Slate ecosystem)

| | |
|--|--|
| **What** | Plugin framework and UI patterns around Slate |
| **Pros** | Many plugins; structured app approach |
| **Cons** | Another ecosystem to learn; Slate model quirks |
| **Choose when** | Team already on Plate/Slate |
| **Else** | TipTap/BlockNote for greenfield UDS |

---

### 6. Slate

| | |
|--|--|
| **What** | Completely customizable nested JSON document model |
| **Pros** | Total control; popular historically |
| **Cons** | You implement more; collaboration and schema are your job |
| **Debt** | Med ownership |
| **Choose when** | Fully bespoke behavior with Slate-shaped data |

---

### 7. Quill

| | |
|--|--|
| **Pros** | Simple setup; Delta format; known API |
| **Cons** | Older architecture feel; theming defaults; less “modern React headless” |
| **Choose when** | Legacy Quill already in app |
| **Greenfield** | Prefer TipTap |

---

### 8. Editor.js

| | |
|--|--|
| **Pros** | Clean block JSON output; simple mental model |
| **Cons** | Ecosystem smaller; React integration less central than TipTap/BlockNote |
| **Choose when** | Block JSON storage is the main requirement and UX fit is good |

---

### 9. Markdown-only alternatives ⭐ often enough

| Approach | When |
|----------|------|
| **Textarea + markdown** | Dev tools, changelogs, simple comments |
| **Split preview** | Docs-lite without contentEditable pain |
| **MDX in repo** | Marketing/docs by developers — not end-user RTE |
| **`<input type="text">`** | Titles only — never fake RTE |

**UDS:** Textarea on card surface; mono optional for markdown; preview uses UDS Typography/prose styles (constrained).

---

### 10. Security (non-negotiable)

| Practice | Detail |
|----------|--------|
| **Allowlist schema** | Only nodes/marks you support |
| **Sanitize HTML** | DOMPurify / isomorphic sanitize on server at write **and** careful on read |
| **Prefer JSON doc** | TipTap/ProseMirror/Lexical JSON over raw HTML storage |
| **CSP** | Restrict `script-src`; careful with `unsafe-inline` |
| **Link protocols** | Allow `https:` / `mailto:` — block `javascript:` |
| **Uploads** | Images via your media pipeline — not arbitrary remote HTML |
| **SSR render** | Server renderer must use same allowlist as editor schema |
| **Admin-only paste** | Strip styles from Word/Google paste aggressively |

**Never** `dangerouslySetInnerHTML` with unsanitized user HTML.

---

## Controlled vs uncontrolled

| Mode | Pattern | Use |
|------|---------|-----|
| **Uncontrolled editor instance** | Create once; `onUpdate` → debounced save | Common for TipTap performance |
| **Controlled** | Parent value forces editor state | Cross-field forms; reset from server |
| **Hybrid** | Default content + key remount on entity change | Entity switch without stale doc |

**Form pairing:** For RHF, treat editor as `Controller` field; validate “not empty” via Zod on serialized JSON/markdown; don’t store entire PM doc in Zustand without reason.

**Autosave UX (UDS):**

| State | UI |
|-------|-----|
| **Idle** | — |
| **Saving** | Neutral/info status + label “Saving…” |
| **Saved** | Success icon+label (brief) |
| **Error** | Danger icon+label + retry |
| **Empty** | Placeholder block; no fake content |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| **Toolbar** | `role="toolbar"`; roving tabindex; every control named |
| **Shortcuts** | Document; don’t override only browser essentials carelessly |
| **Focus** | Focus trap in link modals; return focus to editor |
| **Labels** | Editor region `aria-label` / labelledby (“Description”) |
| **Live updates** | Don’t announce every keystroke |
| **Output** | Semantic HTML (`strong`, `em`, lists, headings hierarchy) |
| **Color** | Marks not information-by-color alone |
| **Reduced motion** | Popover animations per UDS tiers |
| **Keyboard-only** | Full create/edit/link without mouse |

**Honest limit:** Complex contentEditable editors rarely match native textarea a11y. Budget SR testing. For highly regulated a11y, prefer markdown textarea or heavily tested configurations.

---

## UDS toolbar & chrome styling

| Element | Guidance |
|---------|----------|
| **Buttons** | `@uds/react` ghost/secondary icon buttons |
| **Active marks** | `aria-pressed` + selected token background |
| **Surfaces** | Card / popover tokens — not glass purple |
| **Radius** | sm/md only |
| **Icons** | One set (e.g. Lucide) via slots — no emoji |
| **Link popover** | UDS Input + Button; Esc closes |
| **Dark mode** | Semantic tokens only |
| **No dual systems** | Don’t iframe a TinyMCE skin beside UDS |

---

## Decision tree

```text
Is plain text or markdown enough?
  → YES: textarea (+ preview) ⭐ stop
  → NO

Is the product a block document (slash commands, drag blocks)?
  → YES: BlockNote ⭐ (theme to UDS)
  → NO

Need standard product rich text (marks, links, lists, mentions)?
  → TipTap ⭐ + strict schema + sanitize

Building a deeply custom editor as a core pillar (Meta-style)?
  → Lexical ⭐
  → or ProseMirror raw if team already expert

Already on Slate/Plate?
  → Stay; don’t dual with TipTap without migration

Enterprise mandate CKEditor/TinyMCE?
  → Isolate; theme heavily; still sanitize

Collaborative multiplayer?
  → Pick editor with clear Yjs/CRDT path (TipTap/Lexical ecosystems)
  → Budget conflict UX + offline
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | TipTap with minimal extensions + UDS toolbar; JSON storage + server sanitize |
| **Domain** | Tech stack / content editing |
| **Why** | Productive PM wrapper; themeable; schema discipline; not dual with BlockNote |
| **Rejected** | Full CKEditor default skin — dual design system + weight |
| **Debt risk** | Low if schema+sanitize owned |
| **Source** | docs/research/top-rich-text-editors-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| TipTap + Lexical in one product | Dual editors |
| Unsanitized HTML storage | XSS |
| Rich text for a single-line title | Overkill |
| Default demo toolbar as brand | Anti-slop / dual look |
| `dangerouslySetInnerHTML` everywhere | Security debt |
| Controlled re-render every keystroke without care | Perf jank |
| Word-paste keeping 50 fonts | Visual chaos |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Start from markdown/plain | Default to Notion-clone |
| Allowlist nodes/marks | Free-form HTML |
| Sanitize server-side | Trust the client |
| UDS-style toolbar | Vendor demo skin |
| Saving/error status pattern | Silent failed autosave |
| Dynamic import client editor | Break SSR blindly |
| One editor family | Quill here, TipTap there |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) | RHF Controller + Zod empty checks |
| [`top-cms-2026.md`](./top-cms-2026.md) | CMS may embed or replace RTE |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | XSS, CSP, sanitize |
| [`top-media-tools-2026.md`](./top-media-tools-2026.md) | Image upload pipeline for embeds |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | SR testing toolbars |

---

## References

- https://tiptap.dev — TipTap  
- https://www.blocknotejs.org — BlockNote  
- https://lexical.dev — Lexical  
- https://prosemirror.net — ProseMirror  
- https://platejs.org · https://docs.slatejs.org  
- https://quilljs.com · https://editorjs.io  
- DOMPurify / OWASP XSS prevention cheat sheet  
- WAI-ARIA toolbar pattern; contentEditable a11y discussions  

**Last research pass:** 2026-07-17
