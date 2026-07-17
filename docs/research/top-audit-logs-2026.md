# Top audit logs (2026 research)

**Purpose:** Decide **what to log, how to store it immutably, and how to present** actor / resource / action timelines for security, support, and compliance — without building a second analytics product or dumping raw JSON on users.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Audit UIs use `@uds/react` / `.uds-*`, semantic tokens; filters + table/timeline with **loading / empty / error**; status = **icon + label + color** for severity outcomes; export is an explicit action; no emoji-only event types; no dual “admin skin.”  
**Default:** **Append-only audit events** with **actor + tenant + action + resource + timestamp + outcome**; queryable store (Postgres early → dedicated/immutable when compliance requires); **admin filter UI + CSV/JSON export**. Product analytics (PostHog) is **not** your audit SSOT.

Sources: OWASP logging cheat sheet, SOC 2 / ISO 27001 audit evidence practice, CloudTrail / activity log product patterns, immutable storage & WORM notes, GDPR access/deletion tension with audit retention, enterprise admin “Activity” UX (GitHub, Google Workspace, Stripe) 2025–2026.

**Companions:** [`top-observability-2026.md`](./top-observability-2026.md) · [`top-analytics-telemetry-2026.md`](./top-analytics-telemetry-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-multi-tenancy-2026.md`](./top-multi-tenancy-2026.md) · [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) · [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md)

---

## Core problems (don’t mix them)

| Problem | Audience | Prefer |
|---------|----------|--------|
| **Security forensics** | Sec / eng | Immutable, detailed, long retention |
| **Compliance evidence** | Auditors | Controlled access, export, retention policy |
| **Customer admin trust** | Tenant admins | Human-readable activity feed |
| **Support debugging** | CS / eng | Correlation ids, actor, before/after |
| **Product analytics** | Growth | PostHog/etc. — **different system** |
| **App debug logs** | Eng | OTel/Loki — **not** customer audit UI |

**Hard rule:** **Audit log ≠ application log ≠ product analytics.** Three jobs, three pipelines (they may share infra, not schemas or retention intent).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Append-only** | Updates/deletes destroy evidentiary value |
| **Actor + action + resource** | Minimum viable forensic triple (+ tenant, time) |
| **Server-emitted only** | Never trust client “I logged X” |
| **Tenant-scoped queries** | No cross-org audit leakage |
| **Outcome recorded** | success / deny / failure |
| **PII minimization** | Log references, not secrets / full card numbers |
| **Retention policy explicit** | Compliance vs storage cost |
| **Access to audit is privileged** | `audit:read` permission |
| **UI trio** | Loading / empty / error on activity views |
| **Status semantic** | Denied vs success — icon + label + color |
| **Export is deliberate** | Authz + rate limit + audit the export itself |
| **No dual admin DS** | Same UDS table/filters |

---

## What to log (ranked event classes)

| # | Class | Examples | Default |
|---|-------|----------|---------|
| **1** | **Authn** | Sign-in, sign-out, MFA enroll/fail, password change | ⭐ Always |
| **2** | **Authz denials** | 403 on sensitive resources | ⭐ Always (sample noise carefully) |
| **3** | **Tenant membership** | Invite, accept, role change, remove | ⭐ Always |
| **4** | **Permission / policy changes** | Role catalog edits, API keys | ⭐ Always |
| **5** | **Data lifecycle** | Export, bulk delete, restore | ⭐ Always |
| **6** | **Billing** | Plan change, payment method update | ⭐ When billed product |
| **7** | **Resource CRUD (sensitive)** | Project delete, secret rotate | ⭐ High-value resources |
| **8** | **Admin / impersonation** | Support view-as | ⭐ Always if exists |
| **9** | **Integration** | Webhook secret rotate, OAuth connect | ⭐ When integrations |
| **10** | **Low-value read spam** | Every GET list | ❌ Usually exclude or sample |

**Honorable:** Feature flag admin changes, environment promote, production deploy markers (often separate CD audit), consent changes (privacy), SCIM sync events.

**Do not log:** Passwords, session tokens, raw PANs, full SSO assertions, unrestricted request bodies with secrets.

---

## Event model (canonical shape)

| Field | Required | Notes |
|-------|----------|-------|
| **id** | Yes | ULID/UUID |
| **timestamp** | Yes | UTC instant |
| **tenant_id** | Yes* | *Platform-level events may be null with care |
| **actor** | Yes | `{ type: user\|api_key\|system\|support, id, label? }` |
| **actor_ip** / **user_agent** | Recommended | Fraud / session context |
| **action** | Yes | Stable string `member.role.update` |
| **resource** | Yes | `{ type, id, label? }` |
| **outcome** | Yes | `success` \| `denied` \| `failure` |
| **severity** | Optional | Diff summary — **redact secrets** |
| **correlation_id** | Recommended | Request / trace id |
| **severity_hash** | Optional | Integrity check |

```text
actor --performs--> action --on--> resource --in--> tenant @ time → outcome
```

**Action naming:** `domain.entity.verb` — stable, greppable, i18n keys map to labels in UI.

---

## Storage options (ranked)

| # | Store | Immutability | Query UX | Stance |
|---|-------|--------------|----------|--------|
| **1** | **Postgres append-only table** | App discipline + revoke UPDATE/DELETE | Great for in-app UI | ⭐ **Default early** |
| **2** | **Postgres + partition by time** | Same + cheaper retention drop | Good | ⭐ Growth |
| **3** | **Object storage WORM / legal hold** | Strong | Export/batch | Compliance archive |
| **4** | **ClickHouse / OLAP** | Append culture | Fast analytics | High volume |
| **5** | **OpenSearch / ES** | Index care | Full-text search | Ops-heavy |
| **6** | **Cloud audit bus** (CloudTrail-class) | Provider | Cloud-native | Infra, not product UI |
| **7** | **Customer SIEM export** (webhook/S3) | Customer-controlled | External | Enterprise feature |
| **8** | **Application log pile only** | Weak | Poor | ❌ Not an audit program |

| Signal | Pick |
|--------|------|
| MVP B2B admin “Activity” | Postgres ⭐ |
| Huge volume, rare UI | OLAP + sampled UI |
| SOC2 “can’t alter logs” narrative | DB grants + optional WORM export |
| Every customer wants Splunk | Streaming export feature |

**Immutability tactics:** DB role without DELETE; triggers blocking UPDATE; signed event hashes; periodic export to WORM bucket; separate audit database credentials.

---

## Comparison matrix — UI patterns

| Pattern | Best for | Pros | Cons |
|---------|----------|------|------|
| **Filterable table ⭐** | Admins investigating | Sort, export, dense | Overwhelming without filters |
| **Timeline / feed** | Recent activity home | Human scan | Weak for power filter |
| **Resource activity side panel** | “What happened to this project?” | Contextual | Incomplete global view |
| **Actor history** | “What did this user do?” | Support gold | Privacy sensitivity |
| **Diff viewer** | Config changes | Clarity | Payload redaction hard |

**Default:** **Global audit table with filters** + optional **resource-scoped** subset on detail pages.

---

## Filters, search & export ⭐

| Control | Notes |
|---------|-------|
| **Date range** | Default last 7–30 days; max range for perf |
| **Actor** | User picker / API key |
| **Action** | Multi-select from catalog |
| **Resource type / id** | Exact id search |
| **Outcome** | success / denied / failure chips |
| **Free text** | Label / email search if indexed |
| **Export CSV/JSON** | Async for large; email or download; **audit the export** |
| **Empty** | “No activity matches filters” + clear filters |
| **Loading** | Row skeletons |
| **Error** | Retry + support ref |

**Rate limit** exports; require `audit:read` (+ maybe `audit:export`).

---

## Compliance notes (not legal advice)

| Concern | Practice |
|---------|----------|
| **SOC 2 / ISO** | Demonstrate controlled access, retention, integrity story |
| **GDPR** | Minimize PII; retention limits; audit may outlive user with lawful basis — document policy |
| **Right to erasure tension** | Prefer pseudonymous actor ids + delete display names carefully; legal review |
| **Customer access** | Tenant admins see **their** tenant only |
| **Retention** | e.g. 1 year hot + archive — product-specific |
| **Clock sync** | NTP; store UTC |

**Pair privacy UX:** [`top-cookie-consent-privacy-2026.md`](./top-cookie-consent-privacy-2026.md) for consent; audit still records admin privacy setting changes.

---

## Deep dives

### 1. Human-readable labels ⭐

| | |
|--|--|
| **Storage** | Machine action keys |
| **UI** | i18n templates: “**Ada** changed **role** of **Bob** to **Admin**” |
| **Fallback** | Show raw action if unknown version |
| **Don’t** | Only show `member.role.update` to customers |

---

### 2. Payload & diffs

| | |
|--|--|
| **Prefer** | Before/after for small config (role name, plan id) |
| **Avoid** | Full row dumps with secrets |
| **Redact** | Tokens, passwords, `Authorization`, webhook secrets |
| **Size** | Cap payload; store pointer to object store if large |

---

### 3. Denied attempts

| | |
|--|--|
| **Why log** | Attack detection + support (“why can’t I?”) |
| **Risk** | Noise / disk; possible user enumeration in messages |
| **UI** | Outcome chip `warning` or `danger` — icon + label |
| **Rate** | Aggregate repeated denials in detection systems |

---

### 4. System & API key actors

| Actor type | Display |
|------------|---------|
| **User** | Name + email |
| **API key** | Key name + prefix |
| **System** | “System” / job name |
| **Support** | Staff identity + impersonation flag |

Impersonation: log **staff actor** + **target user** + tenant — see multi-tenancy research.

---

### 5. Integrity & tamper evidence

| Level | Technique |
|-------|-----------|
| **Basic ⭐** | No UPDATE/DELETE grants to app role |
| **Better** | Hash chain or per-event signature |
| **Strong** | WORM export; external SIEM; separate account |

Don’t claim “immutable” in marketing if any admin can `TRUNCATE audit_events`.

---

## Mapping to UDS components & tokens

| Need | UDS approach |
|------|----------------|
| Table | TanStack Table patterns + UDS chrome |
| Filters | Toolbar: Select, Date range, Input |
| Outcome chips | success / warning / danger / neutral + icon |
| Empty / filtered | Distinct copy ([`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md)) |
| Export | Button + pending; toast on ready |
| Detail drawer | Sheet/Dialog for payload |
| Radius / motion | Dense admin OK; still 2/6/8 radius |

---

## Decision tree

```text
Need customer-visible activity or compliance evidence?
  → Yes: real audit pipeline (not PostHog)

What to log?
  → Authn, membership, authz denials, sensitive CRUD, billing, exports ⭐
  → Skip low-value read spam

Store:
  → Postgres append-only ⭐ until volume/compliance forces OLAP/WORM

UI:
  → Filterable table + export ⭐
  → Resource side activity when useful

Access:
  → Permission-gated; tenant-scoped ⭐

Analytics questions (“funnels”)?
  → top-analytics-telemetry — not audit table

Debug traces?
  → top-observability — not audit table
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Append-only Postgres audit events (actor/action/resource/tenant/outcome); admin filter table + export; server-emitted only |
| **Domain** | Security / UX |
| **Why** | Evidence + support without dual analytics debt |
| **Rejected** | Client-side audit posts; mutable logs; PostHog as SOC evidence |
| **Debt risk** | Med (volume + redaction) |
| **Source** | docs/research/top-audit-logs-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Mutable “notes” as audit | Not evidence |
| Client-emitted audit events | Spoofable |
| Logging secrets in payload | Breach amplifier |
| Cross-tenant audit UI | Data leak |
| Empty state “No data” for filtered zero | Wrong recovery |
| Color-only “FAIL” | A11y |
| Unlimited sync CSV of 10M rows | Browser death — async export |
| One giant JSON blob column only | Unqueryable |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Stable action keys + i18n labels | Free-text-only events |
| Append-only + restricted grants | Admin edit of history |
| Tenant + permission gates | Global dump for all staff without control |
| Redact secrets | Log Authorization headers |
| Trio states on UI | Spinner-only activity page |
| Audit exports themselves | Silent bulk exfil path |
| Separate from product analytics | Overload PostHog for forensics |

---

## Accessibility checklist

| Concern | Practice |
|---------|----------|
| **Table** | Headers, row actions named, keyboard |
| **Filters** | Labels; focus order |
| **Status chips** | Icon + text |
| **Live updates** | Optional polite region — don’t spam |
| **Export** | Progress text for async jobs |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-observability-2026.md`](./top-observability-2026.md) | Traces/metrics/logs for eng |
| [`top-analytics-telemetry-2026.md`](./top-analytics-telemetry-2026.md) | Product analytics ≠ audit |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Detection, CSP, scanning |
| [`top-multi-tenancy-2026.md`](./top-multi-tenancy-2026.md) | Tenant field + impersonation |
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | `audit:read` / role changes logged |
| [`top-data-tables-virtual-2026.md`](./top-data-tables-virtual-2026.md) | Large activity tables |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | SIEM export streams |

---

## References

- OWASP Logging Cheat Sheet  
- SOC 2 / ISO 27001 audit logging practice (high level)  
- GitHub / Google Workspace / Stripe-style activity log UX  
- Postgres privileges & partitioning for append-only tables  
- GDPR storage limitation vs security logging (legal review)  
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  

**Last research pass:** 2026-07-17
