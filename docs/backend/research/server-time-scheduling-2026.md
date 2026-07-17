# Server time & scheduling (2026 research)

**Purpose:** Keep **UTC as the system of record**, use **correct date/time models** on the server, schedule jobs without **cron timezone footguns**, and coordinate work with **leases/locks** that survive multi-instance deploys.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Backend clocks, storage formats, Temporal/date libs server-side, cron & delayed jobs, distributed locks/leases. Client display TZ is product UX (see date-time research); this doc owns **server truth**.  
**Default:** **Store UTC instants** (timestamptz / ISO-Z); **civil dates as dates** (no silent TZ); **Temporal or disciplined Luxon/date-fns** on server; **cron expressions evaluated in an explicit IANA zone** (or UTC-only); **DB/Redis leases** for singleton schedulers — never “one node runs cron” hope.

**Last research pass:** 2026-07-17

Sources: TC39 Temporal; PostgreSQL `timestamptz` vs `timestamp`; IANA TZDB; cron / crontab(5) TZ behavior; BullMQ/Agenda/Inngest scheduling; Redis Redlock debate; Postgres advisory locks; Google Falsehoods about Time; AWS EventBridge Scheduler notes 2025–2026.

**Companions:**  
[`../../research/top-date-time-2026.md`](../../research/top-date-time-2026.md) · [`../../research/top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`../../research/top-calendar-scheduling-ui-2026.md`](../../research/top-calendar-scheduling-ui-2026.md) · [`../../research/top-localization-ops-2026.md`](../../research/top-localization-ops-2026.md) · [`../../research/top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`./ops-deploy-2026.md`](./ops-deploy-2026.md) · [`./integrations-2026.md`](./integrations-2026.md)

---

## Core problems (don’t mix them)

| Problem | Example | Store / model as |
|---------|---------|------------------|
| **Instant** | Payment captured, job ran | UTC instant (`timestamptz`, ISO-8601 `Z`) |
| **Civil date** | Invoice date, birthday | `DATE` / `PlainDate` — **no time** |
| **Zoned wall time** | “Meeting 09:00 America/New_York” | Instant **or** local + IANA id (product choice) |
| **Business timezone** | “Tenant daily report at 08:00” | Rule + `tenant.timezone` IANA |
| **Duration** | Trial 14 days, lease 30s | Duration type / integer seconds |
| **Recurrence** | “Every Mon 09:00 local” | RRULE / cron + explicit TZ |

**Hard rule:** A bare `timestamp without time zone` “somewhere” is how off-by-eight-hour bugs ship.

---

## Hard rules

| Rule | Why |
|------|-----|
| **UTC everywhere internal** | One timeline for logs, audits, APIs |
| **IANA ids for zones** | `Asia/Kuala_Lumpur` not `GMT+8` or `EST` |
| **Never trust client clock for authz** | Use server time for expiry, skew windows |
| **Webhook skew uses server UTC** | Pair with integrations research |
| **Cron TZ is explicit** | Default platform TZ is a footgun |
| **DST-aware scheduling** | “09:00 local” ≠ fixed UTC offset |
| **Leases for singleton work** | Multi-replica safe |
| **Idempotent job handlers** | At-least-once delivery |
| **Document “day” boundaries** | Tenant TZ vs UTC midnight for metrics |
| **NTP on servers** | Clock skew breaks JWT, cookies, webhook windows |

---

## 1. UTC everywhere (storage & APIs)

### 1.1 Database

| Type (Postgres) | Use |
|-----------------|-----|
| **`timestamptz` ⭐** | All instants (created_at, sent_at, expires_at) |
| **`date` ⭐** | Pure civil dates |
| **`timestamp` (no TZ)** | ❌ Avoid for app data — ambiguous |
| **`time` / `timetz`** | Rare; prefer full instants or local+zone |

**ORM config:** Session/timezone `UTC`. Drivers often return JS `Date` as instants — keep them UTC in serialization.

### 1.2 Wire format

| Context | Format |
|---------|--------|
| **JSON APIs** | ISO-8601 with `Z` or offset: `2026-07-17T12:34:56.789Z` |
| **Civil date fields** | `YYYY-MM-DD` string, never epoch for birthdays |
| **Unix epoch** | OK internal; document seconds vs ms |
| **tRPC/SuperJSON** | Consistent `Date` policy end-to-end |

### 1.3 Logging & tracing

| Practice | Detail |
|----------|--------|
| **Log timestamps UTC** | Collectors may render local for humans |
| **Trace time** | Same clock domain |
| **Audit events** | `occurred_at` timestamptz + actor TZ optional display |

### 1.4 “Whose day is it?”

| Metric | Boundary |
|--------|----------|
| **Platform ops (error budgets)** | UTC day OK |
| **Tenant billing period** | Contract TZ or UTC — **document** |
| **Product “daily digest”** | Tenant (or user) IANA zone ⭐ |
| **Analytics cohort “signed up on”** | Usually UTC or account TZ — pick one |

```text
Never:
  GROUP BY date_trunc('day', created_at)  -- without AT TIME ZONE policy
Without:
  explicit AT TIME ZONE 'UTC' or tenant zone conversion
```

---

## 2. Temporal & date libraries (server-side)

| # | Option | Server role | Stance |
|---|--------|-------------|--------|
| **1** | **Temporal** (native or `@js-temporal/polyfill`) | Correct PlainDate / Instant / ZonedDateTime | ⭐ **Strategic** |
| **2** | **Luxon** | Strong zones/intervals on Node today | ⭐ Pragmatic domain |
| **3** | **date-fns + date-fns-tz** | Functional ops; careful civil dates | ⭐ Light server use |
| **4** | **Day.js + utc/timezone** | Small; plugin discipline | OK if already standard |
| **5** | **Moment + moment-timezone** | Legacy | ❌ No new code |
| **6** | **Postgres date ops** | Set-based reporting | ⭐ Heavy analytics in SQL |
| **7** | **Python `zoneinfo` / Java `java.time`** | Polyglot workers | Use platform standard |

### Server policy recommendation

```text
Boundaries (API/DB): ISO strings / timestamptz
Domain:
  - Instants → Instant / Date UTC
  - Civil → PlainDate / string YYYY-MM-DD
  - Zoned rules → ZonedDateTime or Luxon DateTime with zone
Display (email/PDF): convert with recipient or tenant IANA + Intl
```

| Do | Don’t |
|----|-------|
| One primary date lib in server packages | Temporal + Luxon + Moment soup |
| Explicit zone on convert | `new Date(y, m, d)` in server for business dates |
| Test DST transitions | Only test mid-summer UTC |

### Node gotchas

| Gotcha | Mitigation |
|--------|------------|
| `Date` is instant only | Don’t use for “calendar day” math without zone |
| `toLocaleString` depends on host TZ | Set process TZ=UTC; format with explicit zone |
| `setHours` local | Avoid; use Temporal/Luxon |
| ISO parse without `Z` | Treat as **local** in ES — always include offset/`Z` on wire |
| Cron packages default host TZ | Configure UTC or named zone |

**Process default:** `TZ=UTC` in containers (pair with ops-deploy). Application still accepts tenant zones for **business** rules.

---

## 3. Cron & scheduler TZ pitfalls

### 3.1 Layers of scheduling

| Layer | Examples | Notes |
|-------|----------|-------|
| **OS crontab** | Host cron | Host TZ dependent — fragile on containers |
| **K8s CronJob** | `schedule` + optional TZ (newer) | Pin TZ field |
| **App schedulers** | node-cron, BullMQ repeat, Agenda | Config zone carefully |
| **Managed** | EventBridge Scheduler, Cloud Scheduler, Inngest | Explicit TZ in rule ⭐ |
| **DB-driven** | `next_run_at` worker | Best for per-tenant schedules ⭐ |

### 3.2 Classic footguns

| Footgun | What happens | Fix |
|---------|--------------|-----|
| **Cron “0 9 * * *” on UTC server** | 09:00 UTC ≠ 09:00 user | Store IANA + compute next local |
| **Cron on server with `TZ=America/New_York`** | Deploy moves region → schedule shifts | Force UTC process; explicit zones in rules |
| **Fixed offset `UTC+8`** | DST regions wrong; politics change offsets | IANA only |
| **“Every 24 hours” from first run** | Drift from wall clock | Calendar-based cron/RRULE |
| **DST spring forward** | Local 02:30 may not exist | Library policy: skip / shift |
| **DST fall back** | Local 01:30 twice | Library policy: first/second |
| **Multiple replicas all fire cron** | Duplicate side effects | Lease / leader / external scheduler |
| **Month-end `31st`** | Skips short months | Use last-day rules deliberately |

### 3.3 Patterns that work

#### A. Platform UTC cron → fan-out (simple)

```text
Every 1 minute (UTC managed scheduler)
  → worker claims due rows where next_run_at <= now()
  → process → compute next_run_at in tenant TZ
```

⭐ **Default for multi-tenant digests, trials, dunning.**

#### B. Explicit TZ cron expression

```text
rule: "0 9 * * 1-5"
timezone: "Europe/Berlin"
engine: EventBridge / croner / luxon-based next()
```

Document engine’s DST behavior.

#### C. One-shot delay

```text
run_at = instant UTC
enqueue delayed job / sleep until
```

Use queue delays (BullMQ/Inngest) not `setTimeout` in web process.

### 3.4 Computing `next_run_at`

```text
given: schedule (cron or rrule), zone, after_instant
  → next wall time in zone
  → convert to UTC instant
  → store next_run_at timestamptz
```

| Library approach | Notes |
|------------------|-------|
| **cron-parser / croner** | Pass TZ option |
| **Temporal ZonedDateTime** | Add duration carefully for civil rules |
| **rrule + luxon** | Complex recurrences |

**Tests required:** America/New_York March & November; Asia/Tokyo (no DST); Australia/Lord_Howe (30-min DST) if you claim global.

---

## 4. Lease & lock patterns

### 4.1 When you need them

| Work | Without lock | With lock/lease |
|------|--------------|-----------------|
| **Cron on 3 API replicas** | Triple send email | Single winner |
| **Payment capture retry** | Double capture risk | Idempotency key **and** row lock |
| **Migration** | Parallel DDL chaos | Advisory lock |
| **Outbox publisher** | Dup publish | Lease batch |
| **Resource edit** | Lost update | Optimistic version or FOR UPDATE |

### 4.2 Pattern catalog

| # | Pattern | Mechanism | Best for | Stance |
|---|---------|-----------|----------|--------|
| **1** | **DB row lease** | `locked_until`, `locked_by`, conditional UPDATE | Job rows, outbox | ⭐ **Default** |
| **2** | **Postgres advisory lock** | `pg_try_advisory_lock` | Migrations, singleton per DB | ⭐ |
| **3** | **SELECT … FOR UPDATE SKIP LOCKED** | Queue table workers | High-throughput job tables | ⭐ |
| **4** | **Redis SET NX PX** | Token + TTL | Fast ephemeral mutex | ⭐ Simple cases |
| **5** | **Redlock** | Multi-Redis lock | Controversial; multi-key | ⚠️ Prefer single Redis or DB |
| **6** | **ZooKeeper/etcd election** | Strong coordination | Large distributed systems | Heavy |
| **7** | **Optimistic version** | `version` column | User edits | ⭐ Contended resources |
| **8** | **Idempotency key** | Unique constraint | Payments, webhooks | ⭐ **Always with locks** |

**Rule:** Locks prevent concurrent **entry**; **idempotency** prevents duplicate **effects**. You usually need both for money.

### 4.3 Row lease recipe ⭐

```sql
UPDATE jobs
SET locked_by = $worker_id,
    locked_until = now() + interval '30 seconds',
    status = 'running'
WHERE id = (
  SELECT id FROM jobs
  WHERE status = 'queued' AND run_at <= now()
    AND (locked_until IS NULL OR locked_until < now())
  ORDER BY run_at
  FOR UPDATE SKIP LOCKED
  LIMIT 1
)
RETURNING *;
```

| Concern | Practice |
|---------|----------|
| **TTL** | Short (15–60s) + heartbeat extend for long jobs |
| **Fencing token** | Monotonic `lease_generation`; ignore stale workers |
| **Completion** | Clear lock; set terminal status in same TX as side-effect markers |
| **Crash** | Lease expires → another worker retries (idempotent handler) |
| **Clock** | Use **DB `now()`** for lease comparisons, not app clock alone |

### 4.4 Advisory lock recipe

```text
migrate:
  acquired = pg_try_advisory_lock(MIGRATION_LOCK_KEY)
  if !acquired: exit 0 or wait
  run migrations
  unlock
```

### 4.5 Redis mutex (simple)

```text
SET lock:digest-tenant:{id} {token} NX PX 30000
... do work ...
delete only if token matches (Lua/check)
```

| Risk | Mitigation |
|------|------------|
| **GC pause holds lock past TTL** | Fencing tokens; keep critical section small |
| **Dual Redis without consensus** | Don’t invent Redlock lightly |
| **Lock then long external HTTP** | Prefer lease on job row; unlock before slow IO when possible |

### 4.6 Leader election vs job table

| Approach | When |
|----------|------|
| **No leader; all poll with SKIP LOCKED ⭐** | Most SaaS job systems |
| **Single leader schedules, workers execute** | Complex graph scheduling |
| **K8s leader election** | Controllers / operators |

Prefer **dumb workers + smart due rows** over sticky leaders for product jobs.

---

## 5. Scheduling product features (backend)

| Feature | Backend model |
|---------|---------------|
| **Trial ends** | `trial_ends_at` timestamptz; worker demotes after |
| **Dunning retries** | `next_attempt_at` + attempt count |
| **Scheduled publish** | `publish_at` UTC; worker publishes |
| **Booking slots** | Store UTC instants; display in resource TZ |
| **Business hours** | Weekly rules in IANA zone; compute windows → UTC |
| **SLA deadlines** | Duration in business hours ≠ 24×7 wall time |

**Booking:** Persist `starts_at`/`ends_at` as absolute instants; store `timezone` for reschedule UX and DST-safe moves.

---

## Pattern index (ranked defaults)

| # | Pattern | Stance |
|---|---------|--------|
| **1** | UTC storage + IANA for human rules | ⭐ |
| **2** | `timestamptz` + `date` types correctly | ⭐ |
| **3** | Temporal or Luxon for server domain TZ math | ⭐ |
| **4** | Due-row scheduler (`next_run_at`) + workers | ⭐ Multi-tenant |
| **5** | SKIP LOCKED / row leases | ⭐ |
| **6** | Explicit TZ on every cron rule | ⭐ |
| **7** | Idempotent handlers + unique keys | ⭐ |
| **8** | Process `TZ=UTC` in containers | ⭐ |
| **9** | Advisory lock for migrations | ⭐ |
| **10** | Managed scheduler for coarse ticks | Strong option |

---

## Decision tree

```text
What kind of value?
  Instant → UTC timestamptz ⭐
  Civil date → DATE / PlainDate ⭐
  “9am for this tenant” → rule + IANA → next UTC instant ⭐

Library?
  New domain-heavy → Temporal (polyfill OK) ⭐
  Existing Luxon/date-fns → stick to one

Recurring jobs multi-tenant?
  → next_run_at rows + poll workers + SKIP LOCKED ⭐
  → not host crontab alone

Cron expression?
  → Always pair with timezone field
  → Prefer UTC cron that fans out to due rows

Singleton / mutual exclusion?
  → Prefer DB lease or advisory lock ⭐
  → Redis NX for simple short mutex
  → Idempotency always for side effects

DST edge?
  → Write tests; define skip/shift policy
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | timestamptz UTC; Temporal/Luxon for zoned rules; tenant digests via next_run_at + SKIP LOCKED leases; process TZ=UTC; no host cron |
| **Domain** | Backend |
| **Why** | Multi-instance safe; DST-correct; one timeline for audit |
| **Rejected** | timestamp without TZ; Moment; replica-local cron without lock |
| **Debt risk** | Low if DST tests exist |
| **Source** | docs/backend/research/server-time-scheduling-2026.md |
```

---

## Recommended stacks

| Concern | Pick |
|---------|------|
| **DB time** | Postgres `timestamptz` + `date` |
| **App domain** | Temporal polyfill **or** Luxon (one) |
| **Job runner** | BullMQ / Inngest / FOR UPDATE SKIP LOCKED table |
| **Coarse tick** | EventBridge / Cloud Scheduler / K8s CronJob **UTC** every minute |
| **Locks** | DB leases + advisory for migrate |
| **Container** | `TZ=UTC` |
| **Tests** | Frozen clock (e.g. `@sinonjs/fake-timers`) + TZ fixtures |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Store local wall time as UTC | Convert properly or store zone |
| `timestamp` columns “for simplicity” | `timestamptz` |
| Server host TZ = office TZ | UTC + explicit zones |
| Three replicas each run `node-cron` email | Leased due rows |
| `setTimeout(24h)` in web dyno | Durable job `run_at` |
| Compare leases with app `Date.now()` only | DB `now()` |
| Redlock across flaky multi-region Redis | DB lock or single Redis + TTL discipline |
| Moment in new modules | Temporal/Luxon/date-fns |
| Assume 1 day = 86400s for civil schedules | Calendar arithmetic |
| Silent DST policy | Document + test |

```text
“Cron at 0 0 * * * deletes expired trials”
  on 5 web dynos without lock
  → 5× side effects, racey updates, angry customers
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| UTC instants in DB/API | Ambiguous local timestamps |
| IANA zones for business rules | Fixed offsets as identity |
| Explicit cron TZ | Depend on container locale |
| Leases + idempotency | Hope for single instance |
| Test DST transitions | Only happy-path noon UTC |
| Freeze time in unit tests | Live-clock flaky tests for deadlines |

---

## References

- TC39 Temporal proposal / docs  
- PostgreSQL date/time types (`timestamptz`)  
- IANA Time Zone Database  
- croner / node-cron TZ options  
- BullMQ repeatable jobs & stalled jobs  
- Postgres `FOR UPDATE SKIP LOCKED` job queue pattern  
- Martin Kleppmann on Redlock (cautions)  
- Falsehoods programmers believe about time  
- AWS EventBridge Scheduler timezone docs  

**Last research pass:** 2026-07-17
