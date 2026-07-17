# Authentication & authorization patterns (2026 research)

**Purpose:** Choose **identity, session, and authorization patterns** for product backends — sessions vs JWT, refresh rotation, OAuth/OIDC, passkeys, MFA, API keys, enterprise SSO, authz engines, impersonation, password hashing — without confusing **libraries** with **patterns**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Authn/authz **patterns & hard rules**. Tool/vendor catalogs live elsewhere.  
**Tools already covered:** Auth libraries/services → [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · permissions UI → [`top-permissions-rbac-ui-2026.md`](../../research/top-permissions-rbac-ui-2026.md) · multi-tenancy → [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md) · security tools → [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · secrets → [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · rate limiting → [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) · audit → [`top-audit-logs-2026.md`](../../research/top-audit-logs-2026.md).

**This doc owns:** session vs JWT tradeoffs, refresh token rotation, OAuth/OIDC **client** roles, passkeys/MFA, API keys, SCIM/SAML enterprise, authz engines (RLS, OpenFGA, Casbin, Oso), impersonation, Argon2 password hashing.

Sources: OWASP ASVS / session & JWT cheatsheets, OAuth 2.1 drafts & OIDC core, W3C WebAuthn, NIST digital identity guidance, Argon2 RFC 9106, Zanzibar/OpenFGA papers, Postgres RLS, WorkOS/Auth0 enterprise patterns 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Prefer |
|---------|--------|
| **Who is this?** (authentication) | Session or token after verified credentials |
| **What may they do?** (authorization) | Server policy + optional RLS/FGA |
| **Which tenant?** | Membership + active tenant scope |
| **Machine client?** | API keys / OAuth client credentials |
| **Enterprise IdP?** | SAML/OIDC SSO + SCIM |
| **Support “view as”?** | Impersonation with hard audit |

**Hard rule:** **UI gates are UX only.** Every mutation/query enforces authz on the server (and preferably DB RLS for tenancy).

**UI:** Auth screens use UDS chrome — see auth libraries research (headless > vendor skins).

---

## Hard rules

| Rule | Why |
|------|-----|
| **One session SSOT per user agent** | Dual cookies/providers = chaos |
| **HTTPS only; Secure cookies** | Interception |
| **HttpOnly session cookies for first-party web ⭐** | Mitigate XSS token theft |
| **Refresh rotation + reuse detection ⭐** | Stolen refresh mitigation |
| **Access tokens short-lived** | Blast radius |
| **Argon2id for passwords ⭐** | Modern password hashing |
| **MFA/passkeys plan before scale** | Bolting on post-breach is worse |
| **API keys hashed at rest** | Leak of DB ≠ full key |
| **Deny by default authz** | Unknown → no |
| **Impersonation always audited** | Compliance + trust |
| **Never roll your own crypto** | Use vetted libs |
| **Separate authn from authz engines** | Identity ≠ permission graph |

---

## Sessions vs JWT (access)

### Ranked defaults by app shape

| # | Pattern | Best for | Stance |
|---|---------|----------|--------|
| **1** | **Server session (opaque id in cookie) ⭐** | First-party web / B2B SaaS browsers | **Default web** |
| **2** | **Opaque session + server store (Redis/DB)** | Revocation, multi-device lists | ⭐ With (1) |
| **3** | **JWT access (short) + refresh (rotated)** | Mobile, SPAs on other domains, APIs | When cookies cross-site painful |
| **4** | **JWT access only, long-lived** | — | ❌ |
| **5** | **localStorage access JWT forever** | — | ❌ XSS magnet |

### Comparison matrix

| Concern | Opaque server session ⭐ | JWT access |
|---------|-------------------------|------------|
| **Revoke immediately** | Easy (delete server row) | Hard without denylist/short TTL |
| **Size / network** | Small cookie | Larger header; avoid fat claims |
| **Multi-service trust** | Needs session lookup or introspection | Signed JWT verifiable if keys shared |
| **XSS impact** | HttpOnly cookie helps | Bearer in JS storage hurts |
| **CSRF** | Must mitigate (SameSite + token) | Bearer often CSRF-immune; XSS worse |
| **Mobile native** | Possible but awkward | Common bearer pattern |

### Practical hybrid ⭐

```text
Browser first-party:
  → HttpOnly Secure SameSite session cookie (opaque)
  → Server loads session; may mint internal JWT for service calls if needed

Mobile / public API:
  → Short-lived access token (JWT or opaque)
  → Refresh token rotation (server-side store)
```

### JWT rules if used

| Rule | Why |
|------|-----|
| **Minutes-scale access TTL** | 5–15m typical |
| **Minimal claims** | `sub`, `sid`, `tid`, roles **or** fetch perms server-side |
| **Prefer asymmetric (RS/ES) for multi-service** | Key distribution |
| **`exp`/`iat`/`nbf` validated** | Always |
| **Audience/issuer checks** | Confused deputy |
| **No sensitive PII in claims** | Tokens leak in logs |
| **Logout = refresh revoke + access TTL wait** (or denylist) | Honest about limits |

---

## Refresh token rotation ⭐

| Rule | Detail |
|------|--------|
| **One-time refresh** | Each use issues new refresh; old invalid |
| **Reuse detection** | Reusing old refresh → **revoke family** (theft signal) |
| **Bind to client instance** | Device/session id |
| **Store hashed refresh at rest** | Like passwords/API keys |
| **Absolute session lifetime** | e.g. 30d max even with rotation |
| **Idle timeout optional** | Product policy |
| **Rotate on privilege change** | Password/MFA change kills sessions |

```text
Stolen refresh used by attacker after victim already rotated
  → server sees reuse
  → revoke entire session family
  → force re-auth
```

---

## OAuth 2 / OIDC (client roles)

### When you are the **relying party** (login with Google/etc.)

| Rule | Stance |
|------|--------|
| **Authorization Code + PKCE ⭐** | Default for SPA/native/web |
| **No implicit flow** | Dead |
| **Validate `state` + nonce (OIDC)** | CSRF/replay |
| **Check `iss`/`aud`/`exp` on ID token** | OIDC |
| **Map IdP subject → local user** | Stable `sub` + provider |
| **Don’t use access token from social as your session forever** | Exchange for **your** session |

### When you are the **authorization server** (your users’ tokens for third parties)

| Rule | Stance |
|------|--------|
| **Hard product** | Prefer established IdP/library (see auth research) |
| **Scopes least privilege** | |
| **Consent screens clear** | |
| **Rotate client secrets** | Confidential clients |

### Client types

| Client | Pattern |
|--------|---------|
| Public (SPA/native) | PKCE; no secret |
| Confidential (server) | Secret or private key JWT |
| M2M | Client credentials (narrow scopes) |

**Libraries:** Better Auth / Clerk / Auth0 / etc. — [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md). This doc requires **PKCE + your session** regardless of vendor.

---

## Passkeys (WebAuthn) ⭐ modern primary

| Topic | Rule |
|-------|------|
| **Stance** | ⭐ Prefer passkeys as **primary or co-primary** for new products |
| **Phishing resistance** | High vs passwords |
| **Recovery** | Design backup: second passkey, email+MFA, org admin — **not** “oops” |
| **Platform authenticators** | Face/Touch ID UX |
| **Fallback** | Password + MFA still needed for some users/enterprises short-term |
| **Server** | Store credential id + public key; never private key |

**Don’t** treat passkeys as optional forever if competitors ship them — plan enroll UX early.

---

## MFA

| Method | Stance |
|--------|--------|
| **Passkey / WebAuthn ⭐** | Best |
| **TOTP (authenticator app) ⭐** | Strong default MFA |
| **WebAuthn security keys** | High assurance |
| **SMS OTP** | ⚠️ SIM swap; avoid as only factor for high risk |
| **Email OTP** | OK step-up / magic; weaker MFA |
| **Push approve** | Good UX if device binding solid |

| Rule | Why |
|------|-----|
| **MFA on login + sensitive step-up** | Billing, API key create, SSO config |
| **Recovery codes once hashed/shown** | Account recovery |
| **Admin can reset with audit** | Support reality |
| **Rate-limit challenges** | Brute force |

---

## API keys (programmatic)

| Rule | Why |
|------|-----|
| **Show once at creation** | Like secrets |
| **Store hash only ⭐** (SHA-256/bcrypt/Argon2 of key) | DB leak resistance |
| **Prefix for identification** | `uds_live_…` lookup without full key |
| **Scopes / roles on key** | Least privilege |
| **Tenant-bound** | No cross-tenant keys |
| **Expiry + rotation** | |
| **Rate limit per key** | Abuse |
| **Last used_at** | Hygiene UX |
| **Not a substitute for user SSO** | Different threat model |

**Public browser → API key in JS** = ❌ (use user session/OAuth).

---

## Enterprise: SAML, OIDC SSO, SCIM

| Protocol | Job | Stance |
|----------|-----|--------|
| **OIDC SSO** | Modern IdP login | ⭐ Prefer when IdP supports |
| **SAML 2.0** | Enterprise IdP legacy/common | ⭐ Required for many B2B |
| **SCIM 2.0** | User/group **provisioning** | ⭐ When directory sync demanded |

### Patterns

| Pattern | Notes |
|---------|-------|
| **SP-initiated SSO** | User starts at your app |
| **IdP-initiated** | Support carefully (CSRF-ish risks) |
| **JIT provisioning** | Create user on first SSO |
| **SCIM deprovision** | Disable fast; don’t leave zombies |
| **Role map from groups** | IdP group → your role; **your** catalog remains SSOT |
| **Tenant binding** | SSO config is per tenant/org |

**Vendors/helpers:** WorkOS, Auth0, Clerk enterprise, Keycloak — tool doc. Pattern: **enterprise features as add-on**, not rewrite of core session model.

---

## Authorization engines

### Layers (use together)

```text
1. Authentication (session) 
2. Tenant membership check
3. Application policy (RBAC/ABAC/ReBAC)
4. Data layer RLS (defense in depth) ⭐ multi-tenant
```

### Ranked engine choices

| # | Approach | Best for | Stance |
|---|----------|----------|--------|
| **1** | **RBAC in app + Postgres RLS ⭐** | Most SaaS | **Default** |
| **2** | **RBAC + resource rules** (owner checks) | B2B docs/projects | ⭐ Pragmatic hybrid |
| **3** | **Casbin** | File/model policy, multi-model | When policies as code/files |
| **4** | **Oso / Polar** | Expressive resource auth | Growing policy complexity |
| **5** | **OpenFGA / Zanzibar-style** | Fine-grained sharing at scale | ReBAC product need |
| **6** | **Cedar / AVP** | AWS-centric enterprise | When on that stack |
| **7** | **Pure SPA role checks** | — | ❌ Security theater |

### Comparison matrix

| Engine | Model fit | Ops | Audit “why” | Debt if misused |
|--------|-----------|-----|-------------|-----------------|
| **App RBAC + RLS ⭐** | Roles + row isolation | Low | Med | Missing RLS on new table |
| **Casbin** | RBAC/ABAC flexible | Med | Med | Policy sprawl undocumented |
| **Oso** | Resource-oriented | Med | Good | Dual enforcement paths |
| **OpenFGA** | Relationship graph | Higher | Strong at scale | Premature graph |
| **Custom if-else** | Tiny apps | Low | Weak | Unmaintainable growth |

### RLS rules

| Rule | Why |
|------|-----|
| **Enable on all tenant tables** | One miss = breach class |
| **Force row security** | No table owner bypass in app role |
| **Set tenant context per TX** | Pooler-safe `SET LOCAL` patterns — data-layer doc |
| **Test policies** | Automated |

### Permission catalog

Stable strings: `project:read`, `billing:write`. Roles group permissions. See permissions UI research for UX; **server evaluates**.

---

## Impersonation (support “view as”)

| Rule | Why |
|------|-----|
| **Explicit privileged permission** | `support:impersonate` |
| **Time-boxed sessions** | Auto-expire |
| **Read-only default; elevate write rarely** | Blast radius |
| **Banner in UI** | Actor knows |
| **Audit actor + target + reason ⭐** | Always |
| **No impersonation of super-admins casually** | Policy |
| **Token/session clearly marked** | Downstream services see `impersonator_id` |
| **Block sensitive actions** | Password change, payment method as victim — careful product rules |

**Anti-pattern:** Shared “god password” or production DB edits for support.

---

## Password hashing: Argon2 ⭐

| Algorithm | Stance |
|-----------|--------|
| **Argon2id ⭐** | **Default** (RFC 9106) |
| **bcrypt** | Acceptable legacy; migrate when practical |
| **scrypt** | OK if already standard in stack |
| **PBKDF2** | Legacy only |
| **MD5/SHA1/SHA256 bare** | ❌ |

### Argon2 parameters (guidance)

| Knob | Guidance |
|------|----------|
| **Variant** | **Argon2id** |
| **Memory / time / parallelism** | Follow current OWASP/ASVS recommendations for your year; **benchmark on your hardware** |
| **Salt** | Unique per password (lib default) |
| **Pepper** | Optional server-side secret; ops tradeoff |
| **Upgrade hashes on login** | Re-hash when params change |

### Password policy (product)

| Rule | Why |
|------|-----|
| **Length ≥ 12–15 preferred** over complex composition theater | Modern guidance |
| **Breach list check** (Have I Been Pwned k-anonymity) | ⭐ |
| **No SMS as password reset only without rate limits** | Abuse |
| **Reset tokens single-use, short TTL** | |

**Prefer passkeys** so passwords become fallback.

---

## Mapping identity → request context

Every authenticated request should resolve:

```text
actor_id
session_id / token_id
tenant_id (active)
roles[] / permissions (or lazy load)
auth_method (password, passkey, sso, api_key)
impersonator_id?
```

Use in: authz, audit, RLS GUC, logs (correlation doc).

---

## Decision tree

```text
First-party web app?
  → HttpOnly session cookie + server store ⭐
  → Optional short JWT only for internal services

Mobile / third-party API?
  → Short access + rotating refresh ⭐

Passwords still exist?
  → Argon2id ⭐ + MFA/passkeys path

Multi-tenant SaaS?
  → RBAC within tenant + RLS ⭐

Google-Docs-like sharing?
  → OpenFGA / ReBAC when scale needs it

Enterprise B2B checklist?
  → SAML/OIDC SSO + SCIM + audit

Support tools?
  → Impersonation with audit + banner — never shared god accounts
```

---

## Anti-patterns

| Anti-pattern | Do instead |
|--------------|------------|
| Long-lived JWT in localStorage | HttpOnly session or short access + rotation |
| Dual NextAuth + Clerk cookies | One SSOT |
| Roles only in JWT for 30 days | Short TTL or server fetch |
| SMS-only MFA for admin | TOTP/passkey |
| API keys in frontend | User session/OAuth |
| Cleartext or reversible password encryption | Argon2id |
| Client-only `if (role===admin)` | Server + RLS |
| Impersonation without audit | Full audit trail |
| Custom SAML parser from scratch | Proven library/vendor |
| Permissions in three systems | One catalog + one eval path |

---

## Related

| Doc | Owns |
|-----|------|
| [`error-taxonomy-2026.md`](./error-taxonomy-2026.md) | `auth.*` codes, no user enumeration |
| [`api-design-2026.md`](./api-design-2026.md) | API key auth on HTTP, idempotency |
| [`data-layer-2026.md`](./data-layer-2026.md) | RLS, tenant columns |
| [`request-correlation-2026.md`](./request-correlation-2026.md) | actor in logs |
| [`architecture-patterns-2026.md`](./architecture-patterns-2026.md) | Identity module boundary |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Server sessions (HttpOnly) + refresh rotation for mobile; Argon2id; passkeys+TOTP; RBAC+RLS; SSO/SCIM when enterprise |
| **Domain** | Authn/authz |
| **Why** | Revocation, XSS-resistant web, modern credentials, tenant isolation |
| **Rejected** | Long-lived localStorage JWT; client-only RBAC; SMS-only MFA |
| **Debt risk** | Low with one session SSOT; med if dual providers |
| **Source** | docs/backend/research/authn-authz-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| HttpOnly sessions for web ⭐ | localStorage bearer forever |
| Refresh rotation + reuse detect ⭐ | Infinite refresh |
| Argon2id ⭐ | Bare SHA passwords |
| Passkeys + TOTP | SMS as sole admin MFA |
| RBAC + RLS ⭐ | Hide buttons only |
| Hash API keys | Store raw keys |
| Audit impersonation | Silent support logins |
| PKCE OAuth | Implicit flow |

---

## References

- OWASP ASVS, Session Management & JWT Cheat Sheets  
- OAuth 2.1 / OIDC Core  
- W3C WebAuthn / Passkeys  
- RFC 9106 Argon2  
- NIST SP 800-63 (digital identity)  
- Google Zanzibar; OpenFGA docs  
- Postgres RLS documentation  

**Last research pass:** 2026-07-17
