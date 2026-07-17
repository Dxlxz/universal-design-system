# Server security (2026 backend research)

**Purpose:** Ship backends with a **practical threat model**, hard boundaries, and boring defenses — validation, SQL safety, CSRF/CORS/cookies, SSRF, uploads, secrets, PII, field encryption, SBOM — without security theater or five overlapping scanners.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Server/application security design. Tooling inventory: [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md).

**Companions:**  
[`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) · [`top-object-storage-2026.md`](../../research/top-object-storage-2026.md) · [`top-dnd-file-upload-2026.md`](../../research/top-dnd-file-upload-2026.md) · [`top-cookie-consent-privacy-2026.md`](../../research/top-cookie-consent-privacy-2026.md) · [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`observability-backend-2026.md`](./observability-backend-2026.md) · [`testing-backend-2026.md`](./testing-backend-2026.md)

Sources: OWASP Top 10 / ASVS / API Security; STRIDE; Zod boundary patterns; ORM injection notes; CSRF/SameSite; SSRF allowlists; ClamAV/cloud malware scanning; KMS envelope encryption; SBOM (CycloneDX/SPDX) 2025–2026.

---

## Threat model lite (STRIDE)

Run a **one-page STRIDE** per service or major feature before build. Update on architecture change.

| STRIDE | Question | ⭐ Backend controls (examples) |
|--------|----------|-------------------------------|
| **Spoofing** | Who are you? | Authn (session/JWT), MFA on sensitive, verify webhooks signatures |
| **Tampering** | Can payload/state be changed? | TLS, integrity checks, signed cookies, ORM parameterized SQL |
| **Repudiation** | Can they deny the action? | Audit log ([`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md)) |
| **Information disclosure** | What leaks? | Authz, field-level ACL, log redaction, error message hygiene |
| **Denial of service** | Can they exhaust us? | Rate limits, size limits, timeouts, quotas |
| **Elevation of privilege** | Can they become admin? | Server-side authz every time; no client-trusted roles |

### Scope checklist (minimum)

| Asset | Abuse case | Mitigation owner |
|-------|------------|------------------|
| User PII | Exfil via IDOR / logs | Authz + redaction |
| Secrets / tokens | Repo or log leak | Vault + scanning |
| File uploads | Malware / XSS via content | Type allowlist + scan + isolate |
| Admin actions | Privilege abuse | MFA + audit |
| Outbound fetch URL | SSRF to metadata IP | Allowlist / block private ranges |

**Rule:** Threat model is a **living table**, not a PDF that dies in Drive.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Never trust the client** | Authz, prices, roles, feature gates server-side |
| **Validate at the boundary ⭐** | Zod (or equivalent) on every HTTP/RPC/event input |
| **Parameterized queries only** | No string-built SQL |
| **Least privilege** | DB roles, cloud IAM, scoped tokens |
| **Secrets not in git / images / logs** | Managers + rotation |
| **CSRF defense for cookie sessions** | SameSite + token patterns |
| **CORS explicit allowlist** | Never `*` with credentials |
| **Block SSRF** | Allowlist outbound URLs / deny link-local |
| **Uploads are hostile** | Size, type, scan, store outside web root |
| **PII minimization + retention** | Collect less; delete on schedule |
| **Encrypt sensitive fields when required** | KMS envelope; not homemade AES soup |
| **SBOM + dependency policy** | Know what you ship |
| **Security headers** | CSP/Helmet-class on web surfaces |

---

## Boundary validation (Zod ⭐)

| Layer | Validate | Notes |
|-------|----------|-------|
| **HTTP body / query / params** | Zod schemas ⭐ | Reject unknown keys when practical (`strict`) |
| **Headers** | Size + expected auth shape | Don’t log Authorization |
| **Webhook payloads** | Signature **then** schema | Verify before parse side effects |
| **Job payloads** | Schema on dequeue | Poison → DLQ |
| **Env config** | Zod at boot | Fail fast on missing secrets |

### Practices

| Do | Don’t |
|----|-------|
| Infer types from schemas (`z.infer`) | Duplicate hand-written types that drift |
| Map Zod errors → safe 400 body | Return stack traces |
| Coerce carefully (dates, ids) | `z.any()` on trust boundaries |
| Share schemas with client **only** as types/OpenAPI | Trust client-side validation alone |
| Version public API schemas | Silent breaking parse changes |

**Related:** forms/client validation in [`top-forms-validation-2026.md`](../../research/top-forms-validation-2026.md) — server remains authoritative.

---

## ORM & SQL footguns

Cross-link: [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md).

| Footgun | Risk | Prefer |
|---------|------|--------|
| **String concat SQL** | Injection | Tagged templates / bound params only |
| **Raw query with user input** | Injection | Parameter placeholders |
| **`WHERE ${column} =` dynamic identifiers** | Injection | Allowlist column/sort maps |
| **Mass assignment** | Privilege / field overwrite | Explicit pick of writable fields |
| **IDOR** | Read/update others’ rows | Authz predicate every query (`tenant_id`, `user_id`) |
| **N+1 + huge includes** | DoS / disclosure | Select only needed columns |
| **Prisma/Drizzle `$queryRaw` misuse** | Injection | Use safe APIs; review every raw |
| **Migrating with elevated prod superuser forever** | Blast radius | Migration role ≠ app runtime role |

```text
Authn  →  resolve actor  →  authz scope  →  query with scope forced
Never: findById(req.params.id) without ownership check
```

**Multi-tenant:** prefer forced `tenant_id` in repository layer or RLS — see [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md).

---

## CSRF, CORS, cookies

### Cookie sessions ⭐ (browser apps)

| Control | ⭐ Setting / practice |
|---------|----------------------|
| **HttpOnly** | Yes — no JS access to session cookie |
| **Secure** | Yes in production (HTTPS) |
| **SameSite** | `Lax` default; `Strict` when UX allows; `None` only with Secure + real cross-site need |
| **CSRF token** | For state-changing requests when cookies are auth (double-submit or synchronizer) |
| **Path / Domain** | Narrowest possible |
| **__Host- prefix** | When compatible — mitigates subdomain cookie attacks |

**SPA + cookie auth:** CSRF still matters for cookie-based sessions. Bearer tokens in memory avoid classic CSRF but need XSS discipline.

### CORS

| Rule | Detail |
|------|--------|
| **Allowlist origins** | Exact origins; no `*` + `Access-Control-Allow-Credentials: true` |
| **Methods / headers** | Explicit |
| **Preflight cache** | `Access-Control-Max-Age` reasonable |
| **API browser-only?** | Mobile/native may not need open CORS |

### CSRF decision

| Auth style | CSRF concern |
|------------|--------------|
| Cookie session | **High** — implement CSRF defense ⭐ |
| Authorization: Bearer (not auto-sent) | Lower classic CSRF; still XSS risk |
| Mutual TLS / signed server-to-server | N/A CSRF |

---

## SSRF & open redirect

### SSRF

| Vector | Example |
|--------|---------|
| User-supplied URL fetch | Unfurl preview, webhook test, import-from-URL |
| File converters | HTML→PDF with remote assets |
| Cloud metadata | `169.254.169.254`, internal K8s DNS |

| Control | Stance |
|---------|--------|
| **Allowlist schemes/hosts** | ⭐ Prefer when possible |
| **Block private/link-local/metadata IPs** | After DNS resolve (rebinding-aware) |
| **No follow redirects to private** | Or disable redirects |
| **Network egress policy** | Strong at infra layer |
| **Timeout + size limits** | Always |

### Open redirect

| Bad | Prefer |
|-----|--------|
| `?next=https://evil.com` | Allowlist relative paths only |
| Protocol-relative `//evil.com` | Reject |
| Encode tricks | Parse URL carefully; compare origin |

**Rule:** Post-login `returnUrl` = **relative path allowlist** ⭐.

---

## Uploads & malware

Cross-link: [`top-object-storage-2026.md`](../../research/top-object-storage-2026.md) · [`top-dnd-file-upload-2026.md`](../../research/top-dnd-file-upload-2026.md).

| Control | ⭐ Practice |
|---------|-------------|
| **Presigned upload to object storage** | Browser → S3/R2; app never streams huge files |
| **Max size** | Enforced client + server/storage policy |
| **MIME / extension allowlist** | Don’t trust `Content-Type` alone; sniff carefully |
| **Random object keys** | No user-controlled paths |
| **Non-executable storage** | No serving as active content from app origin when avoidable |
| **Content-Disposition** | Attachment for untrusted types |
| **Malware scan** | Async worker: ClamAV / cloud scanner on `ObjectCreated` |
| **Image pipeline** | Re-encode images (strip polyglot); never trust raw SVG as HTML |
| **Authz on download** | Signed GET or app-mediated |

**Status UX:** scanning → available / rejected (icon + label + color in product UI).

---

## Secrets & rotation

Cross-link: [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md).

| Rule | Detail |
|------|--------|
| **Source of truth** | Secret manager / platform env (not git) |
| **Boot validation** | Fail if required secrets missing |
| **Least scope** | Per-env, per-service credentials |
| **Rotation** | Documented for DB, JWT signing, webhook secrets, API keys |
| **Dual-key window** | Accept old + new during rotate |
| **CI** | OIDC to cloud ⭐ over long-lived keys when possible |
| **Leak response** | Revoke → rotate → audit logs → git history purge if needed |

**Never:** secrets in client bundles, Storybook public deploys, or Vercel `NEXT_PUBLIC_*` for private keys.

---

## PII & retention

| Practice | Why |
|----------|-----|
| **Data map** | What PII you store, where, why |
| **Minimization** | Don’t collect “just in case” |
| **Retention schedule** | Auto-delete / anonymize jobs |
| **Right to delete** | Cascade + queue async cleanup (files, search, cache) |
| **Access control** | Support tools break-glass + audit |
| **Log redaction** | Emails, tokens, primary account numbers |
| **Analytics** | Prefer hashed/anonymous ids; consent where required ([`top-cookie-consent-privacy-2026.md`](../../research/top-cookie-consent-privacy-2026.md)) |

**Retention examples (tune to legal):**

| Data | Example policy |
|------|----------------|
| Auth sessions | Days–weeks idle |
| Audit logs | 1 year (compliance may demand longer) |
| Support chat | Contractual |
| Marketing email list | Until unsubscribe + legal basis ends |
| Backups | Inherit encrypted backup retention; deletion lag documented |

---

## KMS & field encryption

| Level | What | ⭐ When |
|-------|------|--------|
| **TLS in transit** | Always | Always |
| **Volume / DB encryption at rest** | Cloud default | Always for prod |
| **Application field encryption** | SSN, tokens, secrets at rest in app DB | Regulated / high-sensitivity fields |
| **Client-side E2E** | Special products | Rare; huge product cost |

### Envelope encryption ⭐

```text
DEK (data key) encrypts field
KEK in KMS wraps DEK
Store: { ciphertext, wrappedDek, keyVersion }
```

| Rule | Detail |
|------|--------|
| **Use KMS (AWS KMS, GCP KMS, Vault)** | Don’t invent crypto |
| **Key versioning** | Re-encrypt or dual-read on rotate |
| **Search** | Encrypted fields are not freely queryable — design access paths |
| **Blind indexes** | Only with crypto review; easy to get wrong |
| **App memory** | Decrypt only when needed; never log plaintext |

---

## SBOM & supply chain

Cross-link: scanners in [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md).

| Practice | Stance |
|----------|--------|
| **Generate SBOM** (CycloneDX or SPDX) in CI | ⭐ For release artifacts / images |
| **Dependabot/Renovate** | ⭐ Auto PRs |
| **`pnpm audit` / OSV** | Gate critical in CI |
| **Trivy on images** | ⭐ Container deploys |
| **Lockfile committed** | Reproducible builds |
| **Pin Actions by SHA** | CI supply chain |
| **Provenance** (sigstore/npm provenance) | When publishing packages |

**Rule:** SBOM without **remediation SLA** is shelfware. Track critical CVE age.

---

## Security layers map

| Layer | ⭐ Default class | Research |
|-------|------------------|----------|
| Dependencies | Dependabot/Renovate | top-security-tools |
| SAST | Semgrep | top-security-tools |
| DAST | ZAP | top-security-tools |
| Images | Trivy | top-security-tools |
| Secrets | Manager + scanning | top-secrets-config |
| Abuse | Rate limit + Turnstile | top-rate-limiting-abuse |
| Runtime headers | Helmet / platform CSP | top-security-tools |
| Authn/z | Better Auth / stack pick | top-auth-libraries |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Zod on all HTTP/job boundaries; cookie sessions HttpOnly+Secure+SameSite=Lax+CSRF; presigned uploads + async malware scan; secrets in platform store with rotation runbook; CycloneDX SBOM in CI |
| **Domain** | Server security |
| **Why** | Boundary trust, boring cookie defense, hostile uploads, supply chain visibility |
| **Rejected** | Client-only validation; CORS *; string SQL; homemade field crypto |
| **Debt risk** | Low–Med (CSRF + IDOR tests must stay green) |
| **Source** | docs/backend/research/security-server-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| STRIDE lite per service | “We’ll pentest later” as only control |
| Zod (or equiv) at boundary | Trust TypeScript types alone at runtime |
| Parameterized ORM/SQL | `$queryRaw` with concatenated input |
| Allowlist redirect paths | Open `returnUrl` |
| Allowlist/deny private IPs for fetch | User URL → `fetch` unrestricted |
| Rotate secrets with dual-key window | Secrets in `.env` committed “for DX” |
| Encrypt sensitive fields via KMS | AES key in env used ad hoc without versioning |
| SBOM + fix clock | Ignore critical CVEs for months |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Admin role from JWT claim without server check | DB/session authz each time |
| Verbose 500s to clients | Generic error + `requestId` |
| Single shared DB user with DDL + DML | Split migrator vs runtime |
| Logging full request bodies | Redact; sample |
| “Internal” endpoints without auth | Network alone ≠ authz |
| SVG/HTML uploads served same-origin | Separate domain / sanitize / block |
| Security scanner noise ignored | Tune rules; fail on high |

---

## Related research

| Doc | Use for |
|-----|---------|
| [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) | Dependabot, Semgrep, Trivy, ZAP, CSP |
| [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) | Secret managers, env hygiene |
| [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) | Session/JWT libraries |
| [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) | DoS / stuffing |
| [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md) | Repudiation controls |
| [`top-object-storage-2026.md`](../../research/top-object-storage-2026.md) | Presigned uploads |
| [`observability-backend-2026.md`](./observability-backend-2026.md) | Redaction in logs |
| [`testing-backend-2026.md`](./testing-backend-2026.md) | Security-minded tests |

---

## References

- OWASP Top 10, ASVS, API Security Top 10  
- STRIDE (Microsoft threat modeling)  
- Zod documentation; ORM security guides (Prisma/Drizzle)  
- RFC 6265bis / SameSite cookie notes  
- AWS/GCP SSRF and metadata protection guides  
- CycloneDX / SPDX SBOM specs  
- NIST-ish key management practices via cloud KMS docs  

**Last research pass:** 2026-07-17
