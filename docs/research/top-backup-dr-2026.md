# Top backup & disaster recovery (2026 research)

**Purpose:** Define **RPO/RTO**, back up **Postgres** (and adjacent state), choose multi-region only when justified, and **prove restores** — so UDS products don’t treat “daily backup checkbox” as safety.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** DR is infrastructure, but **degraded mode UX** is product: maintenance banners, read-only mode, status with **icon + label + color** (`warning` degraded, `danger` outage). Never emoji-only status. Use `@uds/react` Alert/Empty patterns.  
**Companions:** [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) · [`top-hosting-2026.md`](./top-hosting-2026.md) · [`top-object-storage-2026.md`](./top-object-storage-2026.md) · [`top-observability-2026.md`](./top-observability-2026.md) · [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) · [`top-finops-cloud-cost-2026.md`](./top-finops-cloud-cost-2026.md)

Sources: AWS/GCP/Azure backup & RDS/Aurora guides; Postgres PITR / WAL archiving; Neon/Supabase/PlanetScale backup models; NIST/ISO continuity concepts; “restore drills” SRE practice; multi-region cost vs availability writeups 2025–2026.

---

## RPO & RTO (define before tools)

| Term | Meaning | Product question |
|------|---------|------------------|
| **RPO** (Recovery Point Objective) | Max **data loss** tolerated (time) | How many minutes of writes can we lose? |
| **RTO** (Recovery Time Objective) | Max **downtime** tolerated | How long can the app be unavailable/degraded? |

| Example tier | RPO | RTO | Typical design |
|--------------|-----|-----|----------------|
| **Hobby / internal tool** | 24h | 24–48h | Daily snapshots; manual restore |
| **Standard SaaS ⭐** | 5–60 min | 1–4h | Continuous WAL / provider PITR; runbook restore |
| **Business-critical** | Seconds–5 min | <1h | HA primary+standby; rehearsed failover |
| **Regulated / money path** | Near-zero | Minutes | Multi-AZ always; multi-region maybe; frequent drills |

**Rule:** Marketing “99.99%” without RPO/RTO and restore evidence is fiction. Write numbers in a short DR doc per product.

```text
If RPO = 24h → daily backups may suffice
If RPO = 15m → need PITR / continuous backup
If RTO = 4h  → restore-to-new-instance runbook is OK
If RTO = 5m  → automated failover, not “page human to untar”
```

---

## What you must protect (state inventory)

| State | Examples | Backup approach |
|-------|----------|-----------------|
| **Primary DB** | Postgres | ⭐ PITR + snapshots |
| **Object storage** | S3/R2 uploads | Versioning + replication / cross-account |
| **Redis / cache** | Sessions, jobs | Usually **rebuildable** — document if not |
| **Queue** | SQS, etc. | Prefer durable queue settings; not always “backed up” |
| **Secrets** | API keys | Vault/Doppler recovery; not only in one human head |
| **Infra** | IaC state | Remote state backend + versioning |
| **Git** | Code | Multi-remote / forge durability (usually OK) |
| **Analytics warehouse** | Events | Separate retention; often re-pointable |
| **Feature flags** | Config | Export/backup provider config |
| **Email/DNS** | Registrar, DNS | Registrar lock; export zone |

**UDS apps:** Code+tokens are in git; **user data in Postgres + uploads** is usually the crown jewels.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Backups untested = not backups** | Restore drills required |
| **RPO/RTO written** | Tool choice follows numbers |
| **Automate backup; runbook restore** | Human memory fails at 3am |
| **Off-instance / off-account copy** | Ransomware & account compromise |
| **Encrypt backups** | Same sensitivity as prod data |
| **Retention ≠ compliance theater** | Legal hold vs cost-aware lifecycle |
| **Multi-region is a product decision** | Cost + complexity; not default |
| **HA ≠ DR** | Multi-AZ survives AZ loss; not region loss or bad migration |
| **Idempotent migrations + backup before** | Schema deploys can brick data |
| **Degraded UX planned** | Read-only / status page beats silent corruption |
| **Secrets for restore pre-shared** | Who can decrypt? Who can promote? |
| **Don’t backup only the VM disk** | DB consistency matters (quiesce/PITR) |

---

## Top capabilities & tools

| # | Name | Role | Best for | Stance |
|---|------|------|----------|--------|
| **1** | **Documented RPO/RTO + state inventory** | Governance | Any product | ⭐ **First artifact** |
| **2** | **Managed Postgres continuous backup / PITR** | DB | Neon, RDS, Cloud SQL, Supabase, Aura… | ⭐ **Default DB path** |
| **3** | **Postgres WAL archiving / base backups** | Self-managed | DIY Postgres | When you own VMs |
| **4** | **Snapshot + retention policy** | Point copies | Fast rollback, long retention | ⭐ Complement PITR |
| **5** | **Cross-account / cross-region copy** | Isolation | Ransomware, region loss | ⭐ For serious SaaS |
| **6** | **Object versioning + lifecycle** | Files | Undelete uploads | ⭐ Default for buckets |
| **7** | **Logical dumps** (`pg_dump`) | Portability | Migrations, vendor exit | Periodic, not only PITR |
| **8** | **Restore drills (game days)** | Proof | Trust | ⭐ **Mandatory cadence** |
| **9** | **Multi-AZ HA** | Availability | AZ failure | ⭐ Prod default on cloud DBs |
| **10** | **Multi-region DR** | Region loss | Strict RTO/RPO geo | **Opt-in** — not default |

**Honorable:** Barman, pgBackRest, WAL-G, Litestream (SQLite), Velero (K8s), AWS Backup, Azure Backup, GCP Backup for GKE/SQL, Point-in-time for Redis only if persistence required, status page (Statuspage/Instatus), chaos drills, immutable S3 object lock for ransom resistance.

---

## Comparison matrix — DB protection

| Approach | Typical RPO | Typical RTO | Ops debt | Cost | When |
|----------|-------------|-------------|----------|------|------|
| **No backup** | ∞ | ∞ | None until disaster | $0 | Never for real users |
| **Daily `pg_dump` only** | ≤24h | Hours | Low | Low | Hobby / low stakes |
| **Managed PITR ⭐** | Minutes | Hours (restore) | **Low** | Med | Most SaaS |
| **HA multi-AZ + PITR** | Minutes | Minutes–hours | Low–Med | Med | ⭐ Prod standard |
| **Sync standby same region** | Seconds | Minutes | Med | Med–High | Tight RTO |
| **Async cross-region replica** | Seconds–minutes | Minutes–hours | High | High | Region DR |
| **Active-active multi-region** | Near-zero | Near-zero | **Very high** | Highest | Rare; product-shaped |

---

## Postgres backups (deep)

### Managed providers (preferred)

| Provider class | What you get | You still must |
|----------------|--------------|----------------|
| **RDS / Aurora** | Automated backups, PITR, snapshots | Test restore; copy out; parameter groups |
| **Cloud SQL** | Similar | Same |
| **Neon** | Branches/PITR-style history | Understand restore UX & limits |
| **Supabase** | Daily + PITR on plans | Plan tier vs RPO needs |
| **Bit.io-class / others** | Varies | Read the RPO fine print |

**Rule:** Know **retention window**, **PITR granularity**, and **restore target** (new instance vs in-place).

### Self-managed Postgres

| Tool | Notes |
|------|-------|
| **pgBackRest** | Strong full/diff/incr + WAL |
| **WAL-G** | WAL + base to object storage |
| **Barman** | Traditional WAL archiving ops |
| **`pg_dump` / `pg_dumpall`** | Logical; portable; slower large DBs |

**Consistent backups:** Prefer PITR/WAL methods over live filesystem snapshots without freeze/agent support.

### What to schedule

| Artifact | Frequency | Keep |
|----------|-----------|------|
| Continuous WAL / PITR | Continuous | Provider window (e.g. 7–35 days) |
| Daily snapshot | Daily | 7–30 days |
| Weekly long retention | Weekly | 8–12 weeks |
| Monthly / compliance | Monthly | Per legal |
| Logical dump offsite | Weekly | Vendor exit insurance |

### Restore types

| Restore | Use |
|---------|-----|
| **PITR to timestamp** | Accidental DELETE; bad migration |
| **Snapshot restore** | Known good day |
| **Logical import** | Cross-engine / surgical |
| **Clone/branch** (Neon etc.) | Dev investigation without prod touch |

---

## Multi-AZ vs multi-region

| | Multi-AZ HA | Multi-region DR |
|--|-------------|-----------------|
| **Survives** | One AZ failure | Region outage (if designed) |
| **Default for SaaS?** | ⭐ **Yes** on managed DB | **No** |
| **Cost** | Modest | High (data transfer, dual footprint) |
| **App changes** | Usually transparent | Failover DNS, config, latency, sometimes multi-writer pain |
| **Data loss on failover** | Usually none (sync) | Async replica may lose seconds–minutes |

**When multi-region is justified:** contractual RTO/RPO, regulated geo, proven single-region outage cost > multi-region bill.

**When not:** Early SaaS; “resume on status page” acceptable; team can’t drill failover quarterly.

---

## Application & platform DR

| Component | Practice |
|-----------|----------|
| **Stateless app (Vercel/Fly)** | Redeploy from git; multi-region optional |
| **Object storage** | Versioning; replicate critical buckets; CDN origin failover |
| **Auth provider** | Vendor status + export users if possible; don’t invent dual IdP day one |
| **DNS** | Short TTL only if you need fast cutover; registrar lock |
| **CI** | Can rebuild; not a data plane |
| **Terraform state** | Versioned backend; separate from app account if paranoid |
| **Secrets** | Recovery path documented; break-glass accounts |

---

## Restore drills ⭐ (non-negotiable)

Untested backups fail in creative ways: wrong IAM, expired keys, encryption keys lost, dump incompatible, restore exceeds RTO.

| Drill | Cadence | Success criteria |
|-------|---------|------------------|
| **File restore** | Monthly | Restore one object version |
| **DB PITR to staging** | **Quarterly ⭐** | App boots against restored DB; checksum sample |
| **Full failover game day** | 1–2× / year | Meet RTO; communications work |
| **Ransomware tabletop** | Yearly | Offline copy reachable; roles clear |
| **Backup IAM review** | Quarterly | Least privilege; no public dump buckets |

**Drill log:** date, RPO/RTO measured, issues, owners, fix date. Store next to runbooks.

**Safety:** Restore into **isolated** account/project; never overwrite prod to “test.”

---

## Runbook essentials (minimum content)

```text
1. Severity & who is on call
2. Status page / user comms template
3. What “good” looks like (health checks)
4. Decision: restore vs failover vs read-only
5. Exact commands / console clicks for PITR
6. Secrets & cloud roles required
7. Verification queries (row counts, canary user)
8. Cutover DNS / config
9. Write path re-enable
10. Postmortem template
```

**UDS UI during incident:**

| State | Pattern |
|-------|---------|
| Read-only | Banner `warning` + disabled mutations |
| Hard down | Status page + maintenance empty |
| Partial (uploads down) | Feature-scoped error, rest works |

---

## Ransomware & immutability

| Control | Why |
|---------|-----|
| **Immutable object lock / vault** | Attacker with prod creds can’t delete all copies |
| **Separate backup account** | Blast radius |
| **MFA + break-glass** | Human recovery |
| **Least-privilege CI** | Pipelines shouldn’t delete backup vaults |
| **Versioning on** | Soft-delete recovery |

---

## Anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|--------------|--------------|------------|
| Backups never restored | False confidence | Quarterly drill |
| Only same-disk snapshots | Host loss = data loss | Off-box object storage |
| RPO “best effort” undocumented | Wrong tooling | Write numbers |
| Multi-region theater | Cost without drills | Single region + PITR + drill |
| `pg_dump` from cron to same server | Illusory | Offsite + managed PITR |
| Infinite retention everything | Bill shock | Tiered lifecycle |
| Backup encryption keys only in prod | Circular failure | Separate key custody |
| Failover untested DNS | RTO blown | Game day |
| Cache as source of truth | Silent loss | Rebuildable or persist deliberately |
| Schema migrate without backup window | Unrecoverable migrate | Snapshot/PITR mark pre-migrate |
| Ignoring uploads bucket | Users lose files | Versioning + backup policy |
| Status emoji on Twitter only | Users uninformed | Status page + in-app banner |

---

## Decision tree

```text
Write RPO/RTO for the product
  →

User data in managed Postgres?
  → Enable continuous backup / PITR
  → Multi-AZ for prod
  → Cross-account snapshot copy if business-critical
  → Quarterly restore to isolated env

Self-managed Postgres?
  → pgBackRest or WAL-G to object storage
  → Monitor WAL lag/archive failures as pages

Object uploads?
  → Versioning + lifecycle
  → Replicate or cross-account if crown jewels

RTO minutes & region resilience required?
  → Design multi-region deliberately
  → Else: multi-AZ + restore runbook is enough

After any backup design:
  → Schedule restore drill
  → Document degraded UX
```

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Written RPO/RTO (e.g. 15m / 4h); managed Postgres PITR + multi-AZ; bucket versioning; quarterly isolated restore drills; multi-region only if contract requires |
| **Domain** | Ops |
| **Why** | Matches standard SaaS risk; proves recoverability; avoids multi-region debt |
| **Rejected** | Untested daily dump on same box; multi-region without drills; infinite retention |
| **Debt risk** | Low if drills stay on calendar |
| **Source** | docs/research/top-backup-dr-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Define RPO/RTO first | Buy tools then invent objectives |
| Managed PITR for Postgres | Rely only on weekly dumps for SaaS |
| Off-account copies for critical | All backups in prod account only |
| Quarterly restore drills | “We enabled the checkbox” |
| Encrypt + retain with policy | Eternal undifferentiated storage |
| Plan read-only UX | Silent data corruption UX |
| Multi-AZ prod DB | Single-AZ “to save $12” for paid users |
| Multi-region when justified | Multi-region for portfolio glory |

---

## Snapshot defaults

| Context | Default |
|---------|---------|
| Early SaaS | Managed DB **PITR** + multi-AZ; daily snapshot retention; **quarterly restore drill** |
| RPO | **≤15–60 min** (know provider window) |
| RTO | **1–4 h** with runbook (tighter needs automation) |
| Uploads | **Versioning** on |
| Multi-region | **Off** until requirements say on |
| Cache/queue | Rebuildable unless proven otherwise |
| Proof | Drill log + runbook next to on-call docs |

---

*Last research pass: 2026-07-17*
