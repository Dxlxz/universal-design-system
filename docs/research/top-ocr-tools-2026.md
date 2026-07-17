# Top OCR & document extraction tools (2026 research)

**Purpose:** Choose **OCR / document AI** for Full-Stack UDS products — invoices, IDs, receipts, multi-page scans, RAG ingest — with **July 2026** engines, including **Baidu**, **Datalab**, and **Unlimited-OCR**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** OCR is **async**. UDS **skeleton / progress / empty / error** + confidence review. Never emoji-only status.  
**Last research pass:** **2026-07-17** (Baidu Unlimited-OCR · Datalab Surya/Chandra · PaddleOCR-VL)

**Companions:** [`top-object-storage-2026.md`](./top-object-storage-2026.md) · [`top-media-tools-2026.md`](./top-media-tools-2026.md) · [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) · [`../guides/file-upload-presigned.md`](../guides/file-upload-presigned.md) · [`../backend/guides/file-processing-worker.md`](../backend/guides/file-processing-worker.md)

Sources: OmniDocBench / olmOCR-bench community boards; Baidu Unlimited-OCR (Jun 2026) paper + GitHub; PaddleOCR-VL releases; Datalab Surya 2 / Chandra 2 blogs; Mistral OCR 4; GLM-OCR / DeepSeek-OCR / MinerU write-ups.

---

## Three names you asked about (July 2026)

| Name | Who | What it actually is | UDS stance |
|------|-----|---------------------|------------|
| **Baidu OCR** | Baidu | **Ecosystem**, not one binary: **PaddleOCR** toolkit + **PaddleOCR-VL** + **Unlimited-OCR** + **Qianfan-OCR** + **Baidu Cloud OCR** API | Pick the **product** inside the ecosystem (below) |
| **Datalab OCR** | [Datalab](https://www.datalab.to/) (US) | **Surya OCR 2** (small/fast) + **Chandra OCR 2** (accurate) + optional **Datalab API** (+ Marker lineage) | ⭐ Strong open US-friendly path |
| **Unlimited-OCR** | **Baidu** open-source (2026-06-22) | **Long-document one-shot** OCR-VLM (~3B total / ~0.5B active); multi-page in one pass | ⭐ **Long PDFs / books** self-host |

---

## Baidu OCR family (don’t treat as one model)

| Product | Role | Size / deploy | When to pick |
|---------|------|---------------|--------------|
| **[PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR)** classic (PP-OCR) | Detect + recognize pipeline | Small; CPU/GPU; very high pages/s class | Edge, simple text, preprocess |
| **[PaddleOCR-VL](https://huggingface.co/PaddlePaddle/PaddleOCR-VL) 1.5 / 1.6** | Compact doc VLM → structured parse | ~**0.9B**; GPU | ⭐ **Page accuracy / 100+ languages** |
| **[Unlimited-OCR](https://github.com/baidu/Unlimited-OCR)** | **Long-horizon** one-shot multi-page | ~**3B-A0.5B**; open weights + Baidu Cloud path | ⭐ **40+ page docs in one forward pass** |
| **[Qianfan-OCR](https://arxiv.org/abs/2603.13398)** | Unified parse + layout + understanding | ~**4B** | Heavier end-to-end doc intelligence |
| **Baidu Cloud OCR / Qianfan APIs** | Managed Chinese + general OCR | SaaS | Already on Baidu Cloud; CN compliance |

**Unlimited-OCR specifics (Jun–Jul 2026):**

| Claim (paper / release) | Detail |
|-------------------------|--------|
| Open date | **2026-06-22** (GitHub + HF); Baidu Cloud listing ~**2026-07-03** |
| License | Open weights (MIT class claims — verify repo) |
| Architecture idea | Flat / efficient **KV** for long docs (Reference Sliding Window Attention lineage) |
| OmniDocBench | ~**93.23** (v1.5) · ~**93.92** (v1.6) class reports — beats DeepSeek-OCR baseline in paper |
| Superpower | **Dozens of pages / 40+ page books in one pass** under ~32K context — not “one page VLM loop” only |
| vs PaddleOCR-VL | VL wins many **single-page SOTA** boards; Unlimited wins **long-doc ergonomics** |

**UDS rule:** “Baidu OCR” in a ticket → force pick: **PP-OCR vs PaddleOCR-VL vs Unlimited-OCR vs Cloud API**.

---

## Datalab OCR family

| Product | Role | Size | Bench note | When to pick |
|---------|------|------|------------|--------------|
| **[Surya OCR 2](https://www.datalab.to/blog/surya-2)** | Small multilingual OCR | **~650M** | ~**83.3** olmOCR-bench; ~**5 pages/s** class on high-end GPU; **CPU / GPU / MPS** | ⭐ **Portable / laptop / light server** |
| **[Chandra OCR 2](https://github.com/datalab-to/chandra)** | Flagship layout OCR | **~4B** | ~**85.9** olmOCR-bench class; tables, math, handwriting, 90+ langs | ⭐ **Accuracy self-host (Datalab line)** |
| **Datalab API** | Managed Chandra + extras | SaaS | Zero GPU ops | ⭐ Startups without ML infra |
| **Marker** (lineage) | PDF/doc pipeline | Tooling | Often paired with Surya historically | Conversion pipelines |

**Datalab vs Baidu (practical):**

| | Datalab | Baidu |
|--|---------|-------|
| **Best small model** | Surya 2 (runs almost anywhere) | PP-OCR lite / PaddleOCR-VL 0.9B |
| **Best accuracy open** | Chandra 2 | PaddleOCR-VL 1.6 (OmniDocBench class) |
| **Long multi-page one-shot** | Page-loop / pipeline | **Unlimited-OCR** |
| **Managed API** | Datalab API | Baidu Cloud / Qianfan |
| **License watch** | Chandra weights often **OpenRAIL-style** (revenue caps) — read card | Check each repo |

---

## Top 10 (July 2026 — revised)

| # | Name | Class | Superpower | UDS stance |
|---|------|-------|------------|------------|
| **1** | **[Unlimited-OCR](https://github.com/baidu/Unlimited-OCR)** (Baidu) | Open long-doc VLM | **One-shot multi-page / long PDF** | ⭐ **Long documents** |
| **2** | **[PaddleOCR-VL](https://huggingface.co/PaddlePaddle/PaddleOCR-VL) 1.6** (Baidu/Paddle) | Open compact VLM | Single-page **accuracy + languages** | ⭐ **Default self-host page parse** |
| **3** | **[GLM-OCR](https://huggingface.co/zai-org/GLM-OCR)** | Open compact VLM | **Pages/s** + strong OmniDocBench | ⭐ **Fast bulk self-host** |
| **4** | **[DeepSeek-OCR](https://github.com/deepseek-ai/DeepSeek-OCR) / OCR-2** | Open efficiency VLM | High-volume throughput | ⭐ Bulk cost/perf |
| **5** | **[Chandra OCR 2](https://github.com/datalab-to/chandra)** (Datalab) | Open ~4B | Tables/forms/handwriting layout | ⭐ **Datalab accuracy** |
| **6** | **[Surya OCR 2](https://github.com/datalab-to/surya)** (Datalab) | Open 650M | **Runs on CPU/MPS**; multilingual | ⭐ **Portable / light infra** |
| **7** | **[Mistral OCR 4](https://mistral.ai/news/ocr-4/)** | Managed API | Zero-ops structured OCR | ⭐ Managed (no hyperscaler) |
| **8** | **[MinerU 2.5-Pro](https://github.com/opendatalab/MinerU)** | Open parse stack | PDF→Markdown SOTA-class | ⭐ RAG / knowledge ingest |
| **9** | **Textract / Document AI / Azure Doc Intel** | Hyperscaler IDP | IAM + forms + HITL | ⭐ If already on that cloud |
| **10** | **Classic PaddleOCR (PP-OCR)** + Tesseract | Classic engines | Edge / free baseline | Edge or simple text only |

**Honorable:** dots.ocr, Qianfan-OCR (Baidu 4B), GOT-OCR 2.0, olmOCR 2, Gemini Flash vision, Docling, Nanonets, ABBYY, Datalab hosted API, Baidu Cloud OCR.

---

## Decision tree (includes your three)

```text
Need OCR / document parse?
  → Digital PDF text layer?
       Yes → extract; skip OCR
  → Long multi-page (reports, books, 10–40+ pages) one-shot?
       Yes → Unlimited-OCR (Baidu) ⭐
  → Self-host page docs, max accuracy / multilingual?
       PaddleOCR-VL 1.6 ⭐  or  Chandra 2 (Datalab) ⭐
  → Need it to run on laptop / CPU / no big GPU?
       Surya OCR 2 (Datalab) ⭐
  → Max bulk pages/day on GPU farm?
       GLM-OCR or DeepSeek-OCR-2 ⭐
  → Zero GPU ops?
       Mistral OCR 4 ⭐  or  Datalab API ⭐  or  cloud IDP
  → Already AWS/GCP/Azure enterprise?
       Matching hyperscaler Document AI ⭐
  → Simple printed text offline?
       PP-OCR or Tesseract
```

---

## Speed notes (directional — private-bench required)

| Engine | Scale | Speed / length note |
|--------|-------|---------------------|
| **Unlimited-OCR** | 3B-A0.5B | Long-doc **one pass**; constant-ish memory story for multi-page |
| **GLM-OCR** | ~0.9B | ~**1.8+ pages/s** class single-page bulk |
| **PaddleOCR-VL** | ~0.9B | Strong accuracy; batch on GPU |
| **DeepSeek-OCR-2** | MoE-efficiency class | Bulk throughput focus |
| **Surya 2** | 0.65B | ~**5 pages/s** class on high-end GPU; also CPU/MPS |
| **Chandra 2** | ~4B | Heavier; higher layout fidelity |
| **Classic PP-OCR** | Small | Often **fastest** pure detect/recog pipeline |

---

## Hard rules

| Rule | Why |
|------|-----|
| **Name the model, not the company** | “Baidu OCR” / “Datalab OCR” is ambiguous |
| **One primary engine** | Dual Unlimited + Chandra + Textract without policy = debt |
| **Private eval on your docs** | Boards saturate; some community side-by-sides disagree with vendor SOTA |
| **Async workers + UDS job UI** | Never block upload HTTP |
| **Zod + confidence review** | Money/KYC never blind-trust OCR |
| **License check** | OpenRAIL / revenue caps (some Datalab weights) vs Apache/MIT |

---

## Full-stack pipeline (UDS)

```text
UDS upload → R2/S3 → job queued
  → worker:
       PDF text layer? use it
       else if long multi-page → Unlimited-OCR
       else if portable → Surya 2
       else if max page quality → PaddleOCR-VL or Chandra 2
       else if managed → Mistral / Datalab API / cloud IDP
  → Zod schema → DB
  → UDS: progress → low-confidence fields → done
```

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| “Just use Baidu OCR” with no model name | Unlimited vs VL vs PP-OCR vs Cloud |
| “Datalab” without Surya vs Chandra vs API | Pick by hardware + accuracy need |
| Ignoring Unlimited-OCR for 80-page PDFs | Page-loop 0.9B VLMs only |
| Tesseract for invoices in 2026 | VLM or cloud IDP + review UI |
| Sync OCR on request | Worker queue |

---

## Decision block examples

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | **Unlimited-OCR** (Baidu) on GPU workers for multi-page contracts |
| **Domain** | Stack · Backend |
| **Why** | One-shot long docs; open weights; better than page-stitching DeepSeek baseline in paper |
| **Rejected** | Tesseract; page-loop only; dual Textract+Unlimited |
| **Debt risk** | Med (GPU ops) |
| **Source** | docs/research/top-ocr-tools-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | **Surya OCR 2** locally; **Chandra 2** or **Datalab API** when accuracy matters |
| **Domain** | Stack · Backend |
| **Why** | Portable open path (Datalab); CPU/MPS for dev; API when no GPU |
| **Rejected** | Giant chat VLM per page |
| **Source** | docs/research/top-ocr-tools-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Treat **Baidu** as a **suite** (Unlimited + VL + PP-OCR + Cloud) | Assume one Baidu model fits all |
| Use **Unlimited-OCR** for long docs | Force single-page VLMs on 40-page PDFs without plan |
| Use **Surya 2** when hardware is limited | Require A100 for every env |
| Use **Chandra 2** / **PaddleOCR-VL** for hard layouts | Skip confidence UI |
| Read licenses | Ignore OpenRAIL revenue clauses |

---

## Related

| Doc | Role |
|-----|------|
| [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) | Post-OCR LLM / RAG |
| [`top-object-storage-2026.md`](./top-object-storage-2026.md) | Original files |
| [`../backend/guides/file-processing-worker.md`](../backend/guides/file-processing-worker.md) | Workers |
| [`../guides/async-states-empty-error.md`](../guides/async-states-empty-error.md) | Job UI |

**Last research pass:** 2026-07-17 — added **Baidu family**, **Datalab (Surya/Chandra)**, **Unlimited-OCR** as first-class.
