# Full-stack PR checklist

**When:** PR touches API, data, auth, jobs, webhooks, secrets, **or** UI that depends on them.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI-only PRs:** use [`PR-CHECKLIST-UI.md`](./PR-CHECKLIST-UI.md) alone.  
**Both:** complete **UI checklist + this file**.

---

## Contract (JSON not UI)

- [ ] Response is data / error envelope — **no** HTML, CSS class maps, or dual-kit props
- [ ] Errors use stable **`code`** from `@uds/validation` / [error registry](../docs/backend/guides/error-code-registry.md)
- [ ] Honest HTTP status matches code
- [ ] `requestId` (or correlation id) on error responses
- [ ] Lists: cursor pagination (or justified offset for small admin only)
- [ ] Creates that matter: idempotency key or natural unique constraint

## Validation & boundaries

- [ ] **Zod** (or schema SSOT) at HTTP/worker edge — never trust client types alone
- [ ] DB `snake_case` → JSON `camelCase` mapped in **one** place
- [ ] Timestamps UTC in storage; ISO-8601 on wire

## Authz · tenancy · secrets

- [ ] Authorization on **server** (UI hide ≠ secure)
- [ ] Tenant/`org_id` from server context — not trusted solely from body
- [ ] No secrets / long-lived tokens in client bundle or logs
- [ ] Webhooks: signature verify + idempotent handler (if touched)

## Jobs · side effects

- [ ] Money / email / bulk / OCR not fire-and-forget only in request thread without durability plan
- [ ] Job has progress or terminal error path visible to operators/UI when user-facing
- [ ] Workers import **same domain modules** as API (no forked business logic)

## UI pairing (if client ships in same PR)

- [ ] Async trio: loading + empty + error
- [ ] Map API `code` → user copy (what + why + next) — not stack traces
- [ ] 401/403 UX distinct from generic 500 when product needs it
- [ ] Facade / tokens only — [`PR-CHECKLIST-UI.md`](./PR-CHECKLIST-UI.md)

## Consistency · reuse · laws

- [ ] No second error shape / status synonym / dual kit
- [ ] Prefer shared modules / `@uds/*` over one-off copies
- [ ] Laws card if UI: [`LAWS-CHEATCARD.md`](./LAWS-CHEATCARD.md)

## Verify

- [ ] `pnpm run verify` (or package/app gate) green
- [ ] New public `@uds/*` surface: Changeset intent
- [ ] Docs updated if public contract or agent policy changed

## Decision / ownership

- [ ] Decision block if stack/architecture choice
- [ ] Escalation per [`docs/team/agent-vs-human.md`](../docs/team/agent-vs-human.md) when required

---

**Related:** BE CHEATSHEET · [`api-design-playbook`](../docs/backend/guides/api-design-playbook.md) · golden path [`docs/guides/golden-path-fullstack.md`](../docs/guides/golden-path-fullstack.md)
