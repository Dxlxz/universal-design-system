# Top DNS / CDN / WAF (2026 research)

**Purpose:** Pick edge DNS, content delivery, and web application firewall for apps that serve UDS frontends — without stacking three overlapping security vendors.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Authoritative DNS, CDN/edge cache, WAF/DDoS, managed shield products, edge networks that double as app hosts.  
**UI note:** Edge choice does not change tokens/components; it does affect TLS, latency, client IP headers, bot challenges, and cache of static assets.

Sources: Cloudflare / Fastly / Akamai / AWS / Bunny / Vercel product docs patterns, DDoS/WAF 2026 roundups, Route 53 vs Cloudflare DNS comparisons, Imperva enterprise notes.

---

## Three jobs (do not conflate)

| Job | What it does | Typical product surface |
|-----|--------------|-------------------------|
| **DNS** | Resolves names → IPs; health/failover; sometimes routing | Authoritative nameservers, records, geo/latency routing |
| **CDN** | Caches & delivers static (and sometimes dynamic) at edge | POP cache, image/video edge, purge API |
| **WAF / DDoS** | Blocks abuse, OWASP-class attacks, volumetric floods | Rulesets, bot mgmt, Shield/Always-on mitigation |

**Rule of thumb:** One **primary edge vendor** for DNS+CDN+WAF when possible. Split only when multi-cloud policy or origin cloud requires native WAF (e.g. ALB + AWS WAF *behind* Cloudflare).

---

## Top options (2026)

| # | Name | Primary jobs | Best for | Stance |
|---|------|--------------|----------|--------|
| **1** | **[Cloudflare](https://www.cloudflare.com)** | DNS + CDN + WAF + DDoS | Default SaaS edge; multi-region origins | ⭐ **Default edge** |
| **2** | **[AWS CloudFront](https://aws.amazon.com/cloudfront/) + [AWS WAF](https://aws.amazon.com/waf/)** | CDN + WAF | AWS-only stacks, ALB/S3 origins | ⭐ AWS-native |
| **3** | **[AWS Route 53](https://aws.amazon.com/route53/)** | DNS (+ health checks, routing) | AWS DNS + hybrid with any CDN | ⭐ AWS DNS |
| **4** | **[AWS Shield](https://aws.amazon.com/shield/)** | DDoS (Standard free / Advanced paid) | AWS perimeter DDoS | Pair with CloudFront/ALB |
| **5** | **[Fastly](https://www.fastly.com)** | CDN + edge compute + WAF | High-control CDN, real-time purge, media/news | Performance / VCL power users |
| **6** | **[Akamai](https://www.akamai.com)** | CDN + security suite | Enterprise global footprint, legacy media | Enterprise only |
| **7** | **[BunnyCDN](https://bunny.net)** (Bunny.net) | CDN + storage + DNS | Cost-sensitive static/media delivery | ⭐ Budget CDN |
| **8** | **[Vercel Edge Network](https://vercel.com)** | Edge host + CDN for Next | Next.js / Vercel deploys | ⭐ If on Vercel |
| **9** | **[Imperva](https://www.imperva.com)** (formerly Incapsula) | WAF + DDoS + bot | Enterprise WAF when edge is separate | Enterprise security |
| **10** | **Unmetered / secondary DNS** (e.g. Cloudflare secondary, NS1, deSEC, free secondary providers) | DNS HA / multi-provider | Critical domains that must not depend on one NS set | Specialist HA |

**Honorable:** Google Cloud CDN + Cloud Armor, Azure Front Door + WAF, KeyCDN, Gcore, Sucuri (site security), Cloudflare Tunnel / Zero Trust (access, not pure CDN), Let’s Encrypt via ACME (certs, not CDN).

---

## Comparison matrix

| Vendor | DNS quality | CDN | WAF strength | DDoS | Pricing shape | Ops debt | Lock-in |
|--------|-------------|-----|--------------|------|---------------|----------|---------|
| **Cloudflare** | Excellent Anycast | Strong | Strong managed rules | Excellent free tier | Flat + usage add-ons | **Low** | Med |
| **CloudFront + WAF** | Via Route 53 | Strong (AWS POPs) | Strong (rule groups) | Shield Standard/Adv | Pay-as-you-go | Low on AWS | High AWS |
| **Route 53** | Excellent SLA | No (DNS only) | No | No | Query + hosted zone | **Low** | Med AWS |
| **Shield** | N/A | N/A | Complements WAF | **AWS DDoS** | Free / expensive Adv | Low | AWS |
| **Fastly** | Secondary / not core | **Best-in-class control** | Strong (paid) | Strong | Bandwidth + services | Med | Med |
| **Akamai** | Enterprise DNS opts | **Largest classic CDN** | Enterprise suite | Enterprise | Contract | **High** | High |
| **BunnyCDN** | Bunny DNS | Good / cheap | Basic+ | Basic | **Low cost** | Low | Low–Med |
| **Vercel Edge** | External DNS usually | Built-in for app | Platform limits + CF often | Platform | Included in plan | **Lowest** if Vercel | High Vercel |
| **Imperva** | Optional | CDN+security | **WAF focus** | Strong | Enterprise | Med–High | Med |
| **Multi-DNS secondary** | HA only | No | No | No | Cheap/free | Med (sync) | Low |

---

## Deep dives

### 1. Cloudflare ⭐ default edge

| | |
|--|--|
| **Pros** | One console: DNS, CDN, WAF, bot, Zero Trust, Workers, R2; free DDoS; great DX |
| **Cons** | Orange-cloud proxies change client IP (CF-Connecting-IP); advanced WAF/bot tiers cost; vendor path dependency |
| **Choose when** | Multi-region SaaS, want edge security without owning anycast |
| **Pair with** | Any origin (Vercel, AWS, VPS); optional Route 53 only if you must keep AWS DNS |
| **Debt** | Low ops; Med lock-in if Workers + R2 + Access all deep |

**Typical pattern:** User → Cloudflare (DNS + CDN + WAF) → origin (ALB / Vercel / Caddy).

---

### 2. AWS CloudFront + AWS WAF ⭐ AWS-native

| | |
|--|--|
| **Pros** | Native IAM/IaC; tight ALB/S3/Lambda@Edge/CloudFront Functions; WAF on CloudFront or ALB |
| **Cons** | Rules UX heavier than Cloudflare; multi-cloud edge weaker story |
| **Choose when** | Entire product is AWS; compliance wants everything in-account |
| **Avoid when** | You already front with Cloudflare and don’t need double WAF |

---

### 3. AWS Route 53 ⭐ AWS DNS

| | |
|--|--|
| **Pros** | 100% SLA option, latency/geo/failover routing, health checks, Alias to AWS resources |
| **Cons** | Not a CDN/WAF; cost vs free Cloudflare DNS for simple sites |
| **Choose when** | AWS-centric routing (Alias to ALB/CloudFront), or hybrid DNS with traffic policies |
| **Pattern** | Route 53 **or** Cloudflare DNS — not both authoritative without secondary design |

---

### 4. AWS Shield

| | |
|--|--|
| **Shield Standard** | Free automatic DDoS protection on AWS edge/ALB/etc. |
| **Shield Advanced** | Paid 24/7 response, cost protection, deeper metrics — enterprise budgets |
| **Rule** | Enable Standard by existing on AWS resources; buy Advanced only with real threat model + budget |

---

### 5. Fastly

| | |
|--|--|
| **Pros** | Instant purge, VCL/Compute control, excellent for media/API edge logic |
| **Cons** | Steeper learning; pricing; DNS usually elsewhere |
| **Choose when** | Publishing/media, need surgical cache control |
| **Debt** | Med (specialist config) |

---

### 6. Akamai

| | |
|--|--|
| **Pros** | Massive footprint, enterprise contracts, deep media/security SKUs |
| **Cons** | Sales-led, heavy ops, overkill for most startups |
| **Choose when** | Enterprise RFP / existing Akamai estate |

---

### 7. BunnyCDN ⭐ budget CDN

| | |
|--|--|
| **Pros** | Simple pricing, storage zone + pull zone, good performance/$ |
| **Cons** | WAF/security depth below Cloudflare/AWS enterprise |
| **Choose when** | Static sites, game assets, video-ish delivery on a budget |
| **Pair with** | Separate WAF if threat model demands (or put CF in front carefully — avoid double-CDN thrash) |

---

### 8. Vercel Edge Network ⭐ if on Vercel

| | |
|--|--|
| **Pros** | Zero config for Next static/SSR; ISR/CDN semantics; platform TLS |
| **Cons** | Not a general multi-origin CDN; advanced WAF often still Cloudflare |
| **Choose when** | App is deployed on Vercel |
| **Pattern** | Vercel for app CDN + optional **Cloudflare DNS/WAF** proxy (document cache interactions) |

---

### 9. Imperva

| | |
|--|--|
| **Pros** | Mature WAF/bot/DDoS for enterprises |
| **Cons** | Cost; another edge hop if CDN is elsewhere |
| **Choose when** | Security team standardizes on Imperva independent of CDN brand |

---

### 10. Unmetered / multi-provider DNS

| | |
|--|--|
| **What** | Secondary DNS, multi-primary, or “unmetered query” providers so one outage doesn’t black-hole the domain |
| **Pros** | Resilience for mission-critical domains |
| **Cons** | Zone sync complexity; TTLs and DNSSEC discipline required |
| **Choose when** | Domain outage = business-critical; compliance wants dual DNS |
| **Don’t** | Dual primary without automation — drift is silent debt |

---

## DNS specifics (pick once)

| Need | Pick |
|------|------|
| Simple SaaS / marketing | **Cloudflare DNS** (proxied or DNS-only) |
| AWS Alias / traffic policies | **Route 53** |
| Extreme DNS HA | Primary + **secondary** (Cloudflare secondary, NS1, etc.) |
| Cheap DNS only | Cloudflare free / Bunny DNS / registrar DNS (weaker) |
| Internal split-horizon | Route 53 private / Cloudflare Gateway / corporate DNS — separate from public edge |

**TTLs:** Short for failover records you actively manage; longer for stable static. Don’t fight CDN cache with 30s DNS on every asset.

---

## CDN cache rules (product)

| Content | Cache |
|---------|--------|
| Hashed static (`_next/static`, digests) | Long TTL, immutable |
| HTML / SSR | Short or no-cache; revalidate carefully |
| User-private API | **Never** shared cache without `Vary`/auth design |
| Images | CDN or image CDN (see media research) |
| Purge | Automate on deploy; avoid “purge everything” culture |

---

## WAF / bot rules (minimum)

| Rule | Detail |
|------|--------|
| **Managed OWASP ruleset** | On at edge for public apps |
| **Rate limit** | Login, reset, signup, expensive APIs |
| **Bot challenge** | Forms/signup — prefer Turnstile/hCaptcha UX over endless CAPTCHA pain |
| **Geo/IP blocks** | Only with product reason; log false positives |
| **Origin lock** | Authenticated origin pull (CF Authenticated Origin Pulls, ALB SG, secret header) |
| **Don’t double-WAF blindly** | Cloudflare + AWS WAF + Imperva = latency + rule conflicts |

---

## Recommended patterns with UDS apps

| Deploy shape | Edge pick |
|--------------|-----------|
| **Vercel / Next SaaS** | Vercel Edge + **Cloudflare DNS** (optional orange-cloud WAF) |
| **AWS single region** | **CloudFront + WAF** + Route 53 **or** Cloudflare DNS → CloudFront |
| **AWS + multi-region / global brand** | **Cloudflare** → regional ALB/CloudFront origins |
| **Static marketing + API elsewhere** | Cloudflare or Bunny for static; API behind same WAF host or API subdomain |
| **Budget media/static** | **BunnyCDN** |
| **Enterprise media** | Fastly or Akamai + corporate WAF standard |
| **Regulated AWS-only** | Route 53 + CloudFront + WAF + Shield (Advanced if required) |

---

## Decision tree

```text
Deployed on Vercel/Netlify-style PaaS?
  → Platform edge for app; Cloudflare DNS (± WAF) optional

Entirely on AWS, prefer one cloud bill?
  → Route 53 + CloudFront + AWS WAF (+ Shield Standard)

Need global DNS + CDN + WAF with lowest ops for multi-origin?
  → Cloudflare end-to-end

Cost-sensitive static/media only?
  → BunnyCDN (+ simple DNS)

Publishing/media needing instant purge & edge logic?
  → Fastly

Enterprise RFP / existing Akamai or Imperva?
  → Stay on enterprise suite; don’t add CF “for fun”

Domain must survive single DNS vendor failure?
  → Primary + secondary DNS design

Tempted by Cloudflare + CloudFront + Bunny + Imperva?
  → No — one edge path; document exceptions
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Cloudflare (DNS + CDN + WAF) → AWS ALB origin |
| **Domain** | Stack / Ops |
| **Why** | Single edge ops surface, free DDoS baseline, multi-region ready |
| **Rejected** | CloudFront+WAF only — weaker multi-cloud story; more console sprawl |
| **Debt risk** | Low–Med (document real IP headers + origin auth) |
| **Source** | docs/research/top-dns-cdn-waf-2026.md |
```

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **One primary edge** | DNS/CDN/WAF from one story unless regulated exception |
| **Origin authentication** | Never leave origin open to the whole internet if edge is security boundary |
| **Client IP** | Trust platform authentic headers only; strip spoofable XFF from clients |
| **TLS** | Edge cert + re-encrypt to origin when possible |
| **IaC** | DNS + WAF rules in code (Terraform/Pulumi/API) for prod |
| **Cache ≠ security** | CDN does not replace authz |
| **Challenges & a11y** | Bot walls must not break legitimate keyboard/screen-reader users without fallback |
| **UDS static assets** | Hash + long cache; don’t ship unversioned CSS that can’t purge |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Cloudflare or CloudFront as **one** clear front door | Triple-proxy “for security” |
| WAF rate limits on auth endpoints | Open login to the world unthrottled |
| Document orange-cloud / CDN header behavior | Assume `request.ip` is always real |
| Separate `static.` / `api.` when cache policies differ | Cache authenticated HTML at edge by accident |
| Secondary DNS for crown-jewel domains | Manual dual zones with no sync |
| Shield Advanced only with threat + budget | Pay enterprise DDoS fees for a hobby blog |

---

## Overlap with other research

| Topic | Doc |
|-------|-----|
| L4/L7 balancers behind the edge | [`top-load-balancers-2026.md`](./top-load-balancers-2026.md) |
| Image/video CDN transforms | [`top-media-tools-2026.md`](./top-media-tools-2026.md) |
| Containers / where origin runs | [`top-containers-k8s-wsl-2026.md`](./top-containers-k8s-wsl-2026.md) |

---

## References

- Cloudflare, Fastly, Akamai, Bunny.net product documentation  
- AWS CloudFront, WAF, Route 53, Shield developer guides  
- Vercel Edge Network / CDN caching docs  
- Imperva WAF / DDoS product materials  
- Multi-provider DNS / secondary DNS operational guides 2025–2026  

**Last research pass:** 2026-07-17
