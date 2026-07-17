# Top data visualization accessibility (2026 research)

**Purpose:** Make product charts **usable without color alone**, without mouse-only exploration, and without locking critical decisions in inaccessible canvas.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Critical data → **table and/or prose summary**; series from **`--chart-*`** with **labels + non-color cues**; status = **icon + label + color**; honor **`prefers-reduced-motion`**; semantic tokens for axes/tooltips.  
**Default stack:** Recharts (SVG) + UDS Card chrome + accessible data table for decision-critical charts.

**Companions:**

| Doc | Role |
|-----|------|
| [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md) | Implementation |
| [`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md) | Engine pick |
| [`top-dashboard-chart-patterns-2026.md`](./top-dashboard-chart-patterns-2026.md) | Chart types |
| [`top-kpi-metric-ui-2026.md`](./top-kpi-metric-ui-2026.md) | Metric a11y |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | axe, SR testing |
| [`docs/guides/a11y-verify.md`](../guides/a11y-verify.md) | PR verify path |
| [`docs/design/wcag-checklist.md`](../design/wcag-checklist.md) | WCAG 2.2 AA map |
| [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) | A11y decisions |

Sources: WCAG 2.2 (1.4.1 Use of Color, 1.4.11 Non-text Contrast, 2.3.3 Animation from Interactions), WAI charts & complex images guidance, APG patterns, Chartability principles, inclusive dataviz practice 2025–2026.

---

## Core problems

| Barrier | What fails | Prefer |
|---------|------------|--------|
| **Color-only series** | CVD / monochrome / print | Labels, patterns, shapes, order |
| **Canvas-only meaning** | SR / partial keyboard | SVG + text alternative |
| **Tooltip-only values** | No hover / touch / SR | Table, aria, always-visible key numbers |
| **Motion as meaning** | Vestibular / reduced-motion | Static encoding; optional motion |
| **Low-contrast series** | Low vision | Token chart palette verified in light/dark |
| **Chart as the only export** | Cognitive / legal / audit | Download CSV / visible table |

**Hard rule:** If a number **drives a decision or compliance**, it must be available **outside** the plot geometry.

---

## Hard rules (UDS)

| Rule | Why |
|------|-----|
| **Never color alone** | WCAG 1.4.1; status + series |
| **Table / summary for critical** | SR + cognitive + export |
| **Named regions** | Chart card has accessible name |
| **Keyboard path** | Focusable controls for filters; document plot limits |
| **Contrast on series** | Against card background in both modes |
| **Reduced motion** | Disable ornamental chart anim |
| **One engine** | Dual a11y models = debt |
| **Semantic tokens** | Axes/tooltips/focus rings from UDS |

---

## Ranked techniques ⭐

| # | Technique | When | UDS stance |
|---|-----------|------|------------|
| **1** | **Data table (or export) for critical charts** | Revenue, SLA, compliance, billing | ⭐ **Required** for decision-critical |
| **2** | **Visible title + prose summary** | Every chart card | ⭐ Default; SR-friendly headline |
| **3** | **Legend with text labels (not swatches only)** | Multi-series | ⭐ Always |
| **4** | **Non-color encodings** (dash, pattern, shape, position) | ≥2 series or CVD risk | ⭐ Strong default |
| **5** | **Tokenized series + dark/light check** | All product charts | ⭐ `--chart-1…6` |
| **6** | **Direct labels / end labels** | Few series | ⭐ Prefer over legend hunt |
| **7** | **`aria` / accessible name on figure** | SVG charts | ⭐ `figure` + `figcaption` or labelled region |
| **8** | **Keyboard for filters / range / series toggle** | Interactive dashboards | ⭐ Product controls are UDS |
| **9** | **Reduced-motion: static first paint** | Animated libs | ⭐ Honor preference |
| **10** | **Screen-reader summary string** | Complex multi-series | ⭐ Short “what changed” |
| **11** | **Pattern fills / hatch (SVG)** | Print / CVD dense bars | Strong when color distance weak |
| **12** | **Focusable data points (advanced)** | Highly interactive explorers | Optional; don’t fake full grid a11y |
| **13** | **Sonification / multimodal** | Specialized products | Research / niche — not default SaaS |
| **14** | **Canvas hit-regions only** | ECharts canvas | ⚠️ Pair with **external** table — don’t rely on canvas SR |

**Honorable:** High-contrast theme boost, force-pattern mode for CVD users, “describe this chart” expand panel, sticky axis labels, safe animation (opacity only, short).

---

## Color is not the only signal

| Encoding | Use for | Notes |
|----------|---------|-------|
| **Position / length** | Primary (bar, line Y) | Strongest channel |
| **Text labels** | Series names, values | Always for critical |
| **Stroke dash / width** | Line series | Recharts `strokeDasharray` |
| **Point shape** | Scatter / multi-line markers | Circle / square / triangle |
| **Hatch / pattern** | Bars when color weak | SVG patterns |
| **Order / small multiples** | Many series | Better than 12 hues |
| **Icon + label + color** | Status / delta | UDS status rule |

**Status deltas on KPIs:** Never green/red alone — use `Badge` + icon + “+12% vs prior period”.

---

## Patterns / textures

| Approach | When | Debt |
|----------|------|------|
| **Stroke dash diversity** ⭐ | Multi-line | Low |
| **Marker shapes** ⭐ | Sparse points | Low |
| **SVG pattern fills** | Bar/area print/CVD | Med (maintain patterns) |
| **Opacity-only series** | ❌ Sole encoding | High — fails many users |
| **Rainbow heatmap** | ❌ Default sequential | High — prefer single-hue sequential from tokens |

UDS chart tokens already separate **hues** for categorical work; still add **shape/dash** when series count ≥ 3 or when legal/safety context is high.

---

## Data tables & summaries

### Table ⭐

```tsx
// Beside or under chart — real <table>, not screenshot alt-only
<table>
  <caption className="sr-only">Monthly revenue by channel</caption>
  <thead>…</thead>
  <tbody>…</tbody>
</table>
```

| Pattern | When |
|---------|------|
| **Visible table** | Critical / audit / support workflows |
| **“View data” disclosure** | Dense dashboards — still in DOM when open |
| **CSV export** | Analyst power users — not a substitute for on-page critical numbers |
| **KPI numbers in text** | Hero metrics always as text, not only sparkline |

### Prose / SR summary ⭐

```tsx
<p className="sr-only">
  Revenue rose 12 percent versus the previous 30 days.
  Web was the largest channel at 48 percent.
</p>
```

Or visible one-liner under the title for everyone (cognitive win).

---

## ARIA & structure

| Element | Recommendation |
|---------|----------------|
| **Card** | Accessible name from `CardTitle` / heading |
| **Figure** | `<figure aria-labelledby="…">` + caption |
| **Plot SVG** | Decorative if table present: `aria-hidden` on pure decoration **or** labelled if table absent |
| **Loading** | `aria-busy="true"` + live polite “Loading chart” |
| **Error** | `Alert` with role/status per UDS Alert |
| **Legend** | List of series names; interactive toggles are real buttons |
| **Tooltip** | Supplement, not sole value source; keep pointer/focus content consistent |

**Avoid:** Dumping entire series into `aria-label` on one node (noise). Prefer summary + table.

---

## Keyboard

| Control | Expectation |
|---------|-------------|
| **Date range / filters** | Full keyboard via UDS inputs/selects |
| **Series toggle** | Focusable buttons; state announced |
| **Brush / zoom** | Provide alternate: preset ranges (7d/30d/90d) as buttons |
| **Tooltip-only hover** | ❌ Insufficient — values in table or focusable points |
| **Dialog drill-down** | Focus trap via UDS Dialog |

Canvas engines (ECharts) rarely match native keyboard data exploration — **compensate with filters + table**.

---

## Reduced motion

| Motion | UDS stance |
|--------|------------|
| Entrance grow / draw-on | Disable when `prefers-reduced-motion: reduce` |
| Tooltip fade ≤ chrome (≤150ms) | OK if subtle; still honor reduce → instant |
| Continuous pulse “live” | Prefer static “Live” badge + timestamp |
| Skeleton shimmer | Static or none under reduced motion |

```ts
const reduceMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Recharts: isAnimationActive={!reduceMotion}
```

---

## Screen reader summaries (recipes)

| Chart | Summary content |
|-------|-----------------|
| **KPI** | Current value, unit, delta, comparison period |
| **Line** | Start, end, min/max, direction of change |
| **Bar** | Ranked top categories + values |
| **Stacked** | Total + largest segment share |
| **Funnel** | First→last conversion % and biggest drop stage |
| **Heatmap** | Peak cell coordinates + value |

Generate from data on the client — don’t hardcode marketing fluff.

---

## Contrast on series

| Check | How |
|-------|-----|
| Series vs `bg-card` | Visual QA light + dark |
| Adjacent series | Prefer position/dash when hues are close |
| Grid lines | `--border` / muted — visible but quieter than data |
| Tooltip text | `text-card-foreground` on `bg-card` |
| Non-text UI (focus) | UDS focus ring tokens |

UDS dark palette **brightens** chart tokens (`blue-600` etc.) for contrast — still **verify** on brand packs that rebind surfaces.

**Status colors** stay semantic (`--status-*`); do not repaint success/danger for brand fashion.

---

## Library-specific notes

| Library | A11y posture | UDS tip |
|---------|--------------|---------|
| **Recharts** ⭐ | SVG; improving a11y layers | Default; table sibling; `isAnimationActive` gate |
| **visx** | Full control | Best for owned patterns/shapes |
| **ECharts** | Canvas-heavy | External table mandatory for critical; theme colors from tokens |
| **Chart.js** | Canvas | Same as ECharts — text alternative required |
| **Nivo** | Mixed | Theme carefully; still provide table |

---

## Testing checklist

- [ ] Keyboard: reach filters, toggles, export, retry  
- [ ] SR: title, summary, table caption, alert on error  
- [ ] Zoom 200%: chart card reflows; no clipped critical text  
- [ ] Forced colors / high contrast spot-check if product requires  
- [ ] CVD simulation (or peer review) — series still distinguishable  
- [ ] Light + dark contrast on series vs card  
- [ ] `prefers-reduced-motion`: no long entrance anim  
- [ ] axe on page (won’t catch all viz — manual required)  
- [ ] Critical path usable **with images/CSS “chart” ignored** (table/summary remains)

Tools: [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) · verify guide [`a11y-verify.md`](../guides/a11y-verify.md).

---

## Anti-patterns

| Don’t | Do |
|-------|-----|
| Color-only legend | Labels + dash/shape |
| Tooltip as only value | Table / visible numbers |
| `alt="chart"` on PNG export as sole a11y | Structured table |
| Autoplay animated transitions | Reduced-motion safe |
| 12 near hues | Top-N + Other, small multiples |
| Emoji status in legend | UDS Badge + icon |
| Skip empty/error a11y | Alert + busy regions |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Visible summary + optional “View data” table for revenue chart |
| **Domain** | A11y |
| **Why** | Revenue is decision-critical; canvas/SVG alone fails SR and CVD |
| **Rejected** | Tooltip-only values — fails keyboard and SR |
| **Debt risk** | Low — table reuses query data |
| **Source** | docs/research/top-dataviz-a11y-2026.md |
```

---

## References

- WCAG 2.2 — 1.4.1, 1.4.11, 2.1.x, 2.3.3  
- WAI — complex images / graphics guidance  
- Chartability (Fizz Studio / community) principles  
- APG — disclosure, table, alert patterns  
- UDS how-to: [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md)

**Last research pass:** 2026-07-17
