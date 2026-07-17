# Top color tools for tokens & palettes (2026 research)

**Purpose:** Pick color tooling for UDS tokens — OKLCH-native palette work, contrast proofing, brand theme packs — without hex sprawl or dual color systems.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Primitive → semantic tokens in **OKLCH** (hand CSS SSOT in `@uds/tokens`). Product UI uses **semantic** only (`--primary`, `bg-background`, status roles). Brand via `--brand-*` / `--brand-h`; **never** restyle `--status-*` for fashion.  
**Companions:** [`docs/design/token-rules.md`](../design/token-rules.md) · [`docs/design/design-system.md`](../design/design-system.md) · [`agents/decisions/ui.md`](../../agents/decisions/ui.md) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md)

Sources: OKLCH / CSS Color Level 4 adoption 2025–2026; Huetone & Leonardo docs; WebAIM / WCAG contrast; Adobe Color & Coolors usage; Chrome DevTools color picker; Accessible Palette; Poline/RTCLS generative approaches; Tailwind palette generators.

---

## Color stack layers (don’t skip)

| Layer | Job | Tools that help |
|-------|-----|-----------------|
| **Explore / brand** | Mood, hue family, competitive look | Adobe Color, Coolors, Huetone |
| **Science / ramps** | Even perceptual steps, multi-theme ramps | Leonardo, Accessible Palette, OKLCH pickers |
| **Contrast proof** | WCAG 2.x AA/AAA text & UI | WebAIM Contrast Checker, Stark, Chrome a11y |
| **Token export** | CSS vars / DTCG / Style Dictionary | Leonardo export, hand CSS, Tokens Studio |
| **Runtime inspect** | Live page colors in browser | Chrome DevTools, Firefox color picker |
| **Generative / experimental** | Continuous hue interpolation | Poline, RTCLS-style tools |

**Rule:** Exploration tools feed **token authors**. Feature UI never hardcodes Coolors hex dumps.

---

## Hard rules

| Rule | Why |
|------|-----|
| **OKLCH for new ramps** | Perceptual uniformity; better light/dark pairs than HSL |
| **Semantic in product code** | No raw `--gray-700` or `#hex` in features |
| **Status colors fixed** | `danger \| warning \| success \| neutral \| info` — not brand-tinted |
| **Contrast is a gate** | 4.5:1 body text; 3:1 large/UI chrome (WCAG 2.2 AA) |
| **One brand hue family** | Rainbow kits = debt and inconsistency |
| **Dark mode from tokens** | Not “invert everything” or separate random hex sets |
| **Icon + label + color** | Never status by color alone |

---

## Top 10 color tools

| # | Tool | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **OKLCH pickers** (oklch.com, OKLCH Color Picker, CSS Color tools) | Space-native pickers | Authoring primitive ramps in UDS tokens | ⭐ **Default space for new tokens** |
| **2** | **[Huetone](https://huetone.ardov.me)** | Palette + contrast UI | Designing theme scales with live contrast | ⭐ **Brand/theme exploration** |
| **3** | **[Leonardo](https://leonardocolor.io)** (Adobe) | Adaptive contrast palettes | Target-ratio ramps for light/dark | ⭐ **Science-backed ramps** |
| **4** | **[WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)** | Contrast calculator | Fast AA/AAA checks on text pairs | ⭐ **Gate every semantic pair** |
| **5** | **[Accessible Palette](https://accessiblepalette.com)** | Accessible scale builder | Multi-hue scales that stay WCAG-safe | ⭐ Strong ramp companion |
| **6** | **[Adobe Color](https://color.adobe.com)** | Harmony / extract | Brand mood boards, photo extract | Early exploration only |
| **7** | **[Coolors](https://coolors.co)** | Fast palette generator | Mood boards, stakeholder decks | Exploration; not SSOT |
| **8** | **Chrome DevTools** color + a11y | Runtime inspect | Debug live CSS vars / contrast on page | ⭐ **Daily verify** |
| **9** | **Tailwind palette gens** (UI Colors, Realtime Colors, Tailwind Ink, etc.) | TW-oriented scales | Mapping brand → utility-friendly steps | Use to *propose* ramps, export to OKLCH tokens |
| **10** | **Poline / RTCLS-style** generative | Continuous interpolation | Experimental gradients, generative art | Marketing/experimental; not product status |

**Honorable:** Stark (Figma + browser), Who Can Use, ColorBox (Lyft legacy), Eva Design System generator, Happy Hues, Khroma (AI), Figma Variables color modes, Contrast Ratio (Lea Verou), APCAcontrast (future-facing; WCAG still AA baseline for UDS).

---

## Comparison matrix

| Tool | OKLCH-native | Contrast built-in | Token export | Learning | Debt if used as SSOT |
|------|--------------|-------------------|--------------|----------|----------------------|
| **OKLCH pickers** | **Yes** | Varies | Manual/CSS | Low | Low |
| **Huetone** | Strong (LCH-family) | **Yes** | Exportable | Low–Med | Low if tokens hand-off |
| **Leonardo** | Lab/LCH lineage | **Core feature** | Good | Med | Low |
| **WebAIM Checker** | Input any | **Is the job** | No | Low | N/A (checker only) |
| **Accessible Palette** | Modern | **Yes** | CSS/vars | Low | Low |
| **Adobe Color** | Limited | Light | ASE/etc. | Low | **High** if hex dump → app |
| **Coolors** | Limited | Light | URL/export | Low | **High** if hex dump → app |
| **Chrome DevTools** | Improving | Yes (a11y pane) | No | Low | N/A |
| **TW palette gens** | Often HSL/hex | Varies | TW config | Low | Med (HSL lock-in) |
| **Poline / RTCLS** | Often modern | Weak | Code | Med | High for product chrome |

---

## Deep dives

### 1. OKLCH pickers ⭐ UDS primitive space

| | |
|--|--|
| **What** | Browser/CSS Color 4 tools that edit `oklch(L C H)` directly |
| **Pros** | Matches UDS hand CSS SSOT; even lightness steps; predictable dark themes |
| **Cons** | Older design tools still think in hex/HSL — convert at the boundary |
| **Choose when** | Defining or adjusting `--gray-*`, `--brand-*`, semantic mappings |
| **UDS** | Primitives live in OKLCH; semantics point at primitives |

```css
/* Primitive (example shape — not product hex) */
--brand-500: oklch(0.62 0.14 250);
/* Semantic */
--primary: var(--brand-500);
```

---

### 2. Huetone ⭐ theme exploration

| | |
|--|--|
| **What** | Interactive palette builder with contrast awareness |
| **Pros** | Fast light/dark theme drafts; designers and engineers share language |
| **Cons** | Still a draft tool — **export into tokens**, don’t link live product to Huetone |
| **Choose when** | New brand pack or multi-theme product shells |
| **Debt** | Low if hand-off is disciplined |

---

### 3. Leonardo ⭐ adaptive contrast ramps

| | |
|--|--|
| **What** | Adobe tool for contrast-based palette generation |
| **Pros** | Target contrast ratios; multi-theme adaptive colors; industry-proven |
| **Cons** | Learning curve; outputs need mapping into UDS three-layer model |
| **Choose when** | Building full gray + accent ramps that must pass AA across themes |
| **Pair with** | WebAIM for spot-checks on final semantic pairs |

---

### 4. WebAIM Contrast Checker ⭐ compliance gate

| | |
|--|--|
| **What** | Canonical text/background contrast calculator |
| **Pros** | Trusted, simple, WCAG-aligned; zero install |
| **Cons** | Pairwise only — doesn’t generate ramps |
| **Rule** | Every new semantic text/surface pair gets checked before merge |
| **UDS** | Status + on-status text pairs are non-negotiable |

---

### 5. Accessible Palette ⭐ safe multi-hue scales

| | |
|--|--|
| **Pros** | Builds scales that keep contrast relationships intact |
| **Cons** | Not a full design system; export still required |
| **Choose when** | Adding secondary accents without breaking AA |
| **Avoid** | Treating every hue as a “primary” |

---

### 6. Adobe Color

| | |
|--|--|
| **Pros** | Harmony rules, community trends, extract from image |
| **Cons** | Easy to ship “pretty” hex that fails product contrast |
| **Choose when** | Mood / brand workshop only |
| **UDS** | Convert winners → OKLCH primitives → semantics |

---

### 7. Coolors

| | |
|--|--|
| **Pros** | Speed; shareable links; stakeholder-friendly |
| **Cons** | Encourages 5-swatch thinking, not token layers |
| **Choose when** | Kickoff, marketing side-by-side options |
| **Never** | Paste Coolors hex into React components |

---

### 8. Chrome DevTools ⭐ runtime truth

| | |
|--|--|
| **What** | Color picker, computed styles, contrast badges, forced-colors experiments |
| **Pros** | Sees **resolved** CSS variables on real UI |
| **Cons** | Not for authoring full systems |
| **UDS** | Verify `.uds-*` / TW semantic classes resolve to expected tokens |

---

### 9. Tailwind palette generators

| Examples | UI Colors, Realtime Colors, Tailwind Ink, shade generators |
|----------|--------------------------------------------------------------|
| **Pros** | Familiar 50–950 steps; quick TW prototypes |
| **Cons** | Often HSL-based; steps ≠ UDS semantic model |
| **Choose when** | Mapping a brand into temporary TW demo |
| **UDS path** | Generate → convert key steps to OKLCH → write `@uds/tokens` → bridge via `@uds/tailwind` |

**Do not** maintain a second palette in `tailwind.config` beside UDS tokens.

---

### 10. Poline / RTCLS-style generative color

| | |
|--|--|
| **What** | Continuous color interpolation / generative palettes |
| **Pros** | Beautiful marketing gradients, data viz experiments |
| **Cons** | Unstable for product chrome; a11y not guaranteed |
| **Choose when** | Illustrations, generative art, non-critical viz |
| **UDS ban-adjacent** | Purple/pink chrome gradients as “premium” = anti-slop |

---

## Mapping tools → UDS token layers

| Token layer | Author with | Publish as |
|-------------|-------------|------------|
| **Primitive** | OKLCH pickers, Leonardo, Accessible Palette | `@uds/tokens` CSS vars |
| **Semantic** | Huetone + WebAIM on pairs | `--background`, `--primary`, `--danger`, … |
| **Component** | Rare; prefer semantic composition | Component CSS / CVA in `@uds/react` |
| **Theme packs** | Huetone / Leonardo dark+light | Override `--brand-*` only |

---

## Contrast & WCAG 2.2 AA (UDS baseline)

| Pair type | Minimum | Tool |
|-----------|---------|------|
| Body text | **4.5:1** | WebAIM |
| Large text (≥18pt / 14pt bold) | **3:1** | WebAIM |
| UI components / graphics | **3:1** | WebAIM + DevTools |
| Focus indicator | Visible non-color-only | Manual + a11y tools |
| Status | Color **+** icon **+** label | Design review |

**Note:** APCA is research-forward; UDS legal/compliance baseline remains **WCAG 2.2 AA** until product policy changes.

---

## Decision tree

```text
Authoring or changing UDS primitives / brand pack?
  → OKLCH picker + Leonardo or Accessible Palette
  → WebAIM every semantic text/surface pair
  → Write hand CSS in @uds/tokens (not hex in features)

Exploring brand mood with stakeholders?
  → Coolors or Adobe Color → shortlist hues
  → Rebuild shortlist in Huetone/Leonardo (OKLCH)
  → Discard raw hex boards as SSOT

Need adaptive ramps that hold contrast across themes?
  → Leonardo (primary) + Huetone (UX of scales)

Verifying live app?
  → Chrome DevTools + axe/WAVE (see top-a11y-tools)
  → Fix at token layer, not one-off component hex

Tailwind-only prototype?
  → TW palette gen OK for throwaway
  → Before merge: map to @uds/tokens + @uds/tailwind bridge

Generative / marketing gradient?
  → Poline-style OK for art
  → Never for status, form fills, or primary chrome

Tempted to recolor danger/success for brand?
  → No — brand via --brand-*; status stays fixed
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | OKLCH primitives + Leonardo/Huetone for ramps; WebAIM gates semantic pairs |
| **Domain** | UI / A11y |
| **Why** | Matches UDS token SSOT, perceptual ramps, WCAG 2.2 AA without hex debt |
| **Rejected** | Coolors hex in components — dual system + contrast failures |
| **Debt risk** | Low — exploration tools never ship as runtime dependency |
| **Source** | docs/research/top-color-tools-2026.md |
```

---

## Recommended workflows with UDS

| Job | Stack |
|-----|-------|
| **New brand theme pack** | Huetone mood → Leonardo ramps → OKLCH into tokens → WebAIM pairs → Storybook theme stories |
| **Fix failing contrast** | DevTools identify pair → WebAIM confirm → adjust **semantic** or primitive L step (not one-off hex) |
| **Marketing site accents** | Adobe Color / Coolors explore → only ship via CSS vars |
| **Data viz** | Fixed categorical set from tokens; generative only for non-critical art |
| **TW React app** | `@uds/css` + `@uds/tailwind`; no parallel `colors:` hex map |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Author ramps in **OKLCH** | Paste hex from Coolors into features |
| Gate pairs with **WebAIM** | Trust “looks fine on my monitor” |
| Override **brand** for themes | Recolor **status** for brand fashion |
| Use DevTools on real pages | Assume design-file contrast = CSS contrast |
| One semantic model | Second palette in Tailwind *and* tokens |
| Icon + label + color for status | Color-only error/success |
| Export tools → tokens once | Live-link product to a palette SaaS |

---

## Anti-slop color notes

| Pattern | Why banned / discouraged |
|---------|---------------------------|
| Purple/pink chrome gradients as “premium” | Training-data fingerprint |
| Random 5-swatch kits as product theme | No layers, no dark mode plan |
| Transparent form fills on canvas | Fails UDS form-fill rule (use card surface) |
| Gray text on gray that “passes” only on retina | Check AA numerically |
| Inter + purple + Coolors default | Compound slop fingerprint |

---

## References

- CSS Color Module Level 4 — OKLCH  
- [oklch.com](https://oklch.com) and related pickers  
- [Huetone](https://huetone.ardov.me) · [Leonardo Color](https://leonardocolor.io)  
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)  
- [Accessible Palette](https://accessiblepalette.com)  
- Adobe Color · Coolors · Chrome DevTools documentation  
- Tailwind palette generator ecosystem (UI Colors, Realtime Colors, etc.)  
- Poline / generative color libraries  
- UDS: `docs/design/token-rules.md`, `design-system.md`, `agents/BANNED-PATTERNS.md`  

**Last research pass:** 2026-07-17
