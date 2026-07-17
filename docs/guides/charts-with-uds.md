# Charts with UDS (Recharts + tokens)

**Purpose:** Ship product charts that use **one engine**, **`--chart-*` tokens**, and **UDS chrome** — without library rainbow palettes, dual dashboard kits, or blank chart cards.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Decision defaults:**

| Concern | Pick ⭐ |
|---------|--------|
| Chart engine | **Recharts** (sole general engine) |
| Series colors | **`--chart-1…6`** from `@uds/tokens` / `@uds/css` |
| Card chrome | **`@uds/react`** Card, Heading, Text, Badge, Skeleton, EmptyState, Alert |
| Huge / realtime series | **Apache ECharts** only when profiled need (still token colors) |
| Custom DS primitives | **visx** only with eng ownership |
| Dashboard kit skins | **Reject** Tremor / Ant Charts / MUI X as second system |

**Companions:**

- Research: [`top-chart-libraries-2026.md`](../research/top-chart-libraries-2026.md) · [`top-dashboard-chart-patterns-2026.md`](../research/top-dashboard-chart-patterns-2026.md) · [`top-dataviz-a11y-2026.md`](../research/top-dataviz-a11y-2026.md) · [`top-kpi-metric-ui-2026.md`](../research/top-kpi-metric-ui-2026.md)
- Async trio: [`async-states-empty-error.md`](./async-states-empty-error.md)
- Theming: [`theming-brands.md`](./theming-brands.md)
- A11y: [`a11y-verify.md`](./a11y-verify.md)
- Playgrounds: [`playgrounds.md`](./playgrounds.md) · `apps/playground-vite` (primary React+TW4 reference)
- Decisions: [`agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md)

---

## 0. Hard rules

1. **One chart engine** per product app — default Recharts.  
2. **Tokens own series colors** — never ship Recharts/Chart.js default rainbow.  
3. **Chrome is UDS** — Card/Heading/filters/empty/error; not Tremor/Ant shells.  
4. **Loading / empty / error** on every chart card.  
5. **Critical data** has a **table or prose summary** (a11y).  
6. **Status ≠ chart hue alone** — deltas use icon + label + color.  
7. **Dark mode** via `.dark` / `ThemeProvider` — re-read CSS vars, don’t hardcode light hex.  
8. **Reduced motion** — gate chart entrance animations.  
9. **Purple/pink in series OK** — purple **chrome gradients** banned.  
10. **No 3D pies** / carnival chart junk.

---

## 1. Install

```bash
pnpm add recharts
# peer: react, react-dom already required by @uds/react apps
```

App already has:

- `@uds/css` + `@uds/tailwind` + `@uds/react`
- `ThemeProvider` for light/dark (see [`theming-brands.md`](./theming-brands.md))

---

## 2. Token map (SSOT)

Defined in `packages/tokens/src/tokens.css`, re-exported by `@uds/css`, bridged for Tailwind as `chart-1…6`:

| CSS variable | Light | Dark | Tailwind color |
|--------------|-------|------|----------------|
| `--chart-1` | blue-700 | blue-600 | `chart-1` |
| `--chart-2` | teal-700 | teal-600 | `chart-2` |
| `--chart-3` | purple-700 | purple-600 | `chart-3` |
| `--chart-4` | pink-700 | pink-700 | `chart-4` |
| `--chart-5` | amber-700 | amber-700 | `chart-5` |
| `--chart-6` | green-700 | green-600 | `chart-6` |

**Semantic helpers for chrome (not series):**

| Need | Token / class |
|------|----------------|
| Card surface | `bg-card`, `border-border` |
| Axis / muted | `text-muted-foreground` |
| Grid | `stroke` from `--border` |
| Tooltip | `bg-card`, `border-border`, `text-card-foreground`, `rounded-md` (radius-md) |
| Status up/down | status tokens + Badge — not chart-3 because “purple means good” |

---

## 3. Resolve CSS variables for Recharts

SVG `stroke`/`fill` often need **computed** colors (not always `var(--chart-1)` in all environments). Centralize:

```tsx
// lib/chart-theme.ts
export type ChartIndex = 1 | 2 | 3 | 4 | 5 | 6;

export function cssVar(name: string, fallback = ""): string {
  if (typeof window === "undefined") return fallback || `var(${name})`;
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return v || fallback || `var(${name})`;
}

export function chartColor(n: ChartIndex): string {
  return cssVar(`--chart-${n}`);
}

export function chartChrome() {
  return {
    foreground: cssVar("--foreground"),
    muted: cssVar("--muted-foreground"),
    border: cssVar("--border"),
    card: cssVar("--card"),
    cardForeground: cssVar("--card-foreground"),
  };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
```

Re-read colors when theme flips (`.dark` on `<html>`):

```tsx
import { useTheme } from "@uds/react";
import { useEffect, useState } from "react";
import { chartColor, chartChrome, type ChartIndex } from "./chart-theme";

export function useChartPalette() {
  const { resolvedTheme } = useTheme();
  const [palette, setPalette] = useState(() => ({
    series: [1, 2, 3, 4, 5, 6].map((n) => chartColor(n as ChartIndex)),
    chrome: chartChrome(),
  }));

  useEffect(() => {
    setPalette({
      series: [1, 2, 3, 4, 5, 6].map((n) => chartColor(n as ChartIndex)),
      chrome: chartChrome(),
    });
  }, [resolvedTheme]);

  return palette;
}
```

---

## 4. Chart card shell (UDS)

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
  EmptyState,
  Alert,
  Button,
  StatusDanger,
} from "@uds/react";

type ChartCardProps = {
  title: string;
  description?: string;
  status: "loading" | "empty" | "error" | "ready";
  errorMessage?: string;
  onRetry?: () => void;
  emptyAction?: React.ReactNode;
  children: React.ReactNode;
  /** Optional accessible summary for SR / cognitive */
  summary?: string;
};

export function ChartCard({
  title,
  description,
  status,
  errorMessage,
  onRetry,
  emptyAction,
  children,
  summary,
}: ChartCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent className="min-h-64 flex-1">
        {summary ? <p className="sr-only">{summary}</p> : null}

        {status === "loading" ? (
          <div
            className="space-y-3"
            aria-busy="true"
            aria-live="polite"
            aria-label={`Loading ${title}`}
          >
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-48 w-full rounded-md" />
          </div>
        ) : null}

        {status === "empty" ? (
          <EmptyState
            title="No data yet"
            description="When events arrive, this chart will populate."
            action={emptyAction}
          />
        ) : null}

        {status === "error" ? (
          <Alert variant="danger" title="Couldn’t load chart" icon={<StatusDanger />}>
            <p className="text-sm">{errorMessage ?? "Something went wrong."}</p>
            {onRetry ? (
              <Button className="mt-3" size="sm" variant="outline" onClick={onRetry}>
                Retry
              </Button>
            ) : null}
          </Alert>
        ) : null}

        {status === "ready" ? children : null}
      </CardContent>
    </Card>
  );
}
```

Map TanStack Query:

| Query | `status` |
|-------|----------|
| `isPending` | `loading` |
| `isError` | `error` |
| `isSuccess && data.length === 0` | `empty` |
| `isSuccess && data.length > 0` | `ready` |

Filtered zero ≠ first-run empty — different copy + “Clear filters” (see [`async-states-empty-error.md`](./async-states-empty-error.md)).

---

## 5. Line chart example (tokenized)

```tsx
"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "./chart-card";
import { prefersReducedMotion, useChartPalette } from "./chart-theme";

const data = [
  { month: "Jan", web: 400, mobile: 240 },
  { month: "Feb", web: 300, mobile: 280 },
  { month: "Mar", web: 520, mobile: 310 },
];

export function SessionsChart() {
  const { series, chrome } = useChartPalette();
  const animate = !prefersReducedMotion();

  return (
    <ChartCard
      title="Sessions"
      description="Last 3 months"
      status="ready"
      summary="Web sessions lead mobile in every month; March was the peak for both."
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={chrome.border} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tick={{ fill: chrome.muted, fontSize: 12 }}
              axisLine={{ stroke: chrome.border }}
              tickLine={{ stroke: chrome.border }}
            />
            <YAxis
              tick={{ fill: chrome.muted, fontSize: 12 }}
              axisLine={{ stroke: chrome.border }}
              tickLine={{ stroke: chrome.border }}
            />
            <Tooltip
              contentStyle={{
                background: chrome.card,
                border: `1px solid ${chrome.border}`,
                borderRadius: 6, // --radius-md
                color: chrome.cardForeground,
              }}
              labelStyle={{ color: chrome.muted }}
            />
            <Legend wrapperStyle={{ color: chrome.foreground }} />
            <Line
              type="monotone"
              dataKey="web"
              name="Web"
              stroke={series[0]}
              strokeWidth={2}
              dot={false}
              isAnimationActive={animate}
            />
            <Line
              type="monotone"
              dataKey="mobile"
              name="Mobile"
              stroke={series[1]}
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
              isAnimationActive={animate}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* A11y: critical path table */}
      <table className="mt-4 w-full caption-bottom text-sm">
        <caption className="sr-only">Sessions by channel and month</caption>
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="py-2 font-medium">Month</th>
            <th className="py-2 font-medium">Web</th>
            <th className="py-2 font-medium">Mobile</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.month} className="border-b border-border">
              <td className="py-2">{row.month}</td>
              <td className="py-2">{row.web}</td>
              <td className="py-2">{row.mobile}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ChartCard>
  );
}
```

**Notes:**

- Second series uses **dash** so color is not the only cue.  
- Tooltip uses **card** tokens and **6px** radius (UDS md).  
- Table can be visually collapsed later; keep data available for critical charts.

---

## 6. Bar chart (fill from tokens)

```tsx
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useChartPalette, prefersReducedMotion } from "./chart-theme";

export function RevenueByPlan({ data }: { data: { plan: string; revenue: number }[] }) {
  const { series, chrome } = useChartPalette();
  const animate = !prefersReducedMotion();

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid stroke={chrome.border} vertical={false} />
          <XAxis dataKey="plan" tick={{ fill: chrome.muted, fontSize: 12 }} />
          <YAxis tick={{ fill: chrome.muted, fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              background: chrome.card,
              border: `1px solid ${chrome.border}`,
              borderRadius: 6,
              color: chrome.cardForeground,
            }}
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            fill={series[0]}
            radius={[2, 2, 0, 0]} // radius-sm top
            isAnimationActive={animate}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

---

## 7. Dark mode & ThemeProvider

1. Wrap the app with `ThemeProvider` from `@uds/react` (or equivalent `.dark` applicator).  
2. Do **not** cache hex at module scope forever without invalidation.  
3. `useChartPalette()` depends on `resolvedTheme` so series recompute after toggle.  
4. Verify **both** modes: series vs `bg-card`, tooltip contrast, grid visibility.

```tsx
import { ThemeProvider } from "@uds/react";

export function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="uds-theme">
      {/* dashboard routes */}
    </ThemeProvider>
  );
}
```

Brand packs rebind `--brand-*` / surfaces; **`--chart-*`** stay categorical (purple/pink as **data**, not chrome). Status tokens stay fixed.

---

## 8. Tooltip styling contract

| Property | Value |
|----------|--------|
| Background | `--card` |
| Border | `--border` |
| Text | `--card-foreground` |
| Muted label | `--muted-foreground` |
| Radius | **6px** (`--radius-md`) — not 12/16 soft SaaS |
| Shadow | Optional `shadow-sm` token elevation — no neon glow |
| Motion | Instant under reduced motion |

Prefer Recharts `contentStyle` / custom content component over library default gray box.

---

## 9. Empty / error / skeleton (chart-specific)

| State | UI |
|-------|-----|
| Loading | Header real or skeleton title + `h-48` plot skeleton; `aria-busy` |
| Empty | `EmptyState` + one CTA |
| Filtered empty | Different copy + clear filters control |
| Error | `Alert` danger + Retry — **not** a blank ResponsiveContainer |

Never leave `<ResponsiveContainer>` mounted on empty arrays with a confusing empty axes frame as the only “empty state.”

---

## 10. Playground note

There is **no dedicated chart story package** required for 0.1. Validate patterns in:

| Surface | Path / command |
|---------|----------------|
| **Vite playground** ⭐ | `apps/playground-vite` · `pnpm run dev:vite` — add a local chart route/section when experimenting |
| **Next playground** | `apps/playground-next` · `pnpm run dev:next` — client chart components only |
| **Storybook** | `apps/storybook` — optional future stories for chart *cards*; keep Recharts as app dependency, not core `@uds/react` |

See [`playgrounds.md`](./playgrounds.md). Charts are **consumer-app** concerns; UDS ships **tokens + chrome rules**, not a second chart runtime package.

When adding a demo: import `recharts` only in the playground app; map `--chart-*`; wrap with existing `ThemeProvider`.

---

## 11. ECharts escape hatch (same token rules)

If you must use ECharts for volume:

```ts
import { cssVar } from "./chart-theme";

export function echartsUdsColors() {
  return {
    color: [1, 2, 3, 4, 5, 6].map((n) => cssVar(`--chart-${n}`)),
    backgroundColor: "transparent",
    textStyle: { color: cssVar("--foreground") },
    // lazy-load echarts; do not also ship Recharts for the same screens
  };
}
```

**Still:** one primary engine policy; UDS Card chrome; external data table for critical views.

---

## 12. Anti dual-kit (Tremor et al.)

| Temptation | Debt | Prefer |
|------------|------|--------|
| Tremor `Card` + Tremor charts | Second radius/type/color system | `@uds/react` Card + Recharts |
| Ant Design Charts | Ant visual language | Recharts + tokens |
| MUI X Charts | MUI skin | Recharts + tokens |
| shadcn chart block **copy** with hardcoded hex | Palette drift | Replace fills with `chartColor(n)` |

If you scaffold from a chart block, **strip** non-UDS chrome and re-token colors before merge.

---

## 13. Verify checklist

- [ ] Only **one** chart library in app dependencies for general charts  
- [ ] Series use `--chart-1…6` (computed or var) — no library defaults  
- [ ] Chart in `Card` with title/description text  
- [ ] Loading skeleton / empty / error implemented  
- [ ] Tooltip uses card/border/foreground tokens; radius md  
- [ ] Light **and** dark modes checked after theme toggle  
- [ ] `prefers-reduced-motion` disables entrance animation  
- [ ] Multi-series: dash/shape **or** labels — not color only  
- [ ] Critical chart: table and/or SR summary  
- [ ] Delta/status uses Badge + icon + label  
- [ ] No 3D pie / purple chrome gradient around plot  
- [ ] Lazy-load heavy engines if used on non-critical routes  
- [ ] `pnpm run verify` still green for monorepo packages (charts stay in apps)

---

## 14. Decision block (copy for PRs)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Recharts + --chart-* + UDS ChartCard shell |
| **Domain** | Stack / UI |
| **Why** | Default stack; SVG; token bridge; no second kit |
| **Rejected** | Tremor blocks — dual chrome; ECharts — overkill for N series |
| **Debt risk** | Low if theme hook invalidates on dark mode |
| **Source** | docs/guides/charts-with-uds.md |
```

---

## See also

- Patterns: [`top-dashboard-chart-patterns-2026.md`](../research/top-dashboard-chart-patterns-2026.md)  
- A11y: [`top-dataviz-a11y-2026.md`](../research/top-dataviz-a11y-2026.md)  
- KPIs: [`top-kpi-metric-ui-2026.md`](../research/top-kpi-metric-ui-2026.md)  
- Tables: [`data-tables.md`](./data-tables.md)  
- Banned: [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)
