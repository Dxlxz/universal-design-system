# Top vector DB & RAG infrastructure (2026 research)

**Purpose:** Choose **embedding storage, retrieval, and ops** for product RAG/search companions — without a second data platform you don’t need.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** RAG features need UDS **citations, loading/streaming, empty, refusal, error**. Never color-only “confidence.” Ground answers in sources users can open.  
**Default:** **[pgvector](https://github.com/pgvector/pgvector) in Postgres** ⭐. Promote to **Qdrant / Weaviate / Pinecone** only when vector scale or ops requirements exceed Postgres comfort.  
**Companion:** [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) (LLM orchestration) · [`top-search-2026.md`](./top-search-2026.md) (lexical/hybrid) · [`top-databases-orms-2026.md`](./top-databases-orms-2026.md)

Sources: pgvector docs, Pinecone / Weaviate / Qdrant comparisons, embedding model ops, hybrid search patterns, RAG evaluation notes 2025–2026.

---

## Decide first: do you need a vector database?

| You need… | Vector infra? |
|-----------|---------------|
| Keyword admin search | **No** — SQL / FTS ⭐ |
| FAQ chat over docs | **Yes** — embeddings + store |
| “Similar items” recommendations | **Yes** — vectors or co-occurrence |
| Exact SKU / ID lookup | **No** — lexical/SQL (vectors alone fail) |
| Logs analytics | **No** — not a vector DB job |
| Multimodal image similarity | **Yes** — specialized embeddings |
| 10M+ vectors, strict ANN SLAs | **Maybe dedicated** vector DB |

**Rule of thumb:** If Postgres already holds the product data and vectors are < mid-millions with simple metadata filters, **pgvector first**. Dedicated vector DBs are not a status symbol.

---

## RAG pipeline (shared)

```text
1. Ingest → clean → chunk (versioned strategy)
2. Embed chunks (model id + dim fixed per index version)
3. Upsert vectors + payload (source_id, chunk_id, text, acl, tenant)
4. Query → embed → retrieve top-k (+ filters + optional hybrid/rerank)
5. Prompt with citations → stream answer (LLM doc)
6. Eval + logs → improve chunking/model
```

| Layer | Simple pick |
|-------|-------------|
| **Store** | Postgres + pgvector ⭐ |
| **Embed API** | OpenAI / Voyage / Cohere / local — **one primary** |
| **Hybrid** | PG FTS or Meilisearch **+** vectors when exact tokens matter |
| **Rerank** | Optional cross-encoder / provider rerank |
| **Orchestration** | Thin code or Vercel AI SDK — see AI LLM doc |
| **Eval** | Promptfoo / Langfuse / Braintrust-class |

---

## Hard rules

| Rule | Why |
|------|-----|
| **pgvector default** | One DB, joins, backups, transactions |
| **Version embedding space** | Model change ⇒ re-embed; never silent mix dims |
| **Store text + metadata with vector** | Retrieval without payload is useless |
| **ACL filters at retrieve** | Don’t fetch then hope LLM ignores |
| **Chunk strategy is product code** | Not a one-line afterthought |
| **Hybrid for IDs/SKUs** | Pure cosine misses exact tokens |
| **Citations in UI** | Trust + debug |
| **PII / tenant isolation** | Namespace or hard filters |
| **One primary vector store** | Dual-writing Pinecone + pgvector “for now” is debt |
| **Eval before agent frameworks** | Measure recall/precision |
| **Cost: embed on write + query** | Budget batch jobs |
| **Delete/tombstone** | GDPR source deletion must drop vectors |

---

## Top options (2026)

| # | Name | Type | Best for | Stance |
|---|------|------|----------|--------|
| **1** | **[pgvector](https://github.com/pgvector/pgvector)** | Postgres extension | Most product RAG | ⭐ **Default** |
| **2** | **[Qdrant](https://qdrant.tech)** | Vector DB (OSS/cloud) | Filtered ANN at scale, self-host control | ⭐ Scale self-host |
| **3** | **[Weaviate](https://weaviate.io)** | Vector DB + modules | Hybrid/modules, GraphQL-ish, cloud/OSS | ⭐ Featureful OSS |
| **4** | **[Pinecone](https://www.pinecone.io)** | Managed vector DB | Low ops, serverless-ish product velocity | ⭐ Managed default |
| **5** | **[Chroma](https://www.trychroma.com)** | Embeddable / dev vector | Prototypes, local apps | Proto; careful in prod multi-tenant |
| **6** | **[Milvus](https://milvus.io)** / Zilliz | Vector DB | Very large scale, enterprise | Heavy scale |
| **7** | **[pgvectorscale](https://github.com/timescale/pgvectorscale)** / PG tuning | PG performance | Stay on Postgres longer | ⭐ Optimize before migrate |
| **8** | **Embedding providers** | Models as API | OpenAI, Voyage, Cohere, Nomic, local | ⭐ Pick one primary |
| **9** | **Hybrid lexical + vector** | Pattern | Production quality retrieval | ⭐ Default quality path |
| **10** | **Rerankers** | Second stage | Improve top-k precision | When eval plateaus |

**Honorable:** Redis Vector / Search, Elasticsearch/OpenSearch kNN, Supabase vector examples, Neon + pgvector, Turso/libSQL experiments, LanceDB (analytics/local), FAISS (library not full DB), Vespa, Typesense embeddings features, Azure AI Search, Amazon OpenSearch Serverless vector.

---

## Comparison matrix

| Store | Ops | Scale comfort | Filters/metadata | Hybrid story | Cost shape | Debt if misused |
|-------|-----|---------------|------------------|--------------|------------|-----------------|
| **pgvector** | **Lowest extra** | Small–mid (tuning helps) | SQL **excellent** | FTS in same DB ⭐ | DB CPU/disk | Giant unindexed scans |
| **Qdrant** | Med self-host / low cloud | **High** | Strong payload filters | Via app or tools | Infra or cloud | Dual source of truth w/ PG |
| **Weaviate** | Med | High | Strong + modules | Built-in hybrid options | Infra/cloud | Over-module complexity |
| **Pinecone** | **Lowest eng** | High | Metadata filters | Via app | **$ at scale** | Vendor + reindex ops |
| **Chroma** | Low dev | Dev–small | Basic | DIY | Free/cheap | Treating toy as multi-tenant SO |
| **Milvus** | Higher | **Very high** | Strong | DIY/ecosystem | Infra | Ops heavy for small apps |
| **ES/OS kNN** | High if new | High | Mature search | **Natural hybrid** | Infra | Using ES only for tiny RAG |
| **Redis vector** | Med | Med–high | Redis patterns | DIY | Memory $ | Memory cost surprise |

---

## Deep dives

### 1. pgvector ⭐ default

| | |
|--|--|
| **What** | Vector type + indexes (IVFFlat, HNSW) inside PostgreSQL |
| **Pros** | Joins with business tables; one backup/ACL story; transactional upserts; cheap operationally |
| **Cons** | Extreme scale / specialized ANN ops may outgrow; need index & maintenance literacy |
| **Debt** | **Low** until scale proven |
| **Choose when** | Product RAG, recommendations, semantic admin search |
| **Avoid when** | Billion-scale pure vectors with dedicated ANN team expectations day one |

**Schema sketch:**

```text
document_chunks(
  id, tenant_id, source_id, chunk_id,
  content, embedding vector(D),
  embedding_model, embedding_version,
  token_count, metadata jsonb, created_at
)
index: HNSW/IVFFlat on embedding
index: (tenant_id, source_id)
```

| Practice | Detail |
|----------|--------|
| **Lists/probes / HNSW params** | Tune with eval set; measure recall |
| **Pre-filter** | `tenant_id = $1` **before**/with search — design queries carefully |
| **Upsert** | Delete+insert chunks on source reindex |
| **Vacuum/maintenance** | Same as PG discipline |

**Stay longer on PG:** connection pooling, proper indexes, pgvectorscale/DiskANN-class improvements when available, read replicas for query load.

---

### 2. Qdrant ⭐ dedicated self-host / filtered ANN

| | |
|--|--|
| **Pros** | Strong filtering, Rust performance, OSS + cloud, collections model clear |
| **Cons** | Another system to sync from source of truth |
| **Debt** | **Med** (sync pipeline) |
| **Choose when** | High QPS ANN, heavy payload filters, PG CPU contended |
| **Pattern** | PG owns documents; async worker embeds → Qdrant; id aligns to `chunk_id` |

---

### 3. Weaviate

| | |
|--|--|
| **Pros** | Modules (vectorizers, hybrid), flexible data model, cloud/OSS |
| **Cons** | Can become “platform in the middle”; version/module complexity |
| **Choose when** | Team wants integrated hybrid/vectorizer modules and accepts ops model |
| **UDS note** | Still your app cites sources — Weaviate is not UI |

---

### 4. Pinecone ⭐ managed velocity

| | |
|--|--|
| **Pros** | Minimal ops; product focus; namespaces; serverless options evolve |
| **Cons** | Cost curves; export/lock-in considerations; still need solid chunking in app |
| **Debt** | **Med** vendor |
| **Choose when** | Small team, RAG is core, don’t want vector ops |
| **Avoid when** | Cost-sensitive high volume without budget; data residency needs unmet by plan |

---

### 5. Chroma

| | |
|--|--|
| **Pros** | Fast local prototype, simple API |
| **Cons** | Production multi-tenant hardening is *your* problem |
| **Choose when** | Spikes, demos, single-user tools |
| **Prod** | Graduate to pgvector/Qdrant/Pinecone with migration plan |

---

### 6. Milvus / large-scale

| | |
|--|--|
| **Choose when** | Very large vector fleets, existing Milvus expertise |
| **Avoid when** | Startup CRUD + small corpus — pgvector enough |

---

## Embedding ops (the hidden product)

| Topic | Practice |
|-------|----------|
| **Model pin** | Record `embedding_model` + dim + version on every row |
| **Change model** | New version column/collection; dual-run; cut traffic; drop old |
| **Dim mismatch** | Hard failure — never pad silently |
| **Batch embed** | Ingest workers with rate limits/retries |
| **Idempotency** | Hash content → skip unchanged chunks |
| **Multilingual** | Pick model trained for your languages |
| **Domain jargon** | Eval on real queries; fine-tune only if measured need |
| **Local models** | Ollama/TEI for dev/privacy; prod SLA separate |
| **Cost** | Cache query embeddings short TTL for identical questions |
| **Safety** | Don’t embed secrets into shared indexes |

**Providers (pick primary):** OpenAI embeddings, Voyage, Cohere, Google, open weights via hosting (Together etc.), local sentence-transformers.

---

## Chunking & metadata

| Practice | Detail |
|----------|--------|
| **Chunk size** | Heading-aware; modest overlap; avoid tiny noise shards |
| **Parent doc** | Keep `source_id` for citation UI |
| **ACL** | `tenant_id`, `space_id`, `permission_tags` |
| **Freshness** | `updated_at`; boost or filter stale |
| **Structured fields** | Product SKU in metadata for hybrid |
| **Tables/code** | Special chunkers; don’t wreck SQL/code blocks blindly |
| **PII** | Redact or isolate indexes |

---

## Hybrid retrieval ⭐ quality default

```text
query
  → sparse/keyword (FTS, Meili, BM25)
  → dense (vector top-k)
  → merge (RRF / weighted)
  → optional rerank
  → top chunks to LLM
```

| When hybrid matters | Why |
|---------------------|-----|
| IDs, error codes, SKUs | Exact tokens |
| Proper nouns | Embedding drift |
| Legal/policy quotes | Lexical precision |

See [`top-search-2026.md`](./top-search-2026.md).

---

## Eval & observability

| Signal | Use |
|--------|-----|
| **Retrieval hit rate** | Gold questions → source in top-k |
| **Answer faithfulness** | Hallucination checks |
| **Latency** | p95 embed + search + LLM |
| **Cost** | $/1k queries |
| **Feedback** | Thumbs + logged retrieval set |

**Rule:** No RAG feature launch without a **tiny golden set** (even 30–50 Qs). Frameworks don’t replace evals.

---

## UDS product UX for RAG

| Element | Practice |
|---------|----------|
| **Streaming answer** | UDS chat patterns |
| **Citations** | Footnotes / chips opening source |
| **Loading** | “Searching knowledge…” info status |
| **Empty retrieval** | Honest “No sources found” + refusal |
| **Low confidence** | Don’t paint green; ask clarify |
| **Errors** | Danger + retry; no emoji-only |
| **Admin reindex** | Job progress UI |

---

## Decision tree

```text
Need semantic retrieval at all?
  → NO: Postgres FTS / SQL ⭐
  → YES:
       Vectors fit in PG comfort + team knows SQL?
         → pgvector ⭐ (+ hybrid FTS)
              Hitting PG ANN limits / QPS / isolation needs?
                → Qdrant ⭐ or Weaviate (self-host) / Pinecone ⭐ (managed)
       Prototype only?
         → Chroma OK → plan migration
       Already ES for search?
         → Consider kNN hybrid in ES before new vendor

Model change?
  → Versioned re-embed — never silent
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | pgvector on primary Postgres + OpenAI embeddings + hybrid FTS; eval set in CI weekly |
| **Domain** | Tech stack / AI infra |
| **Why** | One DB, tenant SQL filters, corpus size modest; avoid vendor until metrics force it |
| **Rejected** | Pinecone day one — ops not the bottleneck; LangChain superframework — thin retrieve path enough |
| **Debt risk** | Low (reindex tooling must exist) |
| **Source** | docs/research/top-vector-db-rag-infra-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Pinecone + pgvector + Weaviate dual-write | Sync hell |
| Vector-only search for invoice numbers | Wrong tool |
| Silent embedding model upgrade | Corrupt nearest neighbors |
| No ACL on retrieve | Cross-tenant leaks |
| RAG without citations UI | Unauditable answers |
| Chunk whole PDF as one vector | Recall death |
| Agent swarm to avoid chunking work | Complexity theater |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| pgvector first | Buy vector SaaS for 5k chunks |
| Version models & chunks | Mix dimensions |
| Hybrid when exactness matters | Cosine-only purity ideology |
| Filter tenant in query | Filter in prompt text only |
| Golden-set eval | “Looks good in demo” |
| Cite sources in UDS UI | Naked LLM monologue |
| Tombstone on delete | Orphan vectors forever |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) | **Parent** LLM/orchestration choices |
| [`top-search-2026.md`](./top-search-2026.md) | Lexical engines for hybrid |
| [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) | Postgres as SO |
| [`top-observability-2026.md`](./top-observability-2026.md) | Latency/cost traces |
| [`top-object-storage-2026.md`](./top-object-storage-2026.md) | Raw doc blobs |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Data leakage, PII |

---

## References

- https://github.com/pgvector/pgvector — pgvector  
- https://qdrant.tech — Qdrant  
- https://weaviate.io — Weaviate  
- https://www.pinecone.io — Pinecone  
- https://www.trychroma.com — Chroma  
- Embedding provider docs (OpenAI, Voyage, Cohere)  
- Hybrid search / RRF notes · RAG eval practice guides  

**Last research pass:** 2026-07-17
