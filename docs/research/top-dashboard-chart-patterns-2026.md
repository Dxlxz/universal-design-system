# Top dashboard & chart patterns (2026 research)

**Purpose:** Choose the **right chart type and dashboard density** for product analytics — not the flashiest template.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI lock:** One chart engine ([`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md)); series colors from **`--chart-*`**; chrome from **`@uds/react`**; loading / empty / error on every chart card; status = **icon + label + color**.  
**Default density:** **Comfortable** product dashboards; compact for dense ops walls when the persona needs it.

**Companions:**

| Doc | Role |
|-----|------|
| [`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md) | Recharts / ECharts / visx pick |
| [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md) | Implementation how-to |
| [`top-dataviz-a11y-2026.md`](./top-dataviz-a11y-2026.md) | A11y for series & summaries |
| [`top-kpi-metric-ui-2026.md`](./top-kpi-metric-ui-2026.md) | KPI card + sparkline patterns |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Async trio |
| [`top-layout-responsive-2026.md`](./top-layout-responsive-2026.md) | Density / grid shells |
| [`top-bi-embedded-analytics-2026.md`](./top-bi-embedded-analytics-2026.md) | Product charts vs BI embeds |

Sources: Few / Cairo visualization principles, Material & Carbon analytics guidance, SaaS dashboard audits 2025–2026, WCAG non-text contrast, UDS anti-slop rules.

---

## Core problems (don’t mix them)

| Job | User question | Prefer |
|-----|---------------|--------|
| **Snapshot** | “How are we doing now?” | KPI + sparkline |
| **Trend** | “Is it going up or down?” | Line / area |
| **Compare categories** | “Which is bigger?” | Bar (horizontal if long labels) |
| **Part of whole** | “What share?” | Stacked bar or careful donut (≤4) |
| **Composition over time** | “How did the mix change?” | Stacked area / 100% stacked |
| **Correlation** | “Do X and Y move together?” | Scatter |
| **Intensity matrix** | “Where are hotspots?” | Heatmap |
| **Conversion stages** | “Where do we drop?” | Funnel |
| **Dual metric** | “Volume vs rate?” | Combo (bar + line) — sparingly |

**Hard rule:** Pick the chart for the **question**, not because the template had a pie slot.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One engine** | Dual theming debt |
| **Tokens for series** | `--chart-1…6`; status for meaning |
| **≤6 categorical series** without strong grouping | Legend overload |
| **Pie/donut caution** | Angle perception is weak |
| **No 3D** | Distortion + slop |
| **Trio mandatory** | Loading / empty / error on chart cards |
| **A11y path** | Table or prose summary for critical decisions |
| **Density intentional** | Not 12 equal tiles by default |
| **No dual kit** | No Tremor/Ant/MUI chart chrome beside UDS |
| **Motion** | Nonessential anim ≤ chrome tier; honor reduced motion |

---

## Chart type index (when each wins)

| # | Type | Wins when | Avoid when | UDS notes |
|---|------|-----------|------------|-----------|
| **1** | **Line** ⭐ | Continuous trend over time; multiple series comparison | Sparse categories; 1–2 points | Default for time series; `--chart-*` strokes |
| **2** | **Bar (vertical)** ⭐ | Category magnitude comparison | Many long labels | Primary compare chart |
| **3** | **Bar (horizontal)** ⭐ | Long category names; ranking lists | Very many categories without scroll plan | Prefer in narrow cards |
| **4** | **Area** | Volume under trend; single/few series emphasis | >3 overlapping areas (mud) | Soft fill from chart token; not neon gradient |
| **5** | **Stacked bar/area** | Part-to-whole **and** totals over categories/time | Precise comparison of middle segments | Prefer stacked bar over pie for many parts |
| **6** | **100% stacked** | Mix/share over time, not absolute total | Need absolute magnitude | Label % in tooltip + table |
| **7** | **Combo (bar + line)** | Different units (count + rate) | Two axes without clear labels | Dual axis only with unit callouts; risk of lie factor |
| **8** | **Scatter** | Correlation / clusters / outliers | Time order (use line) | Axis labels + unit; sample tooltips |
| **9** | **Heatmap** | Matrix intensity (hour×day, region×metric) | Continuous geographic without map plan | Sequential token scale — not rainbow |
| **10** | **Funnel** | Ordered stages with drop-off | Unordered categories | Stage labels always; % conversion |
| **11** | **Pie / donut** ⚠️ | ≤3–4 parts, “share of whole” story | Many slices, 3D, near-equal slices | Prefer bar; if used: labels + center total |
| **12** | **KPI + sparkline** ⭐ | Hero metric + micro-trend | Sparkline as only access to critical numbers | Card/Badge/Text — see KPI doc |

**Honorable:** Histogram (distribution), box plot (stats audiences), bullet chart (target vs actual), small multiples (many related series — often better than 12-line spaghetti), waterfall (bridge from A→B).

---

## Density & layout (UDS)

| Density | When | Chart implications |
|---------|------|--------------------|
| **Comfortable ⭐** | Default product analytics | KPI row (3–4) + 1–2 primary charts + table |
| **Compact** | Ops / NOC / power users | Smaller sparklines, denser grids, still 2/6/8 radius |
| **Spacious** | Exec summary / marketing metrics | Fewer cards; larger type; one hero chart |

| Layout pattern | Use |
|----------------|-----|
| **KPI strip → primary chart → detail table** ⭐ | Most product home analytics |
| **Filter bar sticky + progressive sections** | Multi-query dashboards |
| **Small multiples** | Compare segments without spaghetti |
| **Split: chart + linked table** | A11y + power users |
| **Full-bleed BI iframe** | ❌ Not default product UI — see BI research |

**Radius:** Chart **cards** use UDS `--radius-md` (6). No soft-SaaS 16px chart frames unless soft-saas persona import is explicit.

**Surfaces:** Chart sits on `bg-card` over page `background`. Form/filter fills use elevated card — not transparent wash.

---

## Decision tree — pick a chart type

```mermaid
flowchart TD
  Q[What is the primary question?] --> T{Time-based trend?}
  T -->|Yes| M{Emphasize volume under curve?}
  M -->|Yes, 1–2 series| Area[Area]
  M -->|No / multi-series compare| Line[Line ⭐]
  M -->|Part mix over time| StackT[Stacked area or 100% stacked]

  T -->|No| C{Compare categories?}
  C -->|Yes, magnitudes| L{Long labels?}
  L -->|Yes| HBar[Horizontal bar ⭐]
  L -->|No| VBar[Vertical bar ⭐]
  C -->|Part of whole, ≤4 parts| Donut[Donut with labels ⚠️]
  C -->|Part of whole, many parts| StackB[Stacked bar]
  C -->|Ordered stages| Funnel[Funnel]
  C -->|Two continuous vars| Scatter[Scatter]
  C -->|Matrix intensity| Heat[Heatmap]
  C -->|Hero number now| KPI[KPI + sparkline ⭐]

  Line --> Dual{Second metric different unit?}
  Dual -->|Yes, carefully| Combo[Combo bar+line]
  Dual -->|No| Done[Apply --chart-* · UDS card · trio · a11y]

  Area --> Done
  StackT --> Done
  HBar --> Done
  VBar --> Done
  Donut --> Done
  StackB --> Done
  Funnel --> Done
  Scatter --> Done
  Heat --> Done
  KPI --> Done
  Combo --> Done
```

---

## Empty / loading / error for charts

Every chart **card** is an async surface. Map to [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) and guide [`async-states-empty-error.md`](../guides/async-states-empty-error.md).

| State | Chart-card pattern ⭐ |
|-------|----------------------|
| **Loading** | Skeleton matching **card height** (header + plot rectangle); `aria-busy` region + polite “Loading chart” |
| **Empty (no data ever)** | `EmptyState` — why it matters + one CTA (connect source / create events) |
| **Empty (filtered)** | “No data for filters” + **Clear filters** (not first-run copy) |
| **Error** | `Alert` what/why/next + Retry; keep card chrome so layout doesn’t jump to blank |
| **Partial** | Section error; sibling KPIs stay usable |
| **Stale / refreshing** | Keep last good chart; subtle non-blocking refresh (no full wipe) |

**Skeleton tip:** Mimic title line + legend chips + plot block — not a full-page spinner.

**Copy tip:** Never “No data” alone for both zero-lifetime and filter-zero — wrong recovery path.

---

## Anti-slop (dashboard edition)

| Don’t | Do |
|-------|-----|
| 4 identical KPI cards + pie + random table from a template | Density + job-to-be-done first |
| 3D pie, exploded pie, pie-of-pies | Bar / stacked bar |
| Rainbow library palette | `--chart-1…6` |
| 12 overlapping lines | Small multiples or top-N + “Other” |
| Dual axis without units | Label axes; consider two charts |
| Sparklines as decoration only | Period + unit + delta badge |
| Emoji 🔥 trending | Status Badge + icon |
| Purple gradient dashboard chrome | Flat primary / card surfaces |
| Chart kit dashboard shell (Tremor) | `@uds/react` Card/Heading |
| Silent empty chart | EmptyState + next action |

---

## Pattern deep dives (short)

### Line / multi-line

- Max ~5–6 series visible; rest behind toggle or small multiples.  
- Markers optional; tooltips with full date + value + unit.  
- Gap handling: null vs zero is a product decision — document it.

### Bar

- Sort when ranking is the story.  
- Baseline at zero (truncated axes lie).  
- Grouped vs stacked: grouped for compare peers; stacked for composition.

### Area / stacked

- Opacity careful in dark mode (test contrast).  
- Stacked area struggles with middle-series compare — offer table.

### Combo

- Use when units differ (orders + conversion rate).  
- Color: categorical chart tokens + distinct stroke dash if needed.  
- Prefer two clear charts if dual-axis confuses stakeholders.

### Heatmap

- Sequential single-hue scale from tokens — **not** rainbow.  
- Provide value-on-hover and numeric table export for critical matrices.

### Funnel

- Absolute counts + % of previous / of first stage.  
- Don’t use funnel for unordered taxonomies.

### Pie / donut

- ≤4 slices; labels outside or legend with %; center = total for donut.  
- Prefer for **share storytelling**, not precision.

### KPI + sparkline

- See [`top-kpi-metric-ui-2026.md`](./top-kpi-metric-ui-2026.md).  
- Sparkline is **support**, not the sole critical path.

---

## UDS checklist (dashboard screen)

- [ ] Chart type matches the user question (decision tree)  
- [ ] One engine + `--chart-*` series  
- [ ] Comfortable/compact density chosen deliberately  
- [ ] KPI strip uses Card/Badge/Text — no emoji status  
- [ ] Loading skeleton / empty / error per chart card  
- [ ] Filters: filtered-empty vs first-run empty distinguished  
- [ ] Critical charts have table or export path  
- [ ] Light + dark verified  
- [ ] Reduced motion honored  
- [ ] No second dashboard kit (Tremor/Ant/MUI)  

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Line chart for 30-day active users; KPI+sparkline for MAU hero |
| **Domain** | UX / dataviz |
| **Why** | Time trend is the question; pie would hide trajectory |
| **Rejected** | Donut of “user segments” as hero — secondary bar below |
| **Debt risk** | Low — Recharts + tokens; table under chart for a11y |
| **Source** | docs/research/top-dashboard-chart-patterns-2026.md |
```

---

## References

- Few — *Information Dashboard Design* / *Show Me the Numbers* (principles)  
- Cairo — *The Functional Art* / *Truthful Art*  
- WCAG 2.2 — non-text contrast, use of color  
- UDS: [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md) · anti-slop gallery  

**Last research pass:** 2026-07-17
