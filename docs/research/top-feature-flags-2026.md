# Top feature flags & experimentation (2026 research)

**Purpose:** Pick **feature flags, progressive delivery, and experiments** for UDS-era products without dual analytics stacks or UI that ignores flag states (loading/error).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Flags control *capability*, not *chrome brand*. Flag-gated screens still use `@uds/react` / `.uds-*`. Never ship half-flagged UI without empty/error/loading.  
**NDOS path:** Start with OpenFeature-shaped API + GrowthBook or PostHog if analytics already there; Unleash/Flagsmith for self-host; LaunchDarkly when enterprise pays for ops.

Sources: LaunchDarkly / Unleash / Flagsmith / GrowthBook / PostHog / ConfigCat / Split / Vercel Flags docs, OpenFeature spec 2025–2026, “build vs buy flags” engineering blogs.

---

## What flags are for (and not)

| Use | Yes | No |
|-----|-----|-----|
| **Kill switch** | Disable broken feature fast | Replace proper rollback entirely |
| **Progressive rollout** | % of users, cohorts | Ship untested code to 100% “behind flag” forever |
| **Entitlements** | Plan tier gates | Only authz system (still enforce server-side) |
| **Experiments** | A/B with metrics | Permanent multi-variant spaghetti |
| **Config** | Non-secret operational toggles | Secrets, prices that need audit alone |

**Hard rule:** Evaluate flags on the **server** for security-sensitive and billing-sensitive paths. Client flags are UX hints, not authorization.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Server is source of truth** | Client-only flags are spoofable |
| **Default safe** | Fail closed for risky features; fail open only for cosmetic |
| **Flag lifecycle** | Create → roll out → remove. Stale flags are debt |
| **One evaluation SDK style** | Prefer OpenFeature or one vendor SDK — not three |
| **Don’t flag the design system** | Tokens/components version via packages, not LD toggles |
| **UI states required** | Loading while flag bootstrap; error if remote config fails |
| **No PII in flag keys** | Keys are often logged |
| **Experiments need metrics** | Flag without measurement is superstition |

---

## Top 10

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[GrowthBook](https://www.growthbook.io)** | OSS + cloud; experimentation-first | Product analytics + A/B + flags | ⭐ Strong default for product/experiment teams |
| **2** | **[PostHog](https://posthog.com)** feature flags | Product OS | Already on PostHog for analytics/session | ⭐ If PostHog is already core |
| **3** | **[Unleash](https://www.getunleash.io)** | OSS + enterprise | Self-host, strategies, large eng orgs | ⭐ Self-host default |
| **4** | **[Flagsmith](https://flagsmith.com)** | OSS + cloud | Remote config + flags, multi-SDK | ⭐ Self-host / flexible |
| **5** | **[LaunchDarkly](https://launchdarkly.com)** | Enterprise SaaS | Governance, scale, support, ecosystem | ⭐ Enterprise budget |
| **6** | **[ConfigCat](https://configcat.com)** | SaaS | Simple toggles, low ops | Simple SaaS toggles |
| **7** | **[Split](https://www.split.io)** (Harness) | Enterprise experimentation | Feature delivery + metrics culture | Enterprise exp |
| **8** | **[Vercel Flags](https://vercel.com/docs/feature-flags)** | Platform | Next on Vercel; Flags Explorer | ⭐ Vercel-centric apps |
| **9** | **Custom DB flags** | Homegrown | Tiny teams; few toggles | OK early; plan exit |
| **10** | **[OpenFeature](https://openfeature.dev)** | Vendor-neutral API | SDK abstraction; swap providers | ⭐ Architecture default |

**Honorable:** Statsig, Eppo, Amplitude Experiment, DevCycle, Firebase Remote Config (mobile-heavy), Cloudflare Workers KV DIY, Hypertune, Bucket.

---

## Comparison matrix

| Solution | Self-host | Experimentation | DX | Cost at scale | OpenFeature | Debt risk |
|----------|-----------|-----------------|----|---------------|-------------|-----------|
| **GrowthBook** | Yes | **Strong** | Good | Free OSS / paid cloud | Yes | Low–Med |
| **PostHog flags** | Yes | Strong (suite) | Good if in PH | Suite pricing | Via patterns | Low if PH already |
| **Unleash** | **Yes** | Med | Good | Infra / enterprise | Yes | Low ops if staffed |
| **Flagsmith** | Yes | Med | Good | Free tier / paid | Yes | Low–Med |
| **LaunchDarkly** | No (SaaS) | Strong | **Best polish** | **High** | Yes | Med lock-in |
| **ConfigCat** | No | Basic | Simple | Predictable | Yes | Low |
| **Split** | No | **Strong** | Good | Enterprise | Yes | Med lock-in |
| **Vercel Flags** | Platform | Via adapters | Great on Vercel | Platform | Patterns | High if leave Vercel |
| **Custom DB** | Yes | DIY | Your code | DB only | DIY | **High** growth |
| **OpenFeature** | N/A (API) | N/A | Provider-dependent | Free | **Is the API** | Low if adopted early |

---

## Deep dives

### 1. GrowthBook ⭐ experiments + flags

| | |
|--|--|
| **What** | Open-source feature flags and A/B testing; warehouse-native analysis option |
| **Pros** | Strong experiment stats; SDKs; can self-host; good for product orgs |
| **Cons** | Another system if you already bought LD; ops if self-host |
| **Debt** | Low–Med |
| **Choose when** | You care about experiment rigor, not only on/off toggles |
| **UI** | Bootstrap flags before painting gated nav; skeleton while loading |

---

### 2. PostHog feature flags ⭐ if PostHog is home

| | |
|--|--|
| **What** | Flags + experiments inside PostHog product analytics |
| **Pros** | One platform for events, replay, flags; self-host option |
| **Cons** | Coupled to PostHog; overkill if you only need kill switches |
| **Debt** | Low **if PostHog already adopted** |
| **Choose when** | Product analytics already = PostHog |
| **Avoid when** | You rejected PostHog for privacy/stack reasons |

---

### 3. Unleash ⭐ self-host engineering default

| | |
|--|--|
| **What** | Mature OSS feature management; strategies, environments, SDKs |
| **Pros** | Battle-tested; enterprise edition available; good for multi-service |
| **Cons** | You run it (or pay Unleash); UI is eng-centric |
| **Debt** | Low if platform team owns it |
| **Choose when** | Self-host mandate, many services, GitOps-friendly workflows |

---

### 4. Flagsmith

| | |
|--|--|
| **What** | Flags + remote config; OSS and SaaS |
| **Pros** | Segments, multi-platform SDKs, self-host |
| **Cons** | Experimentation depth vs GrowthBook/Split |
| **Debt** | Low–Med |
| **Choose when** | Want Flagsmith UX/config model and OSS path |

---

### 5. LaunchDarkly ⭐ enterprise SaaS

| | |
|--|--|
| **What** | Market-leading feature management SaaS |
| **Pros** | Governance, audit, integrations, reliability story, support |
| **Cons** | Price; migration cost; overkill for 3 toggles |
| **Debt** | **Med–High** commercial lock-in |
| **Choose when** | Enterprise procurement, many teams, compliance audit trails |
| **OpenFeature** | Use LD provider behind OpenFeature if you want exit optionality |

---

### 6. ConfigCat

| | |
|--|--|
| **Pros** | Simple, affordable, quick SDK integration |
| **Cons** | Less “experimentation platform” |
| **Choose when** | Small–mid product needs managed toggles without LD price |

---

### 7. Split (Harness)

| | |
|--|--|
| **Pros** | Experimentation + feature delivery culture; enterprise |
| **Cons** | Cost/complexity |
| **Choose when** | Org already on Harness or wants Split’s experiment model |

---

### 8. Vercel Flags ⭐ Next-on-Vercel

| | |
|--|--|
| **What** | Vercel tooling for flags (Adapters pattern, Flags Explorer, toolbar DX) |
| **Pros** | Excellent Next.js DX; works with multiple providers |
| **Cons** | Best value inside Vercel ecosystem |
| **Debt** | Med if you need multi-cloud later (mitigate with provider abstraction) |
| **Choose when** | App is Next on Vercel; want toolbar/dev UX |
| **Pair with** | GrowthBook / Edge Config / LaunchDarkly adapters — don’t invent random cookies |

---

### 9. Custom DB flags

| | |
|--|--|
| **What** | `feature_flags` table + admin UI you build |
| **Pros** | Full ownership; zero vendor; trivial for 5 flags |
| **Cons** | No % rollout, no audit, no SDK, no experiment stats — unless you build them |
| **Debt** | **High** once product-market fit scales |
| **Choose when** | MVP, internal tools, &lt;10 long-lived toggles |
| **Exit plan** | Keep evaluation behind a single `getFlag(key, ctx)` so you can swap to OpenFeature |

```ts
// Shape custom so migration is possible
type FlagContext = { userId?: string; plan?: string; env: string };
declare function getFlag(key: string, ctx: FlagContext): Promise<boolean>;
```

---

### 10. OpenFeature ⭐ architectural default

| | |
|--|--|
| **What** | CNCF vendor-neutral feature flag API; providers for LD, Unleash, etc. |
| **Pros** | Swap backends; consistent evaluation API across services |
| **Cons** | Abstraction layer; provider maturity varies |
| **Debt** | **Low** long-term |
| **Choose when** | Multiple services or uncertain vendor; greenfield platforms |
| **UDS monorepo tip** | One `@uds`/app `flags` package wrapping OpenFeature |

---

## Architecture patterns

### Evaluation placement

| Where | Allowed | Notes |
|-------|---------|-------|
| **Edge / BFF / server** | ⭐ | Entitlements, sensitive features |
| **SSR bootstrap** | ⭐ | Avoid flash of wrong UI |
| **Client SDK** | UX only | Assume attacker can flip bits |
| **Build-time only** | Static deploys | Not a kill switch |

### Targeting dimensions (common)

| Dimension | Example |
|-----------|---------|
| Environment | dev / staging / prod |
| User / org ID | Beta customers |
| Plan tier | Pro-only modules |
| Percentage | 5% canary |
| Platform | web / mobile |
| Employee ring | Staff first |

### Stale flag policy

| Age / state | Action |
|-------------|--------|
| Rolled to 100% for 2+ sprints | Remove flag + dead code |
| Never used | Delete |
| Kill switch only | Document owner + review yearly |
| Experiment concluded | Ship winner; remove variants |

---

## Decision tree

```text
Already standardized on PostHog?
  → PostHog flags (+ experiments there)

Need rigorous A/B + possible self-host?
  → GrowthBook

Self-host / many services / eng platform team?
  → Unleash or Flagsmith

Enterprise budget + governance requirements?
  → LaunchDarkly (OpenFeature provider)

Next.js only on Vercel, want best DX?
  → Vercel Flags + provider (GrowthBook/LD/Edge Config)

Just a handful of toggles for MVP?
  → Custom DB behind getFlag()  OR  ConfigCat

Unsure vendor long-term?
  → OpenFeature API from day one

Security / billing feature?
  → Server evaluation mandatory; client is display only
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | OpenFeature + GrowthBook (or PostHog flags if PH already core) |
| **Domain** | Stack |
| **Why** | Experiment-ready, OSS path, avoids LD cost until governance demands it |
| **Rejected** | Custom flags without abstraction — stale-flag debt at scale |
| **Debt risk** | Low–Med — enforce flag removal SLAs |
| **Source** | docs/research/top-feature-flags-2026.md |
```

---

## Recommended with UDS stacks

| Stack | Flags pick |
|-------|------------|
| **Next + product analytics (PostHog)** | PostHog flags |
| **Next + experiment culture** | GrowthBook (+ Vercel Flags DX if on Vercel) |
| **Self-host / regulated** | Unleash or Flagsmith |
| **Enterprise multi-team** | LaunchDarkly + OpenFeature |
| **MVP internal** | Custom DB + single module; migrate later |
| **Monorepo multi-app** | Shared flags package + OpenFeature |

### UI integration (UDS)

| Concern | Pattern |
|---------|---------|
| Bootstrap | Don’t render gated nav until flags resolved (or use safe defaults) |
| Loading | UDS skeleton / spinner |
| Error | UDS error state; fail-safe defaults documented |
| Entitlement deny | Clear empty state: “Upgrade to Pro” — not blank page |
| Experiment variants | Same components, token-driven; no second UI kit per variant |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Server-check entitlements | Trust `localStorage` flag alone |
| Name flags `area.feature.intent` | `flag1`, `newThing2` |
| Remove flags after rollout | Eternal `if (flag)` archaeology |
| One provider abstraction | LD SDK + PostHog flags + homemade in parallel |
| Default off for risky code | Default on with “we’ll turn off if needed” |
| Document owner per flag | Orphan toggles |
| Style gate screens with UDS | Variant-specific purple marketing chrome in app shell |

---

## Checklist

- [ ] Evaluation API centralized (`getFlag` / OpenFeature)  
- [ ] Sensitive flags server-side  
- [ ] Environments separated (no prod keys in dev)  
- [ ] Bootstrap strategy avoids UI flash  
- [ ] Stale flag review cadence  
- [ ] Experiment flags tied to metrics  
- [ ] Kill switches tested  
- [ ] Admin access to flag console audited (B2B)  

---

## References

- OpenFeature specification & providers  
- GrowthBook, PostHog, Unleash, Flagsmith, LaunchDarkly, ConfigCat, Split docs  
- Vercel Flags documentation  
- Martin Fowler — Feature Toggles (classic patterns; still valid)  
- Progressive delivery / dark launches engineering writeups 2025–2026  

**Last research pass:** 2026-07-17
