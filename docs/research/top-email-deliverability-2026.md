# Top email deliverability & sending ops (2026 research)

**Purpose:** Land **transactional and product email** in inboxes — SPF/DKIM/DMARC, bounces, complaints, warm-up, provider ops (Resend/SES/Postmark) — without treating deliverability as a marketing afterthought.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Product surfaces still own **preferences, unsubscribe honesty, and notification settings** with UDS. Email HTML is limited — see [`top-email-html-2026.md`](./top-email-html-2026.md). Status of send/delivery in admin tools = icon + label + color.  
**Default:** **Resend** ⭐ or **Postmark** ⭐ for transactional DX; **SES** ⭐ at AWS scale with **you** owning bounce/complaint pipelines. Split **transactional ≠ marketing** streams.  
**Companions:** [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) · [`top-email-html-2026.md`](./top-email-html-2026.md) · [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) · [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md)

Sources: RFC/DMARC deployment guides, Google/Yahoo sender requirements (2024+), Resend/SES/Postmark ops docs, warm-up & reputation practice, M3AAWG-style guidance summaries 2025–2026.

---

## Decide first: channel & stream

| Stream | Purpose | Domain practice |
|--------|---------|-----------------|
| **Transactional** | Auth, receipts, invites, security | Highest trust subdomain; never mix promos |
| **Product notifications** | Mentions, digests (user-configurable) | Often transactional-adjacent; honor prefs |
| **Marketing / broadcast** | Newsletters, campaigns | **Separate subdomain + stream**; explicit opt-in |
| **Inbound** | Reply parsing | Different MX story — don’t confuse with sending |

**Hard split:** Promo copy inside password-reset mail destroys reputation and trust. Separate **message streams** (Postmark) or **configuration sets / topics** (SES) / **domains** (Resend).

---

## Deliverability pillars

| Pillar | What | Failure mode |
|--------|------|--------------|
| **Identity** | SPF + DKIM + DMARC aligned | Spoofing / quarantine |
| **Reputation** | IP/domain history, complaint rate | Spam folder / blocks |
| **List quality** | Consent, bounce hygiene | Spam traps |
| **Content** | Honest From/Subject, link hygiene | Filters |
| **Infra ops** | Bounce/complaint webhooks, suppression | Repeat spam to bad addresses |
| **Volume patterns** | Warm-up, steady send | Sudden spikes look abusive |

---

## Hard rules

| Rule | Why |
|------|-----|
| **SPF + DKIM + DMARC before scale** | Baseline for inboxing 2024–2026 provider rules |
| **DMARC policy progressive** | `none` → `quarantine` → `reject` with monitoring |
| **Transactional ≠ marketing domains** | Reputation isolation |
| **Suppression list sacred** | Never remail hard bounces/complaints |
| **One-click unsubscribe for bulk** | Provider & legal expectations |
| **Double opt-in for marketing** | List quality |
| **Warm new domains/IPs** | Cold blast = death |
| **Webhook-driven state** | Bounce/complaint → DB immediately |
| **No purchased lists** | Toxic |
| **Security mail still branded carefully** | Phishing resemblance kills trust |
| **Secrets** | API keys in server only |
| **Prefer React Email templates** | Consistency — see notifications doc |

---

## Top building blocks (2026)

| # | Name | Role | Stance |
|---|------|------|--------|
| **1** | **SPF** | Authorize sending IPs/includes | ⭐ Required |
| **2** | **DKIM** | Cryptographic sign messages | ⭐ Required |
| **3** | **DMARC** (+ reporting) | Policy + alignment + reports | ⭐ Required |
| **4** | **[Resend](https://resend.com)** | Transactional API + domain DX | ⭐ **Default transactional DX** |
| **5** | **[AWS SES](https://aws.amazon.com/ses/)** | Scale sending infra | ⭐ Scale / AWS |
| **6** | **[Postmark](https://postmarkapp.com)** | Transactional deliverability culture | ⭐ Quality alt |
| **7** | **Bounce & complaint webhooks** | Feedback loop ops | ⭐ Required plumbing |
| **8** | **Suppression / preference store** | Your DB of truth | ⭐ Required |
| **9** | **BIMI** (optional) | Brand logo in supporting clients | Nice-to-have after DMARC enforce |
| **10** | **Warm-up process** | New domain/IP reputation | ⭐ When new |

**Honorable:** SendGrid, Mailgun, SparkPost, Amazon SNS→SQS for SES events, Google Postmaster Tools, Microsoft SNDS, DMARC aggregate analyzers (dmarcian-class), list-unsubscribe headers, ARC for forwarded mail, dedicated vs shared IPs, VDM (Yahoo/Google bulk requirements checklists).

---

## DNS auth comparison

| Record | Purpose | Ops note |
|--------|---------|----------|
| **SPF** (`TXT`) | Which services may send for domain | Keep under lookup limits; don’t stack endless `include:` |
| **DKIM** (`TXT` selector) | Signature public key | Rotate selectors carefully; provider gives CNAME/TXT |
| **DMARC** (`_dmarc` TXT) | Policy + rua/ruf reports | Start `p=none`; monitor before reject |
| **BIMI** | Brand indicator | Needs strong DMARC + trademark/VMCs often |
| **MX** | Inbound | Unrelated to send auth but brand mail flow |

**Alignment:** From domain (header From) should align with DKIM/SPF domain per DMARC. Use provider docs for exact CNAMEs (Resend/Postmark/SES).

### DMARC rollout ladder

```text
1. Publish p=none; rua=mailto:reports@…
2. Fix sources failing alignment (shadow IT ESP, CRM)
3. p=quarantine; pct gradual if needed
4. p=reject when clean
5. Optional BIMI
```

| Report type | Use |
|-------------|-----|
| **Aggregate (rua)** | Who sends as you; pass/fail volumes |
| **Forensic (ruf)** | Sparse; privacy-sensitive — often skip early |

---

## Provider deep dives

### 1. Resend ⭐ default transactional DX

| | |
|--|--|
| **Pros** | Modern API, domain wizard, React Email synergy, webhooks |
| **Cons** | Not full enterprise marketing suite |
| **Ops** | Verify domain (SPF/DKIM); use webhooks for bounces/complaints/delivered |
| **Choose when** | SaaS product email with TS monorepo |
| **Streams** | Keep marketing elsewhere or clearly separated products |

---

### 2. AWS SES ⭐ scale & AWS-native

| | |
|--|--|
| **Pros** | Cost, scale, IAM, configuration sets, event destinations |
| **Cons** | Sandbox onboarding; **you** build template ops, suppression, reputation monitoring |
| **Debt** | **Med** — cheap until you rebuild Postmark |
| **Pattern** | SES → configuration set → SNS → SQS → worker → mark user email state |
| **Account-level suppression** | Understand SES suppression list vs your app list — both matter |
| **Dedicated IP** | Only with volume + warm-up plan |

---

### 3. Postmark ⭐ deliverability-first transactional

| | |
|--|--|
| **Pros** | Message streams; excellent activity UI; transactional focus |
| **Cons** | Not a mega marketing cloud |
| **Choose when** | Auth/fintech reliability is product-critical |
| **Streams** | Transactional vs broadcast separation built into culture |

---

### 4. SendGrid / Mailgun / others

| | |
|--|--|
| **Use** | Enterprise standards, mixed marketing+transactional **with strict separation** |
| **Risk** | Kitchen-sink accounts that blend streams and burn subdomains |

---

## Bounce & complaint handling ⭐

| Event | Meaning | Action |
|-------|---------|--------|
| **Hard bounce** | Address invalid | **Suppress permanently**; fix source if systematic |
| **Soft bounce** | Temp fail | Retry policy; suppress after N failures |
| **Complaint (spam)** | User hit spam | **Suppress immediately**; review content/list |
| **Delivery delay** | Transient | Monitor; don’t panic-resend duplicates |
| **Open/click** | Engagement (privacy caveats) | Optional analytics; not for critical auth |
| **Unsubscribe** | Preference | Honor immediately for that stream |

```text
Provider webhook → verify signature → idempotent handler
  → update email_suppressions / user_notification_prefs
  → never send again to suppressed address on that stream
```

| Practice | Detail |
|----------|--------|
| **Idempotency** | Webhooks retry — use event ids |
| **Security** | Verify webhook signatures |
| **Admin UI** | Show suppressed reason (icon+label) |
| **Support tooling** | Allow resubscribe only with clear consent for marketing |
| **Auth emails** | Still skip hard-suppressed invalid addresses; offer support path |

---

## Warm-up & volume

| Scenario | Practice |
|----------|----------|
| **New domain** | Authenticate DNS first; send low volume to engaged users; ramp days/weeks |
| **New dedicated IP** | Provider warm-up schedule; don’t leap to peak |
| **Sudden product launch** | Prefer existing warmed domain; stage invites |
| **Re-engagement** | Sunset inactive marketing recipients |
| **Idle domain revive** | Treat as semi-new; ramp again |

**Never** “test” by blasting 100k purchased leads.

---

## Content & product practices

| Topic | Practice |
|-------|----------|
| **From name/address** | Stable, recognizable; security mail clearly branded |
| **Subject** | Honest; no fake “RE:” / “Fwd:” |
| **Plain text part** | Multipart alternative |
| **Links** | Your domains; HTTPS; caution URL shorteners in cold mail |
| **Auth codes** | Short TTL; display clearly; no promos |
| **List-Unsubscribe** | Bulk/marketing headers + landing preference center |
| **Preferences** | In-app UDS settings mirror streams |
| **International** | Legal bases vary (GDPR, CAN-SPAM, CASL) — counsel for marketing |
| **Attachments** | Prefer links for transactional; malware filters hate random zips |

---

## Monitoring checklist

| Tool / signal | Use |
|---------------|-----|
| **Google Postmaster Tools** | Domain reputation, auth, spam rate (Gmail) |
| **Microsoft SNDS / smart tools** | Outlook ecosystem signals |
| **DMARC aggregate reports** | Unauthorized senders |
| **Provider dashboards** | Bounce/complaint rates |
| **App metrics** | Send → deliver → suppress funnel |
| **Seed tests** (careful) | Spot-check placement — not sole truth |

| Red alert | Action |
|-----------|--------|
| Complaint rate spike | Pause campaign stream; audit list/content |
| Hard bounce spike | Stop list; fix import validation |
| DMARC fail surge | Find rouge sender; fix DNS |
| Blocklisting | Provider support + cleanup before volume |

---

## App architecture

```text
Product event
  → check prefs + suppression
  → render React Email template
  → provider API (idempotent message id)
  → store provider message id
  → webhooks update delivery state
```

| Layer | Ownership |
|-------|-----------|
| **Template** | React Email package |
| **Transport** | Resend/SES/Postmark adapter interface |
| **Prefs** | Your DB + UDS settings UI |
| **Suppression** | Your DB + provider lists |
| **Secrets** | Server env / KMS |

**Swap providers** via thin adapter — don’t hardcode Resend SDK in 40 call sites.

---

## UDS-facing product requirements

| Surface | Practice |
|---------|----------|
| **Notification settings** | Clear stream labels; not dark patterns |
| **Unsubscribe** | One-click for marketing; transactional explain “security mail continues” |
| **Admin delivery debug** | Delivered / Bounced / Complained status tokens |
| **Empty prefs** | Sensible defaults; don’t enable marketing by default where consent required |
| **Email HTML** | Limited CSS; brand via safe inline — not full Tailwind runtime |

---

## Decision tree

```text
Sending product email at all?
  → YES: SPF+DKIM+DMARC on sending domain ⭐ first

Transactional SaaS mail, modern TS team?
  → Resend ⭐ or Postmark ⭐
       High volume AWS-native + eng capacity?
         → SES ⭐ + SNS/SQS bounce pipeline

Marketing/broadcast?
  → Separate domain/stream ⭐
  → Double opt-in + List-Unsubscribe
  → Never share transactional domain reputation lightly

New domain?
  → Warm-up plan ⭐ before campaign peaks

Already SES without webhooks?
  → Build bounce/complaint pipeline before scaling — non-optional
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Resend transactional on mail.example.com with SPF/DKIM/DMARC p=quarantine→reject path; marketing on news.example.com separate ESP; webhook suppression table |
| **Domain** | Tech stack / email ops |
| **Why** | DX + isolation of reputation; compliance-friendly prefs |
| **Rejected** | Single domain for promos+auth; SES without eng for feedback loops |
| **Debt risk** | Low–Med (DMARC monitoring ongoing) |
| **Source** | docs/research/top-email-deliverability-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Marketing on auth subdomain | Reputation & trust burn |
| Ignoring hard bounces | Trap hits → blocklisting |
| DMARC `p=reject` day one without monitoring | Legitimate mail drop |
| Purchased lists | Toxic |
| API keys in frontend | Abuse |
| No List-Unsubscribe on bulk | Provider penalties / law risk |
| Warm-up skip “we’re in a hurry” | Spam folder forever |
| Five ESPs sending as same From without SPF | Auth chaos |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Authenticate domain before scale | Send from naked domain unauthenticated |
| Split transactional/marketing | Mix Black Friday into 2FA mail |
| Webhook suppressions | Keep mailing dead addresses |
| Warm new domains | Blast peak volume cold |
| Preference center in UDS | Hidden unsubscribe |
| Idempotent send + events | Duplicate password resets storms |
| Monitor Postmaster + DMARC | Fly blind on Gmail reputation |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) | Provider & channel matrix |
| [`top-email-html-2026.md`](./top-email-html-2026.md) | Template HTML constraints |
| [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) | DNS record operations |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | Bounce webhook hardening |
| [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) | Prefs coordination |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Phishing resemblance, secrets |
| [`top-cookie-consent-privacy-2026.md`](./top-cookie-consent-privacy-2026.md) | Consent adjacency for marketing |

---

## References

- Provider docs: Resend domains, SES configuration sets & event publishing, Postmark streams  
- DMARC.org / RFC 7489 (DMARC) · SPF · DKIM RFCs  
- Google / Yahoo sender requirements (bulk senders)  
- Google Postmaster Tools · Microsoft sender resources  
- M3AAWG / industry deliverability practice summaries  
- React Email + transactional template hygiene  

**Last research pass:** 2026-07-17
