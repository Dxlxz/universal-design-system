# Top 10 fonts for product UI & web (2026 research)

**Purpose:** Choose UI/body/display type for apps and marketing on UDS.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS 0.1 lock:** No forced `@font-face` — interim **system stack** on `--font-sans` / `--font-mono`. Product brand fonts ship later as optional packages.  
**Anti-slop:** Avoid **Inter-only** as the entire brand identity (training-data default). Inter is fine as a *tool* font if you own other brand signals.  
**Companions:** [`agents/decisions/ui.md`](../../agents/decisions/ui.md) · Typewolf / Fonts In Use (inspiration doc)

Sources: Figma/Typewolf/Muzli/Untitled UI font roundups 2026; UI-focused lists (Inter, Geist, Plex, Source Sans, Manrope, etc.).

---

## Rules before picking fonts

| Rule | Why |
|------|-----|
| **One sans for product UI** | Mixing 3 sans = visual noise |
| **Variable font when possible** | Fewer files, weight range |
| **Screen-optimized** | Large x-height, open apertures, tabular nums for data |
| **License clear** | OFL / SIL / commercial license for app embed |
| **Subset + `font-display: swap`** | Performance; avoid FOIT |
| **Roles > faces** | UDS `Heading` / `Text` / mono roles map to faces |
| **Pairing** | Sans UI + mono for code/IDs; optional display for marketing only |

---

## Top 10

| # | Font | Feel | Best for | License (typical) | UDS stance |
|---|------|------|----------|-------------------|------------|
| **1** | **[Geist](https://vercel.com/font)** (Sans + Mono) | Precise, modern product | SaaS UI, tech products | SIL OFL | ⭐ **Strong product default** |
| **2** | **[IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans)** (+ Mono/Serif) | Neutral enterprise | Complex B2B, authority-modern | SIL OFL | ⭐ Enterprise / trust |
| **3** | **[Inter](https://rsms.me/inter/)** | Ubiquitous UI neutral | Dashboards, dense UI | SIL OFL | Good tool; **not sole brand** |
| **4** | **[Source Sans 3](https://fonts.google.com/specimen/Source+Sans+3)** | Clear Adobe UI heritage | Long reading, forms | SIL OFL | Excellent body |
| **5** | **[Public Sans](https://fonts.google.com/specimen/Public+Sans)** | Civic / gov clarity | Trust, plain-language products | SIL OFL | USWDS-aligned |
| **6** | **[Manrope](https://fonts.google.com/specimen/Manrope)** | Soft geometric | Friendly SaaS marketing+UI | SIL OFL | Soft persona |
| **7** | **[DM Sans](https://fonts.google.com/specimen/DM+Sans)** | Geometric, clean | Landing + simple product | SIL OFL | Marketing-leaning UI |
| **8** | **[Figtree](https://fonts.google.com/specimen/Figtree)** | Approachable geometric | Product + marketing hybrid | SIL OFL | Modern SaaS |
| **9** | **[JetBrains Mono](https://www.jetbrains.com/lp/mono/)** / **Geist Mono** / **IBM Plex Mono** | Code-tuned mono | Code, IDs, tables (tabular) | OFL | ⭐ Mono slot |
| **10** | **System UI stack** | Native OS | Zero webfont cost | N/A | ⭐ **UDS 0.1 default** |

**Honorable UI:** Satoshi (paid/free tiers), Plus Jakarta Sans, Outfit, Work Sans, Sora, Space Grotesk (display/marketing), Atkinson Hyperlegible (a11y-first reading), Roboto (Android Material gravity).  
**Display / marketing only:** Playfair, Instrument Serif, etc. — not dense app chrome.

---

## Comparison matrix

| Font | Small-size UI | Data tables | Brand distinct | Variable | Bundle risk |
|------|---------------|-------------|----------------|----------|-------------|
| **Geist** | Excellent | Strong | Med (tech) | Yes | Low–Med |
| **IBM Plex** | Excellent | Strong (+ family) | Med–High | Yes | Med (family size) |
| **Inter** | Excellent | Excellent (tabular) | **Low** (everywhere) | Yes | Low |
| **Source Sans 3** | Excellent | Good | Low–Med | Yes | Low |
| **Public Sans** | Excellent | Good | Med (civic) | Yes | Low |
| **Manrope** | Good | OK | Med | Yes | Low |
| **DM Sans** | Good | OK | Med | Yes | Low |
| **Figtree** | Good | OK | Med | Yes | Low |
| **JetBrains Mono** | N/A (mono) | Excellent code | High (dev) | Partial | Low |
| **System stack** | OS-dependent | OS-dependent | Low | N/A | **Zero** |

---

## Deep dives

### 1. Geist (Sans + Mono) ⭐ product

| | |
|--|--|
| **Feel** | Vercel/tech precision; slightly more character than Inter |
| **Pros** | Designed for product UI; mono pair; modern default for shadcn-era stacks |
| **Cons** | Strong association with Vercel aesthetic |
| **UDS** | Excellent candidate when you **ship** a font package (post–0.1) |
| **Pair** | Geist Mono for code/IDs |

---

### 2. IBM Plex Sans ⭐ authority / enterprise

| | |
|--|--|
| **Feel** | Neutral grotesque; trustworthy; full superfamily |
| **Pros** | Sans + Mono + Serif; excellent for complex products |
| **Cons** | Distinctive Q and details — brand-specific |
| **UDS** | Strong match for **authority-modern** B2B |
| **Pair** | IBM Plex Mono |

---

### 3. Inter

| | |
|--|--|
| **Feel** | Default modern UI |
| **Pros** | Screen metrics, tabular nums, huge weight range |
| **Cons** | **Slop fingerprint** if Inter + purple gradient + shadcn defaults |
| **UDS** | Allowed as UI workhorse **if** brand color/radius/voice are distinctive |
| **Avoid** | “Inter is our brand” with no other identity |

---

### 4. Source Sans 3

| | |
|--|--|
| **Feel** | Clean, readable, professional |
| **Pros** | Adobe UI lineage; great for forms and long UI copy |
| **Cons** | Less “trendy” |
| **UDS** | Safe enterprise body |

---

### 5. Public Sans

| | |
|--|--|
| **Feel** | Civic clarity (USWDS) |
| **Pros** | Built for government UI; high legibility |
| **Cons** | Personality is “public sector” |
| **UDS** | Great for trust/compliance products |

---

### 6. Manrope

| | |
|--|--|
| **Feel** | Soft, modern geometric |
| **Pros** | Friendly SaaS; variable |
| **Cons** | Slightly less “instrument” than Plex/Geist |
| **UDS** | Soft-SaaS persona, marketing+product |

---

### 7. DM Sans

| | |
|--|--|
| **Feel** | Geometric, minimal |
| **Pros** | Clean landings and simple UI |
| **Cons** | Less ideal for ultra-dense tables than Inter/Geist |
| **UDS** | Marketing sites; light product shells |

---

### 8. Figtree

| | |
|--|--|
| **Feel** | Approachable geometric (Erik Kennedy) |
| **Pros** | Google Fonts; variable; product+marketing |
| **Cons** | Less mono family built-in |
| **UDS** | Good single-family product choice |

---

### 9. Monospace (JetBrains Mono / Geist Mono / Plex Mono) ⭐

| | |
|--|--|
| **Use** | Code blocks, IDs, coordinates, tabular data labels |
| **Rule** | Never use mono for all UI body |
| **UDS** | `--font-mono` token |

---

### 10. System UI stack ⭐ UDS 0.1

```css
--font-sans: "Segoe UI", "Helvetica Neue", "Noto Sans", Arial, sans-serif;
--font-mono: ui-monospace, "Cascadia Code", "SF Mono", Menlo, Consolas, monospace;
```

| Pros | Cons |
|------|------|
| Zero download, zero license drama | Less brand control |
| Matches OS | Cross-OS inconsistency |

**Ship webfonts** when brand identity is locked (OQ fonts in DESIGN.md).

---

## Pairing recipes (keep simple)

| Product type | UI sans | Mono | Marketing display (optional) |
|--------------|---------|------|------------------------------|
| **Authority B2B / compliance** | IBM Plex Sans or Geist | Plex Mono / Geist Mono | Same sans, larger weight |
| **Devtools / infra** | Geist | JetBrains Mono | Space Grotesk (sparingly) |
| **Friendly SaaS** | Manrope or Figtree | JetBrains Mono | Same family |
| **Gov / trust** | Public Sans | Plex Mono | Source Serif for long docs only |
| **UDS 0.1** | System stack | System mono | — |

**Rule:** Max **2 families** in product chrome (sans + mono). Third only for marketing.

---

## Loading & performance

| Practice | Detail |
|----------|--------|
| Variable fonts | One file, multiple weights |
| Subset | Latin (+ required scripts: e.g. Latin for EN/MS) |
| `font-display: swap` | Avoid invisible text |
| Preload critical | Only UI regular/medium |
| Self-host | Privacy + perf vs Google Fonts CDN |
| Fallback metrics | `size-adjust` / metric overrides when swapping later |

---

## Decision tree

```text
UDS 0.1 / no brand font decision yet?
  → System stack (current tokens)

Want tech-product precision (post-0.1)?
  → Geist + Geist Mono

Want enterprise/authority?
  → IBM Plex Sans + Plex Mono

Need maximum free ubiquity / dense UI?
  → Inter — but differentiate brand elsewhere

Gov / plain-language trust?
  → Public Sans

Friendly consumer SaaS?
  → Manrope or Figtree

Long forms / reading?
  → Source Sans 3

Code-heavy product?
  → JetBrains Mono or Geist Mono for mono slot
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Geist Sans + Geist Mono for product UI (when shipping fonts) |
| **Domain** | UI / Taste |
| **Why** | Screen-optimized, product-native, pairs with authority-modern; less generic than Inter-only |
| **Rejected** | Inter as sole brand face — AI-slop fingerprint |
| **Debt risk** | Low (OFL; self-host subset) |
| **Source** | docs/research/top-fonts-2026.md |
```

---

## UDS implementation notes

| Token | Role |
|-------|------|
| `--font-sans` | UI + body |
| `--font-mono` | Code, IDs, stats |
| `.uds-type-*` / Heading/Text | Roles — never raw `text-2xl` soup |

**0.1:** system stacks already in tokens.  
**Later:** optional `@uds/font-geist` (or brand package) — see DESIGN.md OQ.

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One sans + one mono | Five Google fonts “for variety” |
| Tabular nums for numbers | Proportional lining in data columns |
| Test at 12–14px UI sizes | Pick fonts only at 48px hero |
| License check for app embed | Assume all free fonts allow embed |
| Self-host production fonts | Uncached third-party CDN as only plan |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| Low vision | Prefer open apertures (Inter, Plex, Source, Public Sans) |
| Dyslexia-adjacent | Avoid overly decorative; consider Atkinson for long reading modes |
| Contrast | Font weight + color token together (not light gray thin type) |
| Zoom | rem-based type roles |

---

## References

- Typewolf — best Google Fonts 2026  
- Muzli / Untitled UI — free UI fonts 2026  
- Taqwah / Figma resource library — website & UI fonts  
- Vercel Geist · IBM Plex · Inter · USWDS Public Sans documentation  
- UDS tokens: interim stacks; anti-slop Inter-only rule  

**Last research pass:** 2026-07-17
