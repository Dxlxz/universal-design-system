# Top PDF & print tooling (2026 research)

**Purpose:** Choose how to produce **printable** and **downloadable PDF** output from UDS-powered products — invoices, reports, certificates, statements — without fighting the DOM or shipping brittle screenshot hacks as the default.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Defaults:**  
1. **`@media print` CSS** for simple reports users print from the browser.  
2. **Server Playwright (or Puppeteer) HTML→PDF** when pixel/fidelity and automation matter.  
3. **`@react-pdf/renderer`** (or similar) for **structured programmatic** documents (invoices at scale) without a browser.  
**Companions:** [`top-media-tools-2026.md`](./top-media-tools-2026.md) · [`top-email-html-2026.md`](./top-email-html-2026.md) · [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) · [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md) · [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md)

Sources: `@react-pdf/renderer` docs; pdf-lib; jsPDF; Playwright/Puppeteer PDF APIs; Prince / WeasyPrint class tools; CSS Paged Media notes; html2canvas limitations; OKLCH/print color discussions 2025–2026.

---

## Decide first: print CSS vs generate PDF

| Need | Prefer |
|------|--------|
| User hits Ctrl/Cmd+P on a report page | **`@media print`** stylesheet |
| Email attachment invoice, same every night | **Server PDF** (Playwright or react-pdf/pdf-lib) |
| High typographic fidelity, books/manuals | **Prince / WeasyPrint class** (HTML/CSS paged) or dedicated DTP |
| Fill existing PDF form / stamp pages | **pdf-lib** |
| Canvas chart “download as PDF” quick hack | **Caution** — prefer vector/export path or server render |
| Editable Word-like collaboration | **Not PDF** — docs product (Notion/Drive), export later |
| Pixel-perfect match to on-screen Tailwind app | **Playwright PDF** of print-specific route (not raw html2canvas) |

**Rule of thumb:** If the document is **read-only archival/compliance**, generate a **deterministic PDF** on the server. If it’s **occasional human printing** of a screen, invest in **print CSS**.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One primary PDF pipeline per product** | Dual react-pdf + Playwright + jsPDF = drift |
| **Don’t trust html2canvas for legal docs** | Raster, CORS, font, and paging bugs |
| **Separate print route / template** | App chrome (nav, sidebars) must not pollute pages |
| **Semantic structure** | Headings, tables, real text — not one giant image |
| **Page size & margins explicit** | `@page` / PDF page format; test A4 **and** Letter if global |
| **Fonts licensed & embedded** | PDF consumers offline won’t have your brand font |
| **OKLCH caution** | Print and PDF engines vary — provide sRGB fallbacks for critical brand |
| **PII & auth** | Server generation with authz; don’t leave signed URLs forever |
| **Async jobs for heavy PDFs** | Queue (BullMQ/Inngest) — don’t block HTTP 30s |
| **Loading / empty / error in UI** | Generate button states; download fail is `danger` + retry |
| **No emoji-only status** for “PDF ready” | Icon + label + color |
| **Accessibility of PDF** | Tagged PDF where pipeline allows; otherwise provide HTML alternative |

---

## Top tools

| # | Tool | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **Browser print CSS** (`@media print`, `@page`) | Client print | Simple reports, statements on-screen | ⭐ **Default simple** |
| **2** | **Playwright PDF** (server) | Headless Chromium → PDF | High fidelity HTML/CSS templates | ⭐ **Default fidelity server** |
| **3** | **[@react-pdf/renderer](https://react-pdf.org)** | React → PDF primitives | Programmatic invoices, multi-page structured docs | ⭐ **Default code-defined PDF** |
| **4** | **[pdf-lib](https://pdf-lib.js.org)** | Manipulate PDF bytes | Merge, stamp, fill forms, existing templates | ⭐ Template fill / post-process |
| **5** | **Puppeteer PDF** | Headless Chrome → PDF | Same class as Playwright; legacy stacks | Good alt server |
| **6** | **[jsPDF](https://github.com/parallax/jsPDF)** | Client JS PDF API | Lightweight client-generated simple docs | OK small; limits fast |
| **7** | **WeasyPrint** | Python HTML/CSS → PDF | Server paged media, good CSS story | Strong non-Node |
| **8** | **Prince** | Commercial HTML/CSS → PDF | Highest CSS paged media fidelity | Enterprise typography |
| **9** | **pdfmake / PDFKit** | Declarative/imperative PDF | Node streams, invoices without React | Good Node alts |
| **10** | **html2canvas + jsPDF** | Screenshot pipeline | Rough WYSIWYG export | ⚠️ **Last resort** |

**Honorable:** Gotenberg (Docker API over Chromium/LibreOffice), DocRaptor (Prince cloud), AWS/Lambda Chromium layers, Chrome `page.pdf` via CDP, Apple/Google “Save as PDF” (user-driven only), LibreOffice headless convert, server-side **Sharp** only for images inside PDFs ([`top-media-tools-2026.md`](./top-media-tools-2026.md)), React Email-like discipline for **table layouts** in HTML templates ([`top-email-html-2026.md`](./top-email-html-2026.md) mental model).

---

## Comparison matrix

| Tool | Runs where | Layout model | Fidelity to web UI | Multi-page control | Node-friendly | Debt |
|------|------------|--------------|--------------------|--------------------|---------------|------|
| **Print CSS** | Browser | CSS + `@page` | High for that page | Medium (browser-dependent) | N/A | **Low** |
| **Playwright PDF** | Server | Full Chromium CSS | **Very high** | Good | Yes | Med (browser ops) |
| **Puppeteer PDF** | Server | Chromium CSS | **Very high** | Good | Yes | Med |
| **react-pdf** | Client or server | Yoga-like flex PDF primitives | Low (not DOM) | **Excellent** | Yes | Low–Med |
| **pdf-lib** | Client/server | Edit existing / draw | N/A (PDF-native) | N/A | Yes | Low |
| **jsPDF** | Mostly client | Imperative / plugins | Low | Manual | Yes | Med sprawl |
| **WeasyPrint** | Server | HTML/CSS paged | High for print CSS | Strong | Python | Med ops |
| **Prince** | Server | HTML/CSS paged | **Best-in-class CSS** | Excellent | License | Cost lock-in |
| **pdfmake/PDFKit** | Server | JSON / imperative | Low | Good | Yes | Med |
| **html2canvas path** | Client | Raster snapshot | “Looks like screen” until it doesn’t | Fragile | Yes | **High** |

---

## Deep dives

### 1. Browser print CSS ⭐ default simple

| | |
|--|--|
| **What** | `@media print { … }`, `@page { size; margin }`, hide chrome, expand sections |
| **Pros** | Zero infra; uses real DOM; user chooses printer/PDF driver |
| **Cons** | Browser variance; headers/footers limited; users may ignore print CSS |
| **Choose when** | Dashboards “print this view”, lightweight reports |
| **Pattern** | Dedicated `/reports/[id]/print` route **or** `class="print-root"` with nav `display: none` |
| **UDS** | See token/print section below |

```css
@media print {
  .uds-app-nav,
  .uds-no-print,
  [data-print="hide"] {
    display: none !important;
  }

  .uds-print-root {
    background: white;
    color: black;
  }

  a[href]::after {
    /* optional: avoid noisy URLs */
    content: none;
  }
}

@page {
  size: A4;
  margin: 12mm;
}
```

**Tips:** `break-inside: avoid` on cards/rows; thead repeat where supported; test Safari + Chrome; provide “Print” button that calls `window.print()`.

---

### 2. Playwright PDF ⭐ server fidelity

| | |
|--|--|
| **What** | Render HTML route headlessly → `page.pdf()` |
| **Pros** | Tailwind/UDS CSS can match screen templates; images/fonts load; automation |
| **Cons** | Chromium in CI/prod (Docker, memory); slower than pure PDF libs |
| **Choose when** | Pixel-consistent report branded like the app; HTML is source of truth |
| **Pattern** | Internal print template URL + service auth; queue generation; store in S3/R2 |
| **Puppeteer** | Same class; pick **one** browser automation stack for the org |
| **Ops** | Pin browser version; pool pages carefully; timeout + retry |

```ts
// Conceptual — server job
await page.goto(printUrl, { waitUntil: "networkidle" });
await page.pdf({
  format: "A4",
  printBackground: true,
  margin: { top: "12mm", bottom: "12mm", left: "12mm", right: "12mm" },
});
```

**UDS:** Build **print templates** that use a restrained token set (see OKLCH caveats), not the full interactive app shell.

---

### 3. @react-pdf/renderer ⭐ programmatic documents

| | |
|--|--|
| **What** | React components (`Document`, `Page`, `View`, `Text`, `Image`) compiling to PDF |
| **Pros** | No browser; deterministic layout; great for invoices/certificates at volume |
| **Cons** | **Not** the DOM — no Tailwind-in-PDF; reimplement layout; font registration |
| **Debt** | Low–Med — separate design language for PDF primitives |
| **Choose when** | Structured docs from data (line items, totals), email attachments, batch |
| **Avoid when** | You need “exact clone of this dashboard widget tree” |
| **Client vs server** | Prefer **server** generation for secrets and CPU; client only for small trusted docs |

**UDS bridge:** Share **brand values** (colors as sRGB hex for PDF, logo URL, legal footer copy) from a small `packages/doc-brand` or token export — not full `@uds/react`.

---

### 4. pdf-lib ⭐ modify & assemble

| | |
|--|--|
| **What** | Create and **edit** PDFs in JS: merge, split, watermark, fill AcroForm, embed pages |
| **Pros** | Perfect when Legal/design ships a **master PDF**; you fill fields |
| **Cons** | Not a full layout engine for long narrative reports from scratch |
| **Choose when** | Certificates, government-like forms, stamping “PAID”, merging appendix |
| **Pair with** | react-pdf or Playwright output → pdf-lib merge |

---

### 5. Puppeteer PDF

| | |
|--|--|
| **What** | Chrome DevTools Protocol PDF same idea as Playwright |
| **Pros** | Mature examples; widespread |
| **Cons** | Overlap with Playwright — don’t run both stacks without reason |
| **Choose when** | Existing Puppeteer investment |

---

### 6. jsPDF

| | |
|--|--|
| **What** | Client-side PDF drawing API; plugins for tables/auto layout |
| **Pros** | Quick client download without server |
| **Cons** | Layout quality plateaus; Unicode/fonts painful; large tables hard |
| **Choose when** | Simple one-page export, internal tools |
| **Avoid when** | Brand-critical multi-page legal PDFs |

---

### 7. WeasyPrint

| | |
|--|--|
| **What** | Python HTML/CSS to PDF with serious print CSS support |
| **Pros** | Strong paged media; good for docs pipelines in Python shops |
| **Cons** | Not Node-native; deploy Python service |
| **Choose when** | Backend is Python or Gotenberg-like sidecar acceptable |

---

### 8. Prince (commercial)

| | |
|--|--|
| **What** | Gold-standard HTML+CSS paged media engine |
| **Pros** | Footnotes, running headers, advanced CSS print features |
| **Cons** | License cost |
| **Choose when** | Publishing-quality manuals, regulated document design |

---

### 9. pdfmake / PDFKit

| | |
|--|--|
| **What** | Node-centric PDF generation (JSON declarative vs stream kit) |
| **Pros** | No Chromium; streaming; mature invoice patterns |
| **Cons** | Separate layout vocabulary from React DOM |
| **Choose when** | Non-React Node services; teams already on PDFKit |

---

### 10. html2canvas (+ jsPDF) ⚠️ last resort

| | |
|--|--|
| **What** | Rasterize DOM nodes → image → embed in PDF |
| **Pros** | “Looks like the screen” demo in an afternoon |
| **Cons** | Blurry print; huge files; CSS gaps; cross-origin images; paging disasters; a11y-hostile |
| **Debt** | **High** for anything contractual |
| **Choose when** | Throwaway internal export **only** |
| **Prefer** | Print CSS or Playwright HTML template |

---

## UDS & tokens in print/PDF

### Semantic tokens carefully

| Topic | Guidance |
|-------|----------|
| **Interactive vs print** | Print templates may force light surface (`background: white`) even if app is dark |
| **Brand** | Use brand colors for logos/headers; keep status colors for true status rows |
| **Status** | Still **icon + text** in tables — grayscale printers kill color-only meaning |
| **Radius** | Large radii waste space on paper; simpler rules OK in print stylesheet |
| **Motion** | N/A on paper — hide spinners; show final values only |
| **Chrome** | Hide nav, toasts, command palette, live regions noise |

### OKLCH print caveats

| Issue | Mitigation |
|-------|------------|
| **Some print/PDF paths convert color poorly** | Define critical brand as **sRGB hex fallback** in print template |
| **`print-color-adjust`** | `print-color-adjust: exact` (and `-webkit-`) when backgrounds must show; still user-agent dependent |
| **Contrast on paper** | Assume B&W printer; test grayscale |
| **Server Chromium** | Usually OK with modern color if `printBackground: true` — still verify brand swatches |
| **react-pdf** | Feed **resolved hex/rgb** — don’t assume CSS variables from `:root` in the app |

```css
/* Print-safe brand example */
.uds-print-root {
  --print-ink: #111111;
  --print-muted: #444444;
  --print-brand: #0b3d2e; /* sRGB fallback of brand */
  color: var(--print-ink);
}
```

**Conflict order reminder:** Visual SSOT remains `docs/design/design-system.md` for product UI; print templates may **subset** tokens for device reality without inventing a second brand.

---

## Architecture patterns

| Pattern | Flow |
|---------|------|
| **Print view** | App link → print route → user `window.print()` |
| **On-demand server PDF** | Click Download → API authz → Playwright/react-pdf → stream or signed URL |
| **Batch** | Nightly job → queue → store PDF → notify ([`top-email-notifications-2026.md`](./top-email-notifications-2026.md) if exists / email doc) |
| **Template PDF** | Design master → pdf-lib fill → output |
| **Hybrid** | HTML report for screen + parallel react-pdf for attachment (share data mappers only) |

```text
Recommended:
  packages/doc-brand     → logo, sRGB colors, footer legal
  packages/pdf-invoices  → react-pdf documents OR html templates
  apps/web               → print routes + download buttons (UDS)
  workers                → Playwright/pdf generation
```

---

## UI states (UDS)

| State | Behavior |
|-------|----------|
| **Idle** | “Download PDF” / “Print” secondary or primary per hierarchy |
| **Loading** | Disable button; progress or spinner **+** “Generating PDF…” label |
| **Empty** | No report data — don’t generate blank legal PDFs |
| **Error** | `danger` banner + retry; log correlation id |
| **Ready** | Auto-download or link with filename `invoice-{id}.pdf` |
| **A11y** | Announce completion via live region; keyboard operable |

---

## Decision tree

```text
User only needs occasional paper/PDF of on-screen report?
  → Print CSS + print route + window.print()

Need automated attachment / archival / batch?
  → Server generation:
       HTML template already beautiful & CSS-heavy?
         → Playwright (or Puppeteer) PDF
       Structured invoice/certificate from data, high volume?
         → @react-pdf/renderer (or pdfmake/PDFKit)
       Must fill vendor PDF form?
         → pdf-lib

Publishing-quality book / complex paged CSS?
  → Prince or WeasyPrint class tools

Tempted by html2canvas for contracts?
  → Reject for production legal; use server HTML→PDF or react-pdf

Need merge/stamp after generate?
  → pdf-lib post-process

Unsure?
  → Start print CSS for human print; add server PDF when attachment is required.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Print CSS for in-app reports; Playwright PDF for emailed monthly statements |
| **Domain** | Stack |
| **Why** | Human print stays zero-infra; statements need deterministic server artifacts |
| **Rejected** | html2canvas — raster/a11y/paging debt for finance |
| **Debt risk** | Med — Chromium worker ops owned |
| **Source** | docs/research/top-pdf-print-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | @react-pdf/renderer for invoices + pdf-lib for “PAID” stamp |
| **Domain** | Stack |
| **Why** | High volume, structured line items, no browser required per doc |
| **Rejected** | Client jsPDF — font/layout limits at scale |
| **Debt risk** | Low–Med — separate PDF layout from DOM |
| **Source** | docs/research/top-pdf-print-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Pick one generation path for core docs | Three PDF libraries for the same invoice |
| Dedicated print template | Print the entire app shell with side nav |
| Embed licensed fonts | Assume users have your brand font |
| Test A4 + Letter when global | Design only for your laptop’s paper size |
| sRGB fallbacks for print brand | Rely on untested OKLCH in every engine |
| Queue long PDFs | 60s request hold on serverless without care |
| Status as icon + label in tables | Red/green only rows |
| html2canvas only for throwaways | Legal PDFs via screenshot |

---

## Recommended with UDS

| Document type | Pick |
|---------------|------|
| **On-screen report print** | **`@media print`** + UDS print route |
| **Branded multi-page HTML report file** | **Playwright PDF** |
| **Invoices / certificates from data** | **`@react-pdf/renderer`** |
| **Fill/stamp existing PDF** | **pdf-lib** |
| **Python doc pipeline** | **WeasyPrint** |
| **Premium publishing** | **Prince** |
| **Quick internal one-pager** | jsPDF **or** print CSS |
| **“Exact widget screenshot”** | Avoid — redesign as print template |

---

## References

- MDN: `@media print`, `@page`, `print-color-adjust`  
- Playwright & Puppeteer PDF documentation  
- `@react-pdf/renderer` documentation  
- pdf-lib guides  
- jsPDF docs  
- WeasyPrint / PrinceXML documentation  
- CSS Paged Media notes (W3C)  
- html2canvas known limitations discussions  
- Color: OKLCH in CSS vs PDF consumer support (verify per engine)  

**Last research pass:** 2026-07-17
