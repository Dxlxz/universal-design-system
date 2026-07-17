# Runtimes & languages (2026 backend research)

**Purpose:** Choose **where and in what language** backend code runs — TypeScript/Node default, Python FastAPI, Go, Rust, JVM — plus honest serverless tradeoffs (Lambda, Workers, Vercel functions) without dual-runtime hidden debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Language/runtime selection for APIs, workers, and edge. JS runtime inventory detail: [`top-js-runtimes-2026.md`](../../research/top-js-runtimes-2026.md). HTTP frameworks: [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md).

**Companions:**  
[`top-js-runtimes-2026.md`](../../research/top-js-runtimes-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-hosting-2026.md`](../../research/top-hosting-2026.md) · [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-containers-k8s-wsl-2026.md`](../../research/top-containers-k8s-wsl-2026.md) · [`testing-backend-2026.md`](./testing-backend-2026.md) · [`security-server-2026.md`](./security-server-2026.md) · [`observability-backend-2026.md`](./observability-backend-2026.md)

Sources: Node LTS; FastAPI/ASGI; Go concurrency model; Rust web (Axum) maturity; JVM Spring/Quarkus notes; AWS Lambda / Cloudflare Workers / Vercel functions operational tradeoffs 2025–2026.

---

## Default posture

| Choice | Stance |
|--------|--------|
| **TypeScript on Node 22 LTS ⭐** | Default for UDS-aligned full-stack products (same language as UI monorepo) |
| **One primary language per service** | Polyglot only with clear boundary + ops ownership |
| **Match runtime to deploy target** | Full Node ≠ Workers edge subset |
| **Boring wins** | Language fashion < hiring, libraries, operability |

**UDS monorepo fact:** tooling `engines.node: ">=20"` — prefer **Node 22 LTS** for local + CI ([`top-js-runtimes-2026.md`](../../research/top-js-runtimes-2026.md)).

---

## Hard rules

| Rule | Why |
|------|-----|
| **TS/Node ⭐ for product API + BFF** unless strong constraint | Shared types, hiring, UDS adjacency |
| **Don’t dual-run prod** (Lambda + Workers + long Node) for same API without reason | Ops & debug matrix |
| **Edge ≠ full Node** | No random `fs`/native addons on Workers |
| **Serverless needs poolers** | Postgres connection storms |
| **CPU-heavy / specialist systems may leave Node** | Right tool; isolate as service |
| **Workers/jobs language can match API** | Prefer same unless scale demands split |
| **Document `engines` / Docker base images** | Reproducible |
| **Security & validation still apply** | Language doesn’t replace Zod/authz |

---

## Language matrix

| Language / stack | Best for | Cold start / deploy | Ecosystem fit with UDS apps | Debt if misused | Stance |
|------------------|----------|---------------------|-----------------------------|-----------------|--------|
| **TypeScript + Node ⭐** | Product APIs, BFF, workers, tRPC/REST | Excellent containers; med serverless | **Best** shared types with React | God-services; blocking CPU | **Default** |
| **Python + FastAPI ⭐** | ML/data, science teams, rapid API for scripts | Good containers; med serverless | Weak shared UI types | Packaging/venv sprawl; GIL for CPU | When Python is team’s center of gravity |
| **Go ⭐** | Network proxies, high-concurrency agents, CLIs, small static binaries | **Excellent** | Separate service | Over-microservice early | When simplicity + concurrency matter |
| **Rust** | Performance/safety-critical, edge WASM, parsers | Excellent binaries; slower compile | Niche | Team ramp + compile times | When ROI on safety/perf is proven |
| **JVM (Java/Kotlin) ⭐** | Enterprise domains, heavy existing JVM, virtual threads | Containers strong; serverless heavier | Separate service | Heap/ops complexity | When org is JVM-native |
| **C# / .NET** | Microsoft-heavy orgs | Strong on Azure | Separate | Dual culture with TS frontend | Org-fit |
| **Ruby / Rails** | Legacy / productivity monoliths | Classic | Separate | Not greenfield UDS default | Maintain or extract |

---

## TypeScript / Node ⭐ default

| | |
|--|--|
| **When** | SaaS product, BFF, CRUD+jobs, webhooks, same monorepo as UI |
| **Runtime** | Node **22 LTS** prefer; ≥20 required for UDS tooling |
| **Frameworks** | See [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) — Hono/Fastify/Nest/Next route handlers as appropriate |
| **Pros** | One language; Zod; great JSON APIs; BullMQ/Inngest; hiring pool |
| **Cons** | CPU-bound work; footguns with async + memory; type holes if `any` culture |
| **Pair** | Postgres + Drizzle/Prisma; Redis; OTel |

### Node production shapes

| Shape | ⭐ When |
|-------|--------|
| **Container long-running** | WebSockets, steady traffic, native deps |
| **Serverless functions** | Spiky, low ops, regional OK |
| **Edge isolates** | Latency/geo, simple auth/redirect/BFF slice |

---

## Python + FastAPI

| | |
|--|--|
| **When** | ML inference wrappers, data teams own API, notebooks → service |
| **Stack** | FastAPI + Pydantic + uvicorn/gunicorn; SQLAlchemy/SQLModel often |
| **Pros** | Fast to ship; excellent data/ML libs; clear OpenAPI |
| **Cons** | Packaging; weaker browser-type share with TS UI; concurrency model care (async vs thread) |
| **Jobs** | Celery / RQ / Arq / cloud queues |
| **Don’t** | Rewrite entire product backend to Python “because ML one endpoint” — extract **sidecar service** ⭐ |

---

## Go

| | |
|--|--|
| **When** | High-concurrency I/O services, gateways, agents, CLIs, cost-efficient sidecars |
| **Pros** | Simple deploy (static binary), great stdlib HTTP, low memory, fast start |
| **Cons** | Verbosity; generics ecosystem still maturing patterns; less “full-stack TS” synergy |
| **Frameworks** | `net/http`, chi, echo, fiber (pick boring) |
| **Stance** | ⭐ Default **systems/sidecar** language when TS is wrong tool |

---

## Rust

| | |
|--|--|
| **When** | Latency/safety critical paths, WASM edge, parsers, security-sensitive agents |
| **Pros** | Performance, correctness culture, excellent for constrained runtimes |
| **Cons** | Hiring; compile times; overkill for CRUD |
| **Web** | Axum/Actix — production capable |
| **Stance** | Use **surgically**, not as default product API language |

---

## JVM (Java / Kotlin)

| | |
|--|--|
| **When** | Enterprise domain complexity, existing Spring shop, strong transactional patterns |
| **Pros** | Mature ops, libraries, virtual threads (modern Java), Kotlin DX |
| **Cons** | Heavier memory; slower iteration than TS for small teams; dual culture with UDS React |
| **Frameworks** | Spring Boot ⭐ enterprise; Quarkus/Micronaut for lighter |
| **Stance** | ⭐ When **org already is JVM**; not greenfield UDS default |

---

## Serverless tradeoffs

Cross-link: hosting in [`top-hosting-2026.md`](../../research/top-hosting-2026.md); JS runtimes in [`top-js-runtimes-2026.md`](../../research/top-js-runtimes-2026.md).

### Platform matrix

| Platform | Runtime model | Cold start | Max duration | State | ⭐ Fit |
|----------|---------------|------------|--------------|-------|-------|
| **AWS Lambda** | Node/Python/Go/… versioned | Med (mitigate provisioned concurrency) | Minutes (config) | /tmp ephemeral | AWS-centric APIs, event triggers |
| **Cloudflare Workers** | V8 isolates | **Excellent** | CPU-time limits | KV/D1/R2/DO | Edge APIs, auth edges, geo |
| **Vercel functions** | Node / Edge | Good on platform | Plan limits | Platform | Next.js full-stack ⭐ |
| **Containers (ECS/K8s/Fly)** | Full Node/Go/… | N/A warm service | Unlimited (budget) | Volumes as designed | Steady load, sockets, heavy deps |

### Serverless hard constraints

| Constraint | Mitigation |
|------------|------------|
| **DB connections** | Pooler (PgBouncer, Neon pooler, RDS Proxy) ⭐ |
| **Cold start** | Smaller bundles; provisioned concurrency; avoid huge deps |
| **Duration limits** | Async jobs (SQS/Inngest) for long work ⭐ |
| **Local state** | Externalize sessions/files |
| **WebSockets** | Platform-specific (DO, API GW WS, or containers) |
| **Native modules** | Prefer pure JS or container |

### When serverless is ⭐ right

| Signal | Prefer |
|--------|--------|
| Spiky traffic, low baseline | Lambda / Vercel |
| Global low-latency simple logic | Workers |
| Team wants minimal server ops | Managed functions |
| Next.js on Vercel product | Vercel Node/Edge split carefully |

### When **containers** win

| Signal | Prefer |
|--------|--------|
| Steady high RPS | Always-on Node/Go |
| Long workers, PDF, FFmpeg | Container workers |
| Complex native deps | Container |
| Many background consumers | Worker fleet + queue |

---

## Decision tree

```text
Is this the main product API next to a TS/React monorepo?
  yes → TypeScript + Node ⭐
  no  → Is the owning team Python/ML-centric for this surface only?
          yes → FastAPI service ⭐ (sidecar)
          no  → Need tiny binary / high concurrency proxy?
                  yes → Go ⭐
                  no  → Org standardized on JVM?
                          yes → Kotlin/Java ⭐
                          no  → Extreme safety/perf niche?
                                  yes → Rust
                                  no  → Default back to TypeScript + Node
```

```text
Deploy shape for TS API?
  Next-centric on Vercel → Vercel functions (+ Edge for middleware) ⭐
  AWS event-heavy → Lambda + SQS ⭐
  Edge auth/geo → Workers ⭐
  WebSockets / native / steady → Containers ⭐
```

---

## Polyglot rules (when you must)

| Rule | Detail |
|------|--------|
| **Service boundary** | Network API + versioned contract — not shared mutable DB spaghetti without ownership |
| **One deployable owns data** | Avoid dual writers |
| **Observability parity** | OTel attributes, log JSON contract |
| **CI** | Each language’s toolchain pinned |
| **Don’t polyglot for fashion** | Two languages ⇒ two on-call skills |

---

## Comparison — team & product fit

| Factor | TS/Node | Python | Go | Rust | JVM |
|--------|---------|--------|----|------|-----|
| Share types with React | **Best** | Poor | Poor | Poor | Poor |
| Time-to-CRUD API | **Excellent** | Excellent | Good | Slow | Good |
| CPU / tight loops | Weak | Weak–Med | Strong | **Best** | Strong |
| Memory efficiency | Med | Med | **Strong** | **Strong** | Heavier |
| Hiring (product web) | **Strong** | Strong data | Med | Harder | Enterprise strong |
| Serverless fit | Strong | Strong | Strong | Niche | Heavier |
| UDS default | ⭐ | Sidecar | Sidecar | Niche | Org-fit |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | TypeScript on Node 22 containers for API + workers; Inngest/BullMQ for async; FastAPI only if ML team ships a separate inference service |
| **Domain** | Runtime / language |
| **Why** | Shared monorepo language; full Node for ORM/jobs; avoid polyglot until boundary is real |
| **Rejected** | Workers-only for heavy ORM app; Rust rewrite of CRUD; dual Lambda+Workers same API |
| **Debt risk** | Low (pooler required if later moving to serverless) |
| **Source** | docs/backend/research/runtimes-languages-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| TS/Node for product backend default | New language per microservice by default |
| Match APIs to runtime limits | Ship native modules on Workers blindly |
| Pooler on serverless Postgres | `max: 20` pool × 500 Lambdas |
| Extract ML as FastAPI sidecar | Rewrite billing into Python for one model |
| Pin Node major in CI/images | “Works on my Bun, prod is Node 18” |
| Document why polyglot exists | Hidden second stack without owners |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Edge runtime for full Prisma monolith | Node server or split edge BFF |
| Four languages in one startup | One + optional sidecar |
| Serverless long PDF generation in HTTP function | Queue + worker container |
| Copy-pasted TS types manually into Python | OpenAPI/contract generation |
| JVM + Node without shared auth story | Central authz service or gateway |
| Local Bun-only scripts that break CI Node | Align engines |

---

## Related research

| Doc | Use for |
|-----|---------|
| [`top-js-runtimes-2026.md`](../../research/top-js-runtimes-2026.md) | Node/Bun/Deno/Workers detail |
| [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) | Hono/Fastify/Nest/… |
| [`top-hosting-2026.md`](../../research/top-hosting-2026.md) | Where to deploy |
| [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) | ORM/poolers |
| [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) | Jobs per runtime shape |
| [`testing-backend-2026.md`](./testing-backend-2026.md) | Test tooling per language |
| [`observability-backend-2026.md`](./observability-backend-2026.md) | OTel across services |

---

## References

- Node.js LTS schedule  
- FastAPI / ASGI documentation  
- Go blog & effective Go; deployment as static binary  
- Axum / Rust web book (maturity notes)  
- Spring Boot / modern Java virtual threads  
- AWS Lambda / Cloudflare Workers / Vercel limits & connection guidance  

**Last research pass:** 2026-07-17
