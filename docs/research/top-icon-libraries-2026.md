# Top 10 icon libraries (2026 research)

**Purpose:** Choose **one** product icon system for UDS-consuming apps (and optional UDS defaults).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Related:** UDS 0.1 uses `icon?: ReactNode` slots — **no mandatory icon peer**; pick a set per product.  
**Companions:** [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) · [`agents/decisions/ui.md`](../../agents/decisions/ui.md)

Sources: shadcn/Tailwind ecosystem guides, Lucide vs Heroicons vs Phosphor 2026 comparisons, open-source icon roundups, accessibility/icon system practice.

---

## Rules before picking a set

| Rule | Why |
|------|-----|
| **One set per product** | Mixed stroke systems look broken |
| **SVG components, not icon fonts** | A11y, tree-shake, no FOIT |
| **Tree-shakeable imports** | Bundle size |
| **Accessible names** | Decorative → `aria-hidden`; meaningful → `aria-label` / text |
| **Status ≠ emoji** | UDS: icon + label + color |
| **Animated icons = allowlist** | Micro-feedback only; never safety status |

---

## Top 10

| # | Library | Count / style (approx.) | Best for | License (typical) | UDS stance |
|---|---------|-------------------------|----------|-------------------|------------|
| **1** | **[Lucide](https://lucide.dev)** | ~1.5–1.7k · 24px stroke | Default modern app + shadcn | ISC/MIT family | ⭐ **Recommended default** |
| **2** | **[Phosphor](https://phosphoricons.com)** | 7k+ · **6 weights** | Flexible weight system | MIT | ⭐ Alt default (more variety) |
| **3** | **[Heroicons](https://heroicons.com)** | ~300+ · outline + solid | Tailwind/HeroUI-adjacent | MIT | Good · smaller catalog |
| **4** | **[Tabler Icons](https://tabler.io/icons)** | 4k+ · consistent stroke | Dashboards, dense UI | MIT | Strong free set |
| **5** | **[Radix Icons](https://www.radix-ui.com/icons)** | Small curated | Radix/shadcn chrome | MIT | UI chrome only |
| **6** | **[Iconoir](https://iconoir.com)** | 1k+ · regular | Clean alternate stroke | MIT | Fine single-set choice |
| **7** | **[Material Symbols / MUI Icons](https://fonts.google.com/icons)** | Huge · multi-axis | Material apps | Apache | Only if brand = Material |
| **8** | **[Font Awesome](https://fontawesome.com)** | Free + Pro massive | Brand/logo coverage, Pro | Free + **Pro paid** | OK free subset; watch Pro debt |
| **9** | **[React Icons](https://react-icons.github.io/react-icons)** | Aggregator of many sets | Quick multi-set access | Per-set licenses | ⚠️ High **style debt** if mixed |
| **10** | **Animated** ([Lordicon](https://lordicon.com), **@animateicons**, Lottie) | Motion icons | Micro-interaction only | Varies | Optional; **not** status truth |

**Honorable:** Feather (legacy; prefer Lucide fork), Bootstrap Icons, Remix Icon, Hugeicons, Streamline / Untitled UI (premium).

---

## Comparison matrix

| Library | Consistency | Catalog size | Weights/styles | TW/shadcn fit | Tree-shake | Feel |
|---------|-------------|--------------|----------------|--------------|------------|------|
| **Lucide** | Excellent | Large | Stroke (adjustable) | **Best** (shadcn default) | Excellent | Clean modern line |
| **Phosphor** | Excellent | **Huge** | **6 weights** | Excellent | Excellent | Flexible density |
| **Heroicons** | Excellent | Small | Outline + solid | Excellent | Excellent | Tailwind-native |
| **Tabler** | Excellent | Very large | Stroke | Excellent | Excellent | Dashboard/tool |
| **Radix Icons** | Excellent | Small | Stroke | Perfect with Radix | Excellent | Minimal chrome |
| **Iconoir** | High | Medium | Stroke | Good | Good | Friendly regular |
| **Material** | High | Huge | Fill/outline/weight | Poor with UDS brand | Good if components | Google Material |
| **Font Awesome** | Med–High | Huge (Pro) | Many styles | OK | Careful imports | Classic SaaS |
| **React Icons** | **Low if mixed** | Massive | Many families | OK | Good if import path correct | Inconsistent risk |
| **Animated** | N/A | Specialty | Motion | Manual | Manual | Delight / risk of noise |

---

## Deep dives

### 1. Lucide ⭐

| | |
|--|--|
| **What** | Community fork of Feather; React/Vue/Svelte packages |
| **Pros** | Consistent 24 grid; shadcn default; strokeWidth control; active |
| **Cons** | Fewer “filled” marketing icons than Phosphor weights |
| **Debt** | **Low** |
| **Choose when** | React + Tailwind + UDS / shadcn-style apps |
| **Avoid when** | You need 6 optical weights out of the box |

```tsx
import { Check, AlertCircle } from "lucide-react";
<Check className="size-4" aria-hidden />
```

---

### 2. Phosphor

| | |
|--|--|
| **What** | Large set with thin → fill weights |
| **Pros** | Weight system matches design-system maturity; huge coverage |
| **Cons** | Bigger choice surface (pick weight rules) |
| **Debt** | Low if **one weight** documented for product chrome |
| **Choose when** | Need regular + bold + fill for selected states |
| **UDS tip** | Lock: outline for default, fill for selected/active |

---

### 3. Heroicons

| | |
|--|--|
| **What** | Tailwind Labs set (outline + solid) |
| **Pros** | Pairs with TW mental model; high craft |
| **Cons** | Smaller catalog → more custom SVGs later |
| **Debt** | Low |
| **Choose when** | Small surface area apps, Tailwind UI heritage |

---

### 4. Tabler Icons

| | |
|--|--|
| **Pros** | Very large free set; dashboard-oriented metaphors |
| **Cons** | Slightly different optical style than Lucide |
| **Choose when** | Admin tools need many domain icons without Pro fees |

---

### 5. Radix Icons

| | |
|--|--|
| **Pros** | Tiny, consistent with Radix chrome |
| **Cons** | Not a full product metaphor set |
| **Choose when** | Chevrons, check, cross inside primitives only |
| **UDS** | Fine for internal chrome; pair with Lucide for product |

---

### 6. Iconoir

| | |
|--|--|
| **Pros** | Distinct clean regular stroke |
| **Cons** | Less “default ecosystem” than Lucide |
| **Choose when** | Want differentiation from Lucide/shadcn look |

---

### 7. Material Symbols / MUI Icons

| | |
|--|--|
| **Pros** | Enormous coverage; variable font options |
| **Cons** | Material personality; fights authority-modern custom brand |
| **Debt** | **Med–High** with UDS look |
| **Choose when** | App is Material / Android-aligned |

---

### 8. Font Awesome

| | |
|--|--|
| **Pros** | Brand logos; Pro depth; enterprise familiarity |
| **Cons** | Free set limited; Pro cost; easy to mix styles |
| **Debt** | Med (license + style sprawl) |
| **Choose when** | Need brand marks + product icons under one vendor |

---

### 9. React Icons (aggregator)

| | |
|--|--|
| **Pros** | One import pattern for many packs |
| **Cons** | Teams mix Feather + FA + MD → **incoherent UI** |
| **Debt** | **High** without strict allowlist |
| **Choose when** | Prototype only *or* enforce **one** sub-pack (e.g. only `react-icons/lu`) |

---

### 10. Animated icon systems

| Option | Pros | Cons | UDS rule |
|--------|------|------|----------|
| **Lordicon** / Lottie | Rich motion | Weight, license, distraction | Marketing / empty-state only |
| **@animateicons** (NDOS used) | Product micro-motion | Extra dependency | Allowlist: check, bell, loader |
| CSS/`motion` on static SVG | Light | Limited | Prefer for simple spin/fade |

**Hard rule:** Never use animation to communicate **blocking/safety** status — instant + static icon + label.

---

## Decision tree

```text
Using UDS + React + Tailwind?
  → Lucide (default)  OR  Phosphor if you need multi-weight

Need 6 optical weights / selected=fill?
  → Phosphor (document weight matrix)

Small app, Tailwind heritage?
  → Heroicons

Many admin metaphors free?
  → Tabler

Material brand?
  → Material Symbols alone (not mixed with Lucide)

Need logos + Pro?
  → Font Awesome Pro (accept license)

Tempted by React Icons everything?
  → Allowlist ONE family only, or don't use

Animated delight?
  → Optional micro-set; never status truth
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Lucide React as sole product icon set |
| **Domain** | UI |
| **Why** | Consistent stroke, shadcn/UDS ecosystem, tree-shake, low debt |
| **Rejected** | React Icons multi-pack — style inconsistency debt |
| **Debt risk** | Low |
| **Source** | docs/research/top-icon-libraries-2026.md |
```

---

## UDS implementation guidance

| Topic | Rule |
|-------|------|
| **0.1 core** | No forced peer — `icon?: ReactNode` on Badge/Alert/EmptyState |
| **Product apps** | Pick **one** of Lucide / Phosphor / Heroicons / Tabler |
| **Optional package** | Future `@uds/icons` could re-export Lucide + status wrappers |
| **Size** | Default `size-4` (16px) in controls; `size-5` in empty states |
| **Color** | `currentColor` / `text-muted-foreground` / status tokens |
| **A11y** | Decorative `aria-hidden`; action icons need accessible name |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One library + documented stroke/weight | Mix Lucide + Material + FA in one screen |
| Import named icons (`import { X } from "lucide-react"`) | Full icon font CSS |
| Pair status icon with label | Color-only or emoji status |
| Match optical size to control height | 12px clickable icons without hit padding |

---

## References

- Lucide · Heroicons · Phosphor · Tabler · Radix Icons · Iconoir official sites  
- shadcn ecosystem icon comparisons (Lucide default)  
- PkgPulse / community: Lucide vs Heroicons vs Phosphor 2026  
- OpenReplay / Hugeicons open-source icon roundups 2026  

**Last research pass:** 2026-07-17
