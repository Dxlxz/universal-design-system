# Top product analytics & telemetry (2026 research)

**Purpose:** Pick **product analytics**, **session replay**, and **telemetry** for UDS apps — with privacy-first defaults, clear split from **error monitoring**, and event taxonomy that doesn’t become hidden debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Analytics must not force a second UI kit. Cookie/consent gates apply (see privacy research). Product dashboards you *build* use `@uds/react` / charts tokens. Status in product UI = icon + label + color. **One primary product analytics system** — don’t dual GA4 + Mixpanel + PostHog “just in case.”  
**Default:** **PostHog** ⭐ when you want product analytics + flags + optional replay in one platform (self-host or cloud); **Plausible / Fathom** ⭐ when you need lightweight, privacy-first web analytics; **Sentry** for errors (separate). Event names: stable taxonomy. Privacy-first defaults for UDS apps.

Sources: PostHog, Plausible, Fathom, GA4, Mixpanel, Amplitude docs; session replay ethics discussions; OpenTelemetry vs product analytics split; Sentry product signals; self-host vs SaaS tradeoffs 2025–2026. Companion: [`top-observability-2026.md`](./top-observability-2026.md), [`top-cookie-consent-privacy-2026.md`](./top-cookie-consent-privacy-2026.md), [`top-feature-flags-2026.md`](./top-feature-flags-2026.md).

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Product questions** | Funnel, activation, retention | Product analytics (PostHog, Amplitude…) |
| **Marketing site traffic** | Channels, pages, referrers | Lightweight web analytics (Plausible/Fathom) or GA4 if org requires |
| **Errors / performance** | Exceptions, traces, Web Vitals | Sentry / OTel APM — **not** product analytics alone |
| **Session replay** | Reproduce UX bugs | Opt-in ethics + masking; separate policy |
| **Feature experiments** | A/B | Flags + analytics (one stack if possible) |
| **Consent / privacy** | EU cookies, PII | Privacy-first tools + consent gating |
| **Taxonomy chaos** | `Click1`, `btn_save`, `SaveButton` | Versioned event dictionary |

**Hard rule:** **Error monitoring ≠ product analytics.** Sentry answers “what broke?” PostHog/Amplitude answer “what did users do?” Dual-purposing one for the other creates blind spots.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One primary product analytics** | Dual GA4+Mixpanel+PostHog = conflicting truths |
| **Split errors vs product** | Different retention, PII, and workflows |
| **Privacy-first defaults** | Prefer minimal PII; respect consent; mask replay |
| **Stable event taxonomy** | Rename = broken dashboards forever |
| **No PII in event names** | Names are logged everywhere |
| **Server-side for sensitive** | Billing conversions verified server-side |
| **Consent before non-essential** | See cookie/privacy research |
| **Don’t track design-system internals** | No `uds_button_click` spam as product analytics |
| **Self-host = ops ownership** | Not free if nobody runs it |
| **Replay is ethical, not free** | Disclose; mask inputs; sample |
| **Status in app UI** | If you show health, icon + label + color |

---

## Top options (2026)

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[PostHog](https://posthog.com)** | Product OS (analytics, flags, replay…) | Product-led SaaS; all-in-one | ⭐ **Default product analytics** |
| **2** | **[Plausible](https://plausible.io)** | Privacy web analytics | Marketing sites; simple KPIs | ⭐ **Privacy-first web** |
| **3** | **[Fathom](https://usefathom.com)** | Privacy web analytics | Simple, privacy-marketed sites | ⭐ Privacy web alt |
| **4** | **[Sentry](https://sentry.io)** | Errors / perf | Exceptions, releases, replays* | ⭐ **Default errors** (*replay ≠ product analytics) |
| **5** | **[Mixpanel](https://mixpanel.com)** | Product analytics | Event/funnel culture, B2C/B2B | Strong product alt |
| **6** | **[Amplitude](https://amplitude.com)** | Product analytics | Growth teams, advanced behavioral | Enterprise growth |
| **7** | **[GA4](https://developers.google.com/analytics)** | Web/app analytics | Marketing org standard, ads | When org/ads require; consent heavy |
| **8** | **OpenTelemetry + backend** | Telemetry standard | Traces/metrics/logs | ⭐ Engineering observability |
| **9** | **Self-host PostHog / Plausible** | Deployment mode | Data residency, control | ⭐ When ops staffed |
| **10** | **Custom events → warehouse** | DIY | Large data teams | Later stage; not day-one default |

**Honorable:** Heap (auto-capture tradeoffs), FullStory / LogRocket (replay-heavy — ethics), Matomo (self-host classic), Umami, GoatCounter, Rybbit, Segment/RudderStack (CDP pipe — adds layer), Statsig (exp + analytics), Honeycomb (eng observability), Datadog RUM (eng/ops).

---

## Comparison matrix — product & web analytics

| Tool | Privacy default | Product funnels | Self-host | Flags/exp | Replay | Consent burden | Debt |
|------|-----------------|-----------------|-----------|-----------|--------|----------------|------|
| **PostHog** | Configurable | **Strong** | **Yes** | **Strong** | Yes | Med (config) | Low if sole product OS |
| **Plausible** | **Strong** | Basic | Yes | No | No | **Low** | **Low** |
| **Fathom** | **Strong** | Basic | No (SaaS) | No | No | **Low** | Low |
| **Mixpanel** | Med | **Strong** | No | Limited | No/partners | Med | Low–Med |
| **Amplitude** | Med | **Strong** | No | Experiments | Partners | Med | Med enterprise |
| **GA4** | Weak default | Med (different model) | No | Via Google | No | **High** | Med org lock-in |
| **Matomo** (hon.) | Configurable | Med | Yes | No | Add-ons | Med | Med ops |
| **Warehouse DIY** | You own | You build | Yes | DIY | DIY | You own | **High** early |

---

## Comparison matrix — errors vs product vs replay

| Concern | Product analytics | Error monitoring | Session replay |
|---------|-------------------|------------------|----------------|
| **Primary question** | What did users do? | What broke? | What happened on screen? |
| **Default tool** | PostHog / Amplitude / Mixpanel | **Sentry** ⭐ | PostHog / Sentry / FullStory |
| **PII risk** | Properties, identify | Stack traces, breadcrumbs | **Highest** (DOM, inputs) |
| **Sampling** | Often full product events | Error-rate aware | **Must sample** |
| **UDS default** | One product tool | Sentry | Optional, masked, consented |

---

## Deep dives

### 1. PostHog ⭐ default product analytics

| | |
|--|--|
| **What** | Open-source product analytics platform: events, funnels, paths, feature flags, experiments, session replay, surveys… |
| **Pros** | One platform for product + flags; self-host option; generous product surface |
| **Cons** | Can become a kitchen sink; configure privacy/replay carefully; ops if self-host |
| **Debt** | **Low** if it replaces a pile of point tools |
| **Choose when** | SaaS product analytics is core; want flags nearby |
| **Avoid when** | You only need a simple public blog traffic counter → Plausible |
| **Pair with** | Sentry for errors; consent gating; taxonomy doc |

**UDS defaults on PostHog:**

| Setting | Stance |
|---------|--------|
| **Autocapture** | Prefer **off** or tightly filtered — explicit events are clearer |
| **Identify** | Use opaque user id; avoid email as id if possible |
| **Replay** | Off by default or sampled; mask inputs/text as needed |
| **Flags** | OK to colocate — still not authz (permissions research) |

---

### 2. Plausible / Fathom ⭐ privacy-first web analytics

| | |
|--|--|
| **What** | Simple, privacy-oriented website analytics (pages, referrers, goals) |
| **Pros** | Lightweight script; often simpler consent story; less PII gravity |
| **Cons** | Not full product analytics (accounts, multi-step SaaS funnels) |
| **Debt** | **Low** |
| **Choose when** | Marketing site, docs, landing pages |
| **Product app** | Use PostHog/Mixpanel/Amplitude for in-app behavior; Plausible can still cover marketing site |

**Split pattern (common):**

```text
Marketing site → Plausible/Fathom
Product app    → PostHog (events) + Sentry (errors)
```

Don’t also bolt GA4 “for the same pages” without a reason.

---

### 3. Sentry ⭐ errors (and optional replay)

| | |
|--|--|
| **What** | Application monitoring: exceptions, release health, performance, optional replay |
| **Pros** | Best-in-class engineer workflow for breaks |
| **Cons** | Not a product funnel tool |
| **Debt** | Low |
| **Rule** | Always separate from product analytics SSOT |
| **Replay** | Useful for bugs; still mask sensitive UI; don’t treat as product analytics warehouse |

See also [`top-observability-2026.md`](./top-observability-2026.md).

---

### 4. Mixpanel / Amplitude

| Tool | Notes |
|------|-------|
| **Mixpanel** | Strong event/funnel DNA; good if team already expert |
| **Amplitude** | Growth analytics depth; enterprise common |

**Stance:** Excellent product analytics. Prefer **one** of {PostHog, Mixpanel, Amplitude} — not two. Choose PostHog when self-host/flags matter; Amplitude/Mixpanel when org standard or advanced behavioral analysis without wanting full PostHog OS.

---

### 5. GA4

| | |
|--|--|
| **What** | Google Analytics 4 — marketing/analytics standard |
| **Pros** | Ubiquitous; ads ecosystem; org familiarity |
| **Cons** | Privacy/consent cost; model differs from product event tools; easy to misconfigure |
| **Choose when** | Marketing leadership requires it; Google Ads attribution |
| **UDS apps** | Not default for product behavioral analytics; gate with Consent Mode if used |
| **Debt** | Med if also running full product stack without clear roles |

---

### 6. Session replay ethics

| Principle | Practice |
|-----------|----------|
| **Disclose** | Privacy policy; in-product where appropriate |
| **Mask** | Passwords, tokens, PII fields, health/finance data |
| **Sample** | Don’t replay 100% unless tiny traffic + justified |
| **Consent** | Treat as non-essential where required |
| **Access control** | Limit who can watch replays; audit |
| **Retention** | Short by default |
| **Don’t** | Replay to spy on employees without policy; ship unmasked payment forms |

**UDS:** If you surface “Report a problem,” prefer Sentry user feedback + optional replay link — not a second toast system.

---

### 7. Self-host vs SaaS

| Mode | Pros | Cons | Choose when |
|------|------|------|-------------|
| **SaaS PostHog/Amplitude/…** | Fast, less ops | Data leaves your VPC; cost at scale | Most teams ⭐ |
| **Self-host PostHog/Plausible** | Residency, control | Upgrade/backup/on-call | Compliance / ops maturity |
| **Warehouse-first** | Own truth | Slow to first insight | Data team exists |

**Hard rule:** Self-host without an owner is **hidden debt**.

---

### 8. Event naming taxonomy ⭐ required discipline

| Rule | Example |
|------|---------|
| **Object + action** | `project_created`, `invite_sent` |
| **Past tense / present consistent** | Pick one: `created` vs `create` — freeze |
| **snake_case or dot.case** | `project.created` — one style |
| **No UI chrome in names** | Not `blue_button_click` |
| **Properties for variance** | `plan: "pro"` not `pro_plan_subscribed` only |
| **Version breaking changes** | `project_created_v2` or migration plan |
| **Dictionary in repo** | `docs/analytics/events.md` or catalog |

**Core event starter set (SaaS):**

| Event | Properties (examples) |
|-------|----------------------|
| `user_signed_up` | `method` |
| `user_signed_in` | `method` |
| `project_created` | `template` |
| `invite_sent` | `role` |
| `invite_accepted` | — |
| `subscription_started` | `plan`, **server-verified** |
| `feature_used` | `feature_key` (sparingly) |

**Identify:**

```text
anonymous_id → identify(user_id) on login
group(tenant_id) / company for B2B
```

Never put secrets, passwords, or raw card data in properties.

---

### 9. OpenTelemetry (engineering telemetry)

| | |
|--|--|
| **What** | Traces, metrics, logs standard for systems |
| **Role** | Reliability engineering — not product funnels |
| **Pair** | OTel → backend (Grafana, Honeycomb, Datadog); product events → PostHog |
| **Browser** | Limited; don’t replace product analytics with spans alone |

---

### 10. CDP layers (Segment, RudderStack…)

| | |
|--|--|
| **What** | Pipe events to many destinations |
| **Pros** | Flexibility |
| **Cons** | Extra cost/complexity; still need taxonomy discipline |
| **Stance** | Only when multiple sinks are real — not day one |

---

## Privacy-first defaults for UDS apps

| Default | Rationale |
|---------|-----------|
| **Explicit events > autocapture** | Cleaner taxonomy, less noise |
| **Opaque user ids** | Reduce email sprawl in tools |
| **Minimal properties** | Collect what decisions need |
| **Server-side key events** | Trust for revenue/activation |
| **Consent-aware init** | Load analytics after allow (when non-essential) |
| **Replay off or sampled + masked** | Ethics + risk |
| **IP anonymization / no invasive fingerprint** | Prefer tools that default kindly |
| **Marketing site ≠ product stack** | Plausible for brochure; PostHog for app |
| **Document retention** | Align with policy |
| **No dual trackers “for comparison” long-term** | Pick a winner |

---

## Decision tree

```text
Need engineering error/perf monitoring?
  → Sentry ⭐ (+ OTel if platform depth)
  → Not a substitute for product analytics

Need simple marketing-site traffic only?
  → Plausible or Fathom ⭐
  → Avoid GA4 unless org/ads require

Need SaaS product funnels / activation / retention?
  → PostHog ⭐ (flags/replay optional, privacy configured)
  → Mixpanel/Amplitude if org standard
  → Don’t also treat GA4 as product SSOT without role split

Need experiments + flags?
  → PostHog or GrowthBook (see feature-flags research)
  → One evaluation story

Ads + Google ecosystem mandated?
  → GA4 + Consent Mode + CMP — separate from product analytics clarity

Self-host required?
  → PostHog or Plausible self-host with named owner
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | PostHog (product events) + Sentry (errors) + Plausible (marketing site) |
| **Domain** | Analytics / telemetry |
| **Why** | Clear split of concerns; privacy-configurable; one product SSOT; light marketing analytics |
| **Rejected** | GA4+Mixpanel+PostHog triple; autocapture-everything; unmasked replay default |
| **Debt risk** | Low |
| **Source** | docs/research/top-analytics-telemetry-2026.md |
```

---

## UDS UI notes

| Concern | Practice |
|---------|----------|
| **No dual kits** | Vendor admin UIs stay vendor; product embeds use UDS |
| **Consent** | Banner/settings per privacy research before non-essential load |
| **In-app surveys** | If PostHog surveys, skin to tokens or use UDS Dialog |
| **Empty dashboards** | Your admin metrics screens: empty/loading/error required |
| **Charts** | `--chart-*` tokens; one chart lib policy |
| **Toasts** | Tracking failures silently preferred; never dual toasters for “event sent” |
| **Status** | System health widgets: icon + label + color |
| **a11y** | Don’t block keyboard users with replay highlighters in product |

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| GA4 + Mixpanel + PostHog all “primary” | No single truth |
| Sentry as only product funnel tool | Wrong questions |
| Unmasked session replay default | Ethical/legal risk |
| Autocapture without review | Taxonomy landfill |
| PII in event names | Leakage + retention issues |
| Client-only revenue events | Fraudulent funnels |
| Self-host with zero owner | Outage + stale versions |
| Design-system debug events in prod analytics | Noise |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One product analytics SSOT | “Temporary” dual for quarters |
| Separate Sentry for errors | Expect funnels from stack traces alone |
| Write an event dictionary | Invent names per PR |
| Consent-gate non-essential | Fire GA before accept |
| Mask replay inputs | Record password fields |
| Server-verify money events | Trust only `purchase_clicked` |
| Prefer privacy-first on marketing | Default every site to GA4+ads |
| Sample high-volume events | Unbounded client emit loops |

---

## Accessibility & ethics (telemetry adjacent)

| Concern | Practice |
|---------|----------|
| Consent UI | Accessible; reject easy — privacy research |
| Replay | Assume vulnerable data in DOM; mask first |
| Identify | Careful with shared devices |
| Internal users | Filter employees from product metrics if they skew |
| Transparency | Privacy policy lists processors |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-cookie-consent-privacy-2026.md`](./top-cookie-consent-privacy-2026.md) | When banners/Consent Mode apply |
| [`top-observability-2026.md`](./top-observability-2026.md) | Sentry, OTel, logs/metrics |
| [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) | Experiments + PostHog/GrowthBook |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | CSP, supply chain for scripts |
| [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) | Web Vitals — often Sentry/RUM not product events |
| [`top-seo-2026.md`](./top-seo-2026.md) | Marketing site measurement |

---

## References

- https://posthog.com/docs — PostHog  
- https://plausible.io/docs — Plausible  
- https://usefathom.com — Fathom  
- https://docs.sentry.io — Sentry  
- Mixpanel / Amplitude developer docs — event models  
- Google Analytics 4 + Consent Mode documentation  
- OpenTelemetry documentation  
- Session replay privacy guidance (vendor + independent 2025–2026 discussions)  
- Internal companion: `top-observability-2026.md`, `top-cookie-consent-privacy-2026.md`

**Last research pass:** 2026-07-17
