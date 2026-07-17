# Top 10 chart libraries (2026 research)

**Purpose:** Pick a charting stack for UDS-powered apps without dual design systems or canvas debt you don’t need.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Related:** UDS already defines **`--chart-1…6`** categorical colors in tokens — wire charts to those, not library defaults.  
**Default:** **Recharts** + `--chart-*` · **ECharts** for huge/realtime · **visx** when charts are a brand-owned layer.

**Companions:**

| Doc | Role |
|-----|------|
| [`top-dashboard-chart-patterns-2026.md`](./top-dashboard-chart-patterns-2026.md) | Chart **types** & dashboard patterns (line/bar/KPI…) |
| [`top-dataviz-a11y-2026.md`](./top-dataviz-a11y-2026.md) | Dataviz accessibility techniques |
| [`top-kpi-metric-ui-2026.md`](./top-kpi-metric-ui-2026.md) | Metric cards, sparklines, deltas |
| [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md) | **How-to** — Recharts + UDS tokens end-to-end |
| [`top-bi-embedded-analytics-2026.md`](./top-bi-embedded-analytics-2026.md) | When *not* to embed Metabase/Looker chrome |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Async trio around chart cards |
| [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) · [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) | Broader FE stack |

Sources: LogRocket “Best React chart libraries 2026”, Querio / PkgPulse comparisons, Apache ECharts & Recharts docs, community finance chart usage, WCAG 2.2 non-text contrast & multimodal guidance.

---

## Rules (charts + design system)

| Rule | Detail |
|------|--------|
| **One chart engine** | Don’t ship Recharts + ECharts + Chart.js in one app |
| **Tokens own color** | Series → `--chart-*` / semantic; not library rainbow |
| **Dark mode** | Re-theme via tokens; test both modes |
| **A11y** | Table or text summary for critical data; keyboard focus; don’t rely on color alone — see [`top-dataviz-a11y-2026.md`](./top-dataviz-a11y-2026.md) |
| **Performance** | SVG OK for small/medium; Canvas for 10k–100k+ points |
| **SSR** | Prefer SVG libs if Next RSC/HTML snapshot matters |
| **No second UI kit** | Avoid Ant Design Charts / MUI X Charts / unthemed Tremor **if** the rest of the app is UDS (visual dual system) |
| **Card chrome = UDS** | Titles, empty/error, filters live in `@uds/react` — not chart-kit shells |

---

## Top 10

| # | Library | Render | Abstraction | Best for | UDS stance |
|---|---------|--------|-------------|----------|------------|
| **1** | **[Recharts](https://recharts.org)** | SVG | High (React components) | Most React dashboards | ⭐ **Default** |
| **2** | **[Apache ECharts](https://echarts.apache.org)** (+ `echarts-for-react`) | Canvas/SVG | Config object | Large data, rich interactions | ⭐ Perf / analytics |
| **3** | **[visx](https://airbnb.io/visx)** (Airbnb) | SVG | Low (primitives) | Custom viz, design-system ownership | ⭐ Custom / brand-critical |
| **4** | **[Nivo](https://nivo.rocks)** | SVG/Canvas/HTML | High | Polished dashboards, many chart types | Good alt |
| **5** | **[react-chartjs-2](https://react-chartjs-2.js.org)** / Chart.js | Canvas | Medium | Simple charts, multi-framework | Good lightweight |
| **6** | **[D3.js](https://d3js.org)** | Any | Lowest | Novel / research viz | Specialists only |
| **7** | **[Victory](https://commerce.nearform.com/open-source/victory)** | SVG | High | Web + React Native same API | Mobile+web |
| **8** | **[Observable Plot](https://observablehq.com/plot/)** | SVG | Medium-high | Grammar of graphics, concise | Exploratory / docs |
| **9** | **[TradingView Lightweight Charts](https://www.tradingview.com/lightweight-charts/)** | Canvas | Domain | Finance candles / time series | Domain only |
| **10** | **Tremor** (Recharts-based blocks) | SVG | Highest | Fast Tailwind dashboards | ⚠️ Skin debt if not restyled |

**Honorable / careful:** Highcharts & FusionCharts (**commercial**), Ant Design Charts / MUI X Charts (**kit-locked look**), ApexCharts (popular, heavier aesthetic).

---

## Comparison matrix

| Library | DX in React | Bundle discipline | Large data | Theme w/ CSS vars | SSR | Feel |
|---------|-------------|-------------------|------------|-------------------|-----|------|
| **Recharts** | Excellent JSX | Med | Weak–OK | Good (manual) | Good (SVG) | Composable SaaS |
| **ECharts** | Config / wrapper | Heavier | **Excellent** | Manual | Harder | Analytics power |
| **visx** | Compose primitives | **Best** (import only what you use) | Dev-dependent | **Best** for DS | Good | Your brand |
| **Nivo** | Declarative | Med | Varies by engine | Theming API | Strong | Polished animated |
| **Chart.js** | Wrapper simple | Good | Better than pure SVG | Manual | Canvas limits | Classic canvas |
| **D3** | DIY React glue | You choose | Excellent if careful | DIY | DIY | Unlimited |
| **Victory** | Component API | Med | Moderate | Manual | OK | Cross-platform |
| **Observable Plot** | Concise marks | Good | Moderate | Manual | OK | Analytical clean |
| **TV Lightweight** | Focused API | Lean for finance | Time-series strong | Limited | Canvas | Trading terminal |
| **Tremor** | Blocks/dashboard | Ships Recharts+UI | Moderate | Tailwind | OK | Tremor look (slop risk) |

---

## When to pick Recharts vs ECharts vs visx

```mermaid
flowchart TD
  A[Need a chart in a UDS product?] --> B{What is the primary job?}
  B -->|Product KPIs / SaaS dashboard<br/>line · bar · area · pie| C[Recharts ⭐]
  B -->|Huge series / realtime / geo<br/>10k–100k+ points| D[Apache ECharts ⭐]
  B -->|Charts are brand differentiator<br/>owned DS primitives| E[visx ⭐]
  B -->|Finance candles / price series| F[TradingView Lightweight]
  B -->|RN + web same API| G[Victory]
  B -->|Simple multi-framework widget| H[Chart.js / react-chartjs-2]

  C --> C1{Already shipping ECharts or visx?}
  C1 -->|No| C2[Adopt Recharts only<br/>map stroke/fill to --chart-*]
  C1 -->|Yes| C3[Keep ONE engine — do not dual]

  D --> D1[Theme option.color with CSS vars<br/>lazy-load echarts chunk]
  E --> E1[Build thin UDS chart wrappers<br/>never expose raw primitives in features]

  C2 --> Z[Wire tokens · UDS Card chrome · a11y table/summary]
  D1 --> Z
  E1 --> Z
  F --> Z
  G --> Z
  H --> Z

  Z --> Y{Tempted by Tremor / Ant Charts / MUI X?}
  Y -->|Yes| N[❌ Dual kit risk<br/>Recharts + UDS chrome instead]
  Y -->|No| OK[Ship · verify light/dark · reduced motion]
```

**Rule of thumb:**

| Signal | Pick |
|--------|------|
| Most product screens, JSX ergonomics, shadcn-like stack | **Recharts** |
| Profiling shows SVG choke / ops analytics wall | **ECharts** |
| Multi-year owned chart system as product craft | **visx** |
| “I like Tremor’s blocks” | **Recharts + `@uds/react` Card** — not Tremor skin |

---

## Deep dives

### 1. Recharts ⭐ default

| | |
|--|--|
| **Pros** | Idiomatic React; composable `<LineChart>`, `<Bar>`, etc.; huge adoption; shadcn ecosystem fit; v3 a11y layer improvements (LogRocket 2026) |
| **Cons** | SVG struggles with huge series; deep customization can fight structure |
| **Debt** | **Low** for standard dashboards |
| **Choose when** | KPI cards, line/bar/area/pie for product analytics |
| **Avoid when** | Streaming 100k points / 3D / heavy geo |

**UDS:** Map `stroke`/`fill` to `var(--chart-1)` … `var(--chart-6)`. Full recipe: [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md).

---

### 2. Apache ECharts ⭐ performance / power

| | |
|--|--|
| **Pros** | Canvas mode; enormous chart types; real-time; maps; industry analytics standard |
| **Cons** | Imperative option objects; less “React-y”; theming vs UDS needs a bridge |
| **Debt** | Med (wrapper + option sprawl) |
| **Choose when** | Ops analytics, big data, drill-down, China/enterprise dashboards |
| **Avoid when** | Simple 3-series line chart (overkill) |

---

### 3. visx ⭐ design-system control

| | |
|--|--|
| **Pros** | Low-level D3-scale/shape primitives as React; tree-shake; full visual ownership |
| **Cons** | More engineering time; not “drop in a bar chart” |
| **Debt** | Low long-term for a **owned** DS chart layer |
| **Choose when** | UDS wants first-class branded charts as product differentiator |
| **Avoid when** | Need charts tomorrow with no viz engineer |

---

### 4. Nivo

| | |
|--|--|
| **Pros** | Beautiful defaults; many chart types; SSR; canvas option |
| **Cons** | Opinionated motion/look; theming to UDS takes work |
| **Debt** | Low–Med |
| **Choose when** | Want “pretty” dashboards fast without ECharts complexity |

---

### 5. Chart.js + react-chartjs-2

| | |
|--|--|
| **Pros** | Lightweight mental model; canvas performance; multi-framework skill transfer |
| **Cons** | Less compositional React; canvas a11y/SSR limits |
| **Debt** | Low |
| **Choose when** | Simple charts, mixed stack teams, embed widgets |

---

### 6. D3.js

| | |
|--|--|
| **Pros** | Unlimited expression; industry standard for custom viz |
| **Cons** | Steep curve; easy to fight React lifecycle |
| **Debt** | **High** if overused for basic charts |
| **Choose when** | Novel visualizations visx doesn’t cover cleanly |
| **Prefer** | visx/D3 modules over raw D3 DOM for React apps |

---

### 7. Victory

| | |
|--|--|
| **Pros** | Shared API web + React Native |
| **Cons** | Web-only teams often prefer Recharts/Nivo |
| **Choose when** | Product ships RN + web charts |

---

### 8. Observable Plot

| | |
|--|--|
| **Pros** | From D3 authors; concise grammar; great for analytical clarity |
| **Cons** | Less “app component” ecosystem than Recharts |
| **Choose when** | Data docs, notebooks, internal analytical UI |

---

### 9. TradingView Lightweight Charts

| | |
|--|--|
| **Pros** | Best-in-class financial time series / candles |
| **Cons** | Domain-specific; not general dashboards |
| **Choose when** | Trading, markets, high-frequency price series |
| **Avoid when** | Generic product KPIs |

---

### 10. Tremor (and similar dashboard kits)

| | |
|--|--|
| **Pros** | Fast Tailwind dashboard blocks (often on Recharts) |
| **Cons** | Ships UI opinions → can fight UDS / become AI-slop dashboards |
| **Debt** | **Med–High** if used as a second design system |
| **Choose when** | Prototype only *or* restyle fully to UDS tokens |
| **Prefer** | Recharts directly + UDS Card/Heading chrome |

---

## SVG vs Canvas (quick)

| | SVG (Recharts, Victory, much of Nivo/visx) | Canvas (Chart.js, ECharts canvas, TV) |
|--|--------------------------------------------|----------------------------------------|
| **Best** | Interactivity, CSS, a11y hooks, SSR | Thousands–millions of points |
| **Worst** | DOM explosion at huge N | Text selection, simple CSS theming |
| **UDS tip** | Default here | Switch when profiling says so |

---

## UDS token mapping (example)

Canonical palette lives in `@uds/tokens` (`packages/tokens/src/tokens.css`) and is re-exported by `@uds/css`. Tailwind bridge exposes `chart-1…6` via `@uds/tailwind`.

| Token | Light (default) | Dark (`.dark`) | Role |
|-------|-----------------|----------------|------|
| `--chart-1` | `var(--blue-700)` | `var(--blue-600)` | Primary series |
| `--chart-2` | `var(--teal-700)` | `var(--teal-600)` | Second series |
| `--chart-3` | `var(--purple-700)` | `var(--purple-600)` | Third — **data only**, not chrome |
| `--chart-4` | `var(--pink-700)` | `var(--pink-700)` | Fourth categorical |
| `--chart-5` | `var(--amber-700)` | `var(--amber-700)` | Fifth |
| `--chart-6` | `var(--green-700)` | `var(--green-600)` | Sixth |

**Semantic vs categorical:**

| Need | Use |
|------|-----|
| “Revenue vs cost” as categories | `--chart-1`, `--chart-2`… |
| Success / danger trend meaning | `--status-success` / `--status-danger` (+ **icon + label**) |
| Grid / axis / muted labels | `--border`, `--muted-foreground`, `--card` |
| Tooltip surface | `bg-card`, `border-border`, `text-card-foreground` |

**Recharts (resolve CSS vars to paint — SVG often needs computed colors):**

```ts
function chartColor(n: 1 | 2 | 3 | 4 | 5 | 6): string {
  if (typeof window === "undefined") return `var(--chart-${n})`;
  return getComputedStyle(document.documentElement)
    .getPropertyValue(`--chart-${n}`)
    .trim();
}

// <Line stroke={chartColor(1)} />
// <Bar fill={chartColor(2)} />
// <Area fill={chartColor(3)} stroke={chartColor(3)} />
```

**ECharts theme snippet:**

```ts
const css = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const option = {
  color: [1, 2, 3, 4, 5, 6].map((n) => css(`--chart-${n}`)),
  textStyle: { color: css("--foreground") },
  // backgroundColor: "transparent" — let UDS Card own surface
};
```

**Do not** hardcode `#8884d8` (Recharts demo purple) or Chart.js default rainbow in product UI.

Full how-to (tooltips, dark mode, empty states): [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md).

---

## Anti-slop for charts

Charts are a **prime AI-slop surface**. Pair with [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md) and [`ai-slop-anti-patterns-2026.md`](./ai-slop-anti-patterns-2026.md).

| Slop tell | Why it’s debt | UDS fix |
|-----------|---------------|---------|
| **Library rainbow defaults** | Unrelated hues every series; breaks brand + dark mode | Map all series to `--chart-1…6` |
| **3D pie / exploded pie spam** | Distorts area perception; carnival aesthetic | Flat donut **sparingly** or prefer bar |
| **Pie for >5 slices / tiny shares** | Unreadable angles | Bar / stacked bar / table |
| **Purple mesh chrome around charts** | Confuses data purple with marketing chrome | Flat `bg-card`; purple only as **series** |
| **Dual chart engines** | Two theming systems forever | One engine per product |
| **Tremor / Ant / MUI chart skins** | Second UI kit | Recharts + UDS Card/Badge/Text |
| **Animation on every mount** | Noise; fails reduced-motion | Disable or short chrome-tier; honor `prefers-reduced-motion` |
| **Color-only legend** | Fails CVD / print | Label + shape/pattern + table for critical |
| **Dashboard = 4 KPI stubs + chart stub** | Template density, no job-to-be-done | Real empty/loading/error; density decision |
| **Emoji 📈 as “up” status** | Banned status pattern | Delta `Badge` + icon + label + color |
| **Missing empty / error** | Blank white = broken | Chart card trio — see async patterns |
| **Giant gradients on area fills** | Fashion over signal | Soft token-tinted fill or solid |
| **Sparklines without context** | Numbers without period/unit | Caption: period, unit, comparison |

Patterns by chart type: [`top-dashboard-chart-patterns-2026.md`](./top-dashboard-chart-patterns-2026.md).

---

## Decision tree (text)

```text
Standard product dashboard (line/bar/area/pie)?
  → Recharts + --chart-* tokens

>10k–100k points, realtime, complex geo?
  → Apache ECharts

Charts are brand/product differentiator + eng capacity?
  → visx (build UDS chart primitives)

Need RN + web same charts?
  → Victory

Finance candles?
  → TradingView Lightweight Charts

Only need "Chart.js simple"?
  → react-chartjs-2

Tempted by Tremor/Ant Charts/MUI Charts?
  → Only if NOT on UDS chrome — or restyle fully
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Recharts as sole general chart engine |
| **Domain** | Stack |
| **Why** | React-native API, SVG, shadcn/UDS fit, enough for product KPIs |
| **Rejected** | ECharts — overkill for small series; heavier theming |
| **Debt risk** | Low — theme via --chart-* tokens |
| **Source** | docs/research/top-chart-libraries-2026.md |
```

---

## UDS integration checklist

- [ ] **One** chart engine declared for the app  
- [ ] Colors from `--chart-1…6` (and status tokens when meaningful)  
- [ ] Card/chrome from `@uds/react`, not chart-kit layout shells  
- [ ] Legend + title as real text (not only color)  
- [ ] Empty / loading / error around chart (UDS trio)  
- [ ] Dark mode verified (both modes)  
- [ ] Reduced motion: disable nonessential chart animation  
- [ ] Critical numbers available in table/export if a11y required  
- [ ] No dual Tremor/Ant/MUI chart skin  
- [ ] Axis/tooltip use semantic tokens (`border`, `muted-foreground`, `card`)

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One engine for 90% of charts | Recharts + Nivo + Chart.js “just in case” |
| Tokenized series colors | Hardcoded library palettes in prod |
| Summary table under complex chart | Color-only meaning |
| Lazy-load heavy chart code | Bundle ECharts on every marketing page |
| Flat donut with ≤4 slices when composition matters | 3D pie carousel as “executive dashboard” |
| UDS Card + Heading for titles | Chart-kit dashboard shell as product chrome |

---

## References

- LogRocket — Best React chart libraries 2026  
- Querio — Top React chart libraries 2026  
- PkgPulse — Recharts vs Chart.js vs Nivo / Tremor comparisons  
- Apache ECharts · Recharts · visx · Nivo · Chart.js official docs  
- UDS tokens: `packages/tokens/src/tokens.css` (`--chart-1…6`)  
- How-to: [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md)

**Last research pass:** 2026-07-17
