# CDC → search & warehouse — logical replication without dual-write debt

**Purpose:** Stream Postgres changes via **CDC** (Debezium, native logical replication, or managed equivalents) into **Meilisearch / search** and **warehouse / ClickHouse**, with lag SLOs, schema evolution, and pitfall checklist — when outbox polling is no longer enough.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-message-brokers-2026.md`](../../research/top-message-brokers-2026.md) · [`top-search-2026.md`](../../research/top-search-2026.md) · [`top-olap-analytics-stores-2026.md`](../../research/top-olap-analytics-stores-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`../research/jobs-events-2026.md`](../research/jobs-events-2026.md) · [`../research/data-layer-2026.md`](../research/data-layer-2026.md)  
**Start simpler first:** [`outbox-pattern.md`](./outbox-pattern.md) · [`meilisearch-index-pipeline.md`](./meilisearch-index-pipeline.md) · [`clickhouse-analytics.md`](./clickhouse-analytics.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Capture **committed** row changes from Postgres WAL / logical decoding | Dual-write app → PG + Meili + CH in one request |
| Fan-out to search, warehouse, cache invalidation | Exactly-once end-to-end without consumer idempotency |
| Rebuildable derived stores | Treating search/warehouse as second OLTP |
| Operable lag monitoring + replay | Invisible “magic sync” with no owner |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Few domain events, one consumer | **Transactional outbox** ⭐ ([outbox-pattern](./outbox-pattern.md)) |
| Many tables, multi-consumer, high write volume | **CDC** ⭐ |
| Need near-real-time search + analytics from same stream | CDC → bus → consumers |
| Single Meili index, low volume | Outbox + worker is enough |
| No ops capacity for Kafka/Debezium | Stay on outbox; don’t cargo-cult CDC |

**Do not use:** CDC as day-one default for a 3-table SaaS; raw dual-write “for simplicity.”

---

## Prerequisites

- Postgres with **logical replication** enabled (`wal_level = logical`).
- Publication / slot capacity planned (disk for WAL if consumers lag).
- Connector stack: **Debezium** ⭐ (Kafka Connect or Debezium Server) **or** managed CDC (Neon logical, Supabase, cloud DMS) **or** custom logical decoding (advanced).
- Consumers that are **idempotent** and rebuildable.
- Optional bus: Kafka / Redpanda / NATS / SQS — pick **one** primary ([message brokers research](../../research/top-message-brokers-2026.md)).

---

## Architecture sketch

```text
┌─────────────┐   WAL / logical    ┌──────────────┐    topics     ┌─────────────────┐
│  Postgres   │ ─────────────────► │  Debezium /  │ ────────────► │  Consumers      │
│  (OLTP)     │    replication     │  CDC connector│              │  - Meili indexer│
└─────────────┘                    └──────────────┘              │  - CH projector │
                                                                 │  - cache bust   │
                                                                 └─────────────────┘
```

```text
Outbox vs CDC:

  Outbox: app writes event row in same txn as business write → app-owned event types
  CDC:    DB emits row images (before/after) → table-centric; map to domain in consumer

Both are valid. CDC does not remove the need for consumer idempotency.
```

---

## Outbox vs CDC (decision)

| Dimension | Outbox ⭐ default | CDC |
|-----------|------------------|-----|
| **Day-one SaaS** | Yes | Overkill often |
| **Event semantics** | Domain (`order.placed`) | Row (`orders` UPDATE) |
| **Multi-table fan-out** | One event per write site | Natural for all published tables |
| **Missed app path** | If code forgets outbox insert | Captures any SQL write to table |
| **Payload control** | App chooses fields | Full row / key — strip secrets |
| **Ops cost** | Poller / NOTIFY | Slots, connectors, bus |
| **Upgrade path** | → CDC when volume demands | Can coexist with outbox |

**UDS stance:** Start **outbox**. Graduate to **CDC** when multiple derived systems and write volume justify ops.

---

## Step-by-step

### 1. Enable logical replication (ops)

```sql
-- server config (host/provider UI often):
-- wal_level = logical
-- max_replication_slots / max_wal_senders sized for consumers + margin

CREATE PUBLICATION uds_cdc FOR TABLE
  documents,
  orders,
  users;  -- only tables that need projection; not secrets/sessions if avoidable
```

Never publish tables with **raw tokens, password hashes, or payment PAN** unless you have a hard redaction layer.

### 2. Connector shape (Debezium sketch)

```json
{
  "name": "uds-pg-connector",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "database.hostname": "db",
    "topic.prefix": "uds",
    "plugin.name": "pgoutput",
    "slot.name": "uds_debezium",
    "publication.name": "uds_cdc",
    "tombstones.on.delete": "true",
    "transforms": "unwrap",
    "transforms.unwrap.type": "io.debezium.transforms.ExtractNewRecordState"
  }
}
```

Tune snapshot mode for first run (`initial` vs `never` once backfilled).

### 3. Event envelope (consumer view)

```ts
type CdcChange = {
  op: "c" | "u" | "d" | "r"; // create update delete read(snapshot)
  table: string;
  after: Record<string, unknown> | null;
  before: Record<string, unknown> | null;
  tsMs: number;
  lsn?: string; // ordering / checkpoint
};
```

### 4. Meilisearch consumer

```ts
// sketch — same mapper spirit as meilisearch-index-pipeline
async function onDocumentChange(ch: CdcChange) {
  if (ch.table !== "documents") return;
  if (ch.op === "d" || !ch.after || ch.after.deleted_at) {
    await meili.index("documents").deleteDocument(String(ch.before?.id ?? ch.after?.id));
    return;
  }
  await meili.index("documents").addDocuments([toSearchDoc(ch.after)]);
}
```

Pair with full reindex job for rebuild ([`meilisearch-index-pipeline.md`](./meilisearch-index-pipeline.md)).

### 5. Warehouse / ClickHouse consumer

```ts
// sketch
async function onOrderChange(ch: CdcChange) {
  if (ch.table !== "orders" || !ch.after) return;
  await insertOrderFact(ch.after, { eventId: `${ch.lsn}:${ch.after.id}` });
}
```

Prefer **facts from CDC** for analytics; do not use CDC to “sync” full normalized OLTP into CH as a second CRUD DB.

### 6. Ordering & parallelism

| Rule | Why |
|------|-----|
| Partition by **entity id** (PK) when possible | Same row updates stay ordered |
| Don’t process same PK on many workers without ordering | Last-write races in search |
| Snapshot + streaming handoff tested | Gaps/duplicates at cutover |
| Checkpoint progress (offsets / LSN) | Crash resume |

### 7. Schema evolution

| Change | CDC impact |
|--------|------------|
| Add nullable column | Usually fine; consumers ignore until mapped |
| Rename column | Breaks consumers — expand/contract + dual-read |
| Change type | Cast carefully; stage dual fields |
| Drop column | Consumers must stop reading first |
| New table | Add to publication + consumer + backfill |

**Expand/contract** still applies to derived systems, not only OLTP migrations ([`migrations-zero-downtime.md`](./migrations-zero-downtime.md)).

---

## Pitfalls (read twice)

| Pitfall | What happens | Mitigation |
|---------|--------------|------------|
| **Replication slot lag** | WAL disks fill → **OLTP outage** | Alert on slot lag & disk; scale consumers; drop abandoned slots |
| **Wide publications** | Secret tables leak to bus | Minimal publication; redact transforms |
| **No tombstones / soft delete mismatch** | Search keeps ghosts | Map `deleted_at` + hard delete ops |
| **Assuming exactly-once** | Double index / double facts | Idempotent upserts; CH dedupe keys |
| **Heavy transforms in connector** | Connector becomes app logic ball of mud | Thin CDC → rich consumer mappers |
| **Skipping backfill** | Search empty for old rows | Snapshot or bulk reindex job |
| **Dual paths forever** | Outbox *and* CDC for same effect without owner | One primary path per derived field |
| **Monolith “SELECT *” consumers** | Fragile to every column change | Explicit allowlisted fields |
| **No lag SLO** | Product “search is wrong” with no metric | `cdc_lag_seconds`, consumer backlog |
| **Using CDC for RPC** | “Fire command via fake row” | Domain APIs + outbox for commands |
| **Multi-region half setup** | Split brain derived stores | Single writer OLTP; clear failover |
| **PII on long-retention topics** | Compliance incident | Short topic retention; scrub; encrypt |

---

## Failure modes checklist

| Failure | Outcome if healthy design |
|---------|---------------------------|
| Consumer down 1h | Lag grows; OLTP OK; catch-up after restore |
| Meili down | Queue/retry; search stale but CRUD works |
| Poison message | Dead-letter + alert; don’t block whole partition forever without policy |
| Slot dropped accidentally | Full re-snapshot / reindex |
| Schema deploy breaks mapper | Version consumers; feature-flag new fields |

---

## Observability

| Signal | Alert idea |
|--------|------------|
| Replication slot lag (bytes / time) | Page before disk critical |
| Consumer lag (messages / seconds) | SLO burn for search freshness |
| DLQ depth | > 0 sustained |
| Mapper error rate | Spike after deploy |
| Search freshness sample | Periodic compare PG `updated_at` vs Meili |

---

## Security notes

| Rule | Why |
|------|-----|
| Treat bus topics as **sensitive as DB** | Full row images |
| Separate ingest credentials per system | Blast radius |
| ACL topics by env | Prod bus ≠ dev consumers |
| Don’t log full `after` blobs | Tokens in logs |
| Tenant filters still enforced at **query** time | Compromised index ≠ open season if API is strict — defense in depth |

---

## Verify

- [ ] Outbox considered first; CDC justified in a Decision block.
- [ ] `wal_level` / slots sized; lag alerts live.
- [ ] Publication excludes secrets where possible.
- [ ] Meili + warehouse consumers idempotent; reindex/backfill documented.
- [ ] Schema change runbook includes consumers.
- [ ] Chaos: stop consumer → confirm OLTP healthy → restart → lag drains.
- [ ] No dual-write on the request path for the same projection.

```bash
# conceptual checks
# 1) measure pg_replication_slots lag
# 2) update a document in PG
# 3) assert Meili document updates within lag SLO
# 4) delete/soft-delete → document removed from search
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`outbox-pattern.md`](./outbox-pattern.md) | Simpler default path |
| [`meilisearch-index-pipeline.md`](./meilisearch-index-pipeline.md) | Search projection details |
| [`clickhouse-analytics.md`](./clickhouse-analytics.md) | Warehouse projection |
| [`bullmq-workers.md`](./bullmq-workers.md) | Consumer workers without full Kafka |
| [`saga-cookbook.md`](./saga-cookbook.md) | Multi-step workflows ≠ CDC |
| [`backup-restore-drill.md`](./backup-restore-drill.md) | OLTP restore vs rebuild derived |

---

## Decision block template

```text
Decision: Derived Meili + warehouse fed by CDC (Debezium/logical) after outbox stage
Rejected: dual-write on request path; CDC day-one without lag/disk ownership
Consumers: at-least-once + idempotent upsert/delete; full reindex path exists
SLO: search freshness p95 < N seconds; slot lag alerts before disk risk
```
