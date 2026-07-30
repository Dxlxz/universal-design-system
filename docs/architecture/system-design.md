# System design — product dossier

**Purpose:** A complete, reviewable method for designing a **Full-Stack UDS product system** before implementation or a material topology change. It connects user and business constraints to structure, contracts, data, security, reliability, operations, ownership, and validation—without creating a second source of truth for tokens, backend patterns, or product code.
**Motto:** *Simple. Optimal. No hidden debt.*
**Home:** [`README.md`](./README.md) · **Diagram rules:** [`c4-and-diagram-conventions.md`](./c4-and-diagram-conventions.md) · **Durable decisions:** [`adr-index.md`](./adr-index.md)

This is a **product-owned dossier template**. A consuming product copies its completed design into its own repository (for example, `docs/architecture/system-design.md`) and links back to UDS guidance. Do not put a product’s secrets, customer data, or environment-specific credentials in this template or its diagrams.

---

## Write for product readers

**Primary readers:** product owners, engineers, operators, and reviewers who need to understand what the system does, what can fail, and who is responsible. Write in plain professional English, then add technical detail only where the decision needs it. Follow the canonical [documentation standards](../governance/documentation-standards.md).

A copied dossier must name its primary readers near the top and keep this term table or link to a product glossary. The terms below are defined before they are used as design requirements.

| Term | Plain definition |
|------|------------------|
| **Source of truth (SSOT)** | The one document, contract, or system that owns a rule or fact. Other documents link to it rather than copying it. |
| **C4** | A diagram model for Context, Containers, Components, and Code. This dossier uses only the levels needed to explain the product. |
| **Architecture decision record (ADR)** | A short, durable record of why the team made a significant architecture choice. |
| **Service-level objective (SLO)** | A measurable target for a service, such as availability or response time. |
| **Recovery time / recovery point objectives (RTO/RPO)** | The maximum recovery time and acceptable data loss after a failure, when the product requires those targets. |
| **Infrastructure as code (IaC)** | Versioned configuration that creates or changes infrastructure. |
| **Dead-letter queue (DLQ)** | A place for messages that cannot be processed normally and need investigation or controlled retry. |

Use `must` for a binding rule, `should` for a default with a stated exception, and `may` for an option. Replace vague claims such as “secure,” “fast,” or “scalable” with the relevant scenario, target, owner, or validation evidence. Keep product ownership separate from UDS reference packages and demos.

---

## What this adds—and what it does not own

| This dossier assembles | The canonical owner remains |
|------------------------|-----------------------------|
| Problem, scope, constraints, quality goals, C4 views, trust/data boundaries, contracts, failure handling, deployment, ownership, and verification evidence | Product repository / product team |
| A single review path across client, API, data, workers, webhooks, and operations | [`README.md`](./README.md) for UDS product architecture defaults |
| Pointers to implementation patterns and decision tables | [`docs/backend/`](../backend/README.md) for server patterns and guides |
| Product architecture decisions that have durable consequences | The product’s own ADR log; UDS-wide changes use [`docs/adr/`](../adr/) |
| UI presentation and visual identity | UDS visual SSOT and `@uds/*`; this document never overrides tokens, status semantics, or the facade |

**No parallel SSOT rule:** record a decision once, at the level that owns it. Link to the chosen backend guide, ADR, IaC module, OpenAPI contract, runbook, dashboard, or test rather than copying its rules into this dossier.

---

## When a dossier is required

Use a complete dossier before launching a new product or making a change that materially affects a system boundary, data risk, or operational responsibility.

| Trigger | Dossier depth |
|---------|---------------|
| New product, public API, tenant model, payment path, regulated data, or production deployment | **Full dossier** |
| New worker, external integration/webhook, significant data migration, new region, or extracted service | **Update affected sections + ADR when durable** |
| One bounded feature inside an unchanged module with no new data/operational risk | **Short design brief**: scope, affected contract, failure behavior, validation evidence |
| Visual-only or local component change | Follow UI/taste decisions and the PR checklist; no system dossier required |

A dossier is not approval theatre. It exists when a decision would otherwise be rediscovered during an incident, migration, onboarding, or security review.

---

## Lifecycle: from intent to operated system

```text
1. Frame the problem and constraints.
2. Make quality goals and trade-offs explicit.
3. Draw the system, trust, data, and deployment boundaries.
4. Define contracts, state ownership, and key success/failure flows.
5. Choose the smallest architecture that meets those forces.
6. Specify how the system is secured, observed, recovered, and owned.
7. Record durable choices as ADRs; build and verify against the dossier.
8. Update it in the same change that alters the documented topology or contract.
```

Start with the existing default unless evidence forces more: **UDS client + modular-monolith API + Postgres + optional worker**, with one contract style per audience and one job system. See [`README.md`](./README.md#pick-architecture-by-team-size) and [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md).

---

## 1. Frame the product and constraints

Start with the outcome, not a framework diagram. State what is in and out of scope, whose task changes, and which constraints are real.

| Capture | Questions that must be answerable |
|---------|-----------------------------------|
| **Outcome and users** | What user or operator outcome changes? Who uses, administers, or integrates with the system? |
| **Scope and boundaries** | What is explicitly included now, deferred, or owned by another system? |
| **Risk and irreversible actions** | Can the system move money, expose sensitive data, delete records, affect safety, or create contractual obligations? |
| **Constraints** | What are the required regions, budget envelope, launch date, team skills, hosting restrictions, compliance needs, and existing systems? |
| **Assumptions and unknowns** | What must be validated before implementation? Who owns resolving each unknown and by when? |

Do not claim a requirement is a constraint merely because it is fashionable. If a constraint is removed, revisit the corresponding architecture choice.

---

## 2. Make quality goals and trade-offs testable

Architecture is more than components. Record the quality attributes that the system must satisfy and how the team will prove them. Do not invent universal SLOs or retention periods; product risk, contracts, and user expectations set them.

| Quality concern | Target / decision | Boundary or owner | Evidence / validation | Revisit trigger |
|-----------------|-------------------|-------------------|-----------------------|-----------------|
| **Operational excellence** | How releases, configuration, change review, and runbooks work | Service owner | Deploy/rollback rehearsal; runbook link | Repeated manual recovery or unsafe deploy |
| **Security and privacy** | Threat model, least privilege, secrets, data classification, legal requirements | Security/product owner | Security review; access tests; secret scan | New data class, integration, or privilege |
| **Reliability** | Availability objective, recovery behavior, dependency strategy, RTO/RPO where required | Service owner | Failure test; restore drill; alert evidence | Missed objective or material outage |
| **Performance efficiency** | User-facing latency, throughput, concurrency, and capacity assumptions | Service owner | Load profile; query/explain evidence | Measured saturation or p95 regression |
| **Cost and sustainability** | Budget guardrails, high-cost paths, retention/compute choices | Product/engineering owner | Cost dashboard or estimate | Cost/rate growth exceeds plan |
| **Accessibility and user recovery** | Accessible UI states and clear recovery from server errors/jobs | UI + API owners | Keyboard/zoom/state review; error-contract tests | New async or destructive flow |

Use targets that can be measured or reviewed. “Fast,” “secure,” and “scalable” are not complete requirements without a relevant scenario, boundary, and validation method.

---

## 3. Describe the structure at the right level

Use one diagram for one question. Diagrams must be versioned with the code and update in the same PR as a topology change.

| View | Required question | Include | Link / convention |
|------|-------------------|---------|-------------------|
| **C4 L1 — context** | Who uses the product and which external systems matter? | Primary people, product system, consequential externals, labelled relationships | [`c4-and-diagram-conventions.md`](./c4-and-diagram-conventions.md#c4-level-checklists) |
| **C4 L2 — containers** | What deployables and durable stores exist? | Web/client, API, worker, databases/object storage, queues, observability, protocols | Same conventions |
| **C4 L3 — components** | Which module owns a responsibility inside a container? | Module/public-port boundaries, adapters, shared kernel kept thin, table ownership | Same conventions |
| **Dynamic flow** | What happens over time on a risky or meaningful path? | Happy path plus retries, timeout, duplicate, authorization, or compensation branch | Sequence diagram; one story per diagram |
| **Deployment/environment** | Where does the system run and what controls traffic/data access? | Environment, region, network/trust boundary, ingress/egress, durable services, deployment path | Deployment/environment diagram; avoid secrets and internal IPs |

Use **L1 + L2** for a new product. Add L3 only for modules with meaningful ownership or dependency risk. Add dynamic and deployment views when asynchronous work, external dependencies, recovery, or environmental controls materially matter.

For the client container’s user-facing navigation and responsive layout, apply the canonical [`responsive product-shell guide`](../guides/responsive-product-shell.md). It owns client shell composition; this dossier continues to own system boundaries and topology.

---

## 4. State ownership, trust boundaries, and data lifecycle

Every durable fact has an owner. Every request that crosses a trust boundary is authenticated, authorized, validated, and observable on the receiving side.

### Trust-boundary matrix

| Boundary | Principal and authentication | Allowed action / authorization | Data classification | Protective controls | Failure / audit evidence |
|----------|------------------------------|--------------------------------|---------------------|---------------------|--------------------------|
| Browser or mobile → API | Session, token, or API key | Server-side tenant and entitlement checks | Specify public/internal/restricted | TLS, CSRF/CORS strategy, rate limit, input validation | Request ID, auth decision, safe error code |
| Worker → module / store | Workload identity or internal credential | Job-specific permission; tenant context restored | Specify job payload class | Queue access policy, idempotency, retry/DLQ policy | Job ID, attempts, terminal state |
| External system → webhook receiver | Verified signature / provider identity | Event type allowlist and replay protection | Specify provider payload class | Raw-body verify, idempotency, rate limit | Provider event ID, verification result |
| Product → external provider | Scoped provider credential | Least-privilege outbound operation | Minimum required data | Secret manager, egress allowlist where needed, timeout | Correlated request, response class, retry state |

### Data-lifecycle matrix

| Data domain | System of record / owner | Classification and tenant boundary | Retention / deletion rule | Backup and recovery | Consumer / derived copy |
|-------------|--------------------------|------------------------------------|---------------------------|---------------------|-------------------------|
| `<domain>` | `<module + durable store>` | `<classification + isolation>` | `<policy / legal hold>` | `<backup cadence + restore test>` | `<search/cache/analytics, with rebuild path>` |

**Rules:** Postgres is the default OLTP system of record; Redis, search indexes, analytics sinks, and queues are derived or transient unless an explicit durable decision says otherwise. Store timestamps in UTC and localize at product edges. Follow the data, tenancy, migration, backup, and restore guides under [`docs/backend/guides/`](../backend/guides/README.md).

---

## 5. Define contracts and integration behavior

A system is only as coherent as its boundaries. For each interface, record the contract owner, audience, authentication, versioning, idempotency, timeout/retry policy, and observable correlation identifier.

| Interface type | Required design evidence | UDS rule / implementation route |
|----------------|--------------------------|---------------------------------|
| **First-party API** | Request/response schema, authorization rule, error codes, pagination or async status where applicable | JSON only; validate on server; use the stable error contract—[`backend.md`](../backend/decisions/backend.md#11-errors-api--client) |
| **Public API** | Versioning, OpenAPI, compatibility/deprecation policy, quota/rate limits | [`openapi-public-api.md`](../backend/guides/openapi-public-api.md) |
| **Job/event** | Producer, consumer, event schema, delivery semantics, idempotency key, retry and dead-letter behavior | [`outbox-pattern.md`](../backend/guides/outbox-pattern.md) · [`bullmq-workers.md`](../backend/guides/bullmq-workers.md) |
| **Inbound webhook** | Signature verification, replay/deduplication, response timing, async handoff, audit record | [`webhook-receiver.md`](../backend/guides/webhook-receiver.md) |
| **Outbound provider call** | Minimum data, credential scope, timeout, retry/backoff, compensating action, outage behavior | [`webhook-sender.md`](../backend/guides/webhook-sender.md) / provider-specific guide |

**JSON not UI:** APIs return data and stable errors; they never return HTML fragments, CSS class maps, component names, or design-token choices. The UDS client owns loading, empty, error, success, and progress presentation.

---

## 6. Model key and failure flows

Document the user/system paths where an incorrect, duplicate, delayed, or unavailable response could matter. Use sequence diagrams for temporal behavior and make terminal states explicit.

| Scenario | Must show | Typical evidence |
|----------|-----------|------------------|
| Mutation / payment / entitlement | Authorization, transaction boundary, idempotency, external side effect after commit, user-safe result | Idempotency and transaction tests |
| Async export/import/processing | Accepted response, job state transitions, retry limits, cancellation/expiry, progress/failure surfaced to the UI | Worker integration test; terminal-job alert |
| External dependency unavailable | Timeout, retry/backoff policy, user-facing recovery, data consistency, alerting | Controlled fault test or documented provider drill |
| Duplicate or out-of-order event | Dedupe key, ordering assumption, harmless replay, audit outcome | Replay test |
| Deploy or migration failure | Expand/contract sequence, rollback or roll-forward path, compatibility window | Staging migration rehearsal |
| Data loss / regional failure | Restore boundary, RPO/RTO target, communication and ownership path | Restore drill record |

No silent bulk job, unbounded retry, or fire-and-forget side effect is acceptable. A retry must be safe, bounded, observable, and compatible with the business action.

---

## 7. Design the operated system, not only the happy path

| Operability area | Record in the dossier | Existing UDS path |
|------------------|-----------------------|-------------------|
| **Environments and delivery** | Environment purpose, IaC/config ownership, secret path, deployment gates, migration order, rollback/roll-forward decision | [`ops-deploy-2026.md`](../backend/research/ops-deploy-2026.md) · CI workflows |
| **Network and access** | Ingress, private resources, egress dependencies, WAF/rate-limit location, admin/support access | [`security-server-2026.md`](../backend/research/security-server-2026.md) |
| **Observability** | Request/job correlation, logs, metrics, traces, dashboards, alert thresholds, PII redaction | [`observability-backend-2026.md`](../backend/research/observability-backend-2026.md) |
| **Health and recovery** | Liveness/readiness semantics, dependency stance, backup, restore drill, RTO/RPO if required | [`health-readiness.md`](../backend/guides/health-readiness.md) · [`backup-restore-drill.md`](../backend/guides/backup-restore-drill.md) |
| **Capacity and cost** | Expected load, critical resource limits, cache/queue/database limits, cost owner and review cadence | [`reliability-scale-2026.md`](../backend/research/reliability-scale-2026.md) |
| **Incident ownership** | Service/module owner, primary responder, escalation route, runbook link, communication responsibility | [`docs/team/decision-ownership.md`](../team/decision-ownership.md) |

A system is not ready merely because it deploys. It is ready when a named owner can detect the relevant failure, decide safely, recover the declared data/service boundary, and explain the outcome to users.

---

## 8. Record decisions, delivery slices, and validation

Use an ADR for durable structure, NFR, dependency, published-contract, or construction choice. A decision block is enough for a reversible product-level default. See [`adr-index.md`](./adr-index.md).

| Delivery slice | Must prove |
|----------------|------------|
| **Vertical slice** | One UDS client task, one server contract, server validation/authz, one owned data path, loading/empty/error presentation |
| **Integration slice** | Contract compatibility, provider/webhook verification, idempotency and safe retry behavior |
| **Operational slice** | Deployment, logs/correlation, health/readiness, alert route, rollback/restore evidence when applicable |
| **Release slice** | Migration compatibility, performance/risk checks, security/privacy validation, owner and runbook readiness |

### System-design review gate

Before implementation or a material architecture change is approved:

- [ ] Outcome, scope, constraints, assumptions, and unresolved risks are explicit.
- [ ] Quality goals have a scenario, owner, validation method, and revisit trigger.
- [ ] C4 L1 and L2 are current; L3/dynamic/deployment views exist where their risk requires them.
- [ ] Trust boundaries show authentication, server-side authorization, data classification, and audit/failure handling.
- [ ] Each durable data domain has an owner, source of truth, isolation boundary, lifecycle, and restore/rebuild path.
- [ ] Contracts specify versioning/audience, error behavior, idempotency, and timeout/retry semantics where applicable.
- [ ] Key failure and recovery paths include terminal outcomes; async work is not silent.
- [ ] Deployment, secrets, observability, backups, release/rollback, alerting, runbooks, and on-call ownership are known.
- [ ] Durable choices have an ADR; implementation links to tests, dashboards, runbooks, or drills as evidence.
- [ ] The design preserves UDS invariants: one facade, semantic tokens, JSON not UI, server truth, and client-owned presentation states.

---

## Copyable product template

```markdown
# System design — <product or bounded change>

| Field | Value |
|-------|-------|
| Status | Draft \| Proposed \| Accepted \| Superseded |
| Owner / reviewers | <roles> |
| Last verified | YYYY-MM-DD |
| Scope | <product, system, or change> |
| Related ADRs | <links or —> |
| Related contracts / runbooks / IaC | <links> |

## 1. Outcome, users, scope, and constraints
- Outcome:
- Users / operators / integrators:
- In scope / out of scope:
- Constraints, assumptions, open risks:

## 2. Quality goals and trade-offs
| Concern | Target / choice | Owner | Validation | Revisit trigger |
|---------|-----------------|-------|------------|-----------------|
| | | | | |

## 3. System context and containers
<!-- C4 L1 and L2 diagrams; label protocols and consequential externals. -->

## 4. Module, trust, and data boundaries
<!-- L3 only where meaningful; trust/data-lifecycle matrices. -->

## 5. Contracts and key flows
<!-- API/event/webhook contracts; success + failure sequence diagrams. -->

## 6. Deployment and operations
<!-- Environments, delivery, secrets, network, observability, SLO/RTO/RPO if required, backups, runbooks, ownership. -->

## 7. Delivery and validation
- [ ] Vertical/integration/operational/release evidence linked
- [ ] ADRs created or updated where durable
- [ ] Review gate complete

## References
- UDS system-design guide: `docs/architecture/system-design.md`
- C4 rules: `docs/architecture/c4-and-diagram-conventions.md`
- Backend decisions/guides: `docs/backend/`
```

---

## Research basis

- The official [C4 model](https://c4model.com/) defines hierarchical context, container, component, and code views, with supporting dynamic and deployment diagrams. This guide uses those views selectively so a dossier answers a real reader question rather than becoming a diagram collection.
- [AWS Prescriptive Guidance for ADRs](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html) treats significant structure, non-functional requirements, dependencies, interfaces, and construction techniques as architectural decisions; it also supports an immutable, superseding decision history.
- The [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) frames operational excellence, security, reliability, performance efficiency, cost optimization, and sustainability as connected architecture concerns. UDS applies those as prompts for product-specific, testable goals—not as one-size-fits-all targets.

*Content was rephrased for compliance with licensing restrictions.*

---

## Decision block (system-design standard)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Product-owned system-design dossier linked to C4, ADR, backend, and operational evidence |
| **Domain** | Backend \| Stack |
| **Why** | It makes system boundaries, quality goals, recovery, and ownership reviewable without duplicating implementation standards. |
| **Rejected** | Diagram-only architecture — omits operational and failure evidence |
| **Debt risk** | Low — update it with material topology or contract changes |
| **Source table** | `docs/architecture/system-design.md` |
```
