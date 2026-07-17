# API design patterns (2026 research)

**Purpose:** Design **stable, client-friendly HTTP/RPC surfaces** — versioning, pagination, filtering, bulk, long-running ops, idempotency — without inventing a snowflake API per feature.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Patterns and contracts. **Not** a framework/tool catalog.  
**Tools already covered:** API layers & vendors → [`top-api-2026.md`](../../research/top-api-2026.md) · HTTP frameworks → [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · docs portals → [`top-api-docs-portals-2026.md`](../../research/top-api-docs-portals-2026.md) · GraphQL clients → [`top-graphql-clients-2026.md`](../../research/top-graphql-clients-2026.md) · webhooks → [`top-webhooks-integrations-2026.md`](../../research/top-webhooks-integrations-2026.md) · rate limits → [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md) · contract testing → [`top-contract-testing-2026.md`](../../research/top-contract-testing-2026.md).

**This doc owns:** versioning strategy, cursor pagination ⭐, filter/sort conventions, bulk endpoints, `202` long-running ops, idempotency keys, GraphQL **server** notes, gRPC/Connect **internal** use.

Sources: Google AIP, Microsoft API guidelines, Stripe API design, JSON:API lessons, RFC 9110, RFC 5789, RFC 7240 (prefer), Cursor pagination industry practice, Temporal/job-resource patterns, Connect/gRPC ecosystem 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Prefer |
|---------|--------|
| Public multi-language clients | REST + OpenAPI ⭐ |
| Internal TS monorepo only | tRPC (or similar) — still apply pagination/error rules |
| Flexible multi-client reads | GraphQL **with** discipline |
| Internal polyglot high-QPS | gRPC or Connect |
| Partner integrations | Versioned REST + webhooks |
| Money / create-side effects | Idempotency keys ⭐ |

**Companion error shape:** [`error-taxonomy-2026.md`](./error-taxonomy-2026.md).  
**Companion correlation:** [`request-correlation-2026.md`](./request-correlation-2026.md).

---

## Hard rules

| Rule | Why |
|------|-----|
| **One primary public style** | Dual undocumented REST + ad-hoc RPC = client chaos |
| **Version breaking changes** | Silent field renames break mobile & partners |
| **Cursor pagination ⭐ for lists** | Offset breaks under inserts; deep pages are slow |
| **Filter/sort allowlists** | Open-ended SQL-ish query params are injection + perf traps |
| **Idempotency on non-safe creates** | Clients and queues **will** retry |
| **Long work → 202 + resource** | Don’t hold HTTP for multi-minute jobs |
| **Stable error codes** | UI and partners map codes, not English prose alone |
| **Never leak internals** | No stack traces, SQL, or hostnames in public bodies |
| **Authz every method** | “List is public-ish” is how data leaks |
| **Document the contract** | OpenAPI or equivalent for public; procedure schemas for internal |

---

## Ranked API surface styles

| # | Style | Public? | Stance |
|---|-------|---------|--------|
| **1** | **REST + OpenAPI** | Yes | ⭐ **Public / multi-client default** |
| **2** | **tRPC (or typed RPC)** | Weak multi-lang | ⭐ **Internal TS monorepo default** |
| **3** | **oRPC / ts-rest hybrid** | Yes | When you want types + OpenAPI |
| **4** | **GraphQL** | Yes | Multi-client flexible **reads**; discipline required |
| **5** | **gRPC / Connect** | Internal first | ⭐ **Service-to-service**; not browser-first |
| **6** | **Mixed without plan** | — | ❌ |

Pick **one** external and **one** internal style. A BFF may speak REST publicly and call gRPC internally — that is a plan, not an accident.

---

## Versioning

### Ranked strategies

| # | Strategy | Example | Stance |
|---|----------|---------|--------|
| **1** | **URL path version ⭐** | `/v1/projects` | Default for public REST — obvious, cacheable, gateway-friendly |
| **2** | **Header version** | `Accept: application/vnd.myapp.v2+json` | Cleaner URLs; harder to debug/test casually |
| **3** | **Query `?version=`** | Rare | ❌ Easy to strip/cache wrong |
| **4** | **No version + “never break”** | Stripe-like additive | Works only with extreme additive discipline |
| **5** | **Date versions** | `2024-06-01` | Strong for huge platforms; heavy for small products |

### What requires a new version

| Change | Breaking? | Action |
|--------|-----------|--------|
| Add optional field / endpoint | No | Same version |
| Add new enum value client must understand | Soft-break | Document; prefer additive unknown-tolerant clients |
| Rename/remove field, change type/meaning | **Yes** | New version or long deprecation |
| Change auth scheme | **Yes** | Version or dual-run |
| Change error code meaning | **Yes** | New code; don’t recycle |

### Deprecation protocol

```text
1. Announce (changelog + Sunset/Deprecation headers when applicable)
2. Dual-run old + new
3. Metrics on old version usage
4. Remove only after deadline + partner notice
```

**tRPC note:** Prefer **additive procedures**; rename via new procedure + deprecate old. Don’t silently change input Zod shapes.

---

## Pagination

### Ranked options

| # | Style | Stance |
|---|-------|--------|
| **1** | **Cursor (keyset) ⭐** | Default for all product lists |
| **2** | **Offset/limit** | Admin tools, tiny stable sets, exports with care |
| **3** | **Page number** | Same problems as offset; OK for marketing CMS only |
| **4** | **Unbounded dump** | ❌ Production lists |

### Cursor ⭐ contract (canonical)

**Request**

| Param | Notes |
|-------|-------|
| `limit` | Default 20–50; **hard max** (e.g. 100) |
| `cursor` | Opaque string; **never** invent client-side SQL |
| `direction` optional | `next` / `prev` if bidirectional |

**Response**

```json
{
  "data": [ { "id": "…" } ],
  "pagination": {
    "next_cursor": "eyJ…",
    "prev_cursor": null,
    "has_more": true
  }
}
```

| Rule | Why |
|------|-----|
| **Opaque cursors** | Encode sort keys server-side; allow rotation/encryption |
| **Stable sort + tie-breaker** | Always include unique `id` in keyset |
| **Don’t use offset for infinite scroll** | Inserts/deletes shift pages |
| **Total count is optional & expensive** | Separate `GET …/count` or approx; don’t block list on `COUNT(*)` |
| **Same filters in cursor scope** | Cursor invalid if filter set changes — return `400` / dedicated code |

### Offset — only when

- Admin tables with **stable** sort and small depth.
- User understands “page 50 of 50.”
- You accept **slow deep pages** and **duplicate/missing rows** under concurrency.

---

## Filtering, sorting, search

### Hard rules

| Rule | Why |
|------|-----|
| **Allowlist fields** | `?filter[password]=` never exists |
| **Typed operators** | `eq`, `neq`, `in`, `gt`, `gte`, `lt`, `lte`, `contains` — not free SQL |
| **Sort allowlist** | `?sort=-created_at,name` only known columns |
| **Default sort documented** | Clients must not assume |
| **Search ≠ filter** | Full-text is a dedicated `q` / search API with its own limits |
| **Max complexity** | Cap `in` list size, cap number of filter clauses |

### Ranked filter encodings

| # | Encoding | Stance |
|---|----------|--------|
| **1** | **Explicit query params ⭐** | `status=active&owner_id=…` — simple public APIs |
| **2** | **`filter[field]=` / bracket ops** | Richer UIs; still allowlisted |
| **3** | **JSON filter body on POST search** | Complex builder queries; use `POST /search` |
| **4** | **OData / FIQL freeform** | Enterprise only; high abuse surface |

### Sorting

```text
?sort=-created_at,id
```

- Prefix `-` = descending.
- Always append unique tie-breaker in implementation even if not exposed.
- Reject unknown sort keys with **400** + stable error code.

---

## Bulk operations

### Ranked patterns

| # | Pattern | When | Stance |
|---|---------|------|--------|
| **1** | **Batch endpoint with partial success ⭐** | Multi-id mutate | Default |
| **2** | **Async job for large bulk** | >N items or heavy work | ⭐ When big |
| **3** | **Client loops single APIs** | Tiny admin tools only | OK small; rate-limit pain at scale |
| **4** | **Unbounded bulk** | — | ❌ |

### Batch response shape (partial success)

```json
{
  "results": [
    { "id": "a", "status": "ok", "data": { } },
    { "id": "b", "status": "error", "error": { "code": "not_found", "message": "…" } }
  ],
  "summary": { "ok": 1, "error": 1 }
}
```

| Rule | Why |
|------|-----|
| **Per-item authz** | One allowed id must not elevate others |
| **Cap batch size** | e.g. 50–100 |
| **Idempotency** | Whole batch key and/or per-item keys |
| **Atomic vs partial** | Document: default **partial**; atomic only when transactionally required |
| **Same error taxonomy** | Per-item errors use global codes |

---

## Long-running operations → `202`

### When

| Duration | Pattern |
|----------|---------|
| < ~1–2s p95 | Sync `200`/`201` |
| Seconds–minutes | ⭐ **`202 Accepted` + operation resource** |
| Hours | Job system + progress; same resource model |

### Canonical flow

```text
POST /v1/exports
  → 202 Accepted
  → Location: /v1/operations/{id}
  → body: { "id", "status": "pending", "links": { "self": "…" } }

GET /v1/operations/{id}
  → 200 { "status": "pending|running|succeeded|failed|cancelled", "progress"?, "result"?, "error"? }

GET result when ready (or embedded result link)
```

| Rule | Why |
|------|-----|
| **Stable operation id** | Client polls or waits on webhook |
| **Terminal states explicit** | `succeeded` / `failed` / `cancelled` |
| **TTL on operations** | Don’t store forever without policy |
| **Prefer webhook + poll** | Partners need both |
| **Don’t use `200` with fake “pending” forever** | Breaks client timeouts and semantics |

**UI note:** UDS owns progress/empty/error chrome; API must expose **status + progress** machine-readable fields.

---

## Idempotency keys

### When required (⭐)

| Operation | Idempotency |
|-----------|-------------|
| Payment / subscription changes | **Required** |
| Resource create with side effects (email, provision) | **Required** |
| Webhook handlers | **Required** (event id) |
| Pure GET | N/A (safe) |
| PUT full replace (natural idempotent) | Often natural; key still helps |

### Contract

| Piece | Rule |
|-------|------|
| Header | `Idempotency-Key: <client-generated unique>` (or vendor equivalent) |
| Scope | Per **identity + route + key** (not global bare key alone) |
| TTL | e.g. 24h–72h stored |
| Replay | Same key + **same payload** → same result (cached response) |
| Conflict | Same key + **different payload** → `409` / `422` with stable code |
| Storage | Key, request hash, status, response snapshot, expiry |

```text
Client retry after timeout
  → resend with SAME Idempotency-Key
  → server returns original outcome (even if first actually completed)
```

**Anti-pattern:** “Generate key on server” for client retries — client must own the key across retries.

---

## Resource design (REST)

| Practice | Stance |
|----------|--------|
| Nouns for resources (`/projects`) | ⭐ |
| Plural names | ⭐ |
| Actions as sub-resources when not CRUD | `/projects/{id}/archive` POST or `/archive` action — pick one style and stick |
| Prefer **state fields** over RPC-ish verbs when possible | `status: archived` |
| Embed sparingly | `?include=` allowlist; avoid unbounded graphs |
| Consistent id types | ULID/UUID strings in JSON |
| Timestamps ISO-8601 UTC | ⭐ |
| Sparse fieldsets optional | Advanced; don’t start here |

### Method semantics

| Method | Use |
|--------|-----|
| `GET` | Read; safe; cacheable when appropriate |
| `POST` | Create / non-idempotent actions |
| `PUT` | Full replace (idempotent) |
| `PATCH` | Partial update (JSON Merge Patch or explicit) |
| `DELETE` | Remove / soft-delete per policy |

---

## GraphQL server note (patterns only)

**Tools/clients:** see [`top-graphql-clients-2026.md`](../../research/top-graphql-clients-2026.md) and API layer notes in [`top-api-2026.md`](../../research/top-api-2026.md).

| Rule | Why |
|------|-----|
| **Use when multi-client read shapes truly diverge** | Otherwise REST/tRPC simpler |
| **Persisted queries / allowlists in prod** | Stop arbitrary graph abuse |
| **DataLoader / batching for N+1** | Default footgun |
| **Pagination: connections or cursor fields ⭐** | Offset connections still hurt |
| **Mutations: single-purpose + idempotency** | Same as REST creates |
| **Authz per field/object** | “Open schema, closed rows” |
| **Don’t expose raw DB schema** | Product graph ≠ tables |
| **Complexity + depth limits** | Cost attacks |
| **Version via additive schema** | Deprecate fields; avoid hard breaks |

**Stance:** GraphQL is a **read composition** tool with expensive ops discipline — not a free “frontend owns the DB” pass.

---

## gRPC / Connect (internal)

| Rule | Why |
|------|-----|
| **Internal service-to-service ⭐** | Binary, contracts, streaming |
| **Not default browser public API** | grpc-web / Connect-web is extra tax |
| **Protobuf as contract SSOT** | Codegen clients |
| **Connect** when you want HTTP/1.1+JSON interop + proto | Good TS multi-runtime story |
| **Deadlines & cancellation everywhere** | Avoid stuck fan-out |
| **Idempotency for writes** | Same as HTTP |
| **Errors → rich status details** | Map to Problem Details at public edge |
| **Don’t expose micro-CRUD gRPC as product API** | Public façade stays REST/GraphQL |

```text
Public clients → REST/OpenAPI or GraphQL (edge)
Internal mesh  → gRPC/Connect ⭐
```

---

## Standard headers & cross-cutting

| Concern | Pattern |
|---------|---------|
| Correlation | `X-Request-Id` / `traceparent` — see [`request-correlation-2026.md`](./request-correlation-2026.md) |
| Idempotency | `Idempotency-Key` |
| Content negotiation | `Accept` / `Content-Type` |
| Rate limit | `RateLimit-*` or widely known vendor headers |
| Deprecation | `Deprecation` / `Sunset` |
| Auth | `Authorization: Bearer` or cookie session (document one) |

---

## Decision tree

```text
Public or multi-language?
  → REST + OpenAPI /v1 ⭐
  → Cursor pagination ⭐, allowlisted filters, Problem Details errors

TS monorepo, only our web app?
  → tRPC + Zod ⭐
  → Still: cursor pages, idempotency on creates, stable error codes

Need client-shaped flexible reads across many clients?
  → GraphQL with persisted queries + DataLoader

Internal polyglot / high QPS between services?
  → gRPC or Connect ⭐

Create payment / provision / side-effect POST?
  → Idempotency-Key ⭐

Work > few seconds?
  → 202 + /operations/{id} ⭐
```

---

## Anti-patterns

| Anti-pattern | Do instead |
|--------------|------------|
| Offset infinite scroll on hot tables | Cursor ⭐ |
| `SELECT *` dump endpoints | Paginate + field control |
| Verb soup `/doCreateThing` | Resources + clear actions |
| Breaking JSON without version | Additive + version protocol |
| Sync 10-minute export on POST | `202` + operation |
| Retry POST without idempotency | Client key + server store |
| GraphQL without depth limits | Limits + persisted queries |
| gRPC straight to mobile as only API | Public façade |
| Different error JSON per route | One taxonomy |
| Trust client `tenant_id` filter alone | Server authz scope |

---

## Related

| Doc | Owns |
|-----|------|
| [`error-taxonomy-2026.md`](./error-taxonomy-2026.md) | RFC 7807, codes, HTTP mapping |
| [`request-correlation-2026.md`](./request-correlation-2026.md) | request-id / traceparent |
| [`architecture-patterns-2026.md`](./architecture-patterns-2026.md) | BFF placement |
| [`authn-authz-2026.md`](./authn-authz-2026.md) | API keys, sessions on the wire |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Public REST /v1 + OpenAPI; cursor pagination; Idempotency-Key on creates; 202 operations for exports |
| **Domain** | API design |
| **Why** | Partners + web; stable contract; retries safe |
| **Rejected** | Offset pages for main lists; sync bulk export |
| **Debt risk** | Low if allowlists hold; med if filter DSL grows unchecked |
| **Source** | docs/backend/research/api-design-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| `/v1` + additive changes | Silent breaking renames |
| Opaque cursors | `?page=9999` as default |
| Allowlisted filter/sort | Freeform SQL fragments |
| Idempotency keys on money | Hope the client won’t double-submit |
| `202` + operation resource | 30s gateway timeouts as product design |
| OpenAPI for public | Undocumented Slack-only APIs |

---

## References

- Google API Improvement Proposals (AIP-158 pagination, AIP-155 breaking changes)  
- Microsoft REST API Guidelines  
- Stripe API reference (idempotency, versioning culture)  
- RFC 9110 (HTTP semantics), RFC 7807/9457 (Problem Details)  
- Connect / gRPC error model docs  
- JSON:API & Relay connection patterns (lessons, not mandatory formats)  

**Last research pass:** 2026-07-17
