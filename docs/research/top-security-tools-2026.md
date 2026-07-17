# Top security tools & practices (2026 research)

**Purpose:** Pick a **minimum viable security toolchain** for apps that ship UDS UI — dependencies, code, runtime headers, abuse, and secrets — without buying five overlapping scanners.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Security tools are not a design system, but they protect users of that UI. Auth screens, CAPTCHA, and rate-limit UX still use `@uds/react` / `.uds-*` — never vendor purple widgets as brand.  
**NDOS path:** GitHub-native Dependabot + secret scanning + CodeQL/Semgrep; container scan with Trivy; CSP + Helmet on the edge/app; Turnstile for abuse.

Sources: OWASP Top 10 / ASVS, ZAP docs, GitHub Advanced Security, Dependabot vs Renovate, Snyk vs OSV/Trivy, CSP Level 3, Cloudflare Turnstile, Helmet, rate-limit patterns, Semgrep rulesets 2025–2026.

---

## Security layers (own each once)

| Layer | Job | Default tool class |
|-------|-----|--------------------|
| **Dependencies** | Known CVEs in npm/OS packages | Dependabot or Renovate + advisory DB |
| **SAST** | Code patterns (injection, XSS sinks) | Semgrep (+ optional CodeQL) |
| **DAST** | Running app black-box | OWASP ZAP |
| **Containers / OS** | Image CVEs, misconfig | Trivy |
| **Secrets** | Keys in git / CI | GitHub secret scanning / gitleaks |
| **Runtime HTTP** | Headers, CSP, cookies | Helmet / platform headers |
| **Abuse** | Bots, credential stuffing | Rate limit + Turnstile/hCaptcha |
| **SCA product** | Vendor dashboards, fix PRs | Snyk (optional paid depth) |

**Rule:** One primary tool per layer. Two scanners on the same layer only if they catch different classes (e.g. Semgrep + CodeQL), not three SCA brands.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Never trust the client** | Authz, validation, feature gates server-side |
| **Secrets never in client bundles** | Publishable keys only in browser |
| **CSP is a product feature** | XSS residual risk is real in 2026 |
| **Fix critical CVEs on a clock** | Advisory without remediation is theater |
| **Rate-limit auth & expensive APIs** | Stuffing and cost attacks |
| **CAPTCHA is not auth** | Complements rate limit; doesn’t replace sessions |
| **UI for security events** | Lockout/error states: UDS empty/error patterns, no emoji |
| **Status colors fixed** | Security banners use `danger | warning | info` semantics, not brand restyles |

---

## Top tools & capabilities

| # | Name | Layer | Best for | UDS / product stance |
|---|------|-------|----------|----------------------|
| **1** | **[Dependabot](https://docs.github.com/en/code-security/dependabot)** | SCA / PRs | GitHub monorepos; auto version PRs | ⭐ **Default GH dep updates** |
| **2** | **[Renovate](https://docs.renovatebot.com)** | SCA / PRs | Grouped updates, monorepo power users | ⭐ When Dependabot grouping fails |
| **3** | **[OWASP ZAP](https://www.zaproxy.org)** | DAST | CI baseline + spider/API scan | ⭐ **Default DAST** |
| **4** | **[Semgrep](https://semgrep.dev)** | SAST | Fast custom rules, TS/JS sinks | ⭐ **Default SAST** |
| **5** | **[Trivy](https://trivy.dev)** | Images / FS / IaC | Containers, k8s, misconfig | ⭐ **Default image scan** |
| **6** | **OSV / OSV-Scanner** | SCA data | Open source vulnerability DB queries | Free truth layer |
| **7** | **[Snyk](https://snyk.io)** | SCA + SAST + containers | Teams wanting one vendor + fix UX | Paid depth; avoid dual SCA noise |
| **8** | **CSP** (+ Report-Only → enforce) | Runtime | XSS containment | ⭐ Required for serious web |
| **9** | **[Helmet](https://helmetjs.github.io)** (or platform equiv) | HTTP headers | Express/Node/Hono header defaults | ⭐ App/API default |
| **10** | **Cloudflare Turnstile / hCaptcha** + **rate-limit** + **secret scanning** | Abuse + secrets | Bots, signup, CI leaks | ⭐ Abuse + secrets minimum |

**Also required in practice:** GitHub secret scanning / push protection, `pnpm audit` / advisory CI gate, TLS everywhere, security.txt when public.

**Honorable:** CodeQL, gitleaks, trufflehog, Burp Suite (manual pentest), Socket.dev (supply chain behavior), npm provenance / sigstore, WAF (Cloudflare/AWS), fail2ban-style IP blocks at edge.

---

## Comparison matrix

| Tool | Cost model | CI-friendly | False-positive risk | Monorepo fit | Debt if misused |
|------|------------|-------------|---------------------|--------------|-----------------|
| **Dependabot** | Free on GH | Yes | Low (PR volume) | Good | PR spam without grouping |
| **Renovate** | Free OSS / paid | Yes | Low | **Best** control | Complex config debt |
| **OWASP ZAP** | Free OSS | Yes | Med | App-target | Scanning prod without care |
| **Semgrep** | Free OSS + cloud | **Fast** | Med (ruleset choice) | Excellent | Noisy rules → ignored CI |
| **Trivy** | Free OSS | Yes | Med (base image noise) | Excellent | Ignoring OS CVEs forever |
| **OSV-Scanner** | Free | Yes | Low–Med | Good | Audit-only culture |
| **Snyk** | Freemium / paid | Yes | Med | Good | **Snyk + Dependabot + npm audit** triple |
| **CSP** | Free (policy work) | N/A | Breakage risk | App-wide | `unsafe-inline` forever |
| **Helmet** | Free | N/A | Low | Per service | Defaults without CSP thought |
| **Turnstile** | Free-ish / CF | N/A | UX friction | Edge | CAPTCHA on every click |

---

## Deep dives

### 1. Dependabot ⭐ GitHub default for deps

| | |
|--|--|
| **What** | Automated dependency PRs + security alerts on GitHub |
| **Pros** | Zero ops; security updates; native PR flow |
| **Cons** | Noisy multi-package monorepos; less grouping than Renovate |
| **Debt** | Low if you merge or ignore deliberately |
| **Choose when** | Repo is on GitHub and you want the default path |
| **UDS monorepo** | Enable for npm; consider `groups` (when available) or migrate to Renovate |

---

### 2. Renovate ⭐ monorepo update power

| | |
|--|--|
| **What** | Configurable bot: grouping, schedules, monorepo-aware ranges |
| **Pros** | One PR for “all patch,” package rules, dashboard |
| **Cons** | Config surface area; self-host or Mend cloud |
| **Debt** | Med if config becomes a second product |
| **Choose when** | pnpm workspace pain with Dependabot noise |
| **Rule** | Dependabot **or** Renovate — not both fighting |

---

### 3. OWASP ZAP ⭐ DAST

| | |
|--|--|
| **What** | Open-source web app scanner (baseline, full, API) |
| **Pros** | Free; CI images; finds runtime issues static analysis misses |
| **Cons** | Needs a running target; flaky without stable staging; auth config work |
| **Debt** | Low–Med (CI glue) |
| **Choose when** | Every pre-release or weekly against staging |
| **Pair with** | Authenticated scan for app routes; don’t only scan marketing `/` |

---

### 4. Semgrep ⭐ SAST

| | |
|--|--|
| **What** | Fast static analysis with community + custom rules |
| **Pros** | Seconds in CI; great for React XSS sinks, dangerous APIs, secret-ish patterns |
| **Cons** | Rule quality matters; can cry wolf |
| **Debt** | Low if triage discipline exists |
| **Choose when** | Any TS/JS monorepo (UDS consumers included) |
| **Start with** | `p/typescript`, `p/react`, `p/owasp-top-ten`, then custom bans (raw `dangerouslySetInnerHTML` without sanitize) |

---

### 5. Trivy ⭐ containers & FS

| | |
|--|--|
| **What** | Scanner for images, filesystems, IaC, Kubernetes |
| **Pros** | One binary; CI-friendly; CVE + misconfig |
| **Cons** | Base-image noise; needs severity gates |
| **Debt** | Low |
| **Choose when** | You ship Docker/k8s (see containers research) |
| **Gate** | Fail CI on CRITICAL/HIGH with fix available |

---

### 6. OSV / OSV-Scanner

| | |
|--|--|
| **What** | Open Source Vulnerabilities database + CLI |
| **Pros** | Transparent data; good complement to lockfile audits |
| **Cons** | Not a full product UX like Snyk |
| **Debt** | Low |
| **Choose when** | Want open advisory pipeline without vendor lock |

---

### 7. Snyk (optional commercial)

| | |
|--|--|
| **Pros** | Polished UX, fix PRs, container + code + deps under one roof |
| **Cons** | Cost; overlap with Dependabot/Trivy/Semgrep |
| **Debt** | **High** if you keep Snyk + Dependabot + npm audit + Trivy all as “must pass” without roles |
| **Choose when** | Enterprise buys a single pane; compliance needs vendor report |
| **Avoid when** | Small team can own GH + Semgrep + Trivy |

---

### 8. Content Security Policy (CSP)

| | |
|--|--|
| **What** | Browser-enforced allowlists for scripts, styles, frames, connect |
| **Pros** | Strong XSS mitigation; audit via report-uri/report-to |
| **Cons** | Breaks inline scripts/styles; third-party tags fight you |
| **Debt** | High if abandoned in Report-Only forever |
| **2026 path** | Prefer **nonces or hashes**; avoid `unsafe-inline` / `unsafe-eval` |
| **UDS** | CSS variables and Tailwind build-time CSS play nice; avoid runtime CSS-in-JS that forces style-src chaos |

**Rollout:**

```text
1. Content-Security-Policy-Report-Only
2. Fix violations (analytics, fonts, embeds)
3. Enforce CSP
4. Keep reporting
```

---

### 9. Helmet (and platform headers)

| | |
|--|--|
| **What** | Sets secure HTTP headers (X-Content-Type-Options, etc.) |
| **Pros** | One middleware; sane defaults for Node servers |
| **Cons** | Not a full CSP strategy by itself; framework-specific alternatives exist |
| **Debt** | Low |
| **Choose when** | Express/Fastify/Hono Node apps |
| **Also set:** HSTS (usually at edge), `Referrer-Policy`, `Permissions-Policy`, frame-ancestors via CSP |

---

### 10. Abuse controls + secret scanning

#### Cloudflare Turnstile / hCaptcha

| | |
|--|--|
| **Turnstile** | Privacy-friendlier, often invisible; CF ecosystem |
| **hCaptcha** | Widely supported alternative |
| **Use on** | Signup, login after N failures, password reset, public forms |
| **Don’t** | CAPTCHA every navigation |
| **UI** | Place widget in UDS form layout; label errors with UDS danger patterns |

#### Rate limiting

| Surface | Guidance |
|---------|----------|
| Login / token | Tight per IP + per account |
| Password reset | Very tight + email enumeration-safe responses |
| Public API | Token buckets; 429 + `Retry-After` |
| Expensive AI routes | User + IP + budget caps |

Libraries: `@upstash/ratelimit`, redis + sliding window, edge WAF rules, framework middleware.

#### Secret scanning

| Tool | When |
|------|------|
| GitHub secret scanning + push protection | Default on GH |
| gitleaks / trufflehog | Pre-commit + CI for multi-forge |
| Rotate immediately | Any leaked key is compromised |

---

## Minimum viable security stack (UDS product)

| Layer | Pick |
|-------|------|
| **Dep PRs** | Dependabot **or** Renovate |
| **SAST** | Semgrep in CI |
| **DAST** | OWASP ZAP against staging (scheduled) |
| **Images** | Trivy on build |
| **Secrets** | GH secret scanning + push protection |
| **Headers** | Helmet or host headers + **CSP** |
| **Abuse** | Rate limit + Turnstile on auth/public forms |
| **Optional paid** | Snyk if org requires single vendor |

---

## Decision tree

```text
GitHub monorepo, small team?
  → Dependabot + Semgrep + secret scanning
  → Add Trivy if containers
  → Add ZAP weekly on staging
  → CSP Report-Only → enforce
  → Rate-limit auth + Turnstile on signup/reset

Dependabot PR spam in pnpm workspace?
  → Switch to Renovate (disable Dependabot)

Enterprise wants one commercial dashboard?
  → Snyk (define it as SCA owner; drop redundant scanners)

Public bot abuse on forms?
  → Turnstile or hCaptcha + rate limits (not CAPTCHA alone)

XSS-sensitive app (user HTML, markdown, multi-tenant)?
  → Strict CSP + sanitize + Semgrep rules on dangerous sinks

Shipping Docker?
  → Trivy gate CRITICAL/HIGH

Seeing secret in git history?
  → Rotate, purge if needed, enable push protection
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Dependabot + Semgrep + Trivy + ZAP (staging) + CSP/Helmet + Turnstile + rate limits |
| **Domain** | Stack |
| **Why** | Full layer coverage with OSS defaults; no dual SCA vendors |
| **Rejected** | Snyk + Dependabot + npm audit all blocking — alert fatigue debt |
| **Debt risk** | Low–Med — triage owners required or CI gets ignored |
| **Source** | docs/research/top-security-tools-2026.md |
```

---

## CI sketch (conceptual)

```text
PR pipeline:
  lint → typecheck → unit tests
  → semgrep
  → pnpm audit / osv-scanner (severity gate)
  → trivy image (if Dockerfile changed)
  → build

Nightly / pre-release:
  → ZAP baseline against staging
  → full dep review
  → CSP report digest review
```

---

## Frontend / UDS-specific risks

| Risk | Mitigation |
|------|------------|
| `dangerouslySetInnerHTML` | Sanitize; Semgrep ban; prefer markdown pipeline |
| Third-party scripts (analytics) | Strict CSP; load sparingly |
| Open redirects after login | Allowlist return URLs |
| Token in `localStorage` | Prefer httpOnly cookies for sessions |
| User-generated CSS | Never inject raw; token themes only |
| Error toasts leaking internals | UDS error UI with safe messages |
| “Security” emoji banners | Icon + label + status color |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One tool per security layer | Three SCA products “just in case” |
| Fail CI on critical fixable CVEs | Infinite “we’ll patch later” |
| CSP with nonces/hashes | `unsafe-inline` forever |
| Rate-limit + CAPTCHA together on auth | CAPTCHA-only security theater |
| Rotate secrets on leak | “It’s only staging” |
| Document threat model lightly | Copy random middleware without understanding |
| Style security UX with UDS | Ship CAPTCHA page as brand |

---

## Checklist (ship gate)

- [ ] Dependency update bot enabled  
- [ ] SAST in PR CI (Semgrep or CodeQL)  
- [ ] Secret scanning + push protection  
- [ ] CSP path (report-only or enforce) documented  
- [ ] Secure headers on all public responses  
- [ ] Auth endpoints rate-limited  
- [ ] Public forms: bot protection  
- [ ] Container images scanned if used  
- [ ] Staging DAST scheduled  
- [ ] Incident path: who rotates keys  

---

## References

- OWASP Top 10, ASVS, Cheat Sheet Series  
- OWASP ZAP documentation  
- GitHub Dependabot & secret scanning docs  
- Renovate docs — monorepo grouping  
- Semgrep rules registry  
- Trivy documentation  
- OSV.dev / osv-scanner  
- Snyk product docs (commercial comparison)  
- MDN — Content Security Policy  
- Helmet.js  
- Cloudflare Turnstile / hCaptcha docs  
- Rate limiting patterns (IETF / platform blogs)  

**Last research pass:** 2026-07-17
