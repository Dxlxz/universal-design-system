# Top contract testing (2026 research)

**Purpose:** Choose **contract tests** that keep API producers and consumers honest — OpenAPI/schema validation, consumer-driven contracts (CDC), and property-based API fuzz — without a second integration-test religion that nobody runs.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Contract tests protect UI data shapes. Broken contracts show up as UDS **empty / error / loading** failures — fix the contract, don’t paper over with optimistic client hacks. Feature UI still uses `@uds/react` + semantic tokens; contracts live at the API boundary.  
**Companions:** [`top-testing-2026.md`](./top-testing-2026.md) · [`top-api-2026.md`](./top-api-2026.md) · [`top-graphql-clients-2026.md`](./top-graphql-clients-2026.md) · [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md)

Sources: Pact docs & PactFlow; Schemathesis / Hypothesis for OpenAPI; OpenAPI 3.1 contract testing guides; Dredd (legacy); Spectral linting; WireMock / MSW boundary mocks; CDC vs schema-first debates 2025–2026; tRPC/Zod as “typed contract” for monorepos.

---

## What contract testing is (and is not)

| Kind | Question | Speed | Couples |
|------|----------|-------|---------|
| **Schema / OpenAPI contract** | Does the live (or recorded) API match the published spec? | Fast–Med | Spec ↔ implementation |
| **Consumer-driven (CDC)** | Does the provider still satisfy what **this consumer** needs? | Med | Consumer expectations ↔ provider |
| **Property / fuzz (Schemathesis)** | Do random valid/invalid inputs break the API? | Med–Slow | Spec ↔ runtime behavior |
| **Type-level monorepo contract** | Do shared Zod/tRPC types still compile across packages? | Fastest | Shared types ↔ both sides |
| **E2E integration** | Does the full journey work? | Slow | Everything |

**Contract tests are not:** full business-logic coverage, load tests, or a substitute for unit tests. They catch **breaking shape/status/header** changes between independent deployables.

**Rule:** One **primary** contract story per boundary. Don’t run Pact + full Schemathesis + Dredd + dual OpenAPI snapshots on every PR without roles.

---

## Decide first: do you need CDC?

| Situation | Contract approach |
|-----------|-------------------|
| Single monorepo, tRPC or shared Zod types, one deploy train | ⭐ **Type + schema tests** — often enough |
| UI + separate API deploy, same team | OpenAPI (or GraphQL schema) **CI validation** |
| Multiple consumer teams, independent release trains | ⭐ **Pact / CDC** + provider verification |
| Public/partner API | OpenAPI SSOT + Schemathesis + breaking-change CI |
| Webhooks out to customers | Contract of **payload schema + signature**; versioned events |
| “We have Postman collections” only | Not a CI contract — convert or replace |

**Rule of thumb:** Same repo, same types → lean. Multiple repos/teams/releases → consumer-driven or published OpenAPI with automated break detection.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One SSOT for public shape** | Dual “docs OpenAPI” + “real handlers” drift is classic debt |
| **Contracts in CI, not wiki** | Unrun contracts are theater |
| **Version & deprecation policy** | Breaking changes need migration windows |
| **Don’t dual-mock forever** | MSW in UI + Pact + WireMock without ownership = three truths |
| **Provider verification required for CDC** | Consumer tests alone don’t prove the provider ships them |
| **Auth & error shapes in contract** | 401/403/422 bodies break UI as hard as 200 field renames |
| **PII out of fixtures** | Contract examples must be scrubbed |
| **tRPC monorepo ≠ no contracts** | Still validate external/public HTTP if you expose it |
| **UI uses semantic errors** | Map contract failures to UDS error states (icon + label + color) |
| **Fail PR on intentional breaks only with process** | Opt-in break flag + changelog, not silent red forever |

---

## Top approaches & tools

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **Shared Zod / tRPC types** | Type-level contract | Internal monorepo full-stack | ⭐ **Default inside one deploy boundary** |
| **2** | **OpenAPI as SSOT** (+ codegen or validate-only) | Schema-first / mid | REST public & multi-client | ⭐ **Default HTTP contract artifact** |
| **3** | **[Schemathesis](https://schemathesis.readthedocs.io)** | Property / fuzz | Find 500s & schema violations from OpenAPI | ⭐ **Default OpenAPI runtime prover** |
| **4** | **[Pact](https://docs.pact.io)** / PactFlow | Consumer-driven | Multi-service, multi-team CDC | ⭐ **Default CDC** when independent deploys |
| **5** | **OpenAPI response/request asserts in CI** | Contract unit | Assert handler I/O vs schema | ⭐ Lightweight provider-side |
| **6** | **Spectral** (or Redocly lint) | Spec lint | Style, security, consistency of OpenAPI | ⭐ Spec quality gate |
| **7** | **MSW** + shared handlers | UI boundary mock | Storybook/tests aligned to contract | ⭐ UI mock default (not provider proof) |
| **8** | **GraphQL schema checks** (Apollo/Hive/GraphQL Inspector) | Schema CDC-ish | Federated / multi-client GraphQL | When GraphQL is already the API |
| **9** | **WireMock / MockServer** | Provider stub | Java/legacy consumers, broad HTTP stubbing | When ecosystem expects it |
| **10** | **Dredd** (legacy path) | OpenAPI→live | Older pipelines already on Dredd | Maintain only — prefer Schemathesis/new |

**Honorable:** Postman/Newman contract collections (better than nothing; weaker as SSOT), Hoverfly, Spring Cloud Contract, Buf/Protobuf breaking changes (gRPC), AsyncAPI + contract tests for events, Orval/openapi-typescript codegen, Prism mock server, Pact message interactions for queues.

---

## Comparison matrix

| Approach | Independent deploys | Multi-team | Monorepo DX | Fuzz depth | Ops cost | Debt if misused |
|----------|---------------------|------------|-------------|------------|----------|-----------------|
| **Shared Zod/tRPC** | Weak (same train) | Weak | **Best** | Low | **Lowest** | False safety for external clients |
| **OpenAPI + lint** | Med | Good | Good | Low | Low | Spec never matches runtime |
| **OpenAPI + Schemathesis** | Strong | Good | Good | **High** | Low–Med | Flaky env; auth setup pain |
| **Pact CDC** | **Strongest** | **Best** | Med | Low–Med | Med | Broker neglect; stale pacts |
| **GraphQL Inspector** | Strong | Good | Good | Low | Low–Med | Only if GraphQL is real |
| **MSW only** | None (UI-side) | N/A | Excellent | None | Low | Believing mocks = production |
| **Dredd** | Med | Med | Med | Low | Med | Legacy dual with Schemathesis |

---

## Layer map (where each tool sits)

```text
                    ┌─────────────────────────┐
   Consumers        │  Web UI / mobile / jobs │
                    └───────────┬─────────────┘
                                │  expectations
              ┌─────────────────┼─────────────────┐
              │                 │                 │
         MSW mocks         Pact consumer     Shared Zod
         (dev/test)         interactions      (monorepo)
              │                 │                 │
              │            Pact broker            │
              │                 │                 │
              └─────────────────┼─────────────────┘
                                ▼
                    ┌─────────────────────────┐
   Provider         │   API implementation    │
                    └───────────┬─────────────┘
                                │
              OpenAPI SSOT  ←───┼───→  Spectral lint
                                │
                    Schemathesis / provider states
                    response schema asserts in CI
```

---

## Deep dives

### 1. Shared Zod / tRPC ⭐ monorepo default

| | |
|--|--|
| **What** | Single TypeScript types/router define request/response; both sides import |
| **Pros** | Compile-time breaks; zero broker; matches UDS stack defaults |
| **Cons** | Does **not** protect external/public clients or polyglot consumers |
| **Debt** | **Low** inside monorepo; **High** if you pretend it’s enough for partners |
| **Choose when** | Internal app + API same repo (tRPC ⭐ or REST + shared Zod package) |
| **Still add** | OpenAPI export if you later expose public HTTP |

```text
packages/api-contract  →  Zod schemas / exported types
apps/web               →  imports input/output types
apps/api               →  validates with same schemas
```

---

### 2. OpenAPI as SSOT ⭐ HTTP contract artifact

| | |
|--|--|
| **What** | OpenAPI 3.x describes paths, schemas, status codes, security |
| **Pros** | Language-agnostic; docs + mocks + tests + codegen from one file |
| **Cons** | Drift if generated from code without CI gate, or hand-written and ignored |
| **Debt** | Low if **generated or verified** every PR |
| **Paths** | Design-first (write spec → implement) **or** code-first (generate spec → verify) |
| **UDS** | Error schema should include stable `code` + human `message` for error UI |

**Hard rule:** Either **generate OpenAPI from code and fail on drift**, or **generate types from OpenAPI** — pick one direction of truth.

---

### 3. Schemathesis ⭐ OpenAPI runtime prover

| | |
|--|--|
| **What** | Property-based testing against a live or ASGI/WSGI app using the OpenAPI schema |
| **Pros** | Finds 500s, schema violations, unstated behaviors; stronger than example-only tests |
| **Cons** | Needs reachable target + auth strategy; can be noisy without filters |
| **Debt** | Low–Med (CI target lifecycle) |
| **Choose when** | REST with OpenAPI and you want automatic negative/positive cases |
| **Pair with** | Staging or ephemeral PR API; not destructive prod |
| **Avoid** | Running only happy-path Postman and calling it “contract complete” |

| Mode | Use |
|------|-----|
| **Positive** | Generate valid data → expect 2xx + schema match |
| **Negative** | Invalid data → expect 4xx (not 500) |
| **Stateful** | Sequences (create→get→delete) when supported/configured |

---

### 4. Pact ⭐ consumer-driven contracts

| | |
|--|--|
| **What** | Consumers define interactions; provider verifies against those pacts; broker stores/versions |
| **Pros** | Safe independent deploys; consumer-relevant coverage; can-i-deploy gates |
| **Cons** | Broker ops (or PactFlow); provider states; learning curve |
| **Debt** | **Med** if broker becomes unowned junk drawer |
| **Choose when** | Multiple services/teams, microservices, mobile + web on different trains |
| **Avoid when** | Single monorepo with shared types and one release — overkill |

**Flow:**

```text
1. Consumer test records interaction → pact file
2. Publish pact to broker
3. Provider CI verifies pacts (with provider states)
4. can-i-deploy before release
```

| Pact piece | Rule |
|------------|------|
| **Provider states** | Explicit setup (`user exists`, `empty list`) — no hidden DB luck |
| **Broker** | Required for multi-repo; don’t email pact JSON |
| **can-i-deploy** | Gate release; don’t only verify on main after ship |
| **Messages** | Use message pacts for async/events, not only HTTP |

---

### 5. Provider-side OpenAPI asserts ⭐ lightweight

| | |
|--|--|
| **What** | In API tests, validate request/response against schema (AJV, openapi-validator, etc.) |
| **Pros** | Fast feedback in same package as handlers |
| **Cons** | Won’t express multi-consumer needs the way Pact does |
| **Choose when** | You own the API and want “handlers match spec” without full fuzz |
| **Pair with** | Spectral on the file; Schemathesis nightly for depth |

---

### 6. Spectral ⭐ spec lint

| | |
|--|--|
| **What** | Lint OpenAPI/AsyncAPI for style, completeness, security smells |
| **Pros** | Cheap CI; consistent partner-facing docs |
| **Cons** | Doesn’t prove runtime behavior |
| **Rules worth enforcing** | Operation IDs, error schemas, auth declared, no anonymous objects everywhere |
| **Debt** | Low |

---

### 7. MSW ⭐ UI-side contract mirror (not provider proof)

| | |
|--|--|
| **What** | Mock Service Worker handlers for browser/Node tests and Storybook |
| **Pros** | Fast UI tests; shared with Storybook; realistic errors |
| **Cons** | Handlers can lie about production |
| **Rule** | Generate or review handlers against OpenAPI/Zod; treat drift as bug |
| **UDS** | MSW scenarios must cover **loading / empty / error** for kit stories |

---

### 8. GraphQL schema checks

| | |
|--|--|
| **What** | Breaking-change detection on SDL (Inspector, Hive, Apollo Studio checks) |
| **Pros** | Natural for GraphQL orgs; field-level compatibility |
| **Cons** | Wrong stack if API is REST/tRPC |
| **Stance** | Only when GraphQL is already product API (see GraphQL research — not UDS default) |

---

### 9. WireMock / MockServer

| | |
|--|--|
| **What** | Standalone HTTP stubs for consumers or tests |
| **Pros** | Language-agnostic; rich matching; enterprise familiarity |
| **Cons** | Easy to become a second API fiction |
| **Choose when** | JVM/legacy estate; contract stubs shared across languages |
| **Prefer for new TS monorepos** | MSW + Pact/OpenAPI over yet another mock server |

---

### 10. Dredd (legacy)

| | |
|--|--|
| **What** | Runs OpenAPI examples against live API |
| **Pros** | Simple example-based checks |
| **Cons** | Weaker than Schemathesis property testing; aging mindshare |
| **Stance** | Maintain if present; **don’t** greenfield Dredd + Schemathesis dual |

---

## Consumer-driven vs schema-first (pick deliberately)

| | Schema-first / OpenAPI | Consumer-driven (Pact) |
|--|------------------------|-------------------------|
| **Truth** | Spec (or generated spec) | Consumer needs |
| **Best** | Public API, many unknown clients | Known consumers, independent deploys |
| **Risk** | Spec golden, consumers struggle | Many consumers → large provider verify matrix |
| **UDS default** | OpenAPI (+ Schemathesis) for **external HTTP** | Pact when **multi-repo services** |
| **Internal monorepo** | Shared Zod/tRPC first | Pact only if services split later |

**Hybrid that works:** OpenAPI for public docs + Schemathesis; Pact for critical internal service pairs with separate release trains.

---

## What belongs in a contract

| Include | Exclude (usually) |
|---------|-------------------|
| Path, method, status codes | Full business rule matrices |
| Required fields & types | Pixel-perfect UI |
| Error envelope shape | Performance SLOs (use load tests) |
| Auth scheme presence | Exact free-text message wording (prefer codes) |
| Pagination / filter query shapes | Server-only internals |
| Idempotency headers if promised | Entire DB schema |

---

## CI recipes

### Minimal monorepo (tRPC / shared Zod)

```text
PR:
  1. typecheck (consumer + provider packages)
  2. vitest unit on schemas & handlers
  3. optional: export OpenAPI + Spectral if public surface exists
```

### REST with OpenAPI

```text
PR:
  1. Spectral lint OpenAPI
  2. Provider tests: response validates against schema
  3. Schemathesis against ephemeral API (or nightly if slow)
  4. openapi-typescript / Orval diff gate if clients generate types
```

### Multi-service CDC

```text
Consumer PR:
  1. Pact consumer tests
  2. Publish pact (branch versioning)
Provider PR / main:
  1. Verify all relevant pacts + provider states
  2. can-i-deploy before prod
```

| Gate | Fail when |
|------|-----------|
| Typecheck | Shared contract package breaks |
| Spectral | Error schema missing, security holes |
| Provider verify | Interaction fails |
| Schemathesis | 5xx or schema mismatch over threshold |
| can-i-deploy | Missing verification for target env |

---

## Breaking changes (process, not hope)

| Change | Contract impact | Practice |
|--------|-----------------|----------|
| Add optional field | Usually non-breaking | Ship freely |
| Add required field on request | Breaking for consumers | Version or feature-flag |
| Remove/rename field | Breaking | Deprecate → dual-run → remove |
| Change status code meaning | Breaking | New operation or version |
| Stricter validation | Often breaking | Document; gradual |

**API versioning options:** URI `/v2`, header version, or tolerant readers + additive writers. Pick one org standard.

---

## UDS / product UI implications

| Contract event | UI behavior |
|----------------|-------------|
| Field removed | Error or empty with recovery — not silent `undefined` crash |
| 422 validation | Field-level errors via form kit; not toast-only |
| 401/403 | Auth/forbidden empty states; request-access patterns |
| Timeout / 5xx | Retry + danger status (**icon + label + color**) |
| Webhook verify fail | Ops alert; admin UI shows last delivery status |

**Never:** Swallow contract mismatches with `as any` in the client to “keep the build green.”

---

## Anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|--------------|--------------|------------|
| OpenAPI hand-written, never run | Drift | Generate or verify in CI |
| Pact without provider verification | False confidence | Broker + verify + can-i-deploy |
| MSW as only “contract” | UI lies | Align handlers to schema; provider tests |
| E2E-only for API shape | Slow, flaky, expensive | Contract layer under thin E2E |
| Dual Pact + Dredd + Schemathesis all blocking without roles | Noise → ignored CI | Assign: lint / verify / fuzz |
| Recording prod traffic as sole truth | PII, instability | Curated examples + generative tests |
| No error schema | Every client invents errors | Shared error envelope |
| Contract tests against prod | Risk + flake | Ephemeral or staging |
| Ignoring webhooks/events | Async breaks silently | AsyncAPI or message pacts |
| “We’ll fix the mobile app later” | Coordinated outage | CDC or versioned deprecation |

---

## Decision tree

```text
Single monorepo, TS both sides, internal only?
  → Shared Zod / tRPC + Vitest
  → Add OpenAPI only if externalizing HTTP

Public or multi-language REST API?
  → OpenAPI SSOT
  → Spectral on PR
  → Schema asserts on provider
  → Schemathesis (PR or nightly)

Multiple services, independent deploy trains?
  → Pact (consumer tests + provider verify + broker)
  → can-i-deploy gates
  → Optional OpenAPI for human/partner docs

GraphQL already org standard?
  → Schema registry breaking checks
  → Not REST Pact theater

Only UI mocks needed for Storybook?
  → MSW from shared contract
  → Not a substitute for provider contracts
```

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Shared Zod for monorepo internal API; OpenAPI + Spectral + Schemathesis for public REST; Pact only when multi-repo independent deploys |
| **Domain** | Stack / quality |
| **Why** | Lowest debt for one-train TS; real break detection for public HTTP; CDC where release trains diverge |
| **Rejected** | E2E-only contracts; Dredd greenfield; MSW-as-proof; dual brokers |
| **Debt risk** | Low–Med — own OpenAPI generation direction; own broker if Pact |
| **Source** | docs/research/top-contract-testing-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One SSOT for public API shape | Docs OpenAPI ≠ running API |
| Verify contracts in CI | Wiki screenshots of Postman |
| Shared Zod/tRPC in monorepo | Pact for every internal function call |
| Schemathesis for OpenAPI depth | Happy-path only forever |
| Provider verify + can-i-deploy | Consumer pacts without provider CI |
| Stable error codes for UI | Free-form error strings only |
| Scrub fixtures | Prod PII in pact files |
| Version breaking changes | Silent field renames on Friday |

---

## Snapshot defaults

| Context | Default |
|---------|---------|
| UDS monorepo app+API | **Zod / tRPC** + Vitest |
| Public REST | **OpenAPI** + **Spectral** + **Schemathesis** |
| Multi-service CDC | **Pact** + broker + can-i-deploy |
| UI tests/Storybook | **MSW** aligned to contract |
| GraphQL estates | Schema breaking checks (if GraphQL is real) |

---

*Last research pass: 2026-07-17*
