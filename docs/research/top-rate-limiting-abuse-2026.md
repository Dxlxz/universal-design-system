# Top rate limiting & abuse prevention (2026 research)

**Purpose:** Apply **API rate limits, 429 UX, bot challenges (Turnstile/hCaptcha), WAF rules, and progressive backoff** so products stay available under abuse — without locking out real users or inventing a second “security UI kit.”  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Limit/challenge UI uses `@uds/react` / `.uds-*`, semantic tokens; errors = **what / why / next** with **icon + label + color**; forms on card surfaces; no emoji-only “blocked”; no dual captcha vendors in one flow; honor reduced motion on challenge embeds where controllable.  
**Default:** **Edge/WAF + gateway rate limits** for coarse abuse; **app-layer limits** per user/tenant/IP/action; **429 + `Retry-After`** with honest UX; **Cloudflare Turnstile** (or hCaptcha) on sensitive anonymous actions; progressive backoff on clients.

Sources: RFC 6585 / 429 practices, Cloudflare WAF & Turnstile, hCaptcha/reCAPTCHA comparisons, Stripe/GitHub rate limit response headers, OWASP API Security (unrestricted resource consumption), token bucket / sliding window algorithms, bot management notes 2025–2026.

**Companions:** [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-api-2026.md`](./top-api-2026.md) · [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) · [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) · [`top-forms-validation-2026.md`](./top-forms-validation-2026.md)

---

## Core problems (don’t mix them)

| Problem | Symptom | Prefer |
|---------|---------|--------|
| **Runaway clients** | Accidental loops | Per-user rate limits + 429 |
| **Credential stuffing** | Login spikes | WAF/bot + lockout/backoff + MFA |
| **Scraping** | Bandwidth / data theft | WAF, auth, pagination limits |
| **Spam forms** | Fake signups | Turnstile/hCaptcha + rate limit |
| **Expensive endpoints** | AI/search/export abuse | Stricter quotas + queue |
| **DDoS volumetric** | Network saturation | CDN/WAF/DDoS provider |
| **Honest burst** | Power user batch | Higher authenticated limits; bulk APIs |

**Hard rule:** **Rate limiting is availability & cost control**, not a substitute for authz. A 429 is not a 403.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Limit at multiple layers** | Edge coarse + app precise |
| **Key by the right dimension** | IP-only punishes NAT; user-only misses anon abuse |
| **Return standard 429** | With `Retry-After` when known |
| **Honest UX** | Wait guidance — not fake 500 |
| **Idempotent retry policy** | Clients backoff; don’t hammer |
| **Sensitive actions challenge** | Anon signup, password reset, vote, comment |
| **One captcha vendor** | Dual Turnstile+hCaptcha = debt |
| **WAF ≠ app logic** | Edge blocks trash; app enforces business quotas |
| **Tenant quotas for B2B** | Noisy neighbor isolation |
| **Status = icon + label + color** | Limited / challenged / blocked |
| **Log abuse signals** | Forensics without logging secrets |
| **Accessibility of challenges** | Provide fallback paths where required |

---

## Layered defense (ranked defaults)

| # | Layer | Controls | Stance |
|---|-------|----------|--------|
| **1** | **CDN / WAF / DDoS** | IP reputation, bot score, OWASP rulesets | ⭐ **Default edge** (Cloudflare-class) |
| **2** | **API gateway / reverse proxy** | Global RPS, path limits | ⭐ |
| **3** | **App rate limiter** | User / tenant / API key / action | ⭐ **Business quotas** |
| **4** | **Challenge (Turnstile/hCaptcha)** | Bot friction on forms | ⭐ Sensitive anon |
| **5** | **Authn hardening** | MFA, breached PW, device | ⭐ Login paths |
| **6** | **Quotas / billing entitlements** | Export N/day, AI tokens | Product limits |
| **7** | **Queue + async** | Absorb bursts for heavy jobs | Expensive work |
| **8** | **Blocklist / manual ban** | Account or IP | Last resort + audit |
| **9** | **Proof-of-work exotic** | Niche | Rare |
| **10** | **Security through obscurity** | Hidden URLs | ❌ Not a control |

---

## Rate limit algorithms (pick deliberately)

| Algorithm | Behavior | Best for | Notes |
|-----------|----------|----------|-------|
| **Fixed window** | N per calendar window | Simple | Boundary burst double-spend |
| **Sliding window ⭐** | Smoother | Public APIs | Common sweet spot |
| **Token bucket ⭐** | Burst + sustained | UX-friendly bursts | ⭐ Great default |
| **Leaky bucket** | Smooth outflow | Shape traffic | Stricter feel |
| **Concurrency limit** | N in-flight | Expensive handlers | Pair with RPS |

**Headers (common practice):**

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1720000030
```

Document your header convention; don’t invent five dialects across services.

---

## Dimension matrix — what to key on

| Key | Pros | Cons | Use |
|-----|------|------|-----|
| **IP** | Easy anon | NAT / campus false positives | Coarse edge ⭐ |
| **User id** | Fair per account | Unauth missing | Authenticated API ⭐ |
| **API key** | Partner fairness | Key sharing | Public API ⭐ |
| **Tenant id** | Noisy neighbor | Complex | B2B multi-tenant ⭐ |
| **Action** (login, search) | Protect expensive verbs | Many buckets | ⭐ Sensitive routes |
| **Device / fingerprint** | Bot help | Privacy + brittleness | Challenge layer |
| **Combo** | Best signal | Complexity | Production default |

```text
Edge: IP + bot score
App:  (user OR apiKey OR ip) + route class + tenant
```

---

## Comparison matrix — bot challenges

| Tool | UX | Privacy narrative | Cost | Stance |
|------|-----|-------------------|------|--------|
| **[Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) ⭐** | Often invisible | Strong marketing vs checkbox | Free tier friendly | ⭐ **Default challenge** |
| **[hCaptcha](https://www.hcaptcha.com)** | Puzzle when needed | Privacy-forward vs Google | Free/paid | ⭐ Strong alt |
| **reCAPTCHA v3/v2** | Score / checkbox | Google ecosystem concerns | Free/paid | OK if already Google-heavy |
| **Friendly Captcha** | PoW | Privacy EU angle | Paid | Privacy-sensitive EU |
| **Custom honeypot only** | Invisible | Weak vs bots | Free | ⚠️ Supplement only |
| **SMS OTP as captcha** | High friction | Cost / UX | $$ | Auth step-up, not form spam default |

**Rule:** One vendor per product surface. Prefer **Turnstile** when already on Cloudflare; **hCaptcha** when avoiding Google and not on CF.

---

## 429 & limit UX ⭐

| Context | UI | Copy focus |
|---------|-----|------------|
| **API consumer (developer)** | JSON error + headers + docs link | Limit, reset, backoff |
| **In-app mutation** | Inline alert or toast + disable resubmit | “Too many attempts — try in N s” |
| **List/search spam** | Section error; keep prior results | Don’t wipe page |
| **Login / MFA** | Field-level + cooldown | Avoid user enumeration in copy |
| **Hard block / ban** | Full-page / support path | Distinct from soft 429 |
| **Quota exhausted (plan)** | Upgrade CTA | Billing-aware — not same as abuse 429 |

**Anatomy (user-facing):**

| Slot | Content |
|------|---------|
| **Icon + label** | `warning` — Rate limited |
| **What** | Too many requests |
| **Why** | Optional: try again in 30s |
| **Next** | Wait / Retry enabled after countdown / contact support |

**Never:** Fake `500` for limits (breaks client retry logic and trust).

**Client backoff:** Exponential + jitter; honor `Retry-After`; cap attempts; queue user intent once.

---

## Progressive friction (abuse ladder)

```text
Allow
  → Soft rate limit (429)
  → Challenge (Turnstile)
  → Temporary cooldown
  → Step-up auth (MFA / re-login)
  → Hard block + audit
```

| Action class | Default friction |
|--------------|------------------|
| Public read (marketing) | CDN cache + mild IP limit |
| Auth login | Progressive delay + challenge after N fails |
| Signup | Turnstile ⭐ + IP/email limits |
| Password reset | Strict limit + challenge |
| Search / AI | User/tenant quota ⭐ |
| Export / bulk | Low N + async job |
| Webhook receive | Signature + IP allow + concurrency |

---

## WAF & edge (product stance)

| Control | Role |
|---------|------|
| **Managed OWASP ruleset** | SQLi/XSS trash |
| **Rate limit rules** | Path bursts at edge |
| **Bot fight / score** | Automated clients |
| **Geo / ASN blocks** | Rare, explicit product need |
| **Challenge pages** | Edge-level intermittent |

**Pair:** [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) — prefer **one primary edge**. Don’t stack three WAFs.

**False positives:** Provide support path; log rule id; avoid silent infinite challenge loops without a11y fallback.

---

## Deep dives

### 1. App-layer limiter implementation notes

| | |
|--|--|
| **Store** | Redis / memory (single node) / edge KV |
| **Fail open vs closed** | Prefer **fail closed** for expensive routes; **fail open** carefully on limiter outage for core reads — decide per route |
| **Distributed** | Central store required multi-instance |
| **tRPC/REST** | Middleware with route cost weights |
| **GraphQL** | Complexity-based limits — easy to get wrong |

---

### 2. Login & credential stuffing

| Control | Notes |
|---------|-------|
| **Per-IP + per-account limits** | Both |
| **Delay / backoff** | Constant-time responses where feasible |
| **Challenge after N failures** | Turnstile |
| **MFA** | High-value accounts |
| **Breach password check** | Auth library features |
| **Alert on anomalies** | Security monitoring |

**Copy:** “Invalid credentials” not “user does not exist” (enumeration).

---

### 3. API products (developer-facing)

| | |
|--|--|
| **Docs** | Publish limits clearly ([`top-api-docs-portals-2026.md`](./top-api-docs-portals-2026.md)) |
| **Tiers** | Higher limits on paid keys |
| **429 body** | Machine-readable `code`, `retry_after` |
| **Sandbox** | Separate lower limits |
| **Burst** | Token bucket so CI doesn’t die |

---

### 4. Captcha UX integration

| Do | Don’t |
|----|-------|
| Render challenge near submit | Surprise full-page CF challenge mid-form without message |
| Server-verify token always | Client-only “captcha passed” |
| Handle fail open policy explicitly | Infinite reload loops |
| Label iframe/title for a11y | Unlabeled mystery box |

Forms research: [`top-forms-validation-2026.md`](./top-forms-validation-2026.md).

---

## Mapping to UDS components & tokens

| Need | UDS approach |
|------|----------------|
| 429 panel | Alert warning + retry countdown |
| Login cooldown | Inline field / form alert |
| Captcha slot | Card form layout; no brand clash |
| Ban / hard block | Error panel what/why/next + support |
| Quota vs abuse | Distinct copy + upgrade vs wait |
| Status | icon + label + color always |

---

## Decision tree

```text
Traffic / abuse risk?
  → Edge WAF + DDoS ⭐ (Cloudflare-class)

API / app routes:
  → Token bucket or sliding window ⭐
  → Key: user/API key/tenant + IP coarse
  → 429 + Retry-After + headers ⭐

Anonymous sensitive form?
  → Turnstile (or hCaptcha) ⭐ + rate limit

Login abuse?
  → Multi-key limits + challenge + MFA path ⭐

Expensive AI/export?
  → Tenant/user quotas + async ⭐

Client handling?
  → Exponential backoff + jitter; honor Retry-After ⭐

Fake 500 for limits?
  → Reject
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Edge WAF + app token-bucket (user/tenant/IP); 429+Retry-After UX; Turnstile on anon sensitive forms; progressive friction |
| **Domain** | Security / API / UX |
| **Why** | Availability without dual captcha or fake errors |
| **Rejected** | IP-only limits alone; reCAPTCHA+Turnstile dual; silent drops |
| **Debt risk** | Med (false positives, Redis ops) |
| **Source** | docs/research/top-rate-limiting-abuse-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| No limits on export/AI | Cost bombs |
| IP-only on mobile carrier NAT | Mass false 429 |
| 200 OK with empty body when limited | Breaks clients |
| Dual captcha providers | UX + vendor debt |
| Infinite client retry no jitter | Amplifies outage |
| Color-only “slow down” | A11y |
| WAF challenge on all authenticated XHR | Breaks apps |
| Logging full request bodies with secrets | Breach risk |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Layer edge + app limits | Single fragile middleware only |
| Standard 429 + Retry-After | Random 503 for convenience |
| Honest wait UX | “Server error” lies |
| One captcha vendor | Checkbox + invisible dual |
| Tenant quotas in B2B | One noisy tenant starves all |
| Backoff with jitter | Tight retry loops |
| Verify captcha server-side | Trust browser flag |

---

## Accessibility checklist

| Concern | Practice |
|---------|----------|
| **429 message** | Text + icon; countdown in text |
| **Captcha** | Vendor a11y modes; keyboard; non-visual alternatives where offered |
| **Focus** | On error summary when submit blocked |
| **Contrast** | Warning alerts AA |
| **Don’t** | Rely on color of remaining-quota bar alone |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) | Edge WAF/DDoS pick |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Broader app security |
| [`top-api-2026.md`](./top-api-2026.md) | API layer design |
| [`top-api-docs-portals-2026.md`](./top-api-docs-portals-2026.md) | Publish limits to devs |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | Login hardening |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Error panel anatomy |
| [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) | Redis limiter / job queues |
| [`top-multi-tenancy-2026.md`](./top-multi-tenancy-2026.md) | Tenant quotas |

---

## References

- RFC 6585 (Additional HTTP Status Codes) — 429  
- OWASP API Security — unrestricted resource consumption  
- Cloudflare WAF, Bot Management, Turnstile docs  
- hCaptcha / reCAPTCHA comparison notes  
- Token bucket / sliding window literature  
- GitHub & Stripe developer rate limit UX patterns  
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  

**Last research pass:** 2026-07-17
