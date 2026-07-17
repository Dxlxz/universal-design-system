# Error code registry

**SSOT for machine codes:** `@uds/validation` (`ErrorCode` + `Errors` factories).  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

Apps may **add** product-specific codes via extension — never invent free-text as `code`. Prefer extending the shared package when codes are universal.

---

## Registry

| Code | HTTP | When | Client UI hint |
|------|------|------|----------------|
| `VALIDATION_ERROR` | 400 | Body/query/params fail schema | Field errors / fix input |
| `UNAUTHORIZED` | 401 | Not authenticated | Sign-in / session expired |
| `FORBIDDEN` | 403 | Authenticated but not allowed | “No access” — not “not found” theater unless security requires |
| `NOT_FOUND` | 404 | Resource missing | Empty or not-found page |
| `CONFLICT` | 409 | Version / unique constraint | “Already exists” / refresh |
| `RATE_LIMITED` | 429 | Abuse / quota | Retry later |
| `INTERNAL` | 500 | Unexpected (often `expose: false`) | Generic + support path; log server-side |
| `NOT_READY` | 503 | Process up, deps not ready | Retry / maintenance |
| `DEPENDENCY_UNAVAILABLE` | 503 | Downstream down | Retry / degraded |

---

## Envelope

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid body",
    "requestId": "…",
    "details": {}
  }
}
```

Exact nesting may match app middleware (`error` wrapper vs flat) — **keep `code` + `message` + `requestId` stable**. Reference API: `apps/api`.

---

## Rules

| Do | Don’t |
|----|--------|
| Stable SCREAMING_SNAKE codes | Free-text codes per endpoint |
| Map ORM/vendor errors at edge | Leak Postgres/stack to clients |
| Pair with honest HTTP status | Always 200 with error flag |
| UI: what + why + next | Toast stack traces |

## UI mapping (UDS)

| Code family | Presentation |
|-------------|--------------|
| Validation | Inline field + Alert if form-level |
| 401/403 | Dedicated auth / access empty |
| 404 | EmptyState or not-found |
| 429/503 | Alert + retry |
| 500 | Alert + support; log `requestId` |

Async trio: [`../../guides/async-states-empty-error.md`](../../guides/async-states-empty-error.md)

## Code

```ts
// packages/validation/src/errors.ts
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL"
  | "NOT_READY"
  | "DEPENDENCY_UNAVAILABLE";
```

Extend carefully — additive codes = minor; renames = break.

## Related

- [`error-handling-api.md`](./error-handling-api.md)  
- [`api-design-playbook.md`](./api-design-playbook.md)  
- Full-stack PR: [`../../../agents/PR-CHECKLIST-FULLSTACK.md`](../../../agents/PR-CHECKLIST-FULLSTACK.md)
