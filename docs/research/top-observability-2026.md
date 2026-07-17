# Top 10 observability & product analytics (2026 research)

**Purpose:** Pick **logs, metrics, traces, errors, and product analytics** for UDS apps without five overlapping dashboards and PII in every breadcrumb.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Observability explains failures; UDS still must **show** loading / empty / error. Sentry is not a substitute for error UI.  
**Companion:** [`top-api-2026.md`](./top-api-2026.md) · [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) · [`top-testing-2026.md`](./top-testing-2026.md)

Sources: OpenTelemetry 2025–2026 adoption, Sentry vs Datadog positioning, Prometheus/Grafana stacks, PostHog product analytics, Better Stack/Logtail, Axiom logging, Jaeger/Grafana Tempo tracing, Vercel Analytics limits.

---

## Four signals (know which problem you’re solving)

| Signal | Question | Typical tools |
|--------|----------|---------------|
| **Errors / APM** | What broke for which user/release? | Sentry, Datadog APM |
| **Logs** | What did the system say line-by-line? | Better Stack, Axiom, Datadog Logs, Loki |
| **Metrics** | Is latency/error rate/saturation trending? | Prometheus, Datadog, CloudWatch |
| **Traces** | Where did this request spend time across services? | OTel → Jaeger/Tempo/Datadog |
| **Product analytics** | What did users do in the product? | PostHog, Vercel Analytics, GA-class |

```text
Crash / exception / release regression     →  ERRORS (Sentry-class)
“Why is p95 up?”                           →  METRICS + TRACES
“What happened in this request id?”        →  LOGS + TRACES (correlate)
“Do users finish onboarding?”              →  PRODUCT ANALYTICS
```

**Don’t** buy Datadog *and* Sentry *and* PostHog *and* three log tools on day one. Start with errors + basic web vitals; add depth when ops pain is real.

---

## Hard rules

| Rule | Why |
|------|-----|
| **PII discipline** | No raw emails/tokens in logs or analytics without policy |
| **Correlate with ids** | `requestId` / `traceId` / `userId` (hashed if needed) across tools |
| **Sample wisely** | 100% full traces at scale = cost cliff |
| **One product analytics** | PostHog *or* GA-class — dual event tax |
| **Errors ≠ product analytics** | Funnel tools don’t replace stack traces |
| **OTel for portability** | Avoid proprietary-only instrumentation when multi-backend is likely |
| **UI still owns UX** | Capture error + show UDS error state |
| **Alert on symptoms** | Page humans for user pain, not every debug log |

---

## Top 10

| # | Name | Primary signal | Best for | UDS / product stance |
|---|------|----------------|----------|----------------------|
| **1** | **[Sentry](https://sentry.io)** | Errors + perf + session replay (optional) | App exceptions, release health, frontend+backend | ⭐ **Default error tracking** |
| **2** | **[OpenTelemetry](https://opentelemetry.io)** (OTel) | Instrumentation standard | Portable traces/metrics/logs export | ⭐ **Default instrumentation layer** |
| **3** | **[Prometheus](https://prometheus.io)** | Metrics | Pull metrics, SRE alerting, K8s-native | ⭐ Self-host metrics default |
| **4** | **[Grafana](https://grafana.com)** | Dashboards (+ LGTM stack) | Unified viz; Tempo/Loki/Mimir | ⭐ Dashboard default with Prometheus |
| **5** | **[PostHog](https://posthog.com)** | Product analytics (+ flags/replay) | Funnels, feature flags, self-host option | ⭐ **Default product analytics** |
| **6** | **[Datadog](https://www.datadoghq.com)** | Full-stack APM suite | Enterprise one-vendor ops | Enterprise / when budget fits |
| **7** | **[Better Stack](https://betterstack.com)** (Logtail) | Logs + uptime | Fast log DX, status pages | ⭐ Simple logs + uptime |
| **8** | **[Axiom](https://axiom.co)** | Logs / events analytics | High-volume log query, modern DX | Strong serverless log store |
| **9** | **Jaeger / [Grafana Tempo](https://grafana.com/oss/tempo/)** | Traces backend | Store/visualize OTel traces | ⭐ Self-host trace backends |
| **10** | **[Vercel Analytics](https://vercel.com/analytics)** (+ Speed Insights) | Web vitals / audience (light) | Next on Vercel, Core Web Vitals | ⭐ Lightweight web vitals on Vercel |

**Honorable:** Honeycomb (high-cardinality events), New Relic, Elastic Stack, Grafana Loki, CloudWatch/X-Ray (AWS-native), Azure Monitor, Google Cloud Ops, Plausible/Umami (privacy web analytics), LogRocket (session), Highlight.io, Langfuse (LLM observability), pino/winston (loggers — libraries not backends).

---

## Comparison matrix — platform style

| Tool | Errors | Logs | Metrics | Traces | Product | Self-host | Cost risk | Debt if misused |
|------|--------|------|---------|--------|---------|-----------|-----------|-----------------|
| **Sentry** | **Best** | Limited | Perf-ish | Some | No | Limited | Med volume | Replay PII; ignoring sampling |
| **OTel** | Via export | Via export | Via export | **Standard** | No | N/A (you choose backend) | Low tool / ops for backends | No backend chosen = orphan spans |
| **Prometheus** | No | No | **Best OSS** | No | No | **Yes** | Low software / ops time | Cardinality explosions |
| **Grafana** | Via plugins | Loki etc. | Yes | Tempo | No | **Yes** | Low–Med | Dashboard sprawl |
| **PostHog** | No | No | Product metrics | No | **Best all-in** | **Yes** | Med | Event schema chaos |
| **Datadog** | Strong | Strong | Strong | Strong | Weak/partial | No | **High** | Agent everything forever |
| **Better Stack** | Uptime adj. | **Strong DX** | Basic | Limited | No | No | Med | Logs without retention policy |
| **Axiom** | Via apps | **Strong** | Event queries | Via OTel | No | No | Med | Unstructured log soup |
| **Jaeger/Tempo** | No | No | No | **Backend** | No | **Yes** | Low–Med | Traces without service names |
| **Vercel Analytics** | No | No | Web vitals | No | Light | No | Low | Thinking it’s full product analytics |

---

## Logs vs metrics vs traces vs product

| If you only… | You will miss… |
|--------------|----------------|
| Log everything | Trends, cheap alerting, structure |
| Metrics only | Why *this* user failed |
| Traces only | Long-term capacity planning without metrics |
| Product analytics only | Stack traces and infra saturation |
| Errors only | Slow-but-correct degradation |

**Golden path for most SaaS:**

1. **Sentry** — exceptions + source maps + releases  
2. **Structured logs** — Better Stack / Axiom / vendor  
3. **OTel traces** — when >1 service or latency mysteries  
4. **Prometheus+Grafana** *or* cloud metrics — when you operate infra  
5. **PostHog** — product funnels/flags when product questions appear  

---

## Deep dives

### 1. Sentry ⭐ errors default

| | |
|--|--|
| **What** | Error tracking, performance monitoring, optional session replay, release health |
| **Pros** | Best-in-class exception UX; frontend source maps; issue grouping; release tracking |
| **Cons** | Not a full metrics/log warehouse; cost grows with volume/replay |
| **Debt** | Low if sampling + PII scrubbing configured |
| **Choose when** | Any production web app |
| **UDS tip** | Capture boundary errors; still render UDS error UI with recovery action |
| **Config musts** | `beforeSend` scrub; environment tags; release versions |

---

### 2. OpenTelemetry ⭐ portable instrumentation

| | |
|--|--|
| **What** | Vendor-neutral APIs/SDKs for traces, metrics, logs |
| **Pros** | Swap backends (Tempo, Jaeger, Datadog, Honeycomb…); industry standard 2026 |
| **Cons** | You still need a place to send data; config complexity |
| **Debt** | **Low** long-term; **Med** if half-instrumented |
| **Choose when** | Multiple services, avoid lock-in, future backend flexibility |
| **Pair with** | Tempo/Jaeger for traces; Prometheus for metrics; Sentry may coexist for errors |

---

### 3. Prometheus ⭐ OSS metrics

| | |
|--|--|
| **What** | Pull-based metrics + PromQL + Alertmanager ecosystem |
| **Pros** | K8s-native, open, powerful queries |
| **Cons** | Ops burden; cardinality footguns; not logs/traces |
| **Debt** | Med ops |
| **Choose when** | You run containers/K8s and need RED/USE metrics |
| **Avoid** | High-cardinality labels (`user_id` on every metric) |

---

### 4. Grafana ⭐ dashboards

| | |
|--|--|
| **What** | Visualization layer; OSS LGTM (Loki, Grafana, Tempo, Mimir) path |
| **Pros** | One UI over many data sources; great for SRE views |
| **Cons** | Dashboard debt; needs data sources underneath |
| **Debt** | Low–Med |
| **Choose when** | Prometheus/Loki/Tempo or mixed cloud sources |
| **Practice** | Few golden dashboards > 80 unowned boards |

---

### 5. PostHog ⭐ product analytics default

| | |
|--|--|
| **What** | Product analytics, feature flags, experiments, session replay (optional), self-host option |
| **Pros** | Product + eng overlap; flags next to events; EU/self-host paths |
| **Cons** | Event taxonomy needs ownership; not APM |
| **Debt** | Low–Med (schema discipline) |
| **Choose when** | Funnels, adoption, flags — not infrastructure CPU graphs |
| **UDS** | Instrument meaningful product events, not every button hover |
| **Avoid** | Dual PostHog + full GA4 without reason |

---

### 6. Datadog — enterprise suite

| | |
|--|--|
| **Pros** | Logs + metrics + APM + synthetics in one vendor; strong enterprise features |
| **Cons** | **Cost** and agent sprawl; can become the only skill path |
| **Debt** | **High cost debt** if ungoverned custom metrics |
| **Choose when** | Org standard, budget, multi-signal one contract |
| **Avoid for** | Tiny MVP — start Sentry + light logs first |

---

### 7. Better Stack (Logtail) ⭐ simple logs + uptime

| | |
|--|--|
| **Pros** | Friendly log UX, alerting, uptime/status page adjacency |
| **Cons** | Not a full APM suite |
| **Debt** | Low |
| **Choose when** | Small/medium teams want logs without Elastic complexity |
| **Pair with** | Sentry for exceptions |

---

### 8. Axiom ⭐ modern log/event store

| | |
|--|--|
| **Pros** | Fast queries on large event volumes; developer-centric |
| **Cons** | Still need error product + metrics strategy |
| **Debt** | Low–Med |
| **Choose when** | Serverless/high-volume structured events/logs |
| **Practice** | Structured JSON fields > string concatenation |

---

### 9. Jaeger / Grafana Tempo ⭐ trace backends

| | |
|--|--|
| **Jaeger** | Classic OSS distributed tracing UI/backend |
| **Tempo** | Grafana-native trace storage; often cheaper object-storage oriented |
| **Pros** | Own your trace data with OTel pipeline |
| **Cons** | Ops; must instrument consistently |
| **Debt** | Med ops / Low lock-in |
| **Choose when** | Self-host observability; multi-service latency debugging |
| **Rule** | Propagate context through HTTP/queue boundaries |

---

### 10. Vercel Analytics ⭐ light web vitals (Vercel)

| | |
|--|--|
| **What** | Audience + Web Vitals / Speed Insights for Vercel deployments |
| **Pros** | Zero-ish setup for CWV; good for frontend perf culture |
| **Cons** | Not full product analytics or backend APM |
| **Debt** | Low |
| **Choose when** | App hosted on Vercel; want vitals quickly |
| **Not a substitute for** | PostHog funnels or Sentry exceptions |

---

## Frontend vs backend instrumentation

| Surface | Capture | Tooling |
|---------|---------|---------|
| **React error boundaries** | Render failures | Sentry + UDS error UI |
| **Web vitals** | LCP/INP/CLS | Vercel Analytics / Sentry perf / web-vitals |
| **API routes / tRPC** | Latency, errors, attrs | OTel spans + structured logs |
| **Jobs / queues** | Job id, attempts, failure | Logs + metrics; Sentry for exceptions |
| **Auth** | Login failures (no passwords) | Sentry tags + security logs |
| **Product** | `signed_up`, `checkout_completed` | PostHog |

---

## Privacy & compliance checklist

- [ ] Scrub Authorization headers, cookies, passwords  
- [ ] Hash or omit emails when policy requires  
- [ ] Session replay: mask inputs by default  
- [ ] Document retention periods  
- [ ] DPA / region (EU) for vendors as needed  
- [ ] Analytics consent mode when legally required  
- [ ] Separate **prod** vs **dev** projects/DSNs  

---

## Decision tree

```text
Need exception tracking on web + API?
  → Sentry ⭐

Need portable instrumentation across services?
  → OpenTelemetry SDK → export to chosen backends

Need product funnels / feature flags?
  → PostHog ⭐
  → Vercel Analytics only if you just need vitals/light audience on Vercel

Need logs quickly (small team)?
  → Better Stack or Axiom
  → Datadog Logs if already on Datadog

Need metrics for K8s/services you run?
  → Prometheus + Grafana (+ Alertmanager)
  → CloudWatch if AWS-only and prefer managed

Need distributed traces?
  → OTel → Tempo or Jaeger (self-host)
  → or Datadog APM if enterprise suite chosen

Enterprise wants one vendor for everything + budget?
  → Datadog (still consider Sentry-quality error UX tradeoffs)

LLM features?
  → Add specialized LLM observability (e.g. Langfuse) — don’t overload product analytics
```

---

## Recommended stacks by maturity

| Stage | Stack |
|-------|-------|
| **MVP** | Sentry + Vercel Analytics (if on Vercel) + platform logs |
| **Early SaaS** | Sentry + Better Stack/Axiom + PostHog |
| **Multi-service** | Above + **OTel** + Tempo/Jaeger + Prometheus/Grafana |
| **Enterprise ops** | Datadog *or* full Grafana LGTM + Sentry; PostHog/GA for product |
| **AWS-native shop** | CloudWatch + X-Ray + Sentry (app errors) optional |

---

## Alerting principles

| Alert on | Don’t alert on |
|----------|----------------|
| Error rate spike / user-facing 5xx | Single debug log line |
| Saturation (CPU, DB connections) | Healthy deploy noise |
| Queue DLQ depth | Expected retry chatter |
| SLO burn (latency) | Every slow span sample |
| Payment/webhook failures | Bot 404 noise (filter) |

**Page** humans sparingly. Ticket or digest the rest.

---

## Hard rules (ops + UI)

| Rule | Detail |
|------|--------|
| **Release markers** | Every deploy tags Sentry/analytics version |
| **Structured logs** | JSON fields: `level`, `msg`, `requestId`, `userId?` |
| **Cardinality budget** | Metrics labels bounded |
| **Sample traces** | Head/tail sampling policy documented |
| **Error UI** | UDS `danger` + message + retry — never blank screen only |
| **One analytics taxonomy** | Own a short event dictionary in repo |
| **No dual error trackers** | Sentry *or* Datadog Errors as primary issue UI |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Sentry + OpenTelemetry (export later) + PostHog + Better Stack logs |
| **Domain** | Stack |
| **Why** | Errors first; portable instrumentation; product funnels; simple logs without Datadog cost |
| **Rejected** | Datadog day-one (cost); Vercel Analytics as only product analytics; logging passwords |
| **Debt risk** | Low–Med — enforce PII scrub + event taxonomy |
| **Source** | docs/research/top-observability-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Sentry for exceptions | Rely on users emailing screenshots only |
| OTel for multi-service | Hardcode one vendor SDK everywhere without need |
| PostHog for product questions | Five analytics pixels on every page |
| Structured logs + retention | `console.log` objects with secrets in prod |
| Correlate `traceId` | Isolated tools with no shared ids |
| UDS error states | Silent failure while Sentry alone “handles it” |
| Sample at scale | 100% replay + 100% traces forever |
| Prometheus label hygiene | `user_id` as metric label |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| “We’ll add monitoring after launch” | Sentry DSN before first prod user |
| Dashboard zoo, zero SLOs | 3–5 golden signals dashboards |
| Product events named randomly | Versioned event dictionary |
| Logs as the only queue monitor | Metrics on lag/DLQ + alerts |
| Full session replay unmasked | Mask forms; sample sessions |
| Tracing only the happy path | Error spans + critical mutations |

---

## Minimal instrumentation checklist

- [ ] Sentry browser + server DSNs, env, release  
- [ ] Source maps upload in CI  
- [ ] PII scrub hooks  
- [ ] Structured request logging with id  
- [ ] Health/readiness endpoints for uptime  
- [ ] Core product events (signup, activation, purchase)  
- [ ] Web vitals (Vercel or Sentry/web-vitals)  
- [ ] On multi-service: OTel propagator on HTTP + queue  

---

## References

- Sentry docs (React/Next, scrubbing, releases)  
- OpenTelemetry specification & JS/Node SDKs  
- Prometheus + Alertmanager; Grafana LGTM  
- PostHog docs (events, flags, self-host)  
- Datadog pricing/ops comparisons (cost governance)  
- Better Stack / Logtail; Axiom docs  
- Jaeger; Grafana Tempo  
- Vercel Analytics & Speed Insights  
- Companion: [`top-api-2026.md`](./top-api-2026.md), [`top-caching-queues-2026.md`](./top-caching-queues-2026.md), [`top-testing-2026.md`](./top-testing-2026.md)

**Last research pass:** 2026-07-17
