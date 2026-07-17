# Top KPI & metric UI patterns (2026 research)

**Purpose:** Design **metric cards, sparklines, deltas, and comparison periods** that read as product UI — not emoji dashboards or a second kit (Tremor) living beside UDS.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** **`Card` + `Heading`/`Text` + `Badge`** (icon + label + color); series/sparkline from **`--chart-*`**; no emoji status; loading/empty/error on metric strips; one chart engine.  
**Default:** KPI card with **value + unit + delta badge + optional sparkline + period caption**.

**Companions:**

| Doc | Role |
|-----|------|
| [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md) | Recharts + tokens how-to |
| [`top-dashboard-chart-patterns-2026.md`](./top-dashboard-chart-patterns-2026.md) | When KPI vs full chart |
| [`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md) | Engine pick |
| [`top-dataviz-a11y-2026.md`](./top-dataviz-a11y-2026.md) | Text alternative for metrics |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Async trio |
| [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md) | Visual + product slop |

Sources: SaaS dashboard audits, Carbon/Material metric tile patterns, few “most critical metrics,” WCAG use of color, UDS component inventory (Card, Badge, Text, Skeleton).

---

## Core problems

| Job | Prefer |
|-----|--------|
| **Hero health** | 3–4 KPIs max in primary strip |
| **Trend at a glance** | Sparkline + delta — not sparkline alone |
| **Compare periods** | Explicit caption (“vs prior 30 days”) |
| **Good vs bad** | Directional badge with semantics — not color-only |
| **Drill** | Card click / link to detail chart + table |
| **Loading** | Value-shaped skeleton — not spinner soup |

---

## Hard rules

| Rule | Why |
|------|-----|
| **UDS chrome only** | No Tremor/MetricUI second skin |
| **Status = icon + label + color** | WCAG; themes |
| **No emoji 📈📉🔥** | Banned status pattern |
| **Unit + period always** | Naked numbers lie |
| **Delta needs baseline** | “+12%” without “vs what?” is noise |
| **Sparkline is support** | Critical value is **text** |
| **Tokens for sparkline** | `--chart-1` (or status if meaning is health) |
| **Trio on strips** | Loading/empty/error |
| **Radius 2/6/8** | Card md; no soft 16px metric tiles ad-hoc |

---

## Pattern index (ranked)

| # | Pattern | When | UDS stance |
|---|---------|------|------------|
| **1** | **KPI card: label · value · unit · period** ⭐ | Default metric | ⭐ **Default** |
| **2** | **Delta badge (up/down/flat)** ⭐ | Comparisons | ⭐ Badge + status icon |
| **3** | **Sparkline under value** ⭐ | Micro-trend | ⭐ Recharts mini Line; token stroke |
| **4** | **Comparison period control** | User-selectable range | ⭐ UDS Select/Toggle group |
| **5** | **Target / progress toward goal** | OKRs, quotas | Text target + bar using tokens |
| **6** | **Composition mini (donut ≤3)** | Share of whole | ⚠️ Prefer stacked bar if space |
| **7** | **KPI → detail drill** | Dashboard home | Card as link; focus ring UDS |
| **8** | **Metric table row** | Dense ops | Text + Badge in table cell |
| **9** | **Live metric + timestamp** | Realtime | “Live” Badge + last updated |
| **10** | **Tremor / kit Metric blocks** | Prototypes only | ❌ Restyle or reject in product |

---

## Anatomy (default KPI card)

```text
┌─────────────────────────────────────┐
│  Label (Text muted)            ⋯   │
│  12,480 orders          [↑ 8.2%]   │
│  ▁▂▄▆▅▆▇█  sparkline                │
│  vs prior 30 days · USD             │
└─────────────────────────────────────┘
```

| Slot | Component / token |
|------|-------------------|
| Surface | `Card` · `bg-card` · `border-border` · `rounded-md` |
| Label | `Text` muted / `CardDescription` |
| Value | `Heading` or large `Text` tabular nums |
| Unit | Adjacent muted text (“orders”, “USD”) |
| Delta | `Badge` + `StatusSuccess` / `StatusDanger` / `StatusNeutral` |
| Sparkline | Recharts `LineChart` ~40–64px height; `stroke={chartColor(1)}` |
| Period | Caption `Text` size sm |
| Menu | Optional UDS Dropdown (export, open report) |

### Example structure

```tsx
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Text,
  StatusSuccess,
} from "@uds/react";

export function KpiCard() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Orders
        </CardTitle>
        <Badge variant="success" icon={<StatusSuccess />}>
          +8.2%
        </Badge>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tabular-nums tracking-tight">
          12,480
          <span className="ml-1 text-sm font-normal text-muted-foreground">
            orders
          </span>
        </p>
        {/* sparkline slot */}
        <Text className="mt-2 text-xs text-muted-foreground">
          vs prior 30 days
        </Text>
      </CardContent>
    </Card>
  );
}
```

(Adjust `Badge` variants to match shipped `@uds/react` API — always **icon + label**.)

---

## Delta badges

| Direction | Visual | Copy |
|-----------|--------|------|
| **Up (good)** | Success badge + up icon | `+8.2%` |
| **Down (bad)** | Danger badge + down icon | `−3.1%` |
| **Up (bad)** e.g. error rate | Danger + up icon | `+1.2%` — polarity is domain |
| **Down (good)** e.g. churn | Success + down icon | `−0.4%` |
| **Flat** | Neutral badge | `0.0%` or `No change` |
| **Unknown / no baseline** | Neutral | `—` + “No prior period” |

**Polarity rule:** Map “good direction” in domain logic — never assume up=green for all metrics.

**Don’t:** red/green text without icon; traffic-light dots alone; emoji.

---

## Sparklines

| Rule | Detail |
|------|--------|
| **Height** | ~32–64px; width fluid in card |
| **Stroke** | `--chart-1` default; status color only if sparkline **means** health |
| **Fill** | Optional soft area; no neon gradient |
| **Axes** | Usually none — value is in the KPI text |
| **Interaction** | Optional tooltip; never the only value source |
| **Animation** | Off under reduced motion |
| **Empty** | Hide sparkline; don’t draw flat zero as fake history |

Implementation: mini Recharts `Line` / `Area` inside the card — see [`charts-with-uds.md`](../guides/charts-with-uds.md). Same engine as full charts (**no dual**).

---

## Comparison periods

| Pattern ⭐ | UX |
|-----------|-----|
| **Fixed caption** | “vs prior 30 days” when product owns the window |
| **Segmented control** | 7d / 30d / 90d / YTD — UDS toggle/buttons |
| **Range picker** | Power analytics; pair with full charts |
| **Cohort / baseline** | “vs same weekday average” — spell it out |

Always show **what** is compared in visible text (and SR summary).

---

## Density & strip layout

| Density | KPI count | Notes |
|---------|-----------|-------|
| **Comfortable ⭐** | 3–4 primary | One row; then primary chart |
| **Compact** | 6–8 | Ops walls; still readable value size |
| **Spacious** | 1–2 hero | Exec summary |

**Anti-slop:** Exactly four equal gradient KPI cards + pie stub is the AI dashboard cliché — choose metrics that match the job, vary emphasis (hero vs secondary).

---

## Loading / empty / error

| State | Pattern ⭐ |
|-------|-----------|
| Loading | Skeleton: label line + value block + optional sparkline bar |
| Empty | “No metric yet” + connect/create CTA (first-run) |
| Filtered empty | “No data for filters” + clear |
| Error | Inline `Alert` or danger badge “Unavailable” + retry on strip |
| Partial | Show successful KPIs; error state on failed cards only |

---

## Anti dual kit (Tremor / Metric UI debt)

| Risk | What happens | Fix |
|------|--------------|-----|
| **Tremor Metric + UDS Button** | Two type ramps, radii, badge styles | Rebuild metric with `@uds/react` |
| **Copy-paste shadcn chart KPI with hex** | Palette drift vs tokens | `chartColor` + semantic text |
| **Ant Statistic** | Ant fonts/motion | Reject |
| **MUI Card + sparkline** | Material elevation language | UDS Card only |

**Rule:** If the block looks like a marketing Tailwind dashboard template, restyle to UDS before merge.

---

## A11y

| Requirement | How |
|-------------|-----|
| Value as text | Never sparkline-only |
| Delta not color-only | Badge icon + text |
| Summary | `aria` / sr-only: “Orders 12480, up 8.2 percent versus prior 30 days” |
| Focus | If card is link, focus ring visible |
| Live regions | Polite update for realtime KPIs — don’t spam every tick |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Card + Text + Badge | Emoji status |
| Period caption | Naked “+12%” |
| Token sparkline | Library rainbow mini-chart |
| Domain polarity for deltas | Always green-up |
| 3–4 primary KPIs | 12 vanity metrics above the fold |
| UDS-only chrome | Tremor Metric skin debt |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | UDS Card KPI + Badge delta + Recharts sparkline |
| **Domain** | UI / UX |
| **Why** | One design system; text-first metrics; token stroke |
| **Rejected** | Tremor Metric — dual kit skin |
| **Debt risk** | Low |
| **Source** | docs/research/top-kpi-metric-ui-2026.md |
```

---

## Checklist

- [ ] Label, value, unit, period present  
- [ ] Delta = icon + label + color with correct polarity  
- [ ] Sparkline optional and tokenized; not sole data  
- [ ] Loading/empty/error for metric strip  
- [ ] No emoji status / no dual kit  
- [ ] Light + dark verified  
- [ ] SR summary for hero KPIs  

---

## References

- UDS components: Card, Badge, Text, Heading, Skeleton, EmptyState, Alert  
- Charts guide: [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md)  
- Anti-slop: [`docs/design/anti-slop-gallery.md`](../design/anti-slop-gallery.md) · [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)

**Last research pass:** 2026-07-17
