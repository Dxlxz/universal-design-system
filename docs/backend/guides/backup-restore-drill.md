# Backup & restore drill

**Purpose:** Prove that **Postgres (and critical object storage) backups restore for real** — on a schedule, with RPO/RTO targets, ownership, and a runbook — not “we assume the cloud backs up.”  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-backup-dr-2026.md`](../../research/top-backup-dr-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-object-storage-2026.md`](../../research/top-object-storage-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-observability-2026.md`](../../research/top-observability-2026.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Documented RPO/RTO + actual restore drill | Checkbox “backups enabled” never tested |
| Automated backups + retention | Only manual laptop dumps |
| Encrypted backups; access-controlled | Public bucket of `pg_dump` |
| Runbook a second engineer can follow | Tribal knowledge on one laptop |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Any production Postgres | **Managed automated backups + quarterly restore drill** ⭐ |
| “We only have staging data” | Still drill — staging is not prod RPO |
| Multi-region DR | Explicit promotion plan beyond this guide |

**Do not use:** developer laptops as the only backup offsite; restoring over prod without a freeze plan.

---

## Prerequisites

- Production DB (Neon/RDS/Fly Postgres/etc.) with backup feature **on**.
- Place to restore: isolated instance or temporary branch.
- Secrets access for restore environment.
- Owner (role) + calendar cadence.

---

## Architecture sketch

```text
Prod Postgres ──continuous/WAL or snapshots──► Backup store (provider)
                      │
                      │ restore drill
                      ▼
             Scratch Postgres (not prod DNS)
                      │
                      ▼
             App smoke tests / row counts / checksum queries
```

```text
Also backup:
  - object storage critical prefixes (or versioning)
  - encryption keys / secret recovery path (not the secrets in git)
```

---

## Step-by-step

### 1. Write targets

| Metric | Example SaaS starter |
|--------|----------------------|
| **RPO** | ≤ 24h (better: ≤ 1h with PITR) |
| **RTO** | ≤ 4h to accept traffic on restored data |
| Retention | 7–30 daily; longer monthly if compliance |

Publish in ops doc; don’t invent per-incident.

### 2. Enable provider backups

| Provider class | Action |
|----------------|--------|
| Neon | PITR / branches — know window |
| RDS | Automated backups + PITR |
| Fly Postgres | Snapshot/volume story per current Fly docs |
| Self-host | `pgBackRest` / WAL-G — not ad-hoc only |

Confirm **encryption** and **region**.

### 3. Logical dump (optional extra)

```bash
# sketch — scheduled job or CI with secrets
pg_dump "$DATABASE_URL" -Fc -f "backup-$(date -u +%Y%m%d).dump"
# upload to private bucket with SSE
```

Useful portable insurance; still test restore.

### 4. Restore drill procedure (runbook)

1. Announce drill (no prod write freeze required if restoring **elsewhere**).  
2. Create **scratch** database/instance.  
3. Restore latest backup / PITR to timestamp T.  
4. Point a **local or ephemeral API** at scratch `DATABASE_URL` (read-only if possible).  
5. Smoke:
   - row counts for critical tables  
   - login / one billing entitlement row  
   - random sample business object  
6. Record duration = measured RTO sample.  
7. Destroy scratch securely.  
8. File notes: gaps, owner, next date.

### 5. Object storage

| Risk | Mitigation |
|------|------------|
| Accidental delete | Versioning + lifecycle |
| Bad deploy wiping prefix | Separate buckets prod/staging |
| Ransomware | Object lock / immutability if threat model needs |

Drill: restore one critical object version to a temp key.

### 6. Application considerations

- After hard restore, **invalidate** sessions if tokens were issued after RPO point.  
- Stripe/webhooks: ledger may need reconcile ([stripe-webhooks-ledger](./stripe-webhooks-ledger.md)).  
- Search indexes: rebuild from DB ([meilisearch-index-pipeline](./meilisearch-index-pipeline.md)).  
- Queues: Redis jobs are usually **not** your SSOT — expect re-drive from outbox/DB.

### 7. Cadence

| Activity | Cadence |
|----------|---------|
| Automated backups | Continuous / daily |
| Restore drill | Quarterly ⭐ minimum |
| Access review to backups | Semi-annual |

### 8. Alerting

- Backup job failed.  
- Retention misconfigured.  
- Storage fill for self-hosted.

---

## Security notes

| Rule | Why |
|------|-----|
| Backups as sensitive as prod DB | Full PII dump |
| Least privilege restore roles | Insider risk |
| Encrypt in transit and at rest | Default |
| Don’t restore prod backups onto shared uncontrolled laptops | Leak |
| Scrub logs of connection strings | Credential leak |

---

## Verify

- [ ] Provider UI shows successful recent backups.
- [ ] Written RPO/RTO exist.
- [ ] Last restore drill date < 90 days (or stricter policy).
- [ ] Scratch restore completed with smoke evidence.
- [ ] Object versioning (if needed) confirmed.
- [ ] Post-restore search/queue notes understood.

```bash
# example logical restore sketch
pg_restore -d "$SCRATCH_DATABASE_URL" --clean --if-exists backup.dump
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`preview-env-database.md`](./preview-env-database.md) | Non-prod data hygiene |
| [`cron-jobs.md`](./cron-jobs.md) | Scheduled dump jobs |
| [`deploy-api-fly.md`](./deploy-api-fly.md) | Where prod lives |
| [`stripe-webhooks-ledger.md`](./stripe-webhooks-ledger.md) | Reconcile after restore |

---

## Decision block template

```text
Decision: Prod Postgres = provider PITR/automated backups; restore drill quarterly to scratch
Rejected: untested backups; laptop-only dumps as DR
RPO/RTO: <fill in>
```
