# Top AI / LLM stack (2026 research)

**Purpose:** Ship LLM features with a thin, swappable stack — not a second operating system of agents.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Hosted LLM APIs, OpenAI-compatible gateways, app SDKs, local models, embeddings/RAG, evals.  
**UI note:** Every AI surface needs UDS **loading / empty / error / streaming** states; never color-only status; never emoji as the only failure signal.  
**See also (companions):** [`top-ai-tools-2026.md`](./top-ai-tools-2026.md) (Cursor, Obsidian, Hermes Agent — *builder* tools) · [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) (agent tools) · [`top-cli-tools-2026.md`](./top-cli-tools-2026.md) (ollama, promptfoo, verify) · [`top-sdks-libraries-2026.md`](./top-sdks-libraries-2026.md) (what apps import for AI + rest of stack).

Sources: OpenAI / Anthropic API docs patterns, Vercel AI SDK, OpenAI-compatible providers (Groq, Together, etc.), LangChain/LlamaIndex caution threads 2025–2026, Ollama, pgvector RAG baselines, eval tooling landscape.

---

## Core principle (read this first)

| Preference | Why |
|------------|-----|
| **Simple over agent frameworks** | Most apps need: prompt + tools + retrieval + stream — not a graph OS |
| **OpenAI-compatible API shape** | Swap models/providers without rewriting the product |
| **One orchestration path** | Vercel AI SDK *or* thin fetch — not SDK + LangChain + custom agents |
| **Evals before clever agents** | Measure quality; don’t paper over bad prompts with more tools |
| **UI is part of the model product** | Latency, citations, refusal, and cost need design |

**Anti-pattern:** Install LangChain + LlamaIndex + AutoGen + custom agent loop “for flexibility.” That is hidden debt.

---

## Top building blocks (2026)

| # | Name | Role | Best for | Stance |
|---|------|------|----------|--------|
| **1** | **[OpenAI API](https://platform.openai.com)** | Hosted frontier models + embeddings + tools | Default capable API; broad ecosystem | ⭐ Default hosted |
| **2** | **[Anthropic](https://www.anthropic.com)** (Claude API) | Hosted frontier models | Long context, coding, careful products | ⭐ Strong alternative / multi-model |
| **3** | **OpenAI-compatible providers** | Drop-in base URL + API key | Speed/cost tiers (Groq, Together, Fireworks, etc.) | ⭐ Portability layer |
| **4** | **[Vercel AI SDK](https://sdk.vercel.ai)** | App-level stream/UI helpers | Next/React streaming UX | ⭐ Default app SDK |
| **5** | **Thin server client** (`fetch` / official SDKs only) | Minimal orchestration | Simple backends, non-Vercel | Valid simple path |
| **6** | **[Ollama](https://ollama.com)** | Local model runner | Dev, privacy prototypes, air-gap demos | ⭐ Local default |
| **7** | **Embeddings + [pgvector](https://github.com/pgvector/pgvector)** | RAG storage in Postgres | Most product RAG | ⭐ Simple RAG store |
| **8** | **RAG “simple stack”** | Chunk → embed → retrieve → prompt | Docs Q&A, knowledge assist | ⭐ Prefer over agent swarms |
| **9** | **Eval tools** | Quality gates | Prompt/model regression | ⭐ Required for serious AI |
| **10** | **LangChain / LlamaIndex** | Heavy frameworks | Complex multi-source agents *when justified* | ⚠️ Caution — not default |

**Honorable:** Azure OpenAI (enterprise data residency), Amazon Bedrock (multi-model AWS), Google Gemini API, OpenRouter (router), LiteLLM (proxy), Hugging Face Inference, vLLM/TGI self-host, Voyage/Cohere embeddings, Pinecone/Weaviate/Qdrant (when Postgres isn’t enough), LangSmith/Langfuse/Braintrust/Promptfoo for evals/observability.

---

## Provider comparison (hosted)

| Provider | Strengths | Watch-outs | UDS product note |
|----------|-----------|------------|------------------|
| **OpenAI** | Ecosystem, tools, embeddings, realtime variants | Cost; policy/rate limits | Excellent default; stream tokens to UI |
| **Anthropic Claude** | Reasoning/coding quality, long context | Separate API shape (use SDK/adapter) | Great co-primary model |
| **Groq** | Very low latency inference | Model catalog differs | Speed-sensitive UX (chat typing feel) |
| **Together / Fireworks / similar** | Open-weight hosting, cost control | Quality variance by model | Batch & secondary routes |
| **Azure OpenAI / Bedrock** | Enterprise contracts, IAM, regions | Procurement weight | B2B compliance path |
| **SpaceXAI (UDS skill note)** | Treat as **OpenAI-compatible endpoint** when configured in UDS/agent skills | Not a reason to fork app architecture | Wire via same client as other compatible bases |

### SpaceXAI note (for UDS skills / agents)

| Rule | Detail |
|------|--------|
| **Integration style** | OpenAI-compatible: `baseURL` + `apiKey` + model name |
| **App code** | Prefer one client abstraction (`createLLMClient`) — never hardcode a single vendor in feature screens |
| **Agent skills** | UDS skills may call SpaceXAI or other compatible endpoints the same way as OpenAI |
| **Product UI** | No vendor chrome; UDS owns the chat/composer |

---

## App SDK & orchestration

### Vercel AI SDK ⭐ default for Next/React

| | |
|--|--|
| **Pros** | First-class streaming, UI hooks, multi-provider, tool calling helpers, RSC-friendly patterns |
| **Cons** | Best in Vercel/Next orbit; still need your own authz/cost limits |
| **Choose when** | Next app with chat/stream UX |
| **Pair with** | Server route that holds API keys; Zod for tool inputs |

### Thin official SDK / fetch

| | |
|--|--|
| **Pros** | Least magic; easy to reason about |
| **Cons** | You build stream parsing & retries |
| **Choose when** | Non-Next backend, or team wants zero framework |

### LangChain / LlamaIndex ⚠️ caution

| | |
|--|--|
| **Pros** | Huge integrations catalog; rapid prototype of exotic chains |
| **Cons** | Abstraction fog, version churn, harder debugging, “framework in the middle” of every call |
| **Choose when** | Truly complex retrieval graphs **and** team accepts framework debt |
| **Prefer instead** | 100–300 lines of explicit retrieve → prompt → generate; add a framework only when that file becomes unmaintainable |

| Smell | Action |
|-------|--------|
| “We might need agents later” | Don’t install LangChain yet |
| One PDF chat | Simple RAG stack |
| 15 tools + planner + multi-agent debate | Revisit product scope first; then maybe framework |

---

## Local models: Ollama ⭐

| | |
|--|--|
| **Pros** | Fast local loop; privacy; free experimentation; OpenAI-compatible proxies common |
| **Cons** | Hardware-bound quality/speed; not a prod multi-tenant plan alone |
| **Use for** | Dev, demos, offline, sensitive prototypes |
| **Prod** | Usually hosted API + optional self-host (vLLM) later |

---

## Embeddings & vector storage

| Option | When |
|--------|------|
| **pgvector in Postgres** | ⭐ Default — one DB, joins, backups you already have |
| **Qdrant / Weaviate / Pinecone** | Very large vector scale, specialized ops, multi-million vectors |
| **Embedding model** | Match provider (OpenAI/Cohere/Voyage/local) and **don’t silently switch** without re-embed |

**Rules:**

- Store `embedding` + `content` + `metadata` + `source_id` + `chunk_id`
- Re-chunk/re-embed on strategy change (version the embedding space)
- Prefer hybrid retrieval (BM25/keyword + vector) when users use exact tokens (IDs, SKUs)

---

## Simple RAG stack (preferred)

```text
1. Ingest docs → clean → chunk (overlap modest)
2. Embed chunks → pgvector
3. User query → embed → top-k (+ optional rerank)
4. Prompt: system rules + citations + chunks
5. Stream answer → UDS chat UI
6. Log traces + eval samples
```

| Layer | Simple pick |
|-------|-------------|
| **Store** | Postgres + pgvector |
| **Chunk** | Fixed/heading-aware chunks; avoid tiny noise |
| **Retrieve** | top-k cosine + metadata filters |
| **Generate** | Hosted LLM via AI SDK |
| **Cite** | Return source IDs; UI footnotes |
| **Guard** | “Answer only from context” + refusal UX |

**Don’t:** agent that browses 40 tools to answer “What is our refund policy?”

---

## Eval & observability tools

| Tool / class | Role | Stance |
|--------------|------|--------|
| **[Promptfoo](https://www.promptfoo.dev)** | Prompt/model regression CLI | ⭐ Lightweight gates |
| **[Langfuse](https://langfuse.com)** / **Helicone** / similar | Traces, cost, latency | ⭐ Prod observability |
| **Braintrust / LangSmith** | Eval suites + datasets | Strong for teams deep in evals |
| **Ragas-style metrics** | RAG answer quality | Use carefully; human review still king |
| **Golden set (your own)** | 20–100 real questions + expected traits | ⭐ Start here even without vendors |

**Minimum bar before “AI feature” ships:**

- [ ] Offline golden prompts (pass/fail or scored)  
- [ ] Latency budget (TTFT + total)  
- [ ] Cost per request estimate  
- [ ] Refusal / PII policy  
- [ ] Trace IDs in server logs  

---

## Comparison matrix (orchestration debt)

| Approach | Simplicity | Swap models | Streaming UX | Debug | Debt if misused |
|----------|------------|-------------|--------------|-------|-----------------|
| **AI SDK + provider** | ⭐ | ⭐ | ⭐ | Good | Low |
| **Official SDK only** | ⭐ | Good | Manual | Best | Low |
| **LiteLLM / OpenRouter proxy** | Good | ⭐⭐ | Via app | Med | Med (extra hop) |
| **LangChain agents** | Low | Varies | Varies | Hard | **High** |
| **Multi-agent swarm** | Lowest | Varies | Hard | Hardest | **Very high** |

---

## Recommended stacks with UDS

| Product need | Stack |
|--------------|-------|
| **Chat in Next SaaS** | Vercel AI SDK + OpenAI/Anthropic (or compatible) + UDS composer |
| **Multi-model / cost routing** | One client + OpenAI-compatible bases (Groq/Together/SpaceXAI/etc.) |
| **Docs assistant** | Simple RAG: pgvector + embed + AI SDK stream + citations UI |
| **Enterprise residency** | Azure OpenAI or Bedrock + same app SDK pattern |
| **Local dev** | Ollama + same prompts as prod (feature-flag base URL) |
| **Background classification** | Batch API / cheap model; no agent framework |
| **Tool-calling product actions** | Explicit tools with Zod; server-side authz on every tool |

**UDS UI requirements for AI:**

| State | Pattern |
|-------|---------|
| **Loading** | Skeleton / typing indicator; don’t block whole app shell |
| **Streaming** | Append tokens; allow Stop |
| **Empty** | Examples / prompts starter |
| **Error** | Icon + label + color (danger/warning); retry |
| **Citations** | Links/chips to sources — not color alone |
| **Safety** | Clear refusal copy; no fake confidence |

---

## Decision tree

```text
Need AI in a Next/React app?
  → Vercel AI SDK + server-held keys

Which model vendor?
  → OpenAI and/or Anthropic; abstract behind OpenAI-compatible where possible
  → SpaceXAI / Groq / Together = same client, different baseURL

Need private/local?
  → Ollama for dev; plan hosted for multi-user prod

Need company docs Q&A?
  → Simple RAG (chunk + pgvector + prompt) — not agents

Need many tools / long-running autonomy?
  → Re-check product scope
  → If still yes: explicit tool router first; LangChain only if code collapses under weight

Shipping quality?
  → Golden set + Promptfoo/Langfuse-class tracing before more framework

Tempted to add LangChain + LlamaIndex + AutoGen?
  → No. Pick one path. Prefer simple.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Vercel AI SDK + OpenAI-compatible client + pgvector RAG |
| **Domain** | Stack |
| **Why** | Streaming UX, swappable models, RAG without agent framework debt |
| **Rejected** | LangChain default agents — unnecessary abstraction for docs Q&A |
| **Debt risk** | Low (enforce eval golden set + cost caps) |
| **Source** | docs/research/top-ai-llm-2026.md |
```

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **Keys server-side only** | Never ship provider keys in the browser |
| **Authz on tools** | Tool calls are privileged server actions |
| **Idempotent side effects** | Retries will happen |
| **One orchestration library** | Don’t dual-run LangChain + AI SDK graphs |
| **Version prompts** | Treat prompts as code; review diffs |
| **Human-safe UI** | Streaming can fail mid-flight — recover cleanly |
| **PII** | Log redaction; careful about prompt injection from retrieved docs |
| **Cost guards** | Max tokens, rate limits per user, model allowlist |
| **Prefer simple** | Agents are a last resort, not a brand flex |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| OpenAI-compatible abstraction | Hardcode one vendor in 15 features |
| Stream with stop + error UI | Spinner with no escape |
| pgvector until scale hurts | Pinecone day one for 200 chunks |
| Evals on golden questions | Ship vibes-only prompts |
| Explicit tools + Zod | Free-form “agent invents SQL” |
| Cite sources in RAG | Unsourced confident nonsense |
| Ollama for local | Require GPU cluster for hello-world |

---

## Security & prompt-injection (minimum)

- [ ] Treat retrieved docs and user files as **untrusted**  
- [ ] Separate system instructions from untrusted content  
- [ ] Allowlist tools; never raw shell  
- [ ] Sanitize links/HTML in model output before `dangerouslySetInnerHTML`  
- [ ] Rate-limit per user/IP  
- [ ] Abuse monitoring on high-cost routes  

---

## References

- OpenAI platform & Anthropic API documentation  
- Vercel AI SDK docs  
- Groq / Together / OpenAI-compatible provider docs  
- Ollama documentation  
- pgvector README & RAG baseline guides 2025–2026  
- Promptfoo, Langfuse, Braintrust materials  
- Industry cautionaries on LangChain complexity vs thin clients  

**Last research pass:** 2026-07-17
