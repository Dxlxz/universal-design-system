# Top BI & embedded analytics (2026 research)

**Purpose:** Add **charts, dashboards, and embedded analytics** to UDS products without shipping a **second visual chrome** (Metabase/Looker skins fighting `@uds/react`) or a second permission system.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Prefer **UDS-owned chart surfaces** for product analytics UX. Embed third-party BI only in **isolated admin/explore** zones. Status = icon + label + color; empty/loading/error required. **Dual chrome risk** is the primary design-system hazard.  
**Default:** **Reject full BI embeds by default** for customer-facing product UI. Build with **UDS + chart lib** ([`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md)). Use **Cube** ⭐ for metrics layer; **Metabase** (or similar) for internal explore / optional iframe embeds with strict theming.  
**Companions:** [`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md) · [`top-dashboard-chart-patterns-2026.md`](./top-dashboard-chart-patterns-2026.md) · [`top-kpi-metric-ui-2026.md`](./top-kpi-metric-ui-2026.md) · [`docs/guides/charts-with-uds.md`](../guides/charts-with-uds.md) · [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) · [`top-analytics-telemetry-2026.md`](./top-analytics-telemetry-2026.md)

Sources: Metabase embedding docs, Cube.dev semantic layer, Looker/Looker Studio embed notes, iframe security, dual-brand UX failures 2025–2026.

---

## Decide first: product charts vs BI platform

| You need… | Prefer |
|-----------|--------|
| KPI cards, product dashboards, in-app reports | **UDS + chart library + your API** ⭐ |
| Ad-hoc SQL explore for internal staff | **Metabase / similar BI** ⭐ internal |
| Consistent metrics definitions (revenue, active users) | **Semantic layer (Cube et al.)** ⭐ |
| Customer-facing “build any chart” | **Careful** — productized explore or licensed embed |
| Pixel-perfect multi-page PDF board packs | BI export or dedicated reporting |
| Event analytics (funnels, product usage) | Product analytics tools — not BI warehouse alone |

**Rule of thumb:** If the screen is part of the **customer product journey**, it should look like **UDS**. If analysts need freeform explore, give them **BI in a separate surface** (internal URL or clearly framed embed).

---

## Dual chrome risk (read this)

| Risk | What happens | Mitigation |
|------|--------------|------------|
| **Visual dual system** | Metabase/Looker fonts, radii, purple headers inside UDS app | Isolate route; theme aggressively; or don’t embed |
| **Interaction dual system** | Different buttons, focus rings, dialogs | Prefer UDS charts for primary UX |
| **Auth dual system** | Second login / SSO confusion | Signed embeds + SSO; one session story |
| **Permission dual system** | BI row ACL ≠ product RBAC | Map groups carefully; prefer data API enforcement |
| **Nav dual system** | Nested sidebars | Hide BI nav; full-bleed embed or external link |
| **Motion/density clash** | Soft SaaS BI vs authority-modern UDS | Theme tokens; accept residual or isolate |

**Hard rule:** An unthemed Metabase iframe in the main product shell is **banned patterns territory** (second UI kit). Either theme + strip chrome or open BI externally.

---

## Hard rules

| Rule | Why |
|------|-----|
| **UDS charts for product UI** | One design system |
| **Reject customer-facing raw BI chrome** | Dual system |
| **Semantic metrics layer once** | Don’t redefine “revenue” per chart |
| **Authz at data layer** | UI hide ≠ secure |
| **iframe sandbox & CSP** | Embed XSS/clickjacking surface |
| **Loading / empty / error** | Even for embeds (wrapper UI) |
| **No color-only series meaning** | Patterns/labels for a11y |
| **Radius/type from UDS** | When you control the canvas |
| **Performance budgets** | Giant dashboards kill main thread |
| **PII in tiles** | Warehouse governance |

---

## Top options (2026)

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **UDS + chart lib (Recharts/ECharts/visx…)** | In-product charts | Customer dashboards | ⭐ **Default product analytics UI** |
| **2** | **[Cube](https://cube.dev)** (Cube Core / Cloud) | Metrics / semantic layer | Consistent measures + caching API | ⭐ **Default metrics headless** |
| **3** | **Your API + SQL/warehouse** | Backend | Simple aggregates | ⭐ Until semantic layer needed |
| **4** | **[Metabase](https://www.metabase.com)** | BI tool | Internal explore, light embed | ⭐ Internal; embed with caution |
| **5** | **Metabase interactive/static embed** | iframe / signed | Partner portals, rare in-app | Theme or isolate |
| **6** | **Looker / Looker Studio / Power BI / Tableau** | Enterprise BI | Org-standard BI | External or strict embed policy |
| **7** | **Apache Superset** | OSS BI | Self-host explore | Internal default alt |
| **8** | **Observable / custom notebook** | Analysis | Data team storytelling | Not product chrome |
| **9** | **Embedded SDK vendors** (various) | White-label BI | Faster explore-in-product | ⚠️ Dual chrome unless white-label strong |
| **10** | **Product analytics** (PostHog, etc.) | Usage analytics | Funnels, session — different job | See telemetry doc |

**Honorable:** Lightdash (dbt-native), Evidence (markdown BI), Grafana (ops metrics ≠ business BI), Redash (legacy), Mode, Sisense, GoodData, ThoughtSpot, Embeddable, Chart.js quick wins, server-rendered SVG emails (limited).

---

## Comparison matrix

| Option | Audience | Theming to UDS | Ad-hoc explore | Metrics consistency | Dual chrome risk | Debt |
|--------|----------|----------------|----------------|---------------------|------------------|------|
| **UDS + charts** | Customers | **Best** | Low (you build) | Via your API/Cube | **None** | Low–Med feature work |
| **Cube + UDS charts** | Customers | **Best** | Low | **Best** | **None** | Med (Cube ops) |
| **Metabase internal** | Staff | N/A separate | **Excellent** | Models help | Low if separate host | Low |
| **Metabase embed** | Mixed | Work | Strong | Models help | **High if unthemed** | Med |
| **Looker/PBI/Tableau embed** | Enterprise | Hard | Excellent | LookML etc. | **High** | High license+theme |
| **Superset** | Staff | Work | Strong | DIY | High if embedded raw | Med ops |
| **Full white-label embed SDK** | Customers | Varies | Strong | Varies | Med–High | Med vendor |

---

## Deep dives

### 1. UDS + chart libraries ⭐ product default

| | |
|--|--|
| **What** | API returns series; `@uds/react` card chrome; Recharts/ECharts/visx render |
| **Pros** | Full visual control; a11y program; no iframe tax |
| **Cons** | You build filters, drilldown, export |
| **Debt** | **Low–Med** |
| **Choose when** | Any customer-facing analytics screen |
| **Pair** | TanStack Query; empty/skeleton; status tokens |
| **Detail** | [`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md) |

**Pattern:**

```text
Warehouse / DB → (optional Cube) → Product API → UDS dashboard page → charts
```

---

### 2. Cube ⭐ semantic / metrics layer

| | |
|--|--|
| **What** | Headless metrics: data models, caching, API (REST/GraphQL/SQL) for consistent measures |
| **Pros** | One definition of KPIs; accelerates many chart UIs; caching pre-aggregations |
| **Cons** | Another platform; model governance required |
| **Debt** | **Med** — worth it when metric arguments start wars |
| **Choose when** | Multiple surfaces (app, export, internal) share KPIs |
| **Avoid when** | Three simple COUNT queries total |
| **UDS** | Cube is **not UI** — keep presentation in UDS |

| Practice | Detail |
|----------|--------|
| **Owners** | Metrics have code owners |
| **Version** | Review PRs on schema like product code |
| **Auth** | Query-time security context (tenant) |
| **Cache** | Invalidate on pipeline freshness |

---

### 3. Metabase ⭐ internal explore (+ cautious embed)

| | |
|--|--|
| **What** | OSS/cloud BI: questions, dashboards, permissions, embedding modes |
| **Pros** | Fast analyst autonomy; good enough SQL UI; embedding options (static/interactive/SDK-era features evolve) |
| **Cons** | **Default look is not UDS**; interactive embeds pull foreign chrome; perf on huge dashboards |
| **Debt** | **Low** internal; **Med–High** if forced into product shell unthemed |
| **Choose when** | Internal ops/finance explore; optional customer “advanced analytics” **isolated** |
| **Avoid when** | Replacing all product charts with iframes |

**Embed modes (conceptual):**

| Mode | Use | Dual chrome |
|------|-----|-------------|
| **External link** | Staff opens Metabase | None in product |
| **Static embed** | Locked-down chart/dashboard | Lower if chrome hidden |
| **Interactive embed** | Full explore in iframe | **Highest risk** |
| **Guest / signed params** | Tenant-scoped dashboards | Must lock parameters server-side |

**UDS wrapper requirements for any iframe:**

| Requirement | Detail |
|-------------|--------|
| **Route isolation** | `/insights/explore` not mixed with core settings density |
| **Theming** | Application colors/fonts to nearest UDS tokens |
| **Chrome hide** | Top nav/sidebar of BI hidden when possible |
| **CSP `frame-src`** | Allowlist BI origin only |
| **`sandbox` attributes** | Least privilege |
| **Loading/error** | UDS skeleton + “Can’t load analytics” |
| **Auth** | SSO + signed JWT embeds — no shared god keys in frontend |
| **Mobile** | Often poor — offer “Open full analytics” |

---

### 4. Enterprise BI (Looker, Power BI, Tableau…)

| | |
|--|--|
| **Choose when** | Enterprise contract already standardizes them |
| **Product rule** | Prefer **link out** or rare embed; don’t rebuild UDS inside Looker |
| **Debt** | License + embed theming + permission mapping |

---

### 5. Superset / Lightdash / OSS alts

| | |
|--|--|
| **Superset** | Strong self-host BI; same embed chrome cautions as Metabase |
| **Lightdash** | dbt-centric metrics explore — good if dbt is already SO |
| **Evidence** | Code-ish reports — great for data teams, not app shell |

---

## Architecture patterns

### A. Product analytics (⭐ default)

```text
App → Product API (RBAC) → DB/Warehouse
                ↓
         UDS pages + charts
```

### B. Metrics layer

```text
Warehouse → Cube models → Product API / Cube SQL API → UDS charts
                     ↘ Metabase (internal) optional
```

### C. Isolated BI embed

```text
UDS shell → dedicated route → iframe (themed, signed)
          ↘ or new tab to BI origin
```

### D. ❌ Anti-pattern

```text
Every customer page → random Metabase iframe → dual chrome + dual ACL
```

---

## Permissions

| Layer | Responsibility |
|-------|----------------|
| **Product RBAC** | Who sees analytics nav |
| **Row/tenant security** | API or BI user attributes / embed params **signed** |
| **Column security** | Warehouse views / BI sandbox |
| **Export** | Same ACL as view |
| **Admin vs viewer** | Don’t give customers SQL if not productized |

**Never** trust iframe query string alone without signature/expiry.

---

## Performance & cost

| Concern | Practice |
|---------|----------|
| **Pre-aggregate** | Cube / materialized views |
| **Limit cards per page** | Progressive disclosure |
| **Warehouse spend** | Cache; avoid per-keystroke SQL |
| **Realtime** | Separate from heavy BI (SSE metrics) |
| **Export jobs** | Async for large CSV |

---

## a11y for analytics

| Topic | Guidance |
|-------|----------|
| **Charts** | Text summary / data table alternative |
| **Color** | Not sole encoding — shape/pattern |
| **Embeds** | Title iframe; keyboard often weak — disclose limits |
| **Status** | Icon + label for health of data freshness |
| **Empty** | “No events in range” + adjust filters CTA |

---

## Decision tree

```text
Customer-facing product dashboard?
  → UDS + chart lib ⭐
       Metrics redefined in 3 places already?
         → Add Cube ⭐ (or equivalent semantic layer)

Internal analysts need SQL/explore?
  → Metabase/Superset/org BI ⭐ on separate host
       Must appear “in product”?
         → Prefer new tab
         → Else signed embed on isolated route + theme + hide chrome
              Interactive full BI chrome still wrong for core UX? → yes keep isolated

Enterprise mandates Looker/PBI?
  → Link/embed per policy; don’t clone into @uds/react half-heartedly
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Cube metrics layer + UDS/ECharts product dashboards; Metabase internal only (no customer iframe) |
| **Domain** | Tech stack / analytics |
| **Why** | One visual system for customers; shared KPI definitions; analysts keep freeform explore |
| **Rejected** | Interactive Metabase embed in home shell — dual chrome; Looker for simple KPIs — cost |
| **Debt risk** | Med (Cube model ownership) |
| **Source** | docs/research/top-bi-embedded-analytics-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Unthemed BI iframe in main nav | Dual design system |
| BI as only authz layer for tenants | Easy misconfig leaks |
| Five definitions of MRR | Trust death |
| 40-chart homepage | Perf + cognitive overload |
| Color-only series (red/green alone) | A11y fail |
| Product analytics (PostHog) as financial SO | Wrong tool |
| Embedding full SQL editor for all users | Safety & support debt |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| UDS charts for product | Metabase as default product UI kit |
| Semantic metrics layer when shared | Copy SQL into every screen |
| Isolate embeds + theme | Nested BI sidebars inside UDS |
| Signed tenant embeds | Trust raw dashboard id in query |
| Empty/loading/error wrappers | Blank iframe flash |
| Table alternative for a11y | Chart-only critical numbers |
| Separate internal BI host | Expose admin BI to all tenants |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md) | In-product visualization |
| [`top-analytics-telemetry-2026.md`](./top-analytics-telemetry-2026.md) | Product usage analytics |
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | Nav + entitlements |
| [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) | Warehouse/DB sources |
| [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) | Dashboard budgets |
| [`top-pdf-print-2026.md`](./top-pdf-print-2026.md) | Report export |

---

## References

- https://cube.dev — Cube semantic layer  
- https://www.metabase.com/docs — Metabase embedding  
- Chart library docs (Recharts, ECharts, visx)  
- iframe sandbox / CSP frame-src guidance  
- dbt + Lightdash notes · warehouse metrics best practices  

**Last research pass:** 2026-07-17
