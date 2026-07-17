# Top OLAP / analytics stores (2026 research)

**Purpose:** Rank **analytics / OLAP** stores for UDS full-stack products — when to leave Postgres, what to pick, and the hard rule that **analytics is not OLTP**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17  
**UI note:** Warehouse queries never paint pixels. Tenant-facing charts use API JSON + UDS loading/empty/error + chart tokens. No second BI chrome kit inside the product shell without a Decision.  
**Default:** **Postgres** for OLTP ⭐; stay on PG aggregates / replica until volume hurts; then **ClickHouse** ⭐ for self-serve product OLAP, or **BigQuery / Snowflake** when the org is already cloud-warehouse-native. **DuckDB** ⭐ for local/CI/embedded analytics. Never make OLAP the system of record for users, billing, or authz.

**Guides:** [`../backend/guides/clickhouse-analytics.md`](../backend/guides/clickhouse-analytics.md) · [`../backend/guides/cdc-search-warehouse.md`](../backend/guides/cdc-search-warehouse.md) · [`../backend/guides/outbox-pattern.md`](../backend/guides/outbox-pattern.md)  
**Companions:** [`top-analytics-telemetry-2026.md`](./top-analytics-telemetry-2026.md) · [`top-bi-embedded-analytics-2026.md`](./top-bi-embedded-analytics-2026.md) · [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) · [`../backend/research/data-layer-2026.md`](../backend/research/data-layer-2026.md)

Sources: ClickHouse, BigQuery, Snowflake, Redshift, DuckDB, Postgres docs and 2025–2026 industry practice; OLTP vs OLAP separation; CDC/outbox ingest patterns.

---

## Core problems (don’t mix them)

| Problem | Prefer |
|---------|--------|
| Product CRUD, constraints, authz | **Postgres OLTP** ⭐ |
| Product funnels / “what did users do?” | **Product analytics** (PostHog ⭐) — not a warehouse alone |
| High-volume event scans, custom SQL BI | **OLAP store** (ClickHouse / cloud warehouse) |
| Embedded tenant dashboards | Your API + aggregates / OLAP + **UDS charts** |
| Local notebook / CI analytics | **DuckDB** ⭐ / Parquet |
| Search UX | Meilisearch / FTS — **not** OLAP |

**Hard rule:** **OLAP ≠ OLTP.** ClickHouse/BigQuery/Snowflake are not drop-in replacements for Postgres transactions, FKs as product truth, or session stores.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One OLTP SSOT ⭐** | Dual systems of record without plan = corruption |
| **Analytics off the write primary** | Heavy scans sink product latency |
| **Ingest via outbox/CDC/batch ⭐** | No dual-write hope |
| **`tenant_id` on facts ⭐** | Multi-tenant SaaS baseline |
| **Server-side query + authz** | Warehouse credentials never in the browser |
| **One primary product analytics tool** | Warehouse DIY ≠ second PostHog without naming truth |
| **Rebuildable projections** | Derived stores must re-ingest |
| **Cost + retention policy** | Unlimited raw events = bill shock |
| **PII minimization** | Long-retention facts are a compliance surface |

---

## Top options (2026)

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[PostgreSQL](https://www.postgresql.org)** (aggregates / replica) | OLTP (+ light analytics) | Default product DB; early metrics | ⭐ **Stay until it hurts** |
| **2** | **[ClickHouse](https://clickhouse.com)** | Real-time OLAP | Event-heavy SaaS, self-serve product metrics | ⭐ **Default OLAP when you outgrow PG** |
| **3** | **[BigQuery](https://cloud.google.com/bigquery)** | Cloud warehouse | GCP shops, ad-hoc SQL, huge batch | ⭐ If already GCP data platform |
| **4** | **[Snowflake](https://www.snowflake.com)** | Cloud warehouse | Enterprise data share, multi-cloud BI | ⭐ Enterprise warehouse default |
| **5** | **[DuckDB](https://duckdb.org)** | Embedded OLAP | Local, CI, edge notebooks, file/Parquet | ⭐ Local / embedded analytics |
| **6** | **[Amazon Redshift](https://aws.amazon.com/redshift/)** | Cloud warehouse | AWS-centric warehouses | When AWS data stack is mandated |
| **7** | **[MotherDuck](https://motherduck.com)** | Hosted DuckDB | DuckDB ops without self-host pain | Optional hosted Duck path |
| **8** | **[Timescale](https://www.timescale.com)** / PG extensions | Hypertables on PG | Time-series still wanting PG SQL | Stay-in-PG time-series option |
| **9** | **[Apache Druid](https://druid.apache.org)** / Pinot | Real-time analytics DBs | Extreme fan-in event analytics | Niche; high ops |
| **10** | **Cube / semantic layer** *(access)* | Metrics layer | Consistent metrics API over warehouse | Later; not a store substitute |

**Honorable:** Materialize / RisingWave (streaming SQL), Firebolt, SingleStore (HTAP tradeoffs — careful), Spark+Iceberg lakes (data-team scale), Rill / evidence (BI on DuckDB).

---

## Comparison matrix

| Store | Ops burden | Interactive product dashboards | Petabyte batch | SQL dialect familiarity | Cost model risk | OLTP substitute? |
|-------|------------|--------------------------------|----------------|-------------------------|-----------------|------------------|
| **Postgres** | Low (already have) | Small–medium | Poor | **Highest** | Low until CPU dies | **Is OLTP** |
| **ClickHouse** | Med (or Cloud) | **Strong** | Strong | Med (CH SQL) | Storage + insert | **No** |
| **BigQuery** | Low (GCP) | Good (watch slots/$) | **Strong** | High | On-demand scan $ | **No** |
| **Snowflake** | Low–Med | Good | **Strong** | High | Credits surprise | **No** |
| **DuckDB** | **Lowest** embed | Single-node | File-bound | High | Negligible local | **No** |
| **Redshift** | Med AWS | Good | Strong | High | Cluster sizing | **No** |
| **Timescale** | Low–Med on PG | Time-series good | Limited | High (PG) | Same as PG host | Still PG family |

---

## Deep dives

### 1. PostgreSQL — start here ⭐

| | |
|--|--|
| **What** | Your product OLTP; indexes, partial aggregates, materialized views, **read replicas** |
| **Pros** | No new system; transactions; RLS patterns; team already skilled |
| **Cons** | Columnar scans at high volume lose to CH/BQ; MV refresh can hurt |
| **Use when** | Admin KPIs, early SaaS, millions not billions of events |
| **Stop when** | Interactive multi-year scans, event tables dominate CPU/IO, report queues block CRUD |
| **Limits as warehouse** | No free sort-key columnar miracle; vacuum/bloat; long transactions; connection load from BI tools — put BI on **replica** at minimum |

### 2. ClickHouse ⭐ default OLAP graduate

| | |
|--|--|
| **What** | Column-oriented OLAP DB optimized for append + aggregate |
| **Pros** | Fast event analytics; good product-facing metrics path; Cloud option |
| **Cons** | Mutations/updates not OLTP-like; ops if self-host; SQL dialect differences |
| **Ingest** | Outbox/CDC/batch — see guide |
| **UDS** | ⭐ When product needs serious OLAP without full enterprise warehouse politics |

### 3. BigQuery

| | |
|--|--|
| **What** | Serverless GCP warehouse |
| **Pros** | Scales, separates storage/compute, great for ELT + BI |
| **Cons** | Cost footguns on `SELECT *`; not sub-10ms OLTP; GCP gravity |
| **UDS** | ⭐ If data platform is already GCP; else often heavier than ClickHouse for app-owned metrics |

### 4. Snowflake

| | |
|--|--|
| **What** | Cloud data platform, multi-cloud |
| **Pros** | Enterprise sharing, roles, ecosystem |
| **Cons** | Cost governance required; overkill for small product metrics |
| **UDS** | Enterprise default when warehouse team exists |

### 5. DuckDB ⭐ local / embedded

| | |
|--|--|
| **What** | In-process OLAP SQL engine |
| **Pros** | Perfect for CI reports, laptop analysis, Parquet pipelines |
| **Cons** | Not multi-writer product backend |
| **UDS** | ⭐ Dev/CI/analytics scripts; not prod multi-tenant OLTP |

### 6. Redshift

| | |
|--|--|
| **What** | AWS warehouse |
| **Pros** | Native AWS integration |
| **Cons** | Cluster ops / sizing history; BQ/Snowflake often preferred greenfield |
| **UDS** | When AWS warehouse is mandated |

### 7. Timescale / PG path

| | |
|--|--|
| **What** | Time-series on Postgres |
| **Pros** | Stay on one engine longer |
| **Cons** | Still not full ClickHouse-class ad-hoc event OLAP at extreme scale |
| **UDS** | Valid “delay second database” option |

---

## Product analytics vs warehouse vs OLTP

```text
┌─────────────────┐     ┌──────────────────────┐     ┌────────────────────┐
│  Postgres OLTP  │     │  Product analytics   │     │  OLAP warehouse    │
│  users, billing │     │  PostHog ⭐ funnels   │     │  CH / BQ / SF      │
│  entitlements   │     │  product questions   │     │  custom SQL / BI   │
└────────┬────────┘     └──────────┬───────────┘     └──────────┬─────────┘
         │                         │                              │
         │ outbox/CDC              │ optional export              │
         └─────────────────────────┴──────────────────────────────┘
                         derived, rebuildable paths
```

| Question | System |
|----------|--------|
| Can this user edit the invoice? | **OLTP + authz** |
| Did activation improve this week? | **Product analytics** |
| Custom finance rollup SQL for ops | **Warehouse / OLAP** |
| Tenant chart in-app | **API over OLTP or OLAP** + UDS UI |

---

## Ingest ranking (for app teams)

| Rank | Path | When |
|------|------|------|
| **1** | **Outbox → worker → OLAP** ⭐ | Most SaaS |
| **2** | **CDC → bus → consumers** | Multi-consumer, high volume |
| **3** | **Batch ELT (dbt etc.)** | Nightly finance / cold data |
| **4** | Dual-write in request | **Reject** as primary |

---

## Anti-patterns

| Anti-pattern | Debt |
|--------------|------|
| ClickHouse as user/session SSOT | Lost transactions / painful updates |
| BI tool → primary Postgres | CRUD latency death |
| Three warehouses “for evaluation” in prod | Triple cost, no owner |
| Warehouse as search engine | Wrong tool (use Meili/FTS) |
| Unbounded raw event retention | Cost + GDPR pain |
| Client-side BigQuery keys | Instant incident |

---

## Snapshot defaults (agents)

| Need | Pick |
|------|------|
| Product data | **Postgres** ⭐ |
| Early metrics | PG aggregates / replica / small MVs |
| Outgrow PG analytics | **ClickHouse** ⭐ (or BQ/Snowflake if org-standard) |
| Product funnels UX | **PostHog** ⭐ (telemetry research) |
| Local/CI SQL on files | **DuckDB** ⭐ |
| Ingest | **Outbox** ⭐ → CDC when needed |
| In-app charts | API JSON + UDS — not raw warehouse in browser |

---

## Decision block template

```text
Decision: OLTP = Postgres; OLAP = ClickHouse (or org warehouse BQ/Snowflake) via outbox/CDC
Rejected: OLAP as CRUD SSOT; dual-write without recovery; BI on primary forever
Product analytics = PostHog (or one primary) separate from warehouse truth for custom SQL
```

---

## Related

| Doc | Role |
|-----|------|
| [`../backend/guides/clickhouse-analytics.md`](../backend/guides/clickhouse-analytics.md) | Implementation guide |
| [`../backend/guides/cdc-search-warehouse.md`](../backend/guides/cdc-search-warehouse.md) | CDC fan-out |
| [`top-analytics-telemetry-2026.md`](./top-analytics-telemetry-2026.md) | Product analytics tools |
| [`top-bi-embedded-analytics-2026.md`](./top-bi-embedded-analytics-2026.md) | Embedded BI |
| [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) | OLTP ranking |
