# Top status pages & in-app incidents (2026 research)

**Purpose:** Choose **public status pages**, **in-app incident banners**, and **maintenance windows** so users know system health without support tickets — without dual banner kits or emoji-only severity.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** In-app chrome uses `@uds/react` / `.uds-*`, semantic status tokens; incident = **icon + label + color**; loading/empty/error on status history if embedded; motion honor `prefers-reduced-motion`; no purple-gradient “status marketing”; no second toast system for incidents.  
**Default:** **Hosted status page** (Better Stack / Instatus / Statuspage-class) for public history + subscriptions; **in-app incident banner** driven by same source of truth or feature flag; scheduled **maintenance window** with advance notice.

Sources: Atlassian Statuspage, Better Stack (formerly Better Uptime), Instatus, Status.io, Cachet/Staytus self-host notes, Google/Cloudflare incident comms patterns, ITIL-ish maintenance windows, WCAG status messages, SaaS incident UX 2025–2026.

**Companions:** [`top-observability-2026.md`](./top-observability-2026.md) · [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) · [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) · [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) · [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) · [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md)

---

## Core problems (don’t mix them)

| Problem | User need | Prefer |
|---------|-----------|--------|
| **Is it down?** | Truth before tweetstorm | Public status page + probes |
| **Does it affect me?** | Scoped impact | Component-level status |
| **What are you doing?** | Progress narrative | Incident timeline updates |
| **When is maintenance?** | Plan work | Scheduled window + banner |
| **App half-broken** | In-context warning | In-app banner, not only status URL |
| **Historical proof** | SLA / trust | Uptime history / postmortems link |
| **Subscribe** | Proactive | Email/SMS/webhook / RSS |

**Hard rule:** **Status page uptime must not share fate with the primary app origin.** Host status separately (vendor SaaS or isolated deploy).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Separate hosting** | App outage must not take status with it |
| **One incident SSOT** | Don’t contradict Twitter vs status vs in-app |
| **Severity taxonomy fixed** | operational / degraded / partial / major — mapped to UDS status |
| **Icon + label + color** | Never color-only banner |
| **Components, not monolith only** | API / App / Billing / Auth as needed |
| **Maintenance ≠ incident** | Scheduled vs unplanned copy differs |
| **In-app banner dismiss policy** | Explicit; critical may be sticky |
| **No dual banner frameworks** | One shell incident slot |
| **Post-incident honesty** | Resolve + optional postmortem link |
| **Monitor from outside** | Synthetic checks, not only internal metrics |
| **Semantic tokens** | `warning` / `danger` / `info` — not brand fashion on status |
| **A11y live regions** | Polite updates; don’t assertive-spam |

---

## Status page platforms (2026)

| # | Platform | Type | Best for | Stance |
|---|----------|------|----------|--------|
| **1** | **[Better Stack](https://betterstack.com)** (Status + Uptime) | Hosted | Modern DX, monitors + status | ⭐ **Strong default** |
| **2** | **[Instatus](https://instatus.com)** | Hosted | Fast beautiful status, lightweight | ⭐ **Strong default** |
| **3** | **[Atlassian Statuspage](https://www.atlassian.com/software/statuspage)** | Hosted | Enterprise familiarity, ecosystem | ⭐ Enterprise / existing Atlassian |
| **4** | **[Status.io](https://status.io)** | Hosted | Mature incident + maint windows | Strong alt |
| **5** | **[Incident.io](https://incident.io)** (+ status) | Incident mgmt | Teams already on incident.io | When IR platform-first |
| **6** | **Self-host Cachet / Staytus / Gatus UI** | Self-host | Air-gap / cost control | Ops burden |
| **7** | **GitHub Pages / static JSON** | DIY | Tiny apps | ⚠️ Easy to go stale |
| **8** | **Cloud vendor status only** | External | Infra dependency comms | Link out — not your product status |
| **9** | **Statuspage + ops tooling webhooks** | Hybrid | Auto-open from monitors | ⭐ Automation |
| **10** | **No status page** | None | Pre-revenue prototypes | ❌ Once paying users exist |

**Honorable:** Hyperping, Oh Dear, Checkly (synthetic → status integrations), Sentry cron + manual, custom Next status on separate origin.

---

## Comparison matrix — hosted status

| Tool | Monitors bundled | Component model | Subscribers | Branding | Debt if misused |
|------|------------------|-----------------|-------------|----------|-----------------|
| **Better Stack ⭐** | Strong | Yes | Yes | Good | Treating as only observability |
| **Instatus ⭐** | Via stack/integrations | Yes | Yes | Excellent simple | Under-automating updates |
| **Statuspage ⭐** | Integrations | Mature | Mature | Enterprise | Cost; Atlassian gravity |
| **Status.io** | Integrations | Strong | Strong | Good | Over-config for tiny apps |
| **incident.io** | IR-first | Via product | Yes | Good | Buying IR only for widget |
| **Self-host** | DIY | DIY | DIY | Full | You on-call for status site |
| **Static DIY** | Manual | DIY | Weak | Full | Stale during real outages |

---

## Severity & component model

| Severity | User language | UDS status | Banner stickiness |
|----------|---------------|------------|-------------------|
| **None / All operational** | All systems go | — (no banner) | — |
| **Maintenance** | Scheduled maintenance | `info` | Optional dismiss |
| **Degraded** | Elevated errors / slowness | `warning` | Dismissible often OK |
| **Partial outage** | Some features down | `warning` or `danger` | Sticky if core |
| **Major outage** | Product largely unusable | `danger` | Sticky |

| Component examples | Notes |
|--------------------|-------|
| Web app | SPA/dashboard |
| API | Public/partner API |
| Auth | Login/SSO |
| Billing | Checkout / portal |
| Jobs / webhooks | Async reliability |
| Status | Meta — ideally independent |

**Rule:** Update **components** that match user mental model — not internal microservice names (`svc-foo-v3`).

---

## Pattern index (ranked defaults)

| # | Pattern | When | UDS stance |
|---|---------|------|------------|
| **1** | **Hosted public status page** | Any paid multi-user product | ⭐ **Default** |
| **2** | **In-app incident banner** | Active degraded/outage | ⭐ **Default** |
| **3** | **External monitors / synthetics** | Truth outside your VPC | ⭐ Required |
| **4** | **Scheduled maintenance window** | Planned deploys / migrations | ⭐ With notice |
| **5** | **Subscriber notifications** | Email/SMS/webhook | ⭐ For B2B |
| **6** | **Incident timeline updates** | During outage | ⭐ Cadence > silence |
| **7** | **Status embed / API → app** | Drive banner from SSOT | ⭐ Avoid dual truth |
| **8** | **Postmortem / subscribe archive** | After major | Strong trust |
| **9** | **Per-tenant incident** (rare) | Single-tenant impact | When true |
| **10** | **Twitter-as-status** | Never sole channel | ❌ |

---

## In-app incident banners ⭐

| | |
|--|--|
| **Placement** | App shell top — below main nav or above content; consistent z-layer |
| **Anatomy** | Icon + **severity label** + one-line summary + link “Status page” + optional dismiss |
| **Source** | Status provider API / webhook → edge config / feature flag / CMS — **one pipeline** |
| **Priority** | Major > partial > degraded > maintenance > marketing (marketing is not this slot) |
| **Multiple** | Show highest severity; don’t stack five rainbows |
| **Auth pages** | Also show if login broken — status must work logged-out |

```text
[ ⚠ Degraded performance ]
API latency is elevated. Some requests may fail.
[Status page →]                          [Dismiss]
```

| Do | Don’t |
|----|-------|
| Link to public status for detail | Duplicate 400-word postmortem in banner |
| Match severity color+icon+label | Red left border only |
| Keep banner during active incident | Auto-hide critical in 5s like a toast |
| Use toast for “resolved” optional | Toast-only for major outage |

**Pair:** Toasts for resolution optional — see [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md). Incidents are **chrome**, not Sonner spam every 30s.

---

## Maintenance windows ⭐

| Phase | UX |
|-------|-----|
| **Announce** | Status scheduled maintenance + optional in-app `info` banner days ahead |
| **During** | Banner + read-only mode if applicable + status “In progress” |
| **Extend** | Update status; don’t ghost |
| **Complete** | Resolve; short “completed” note |

| Copy rules | |
|------------|--|
| **Do** | UTC + local friendly time; affected components; expected impact |
| **Don’t** | “Tomorrow night” without timezone; surprise breaking change as “maintenance” |

**Product toggles:** Feature flags for kill-switches during incident — [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) — but **comms** still on status page.

---

## Incident lifecycle (comms)

```text
Detect (monitor) → Ack → Identify components → Public “investigating”
  → Updates every N minutes if major
  → Identified / monitoring
  → Resolved
  → Optional postmortem link
```

| Silence | Effect |
|---------|--------|
| No update for hours during major | Users invent narratives; support floods |
| Over-update every 60s | Noise; trust fatigue |

**Cadence heuristic:** Major — update ≤30–60 min or on material change; say “next update by TIME” when possible.

---

## Comparison matrix — in-app vs public vs email

| Channel | Strength | Weakness |
|---------|----------|----------|
| **Public status ⭐** | Trust, history, subscribers | Users must know URL |
| **In-app banner ⭐** | Context for active users | Misses users who can’t load app |
| **Email / SMS** | Reach offline users | Lag; fatigue |
| **Status subscription webhook** | Enterprise ops | Setup |
| **Social only** | Broad | Not SSOT; not accessible archive |

**Default stack:** Public page + monitors + in-app banner + email subscribers for major.

---

## Mapping to UDS components & tokens

| Need | UDS approach |
|------|----------------|
| Banner | Alert / shell banner — `info` \| `warning` \| `danger` |
| Icon + label | Mandatory with color |
| Link | Text link to status origin |
| Dismiss | Button; store preference only for non-critical |
| Maintenance calendar (settings) | Optional admin; not required for MVP |
| Empty status history embed | Rare — prefer hosted page |
| Motion | Banner enter ≤ chrome tier; reduced motion |

**Brand:** Statuspage marketing themes stay on status subdomain — **product app** stays UDS tokens.

---

## Decision tree

```text
Paying users or B2B?
  → Hosted status page on separate infra ⭐

Which vendor?
  → Better Stack or Instatus for most ⭐
  → Statuspage if enterprise/Atlassian already
  → Self-host only if isolation requires

In-app?
  → Banner from same incident SSOT ⭐
  → Highest severity only

Maintenance?
  → Schedule on status + info banner ⭐
  → Timezone-complete copy

Monitors?
  → External synthetics on critical journeys ⭐

Twitter-only?
  → Reject as sole channel
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Hosted status (Better Stack or Instatus) + external monitors + in-app severity banner; maintenance via scheduled status |
| **Domain** | Ops / UX |
| **Why** | Survives app outages; one SSOT; clear user chrome |
| **Rejected** | Status on same origin only; color-only banners; social-only |
| **Debt risk** | Low |
| **Source** | docs/research/top-status-incidents-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Status app on same k8s as product | Shared fate |
| Green status during known outage | Trust destruction |
| Five simultaneous banners | Attention collapse |
| Emoji 🔥 as sole severity | Banned / unclear |
| Marketing promo in incident slot | Train users to ignore |
| No maintenance timezone | Global user confusion |
| Resolve without component recovery | Lies |
| Dual manual Twitter + contradictory status | Split brain |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Host status separately | Rely on in-app only |
| Icon + label + color | Color bar only |
| Component-level honesty | Fake “all systems operational” |
| Update cadence on majors | Hours of silence |
| Maintenance ≠ outage copy | Surprise break as “chore” |
| One in-app incident slot | Promo + incident + survey stack |
| Link to postmortem when real | Performative blameless essay mid-outage |

---

## Accessibility checklist

| Concern | Practice |
|---------|----------|
| **Banner** | Not color-only; role/status as appropriate |
| **Live region** | Polite for updates; avoid assertive loop |
| **Dismiss** | Keyboard reachable; don’t remove critical without alternative |
| **Contrast** | AA on warning/danger surfaces |
| **Status page** | Vendor a11y varies — test subscribe forms |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-observability-2026.md`](./top-observability-2026.md) | Detect; status is communicate |
| [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) | Toast vs banner roles |
| [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) | Kill switches during incidents |
| [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) | Subscriber mail |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Partial failure vs global incident |
| [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) | Edge; status domain separate |
| [`top-hosting-2026.md`](./top-hosting-2026.md) | Isolate status hosting |

---

## References

- Better Stack, Instatus, Atlassian Statuspage product docs  
- Synthetic monitoring → status automation patterns  
- Incident communication best practices (public timelines)  
- WCAG status messages & non-text contrast  
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) — emoji status, slop  

**Last research pass:** 2026-07-17
