# Top message brokers (2026 research)

**Purpose:** Pick queues, topics, and streams for background work and event flow — without installing Kafka on day one for a password-reset email.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Cloud queues, pub/sub, log/stream brokers, lightweight NATS, Redis Streams; **not** full workflow engines (Temporal/Inngest) except as “prefer higher-level” notes.  
**UI note:** Brokers never paint pixels; UDS still owns loading/empty/error for every user-visible async outcome (job status, notifications, exports).

Sources: AWS SQS/SNS vs Kafka 2026 guides, Redpanda/NATS/RabbitMQ comparisons, Google Pub/Sub & Azure Service Bus docs patterns, Redis Streams use-cases, Pulsar multi-tenancy notes.

---

## Queue vs stream vs pub/sub (decide this first)

| Model | Semantics | Typical use | Examples |
|-------|-----------|-------------|----------|
| **Queue (competing consumers)** | Each message processed by **one** worker | Jobs, emails, webhooks, thumbnailing | SQS, RabbitMQ queues, Service Bus queues |
| **Pub/sub (fan-out)** | One event → **many** subscribers | Notify many systems of the same fact | SNS, Pub/Sub, Service Bus topics, NATS core |
| **Stream / log** | Ordered durable log; **replay**, consumer groups, time-travel | Event sourcing, analytics pipeline, CDC, high-throughput domains | Kafka, Redpanda, Pulsar, Redis Streams |

| Signal | Prefer |
|--------|--------|
| “Do this work once, then delete” | **Queue** |
| “Tell many services X happened” | **Pub/sub** (or stream with many consumer groups) |
| “Replay from offset / multiple independent readers / high throughput ordered partitions” | **Stream** |
| “Exactly-once across microservices” | Rarely free — design **idempotent consumers** regardless |
| “I need a dashboard workflow product” | Consider **Inngest / Temporal / Trigger.dev** *above* raw brokers |

**Rule of thumb:** Start with a **managed queue** (SQS) or **simple pub/sub**. Introduce **Kafka/Redpanda** only when you outgrow queues on volume, fan-out complexity, or replay needs.

---

## Top brokers (2026)

| # | Name | Model | Ops | Best for | Stance |
|---|------|-------|-----|----------|--------|
| **1** | **[Amazon SQS](https://aws.amazon.com/sqs/)** | Queue | Managed | Default async jobs on AWS | ⭐ **Default queue** |
| **2** | **[Amazon SNS](https://aws.amazon.com/sns/)** | Pub/sub | Managed | Fan-out → SQS/HTTP/email/SMS | ⭐ AWS fan-out |
| **3** | **[Apache Kafka](https://kafka.apache.org)** | Stream | Self or managed (MSK, Confluent) | High-throughput event backbone | ⭐ When streams justified |
| **4** | **[Redpanda](https://www.redpanda.com)** | Stream (Kafka API) | Simpler ops than Kafka | Kafka protocol without ZooKeeper-era pain | ⭐ Kafka-compatible simpler ops |
| **5** | **[NATS](https://nats.io)** (+ JetStream) | Pub/sub + stream | Light | Cloud-native microservices, edge, low latency | ⭐ Lightweight messaging |
| **6** | **[RabbitMQ](https://www.rabbitmq.com)** | Queue + routing | Self or cloud | Complex routing, classic enterprise AMQP | Strong classic queue |
| **7** | **[Redis Streams](https://redis.io/docs/latest/develop/data-types/streams/)** | Stream-lite | If you already run Redis | Modest streams, consumer groups, already-Redis shops | Opportunistic |
| **8** | **[Google Pub/Sub](https://cloud.google.com/pubsub)** | Pub/sub (+ seek) | Managed | GCP-native async | ⭐ GCP default |
| **9** | **[Azure Service Bus](https://azure.microsoft.com/products/service-bus)** | Queue + topics | Managed | Azure enterprise messaging | ⭐ Azure default |
| **10** | **[Apache Pulsar](https://pulsar.apache.org)** | Stream + multi-tenant | Heavier | Multi-tenant geo messaging | Specialist / enterprise |

**Honorable:** Amazon EventBridge (bus/rules — not a raw broker), Azure Event Hubs (Kafka-like on Azure), Google Dataflow/Kafka on GKE, BullMQ/Bee-Queue (Redis job libs — app-level), Celery+broker, NATS + leaf nodes, WarpStream/Buffered Kafka SaaS variants.

---

## Comparison matrix

| Broker | Ordered? | Replay | Multi-consumer fan-out | Exactly-once story | Throughput class | Ops debt | Cloud sweet spot |
|--------|----------|--------|------------------------|--------------------|------------------|----------|------------------|
| **SQS** | FIFO optional (limits) | No true log replay | Via SNS fan-out | At-least-once; dedupe FIFO | High | **Lowest** | AWS |
| **SNS** | Per subscription | No | **Native** | At-least-once | High | **Lowest** | AWS |
| **Kafka** | Per partition | **Yes** | Consumer groups | Idempotent producers + eos txs (complex) | **Very high** | High self / Med managed | Any |
| **Redpanda** | Per partition | **Yes** | Consumer groups | Kafka-like | **Very high** | Med | Any / BYOC |
| **NATS JetStream** | Configurable | Yes (limits) | Yes | At-least / JetStream ack | High / low latency | Low–Med | K8s / edge |
| **RabbitMQ** | Queue order (caveats) | Limited | Exchanges | At-least / confirms | High | Med | Classic VM/K8s |
| **Redis Streams** | Per stream | Yes (capped) | Consumer groups | At-least | Med–High | Low if Redis exists | Any |
| **Pub/Sub** | Ordering keys optional | Seek/snapshot | **Native** | At-least | High | **Low** | GCP |
| **Service Bus** | Sessions | Limited | Topics/subscriptions | Sessions + dual-write care | High | Low–Med | Azure |
| **Pulsar** | Per partition | **Yes** | Multi-tenant | Transactions (advanced) | **Very high** | High | Multi-tenant platforms |

---

## Deep dives

### 1. Amazon SQS ⭐ default queue

| | |
|--|--|
| **Standard** | Nearly unlimited throughput; best-effort order; at-least-once |
| **FIFO** | Exactly-once *processing* within limits; ordered per message group; lower throughput |
| **Pros** | Zero broker ops; DLQ; visibility timeout; IAM; Event Source Mapping → Lambda |
| **Cons** | No long-term replay log; cross-cloud awkward |
| **Choose when** | Background jobs, webhook intake, email/PDF workers on AWS |
| **Pair with** | SNS for fan-out; Lambda or ECS workers; **idempotent** handlers |

---

### 2. Amazon SNS ⭐ AWS fan-out

| | |
|--|--|
| **Pros** | Topic → many SQS queues / HTTP / Lambda / SMS; filter policies |
| **Cons** | Not a work queue alone; subscribers must be reliable |
| **Pattern** | **SNS → SQS → workers** (classic durable fan-out) |
| **Avoid** | Using SNS email as your product notification system long-term |

---

### 3. Apache Kafka ⭐ when streams justified

| | |
|--|--|
| **Pros** | Industry standard log; ecosystem (Connect, Flink, ksqlDB); replay; huge scale |
| **Cons** | Ops and conceptual load; partition key design is forever; overkill for email jobs |
| **Choose when** | Event backbone, CDC, multi-team stream processing, ≥ serious sustained throughput |
| **Managed** | MSK, Confluent Cloud — prefer over self-ZooKeeper-era clusters |
| **Debt** | **High** if adopted “because Netflix” with three producers |

---

### 4. Redpanda ⭐ Kafka API, simpler ops

| | |
|--|--|
| **Pros** | Kafka-compatible clients; fewer moving parts than classic Kafka; strong performance story |
| **Cons** | Ecosystem/mindshare still Kafka-first in hiring docs |
| **Choose when** | Need Kafka protocol without full Kafka ops tax |
| **Debt** | Med — still a stream platform, not a queue |

---

### 5. NATS (+ JetStream) ⭐ lightweight

| | |
|--|--|
| **Core NATS** | Ephemeral pub/sub, request-reply, blazing simple |
| **JetStream** | Persistence, consumers, replay windows |
| **Pros** | Small binary, multi-cloud/edge, great microservices mesh-adjacent messaging |
| **Cons** | Less “enterprise default” than Kafka/SQS in big corps |
| **Choose when** | Internal service messaging, edge, want simplicity over Kafka |
| **Avoid when** | Org standard is already Kafka and you need Connect/CDC ecosystem |

---

### 6. RabbitMQ

| | |
|--|--|
| **Pros** | Mature AMQP; flexible exchanges (direct/topic/fanout/headers); priority queues; plugins |
| **Cons** | Cluster ops; memory-sensitive; not the 2026 default on AWS (SQS wins on ops) |
| **Choose when** | Complex routing topologies, existing AMQP skills, on-prem |
| **Debt** | Med ops |

---

### 7. Redis Streams

| | |
|--|--|
| **Pros** | If Redis already exists: consumer groups, `XREADGROUP`, no new vendor |
| **Cons** | Retention/memory; not a multi-TB log store; availability = Redis HA story |
| **Choose when** | Modest event rates, job-ish streams, single-region, Redis already critical path |
| **Avoid when** | Compliance needs independent durable bus; massive multi-week retention |

---

### 8. Google Cloud Pub/Sub ⭐ GCP

| | |
|--|--|
| **Pros** | Fully managed; global; push/pull; dead letter; ordering keys; seek |
| **Cons** | GCP gravity; cost visibility at scale |
| **Choose when** | Product is on GCP; replace DIY Rabbit |

---

### 9. Azure Service Bus ⭐ Azure

| | |
|--|--|
| **Pros** | Queues + topics; sessions; transactions; enterprise RBAC; JMS-ish patterns |
| **Cons** | Azure-centric; tier limits matter |
| **Choose when** | Azure estate, .NET enterprise messaging norms |
| **Related** | Event Hubs when you need Kafka-like ingest on Azure |

---

### 10. Apache Pulsar

| | |
|--|--|
| **Pros** | Multi-tenancy, geo-replication, unified queue+stream story |
| **Cons** | Operational complexity; smaller local talent pool than Kafka |
| **Choose when** | Platform team builds multi-tenant messaging as a product |

---

## When queue vs stream (decision table)

| Requirement | Queue (SQS/Rabbit/SB) | Stream (Kafka/Redpanda/Pulsar) |
|-------------|----------------------|--------------------------------|
| Fire-and-forget jobs | ⭐ | Overkill |
| DLQ + retry visibility timeout | ⭐ | Possible but different model |
| Replay last 7 days for new service | Weak | ⭐ |
| Many independent consumer apps | Via fan-out topology | ⭐ consumer groups |
| Strict per-key order at high TPS | FIFO limited | ⭐ partitions |
| CDC / analytics pipeline | Poor fit | ⭐ |
| Team size 1–3, MVP | ⭐ | Usually **don’t** |
| Platform event bus multi-team | Maybe EventBridge/SNS | ⭐ often |

---

## Recommended patterns with UDS products

| App shape | Messaging pick |
|-----------|----------------|
| **Next SaaS on AWS, emails & webhooks** | **SQS** (+ SNS if fan-out) |
| **Serverless workers** | SQS → Lambda **or** queue + container worker |
| **GCP app** | **Pub/Sub** |
| **Azure /.NET enterprise** | **Service Bus** |
| **Already Redis, light jobs** | BullMQ **or** Redis Streams (one style only) |
| **Microservices, low latency, K8s** | **NATS JetStream** |
| **Event-sourced domain / high TPS backbone** | **Redpanda or managed Kafka** |
| **Productized multi-tenant bus** | Pulsar or managed Kafka with governance |

**UI contract:** every user-triggered async job needs status in the product (pending / success / failure) with UDS status = **icon + label + color**.

---

## Decision tree

```text
Just need “run this later” jobs on AWS?
  → SQS (Standard; FIFO only if order/dedupe required)

Need many subscribers to one event on AWS?
  → SNS → SQS per consumer

On GCP / Azure?
  → Pub/Sub / Service Bus defaults

Already Redis + modest scale?
  → BullMQ or Redis Streams — not both paradigms

Need replay, CDC, multi-team event log, high sustained throughput?
  → Managed Kafka or Redpanda

Want simple internal pub/sub without Kafka weight?
  → NATS JetStream

Complex AMQP routing / legacy?
  → RabbitMQ

Building a multi-tenant messaging platform?
  → Pulsar or governed Kafka

Unsure?
  → Queue first. Streams are a promotion, not a default.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | SNS → SQS → workers (idempotent) |
| **Domain** | Stack |
| **Why** | Managed fan-out + durable competing consumers; zero broker ops on AWS |
| **Rejected** | Self-managed Kafka — no replay/CDC requirement yet |
| **Debt risk** | Low (enforce idempotency keys + DLQ alarms) |
| **Source** | docs/research/top-message-brokers-2026.md |
```

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **Idempotent consumers** | At-least-once is the real world |
| **DLQ + alarms** | Poison messages must not block the queue silently |
| **Visibility / ack** | Understand timeout vs ack; don’t double-process blindly |
| **One backbone** | Don’t run Kafka + Rabbit + SQS for the same domain events |
| **Schema discipline** | Version payloads (CloudEvents or explicit `schemaVersion`) |
| **PII in messages** | Encrypt/minimize; retention policies |
| **Exactly-once** | Prefer **effectively-once** via idempotency store |
| **UI honesty** | Async ≠ silent; surface job state |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Start with managed queues | Stand up Kafka for password emails |
| SNS→SQS for durable fan-out | HTTP fan-out with no retry store |
| Design partition/group keys carefully | Random keys then need global order |
| Cap Redis Stream length | Treat Redis as infinite Kafka |
| Measure lag / DLQ depth | Assume “set and forget” |
| Prefer higher-level workflows when product is long-running sagas | Encode saga state only in ad-hoc queues without timeouts |

---

## Adjacent tools (not brokers, often better UX)

| Tool | When |
|------|------|
| **Inngest / Trigger.dev / BullMQ dashboards** | Product jobs with retries & visibility |
| **Temporal / Cadence** | Long-running workflows, sagas |
| **EventBridge** | AWS SaaS event routing / schedules |
| **DB outbox pattern** | Reliable publish with business transaction |

---

## References

- AWS SQS, SNS, MSK, EventBridge documentation  
- Kafka vs RabbitMQ vs NATS vs Pulsar comparison roundups 2025–2026  
- Redpanda Kafka-compatibility materials  
- Google Pub/Sub and Azure Service Bus conceptual docs  
- Redis Streams operational guides  
- CloudEvents and transactional outbox pattern literature  

**Last research pass:** 2026-07-17
