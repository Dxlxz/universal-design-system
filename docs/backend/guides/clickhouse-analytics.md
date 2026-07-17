# ClickHouse / OLAP analytics — keep analytics off the OLTP path

**Purpose:** Add a **columnar analytics store** (ClickHouse ⭐ for product self-serve OLAP) so heavy reports, funnels, and time-series do **not** sink Postgres OLTP — with clear dual-write / outbox / CDC paths and a product analytics boundary.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-olap-analytics-stores-2026.md`](../../research/top-olap-analytics-stores-2026.md) · [`top-analytics-telemetry-2026.md`](../../research/top-analytics-telemetry-2026.md) · [`top-bi-embedded-analytics-2026.md`](../../research/top-bi-embedded-analytics-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-dashboard-chart-patterns-2026.md`](../../research/top-dashboard-chart-patterns-2026.md) · [`../research/data-layer-2026.md`](../research/data-layer-2026.md)  
**Related patterns:** [`outbox-pattern.md`](./outbox-pattern.md) · [`cdc-search-warehouse.md`](./cdc-search-warehouse.md) · [`admin-export-job.md`](./admin-export-job.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| OLAP store for aggregates, funnels, high-volume event scans | Replacing Postgres as product **system of record** |
| Ingest via outbox / CDC / batch — never dual-write without recovery | Synchronous dual-write “hope both succeed” on every mutation |
| Clear split: **product CRUD** vs **analytics facts** | Serving OLTP primary keys and strong transactional CRUD from ClickHouse |
| Tenant-scoped queries + authz on the API | Exposing raw warehouse credentials to the browser |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Dashboards scan millions of events / day | **ClickHouse** (or cloud OLAP) ⭐ |
| Funnel / retention / usage time-series | OLAP + typed event schema |
| Admin “orders this month by status” on small data | **Postgres** aggregate / replica first |
| Marketing site pageviews only | Product web analytics (Plausible/PostHog) — not a warehouse day one |
| One-off CSV for finance | [`admin-export-job.md`](./admin-export-job.md) |

**Do not use:** ClickHouse (or any OLAP) as the **only** store for users, billing, entitlements, or authz. **Postgres remains OLTP SSOT.**

---

## Prerequisites

- Postgres as product system of record.
- Ingest path: **transactional outbox** ⭐, CDC ([`cdc-search-warehouse.md`](./cdc-search-warehouse.md)), or scheduled ETL.
- ClickHouse Cloud / self-host **or** deliberate cloud warehouse (see research ranking).
- Server-only connection secrets; queries only from API / worker / BI tool with least privilege.
- Event / fact **schema version** and tenant columns from day one.

---

## Architecture sketch

```text
┌──────────────────────┐     outbox / CDC / batch      ┌─────────────────────┐
│  Postgres (OLTP)     │ ───────────────────────────► │  ClickHouse (OLAP)  │
│  users, orders,      │                              │  facts, events,     │
│  entitlements SSOT   │                              │  rollups            │
└──────────┬───────────┘                              └──────────┬──────────┘
           │                                                     │
           │ CRUD / authz                                        │ aggregates
           ▼                                                     ▼
      Product API  ─────────────────────────────────────►  Analytics API
           │                                                     │
           ▼                                                     ▼
      UDS screens (lists, forms)              UDS charts / KPI (loading+empty+error)
```

```text
Product analytics (PostHog)  ≠  Engineering warehouse (ClickHouse)
  │                                 │
  funnels / product questions       internal BI, custom SQL, high-volume facts
  may also export → warehouse later
```

---

## OLTP vs OLAP (hard boundary)

| Concern | Postgres OLTP | ClickHouse / OLAP |
|---------|---------------|-------------------|
| **Role** | System of record | Derived analytics |
| **Writes** | Transactional CRUD | Append / batch insert |
| **Updates / deletes** | Normal | Expensive or append-only model |
| **Joins** | Normalized, frequent | Prefer denormalized facts + dims |
| **Latency** | Request path p95 | Report / dashboard latency OK higher |
| **Authz truth** | Server + RLS | API re-checks tenant; warehouse not trust boundary |
| **Rebuild** | Migrations | Re-ingest from OLTP / events |

**Hard rule:** Analytics must not sink OLTP. Long scans, `GROUP BY` over raw event tables, and multi-year rollups run on **OLAP or a replica**, not the write primary under load.

---

## Product analytics path (three layers)

| Layer | Tool | Question |
|-------|------|----------|
| **1. Product analytics** | PostHog ⭐ / Amplitude | What did users do in the product? |
| **2. Operational OLAP** | ClickHouse ⭐ / BigQuery | Custom SQL, high-volume facts, internal BI |
| **3. Embedded charts in app** | Your API + UDS charts | Tenant-facing metrics the product owns |

Do **not** dual PostHog + Mixpanel + warehouse DIY without a plan. One **primary** product analytics system; warehouse is for **volume / custom SQL / export**, not a second competing product truth without naming which is canonical for which question.

---

## Ingest paths (pick one primary)

### 1. Outbox → worker → ClickHouse ⭐ (most SaaS)

```text
BEGIN
  mutate business row
  INSERT outbox event (type, payload ids)
COMMIT
  → relay → BullMQ/Inngest
  → worker loads rows, maps to fact, INSERT ClickHouse
```

- Use when events are domain-driven and volume is moderate.
- Idempotency: CH insert keyed by `event_id` / `ReplacingMergeTree` / dedupe table.
- Guide: [`outbox-pattern.md`](./outbox-pattern.md).

### 2. CDC (Debezium / logical replication)

```text
Postgres WAL → Debezium / logical decoding → bus or worker → ClickHouse
```

- Use when many tables, high volume, or multi-consumer (search + warehouse).
- Guide: [`cdc-search-warehouse.md`](./cdc-search-warehouse.md).

### 3. Batch ETL / nightly

```text
Cron / Inngest → SELECT changed since cursor → bulk insert CH
```

- Use for non-real-time finance rollups, cold archives.
- Not enough alone if product UI needs near-real-time KPIs.

### 4. Direct dual-write (avoid)

```text
// anti-pattern
await pg.insert(...)
await ch.insert(...)  // fails after PG commit → silent analytics hole
```

**Reject** as primary path. Use outbox/CDC so recovery is mechanical.

---

## Step-by-step

### 1. Decide fact grain

| Fact table | Grain example | Typical dims |
|------------|---------------|--------------|
| `events_raw` | one product event | `tenant_id`, `user_id`, `event_name`, `ts` |
| `orders_fact` | one order | status, amount, plan, created_at |
| `usage_daily` | tenant × day | seats, api_calls, storage_bytes |

Prefer **append-only facts** + periodic rollup tables over mutable “current state” mirrors of full OLTP.

### 2. Schema sketch (ClickHouse)

```sql
-- sketch — MergeTree family; pick engine for your dedupe needs
CREATE TABLE events_raw (
  event_id    UUID,
  tenant_id   UUID,
  user_id     UUID,
  event_name  LowCardinality(String),
  props       String,           -- JSON string if needed; prefer typed cols
  ts          DateTime64(3, 'UTC'),
  ingested_at DateTime64(3, 'UTC') DEFAULT now64(3)
)
ENGINE = ReplacingMergeTree(ingested_at)
PARTITION BY toYYYYMM(ts)
ORDER BY (tenant_id, event_name, ts, event_id);
```

Rules:

- **`tenant_id` first** in sort keys when almost all queries are tenant-scoped.
- Partition by time for retention drops.
- Avoid unbounded `SELECT *` from the API.

### 3. Mapper (worker)

```ts
// sketch
async function projectOrderPlaced(orderId: string) {
  const order = await db.order.findUniqueOrThrow({ where: { id: orderId } });
  await ch.insert({
    table: "orders_fact",
    values: [
      {
        order_id: order.id,
        tenant_id: order.orgId,
        amount_cents: order.totalCents,
        status: order.status,
        ts: order.createdAt.toISOString(),
      },
    ],
    format: "JSONEachRow",
  });
}
```

Load **from Postgres by id** (outbox carries ids, not huge blobs).

### 4. Analytics read API

```ts
// sketch — never expose CH to browser
app.get("/api/analytics/usage", async (c) => {
  const orgId = requireOrg(c); // server authz
  const rows = await ch.query({
    query: `
      SELECT toDate(ts) AS day, count() AS events
      FROM events_raw
      WHERE tenant_id = {tenant:UUID}
        AND ts >= now() - INTERVAL 30 DAY
      GROUP BY day
      ORDER BY day
    `,
    query_params: { tenant: orgId },
  });
  return c.json({ data: rows }); // JSON envelope — not HTML/CSS
});
```

### 5. UI contract (UDS)

| State | Requirement |
|-------|-------------|
| Loading | Skeleton / chart placeholder |
| Empty | “No events in this range” + next action (change range / instrument) |
| Error | What failed + retry; never color-only status |
| Charts | Semantic tokens / `@uds` chart guidance — no second chart kit for fashion |

Server returns **series data**, not chart chrome.

### 6. Retention & cost

| Policy | Example |
|--------|---------|
| Raw events | 90–365 days then drop partition or downsample |
| Daily rollups | Years kept cheap |
| PII | Prefer hashed ids; scrub props; no secrets in events |
| Cost caps | Alert on insert volume and storage |

---

## Postgres as “warehouse” limits

| OK on Postgres | Stop — move to OLAP |
|----------------|---------------------|
| Small admin counts, indexes support them | Full table scans of multi-million event tables |
| Short range aggregates with covering indexes | Interactive multi-year funnels on primary |
| Read **replica** for heavier reports | Writing report queries that block OLTP |
| Materialized views for a few KPIs | Dozens of competing MV refresh jobs on primary |

Postgres is excellent OLTP and a fine **starter** analytics store. It is **not** a free column store at scale. See research doc for ClickHouse vs BigQuery vs Snowflake vs DuckDB.

---

## Failure modes checklist

| Failure | Mitigation |
|---------|------------|
| CH down during ingest | Outbox backlog; relay retries; OLTP unaffected |
| Duplicate events | Idempotent keys / ReplacingMergeTree / dedupe |
| Schema drift | Versioned mapper; expand columns carefully |
| Tenant leak in query | Force `tenant_id` in server query builder; tests |
| Report kills CH | Timeouts, quotas, pre-aggregates |
| “Source of truth” fights | Document: PG = business truth; CH = analytics projection |

---

## Security notes

| Rule | Why |
|------|-----|
| CH credentials server-only | Browser → warehouse = data exfil |
| Row/tenant filter in API | OLAP is not your authz engine |
| Least-privilege CH user for app reads | Separates ingest role vs query role |
| No production dumps to laptops | Same as OLTP PII rules |
| Audit who ran export-scale queries | Compliance + cost |

---

## Verify

- [ ] No request path dual-writes PG + CH without outbox/CDC/batch recovery.
- [ ] Postgres remains SSOT for users, billing, entitlements.
- [ ] Every fact row carries `tenant_id` (or equivalent isolation).
- [ ] Analytics API enforces authz; CH not exposed to clients.
- [ ] Dashboards have loading / empty / error (UDS).
- [ ] Metrics: ingest lag, failed inserts, query p95, storage growth.
- [ ] Chaos: stop CH → product CRUD still works; backlog drains after restore.

---

## Related guides

| Guide | Role |
|-------|------|
| [`outbox-pattern.md`](./outbox-pattern.md) | Default reliable ingest |
| [`cdc-search-warehouse.md`](./cdc-search-warehouse.md) | CDC → search + warehouse |
| [`admin-export-job.md`](./admin-export-job.md) | One-off dumps without OLAP |
| [`meilisearch-index-pipeline.md`](./meilisearch-index-pipeline.md) | Derived index (different job than OLAP) |
| [`query-performance-n1.md`](./query-performance-n1.md) | Fix OLTP first before blaming “need warehouse” |
| [`sse-notifications-api.md`](./sse-notifications-api.md) | Live job progress, not analytics store |

---

## Decision block template

```text
Decision: Product OLTP = Postgres; analytics facts = ClickHouse (or cloud OLAP) via outbox/CDC
Rejected: ClickHouse as CRUD SSOT; dual-write without recovery; heavy GROUP BY on OLTP primary forever
Product analytics: one primary (PostHog ⭐) separate from warehouse unless explicitly unified
UI: API returns series JSON; UDS owns chart loading/empty/error
```
