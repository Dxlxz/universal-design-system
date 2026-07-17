# API design playbook — must / avoid / tips

**Purpose:** Practical **must-do**, **must-avoid**, and **tips** for APIs that sit under Full-Stack UDS clients.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Deep research:** [`../research/api-design-2026.md`](../research/api-design-2026.md) · [`../research/error-taxonomy-2026.md`](../research/error-taxonomy-2026.md) · [`../../research/top-api-2026.md`](../../research/top-api-2026.md)  
**Guides:** [`error-handling-api.md`](./error-handling-api.md) · [`pagination-filtering.md`](./pagination-filtering.md) · [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) · [`cors-cookies-csrf.md`](./cors-cookies-csrf.md)  
**UI pair:** [`../../guides/async-states-empty-error.md`](../../guides/async-states-empty-error.md) · [`../../guides/trpc-query-uds.md`](../../guides/trpc-query-uds.md)

**Hard product rule:** APIs return **JSON contracts**, not HTML/CSS/UDS class maps.

---

## Defaults (copy this)

| Concern | Pick |
|---------|------|
| Public multi-client | **REST + OpenAPI** ⭐ |
| Internal TS monorepo | **tRPC + Zod** ⭐ |
| List pages | **Cursor / keyset** pagination ⭐ |
| Errors | Stable **`code`** + Problem Details-style body ⭐ |
| Creates / payments | **Idempotency-Key** ⭐ |
| Long work | **202 + job resource** (or SSE progress) ⭐ |
| Authz | **Every** procedure/route — server truth |
| Validation | **Zod (or schema) on the boundary** |

---

## MUST be done

| # | Must | Why |
|---|------|-----|
| 1 | **Validate all input** at the edge (body/query/params) | Injection, 500s, garbage data |
| 2 | **Authorize every operation** (not only “logged in”) | List/filter leaks, IDOR |
| 3 | **Stable machine-readable error codes** | UDS maps code → copy/CTA; partners don’t parse English |
| 4 | **Never leak internals** (stack, SQL, hostnames) in public errors | Security + support chaos |
| 5 | **Cursor pagination on large lists** | Offset breaks under inserts; deep pages die |
| 6 | **Allowlist filter/sort fields** | Open `?sort=;drop` / full table scans |
| 7 | **Idempotency on non-safe creates** (POST money, invites, charges) | Retries **will** happen |
| 8 | **Version breaking public changes** | Mobile/partner clients freeze |
| 9 | **Request/correlation id** on every response/log | Support + traces |
| 10 | **Document the contract** (OpenAPI public / procedure schemas internal) | Agents and humans stop guessing |
| 11 | **HTTPS + correct cookie/CORS** for browser clients | Session theft / CSRF |
| 12 | **Rate limit abuse-prone routes** | Auth, export, search, webhooks |
| 13 | **Async for slow work** (export, OCR, email fan-out) | Don’t hold HTTP for minutes |
| 14 | **Tenant/user scoping on every query** | Cross-tenant reads |
| 15 | **Consistent resource naming** (`/v1/projects/{id}/tasks`) | Client predictability |
| 16 | **Wire dialect** — kebab REST paths · **camelCase** JSON · stable error `code` | Agents + clients stop guessing |
| 17 | **Normalize at boundary** — Zod parse · map DB snake → JSON camel once | No dual dialects mid-stack |

**Full naming matrix:** [`../../guides/naming-standardization-versioning-playbook.md`](../../guides/naming-standardization-versioning-playbook.md) · research [`../../research/top-naming-standardization-versioning-docs-2026.md`](../../research/top-naming-standardization-versioning-docs-2026.md).

---

## MUST avoid

| # | Avoid | Prefer |
|---|--------|--------|
| 1 | **HTML/CSS/component trees from API** | Data + codes; UDS paints UI |
| 2 | **“Something went wrong” only** | `code` + safe message + remediation hint |
| 3 | **Offset-only pagination forever** | Cursor/keyset for product lists |
| 4 | **Unbounded `?filter=` mini-SQL** | Allowlisted operators/fields |
| 5 | **PUT that creates different resources on retry** | Idempotent create or POST + key |
| 6 | **GraphQL + tRPC + random REST** for same domain | One public style, one internal |
| 7 | **Breaking renames without version/deprecation** | Additive fields first |
| 8 | **Authz only on UI** | Server enforces |
| 9 | **N+1 in list endpoints** | Join/batch/dataloader |
| 10 | **Returning full DB rows** | Explicit DTO / select list |
| 11 | **Sync OCR/PDF/export on request** | Job + poll/SSE |
| 12 | **Webhooks without signature + idempotency** | HMAC + event id store |
| 13 | **God endpoint** `/doEverything` | Resource-oriented or typed procedures |
| 14 | **Silent nulls that mean three things** | Discriminated unions / explicit status |
| 15 | **Logging PII/secrets** | Redaction; structured logs |

---

## Tips & tricks

### Shape & resources

| Tip | Detail |
|-----|--------|
| **Nouns not verbs in REST** | `/v1/invoices/{id}/void` as POST action is OK; avoid `/doVoidInvoice` soup |
| **Plural collections** | `/projects` not `/project` |
| **Embed sparingly** | `?include=` allowlist; default thin list |
| **Use 404 vs 403 carefully** | 404 if resource hidden from caller; 403 if known but forbidden (pick a policy and stick to it) |
| **DELETE idempotent** | Second delete → 204/404 consistently |

### tRPC / internal

| Tip | Detail |
|-----|--------|
| **Router per domain** | `projects.*`, `billing.*` — not one mega-router file forever |
| **Input Zod = boundary** | Never trust `ctx` without membership check |
| **Map TRPCError codes** to HTTP when exposing |
| **Don’t return class instances** | Plain serializable objects |

### Pagination & filters

| Tip | Detail |
|-----|--------|
| **Cursor opaque** | Base64 `{ id, sortValue }` — don’t leak raw SQL |
| **Stable sort key** | Always tie-break with `id` |
| **Default page size + max** | e.g. 20 default, 100 max |
| **Empty list is 200 + `[]`** | Not 404 |

### Errors (client-friendly)

| Tip | Detail |
|-----|--------|
| **One envelope** | `{ code, message, details?, requestId }` or Problem Details |
| **`code` is stable English SNAKE** | `INVOICE_ALREADY_PAID` |
| **`message` is safe for UI** | No SQL; optional i18n key later |
| **Validation → 400 + field map** | RHF can bind `details.fieldErrors` |
| **Auth → 401; authz → 403** | Don’t conflate |

### Performance

| Tip | Detail |
|-----|--------|
| **Select only needed columns** | Especially lists |
| **Index filter/sort columns** | Explain slow queries |
| **Cache carefully** | Invalidate on write; never cache personalized by accident |
| **Bulk endpoints** | Partial success report (`succeeded[]` / `failed[]`) |

### Evolution

| Tip | Detail |
|-----|--------|
| **Additive first** | New optional fields don’t need v2 |
| **Deprecate with sunset header** | Give clients time |
| **Feature flags for risky responses** | Server-side |
| **Contract tests** | Pact/OpenAPI for public |

### UDS client pairing

| API | UI |
|-----|-----|
| `loading` long | Skeleton / progress |
| Empty collection | EmptyState + CTA |
| `code` known | Mapped copy + next action |
| 429 | Backoff + Retry-After message |
| 409 conflict | Explain + refresh |

---

## Quick checklist (PR)

- [ ] Input schema on every write/read with params  
- [ ] Authz test for happy + other-tenant  
- [ ] Errors use stable `code`  
- [ ] Lists: cursor + limit  
- [ ] Creates that matter: idempotency  
- [ ] No stack traces in prod responses  
- [ ] OpenAPI or procedure types updated  
- [ ] UDS screens handle empty/error  

---

## Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Public REST `/v1` + OpenAPI; internal tRPC; cursor lists; Problem Details codes |
| **Domain** | Backend · Stack |
| **Why** | Multi-client ready; TS monorepo speed; UDS can map errors |
| **Rejected** | GraphQL default; offset-only; HTML from API |
| **Source** | docs/backend/guides/api-design-playbook.md · api-design-2026.md |
```

**See also:** DB features → [`database-features-matrix.md`](./database-features-matrix.md)
