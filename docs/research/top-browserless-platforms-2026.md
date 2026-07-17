# Top browserless / headless browser platforms (2026 research)

**Purpose:** Choose **hosted or self-hosted headless browsers** for scraping, PDF/screenshot, AI agents, and scale — without confusing them with **Playwright-the-test-tool** or shipping product UX as a bot.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Product UI stays **UDS**. Browser fleets are **infra**. Job status still uses UDS loading/empty/error.  
**Last research pass:** 2026-07-17

**Companions:** [`top-browser-automation-2026.md`](./top-browser-automation-2026.md) · [`top-testing-2026.md`](./top-testing-2026.md) · [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) · [`top-pdf-print-2026.md`](./top-pdf-print-2026.md) · [`top-rpa-tools-2026.md`](./top-rpa-tools-2026.md)

Sources: Browserless vs Browserbase comparisons 2025–2026; Browserbase/Kernel/Hyperbrowser/Steel market notes; Playwright remote CDP; self-host Docker patterns.

---

## What “browserless” means here

| Term | Meaning |
|------|---------|
| **Browserless** | Often the **product** [Browserless.io](https://www.browserless.io/) *and* the category “browsers without a display” |
| **Browser-as-a-service (BaaS)** | Cloud Chrome/Firefox sessions via CDP/WebSocket/REST |
| **Local headless** | Playwright/Puppeteer on your CI runner or worker (no vendor) |

This doc ranks **platforms that run browsers for you** (or self-host that infra). For *libraries* (Playwright API), see [`top-browser-automation-2026.md`](./top-browser-automation-2026.md).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Don’t use BaaS for unit tests** | Playwright local is enough for UDS E2E in CI |
| **One fleet strategy** | Dual Browserbase + Browserless + local without policy = cost chaos |
| **Workers, not request path** | Spin browser off HTTP hot path |
| **Respect robots/ToS/law** | Scraping != free API |
| **Stealth is not a product feature** | Anti-bot arms race; prefer official APIs when possible |
| **Secrets never in page scripts** | Session cookies/tokens in vaulted worker env |
| **Product UX is not a bot** | RPA/browser driving *your* app = reject (expose APIs) |

---

## Top 10 platforms (2026)

| # | Name | Model | Best for | UDS stance |
|---|------|-------|----------|------------|
| **1** | **Local Playwright/Chromium** (CI/worker) | Self-run | E2E, screenshots, PDF for *your* app | ⭐ **Default first** |
| **2** | **[Browserless](https://www.browserless.io/)** | Cloud + **strong self-host** | DevOps-friendly fleet, REST + CDP, PDF/scrape | ⭐ **Self-host / control** |
| **3** | **[Browserbase](https://www.browserbase.com/)** | Managed serverless | AI agents, session mgmt, recording/debug | ⭐ **Managed AI agents** |
| **4** | **[Kernel](https://www.onkernel.com/)** (Onkernel) | Managed (unikernel-class speed claims) | Fast cold start sessions | Rising alt to Browserbase |
| **5** | **[Steel](https://steel.dev/)** / **Hyperbrowser** | Managed | Modern agent browser infra | Evaluate vs Browserbase |
| **6** | **Browserless open-source Docker** | Self-host image | Full control, VPC, cost at scale | ⭐ When volume + compliance |
| **7** | **Bright Data / Scraping browser products** | Proxy + browser | Hard targets, residential IP | When legally required + budget |
| **8** | **Browserless-class REST (screenshot/PDF APIs)** | SaaS | Simple PDF/screenshot without full CDP | Light jobs |
| **9** | **Playwright on Fly/K8s workers** (DIY fleet) | Self-built | Custom scale, no BaaS fee | ⭐ Engineering-owned scale |
| **10** | **Selenium Grid / old cloud grids** | Legacy | Enterprise locked to Selenium | Migrate toward Playwright |

**Honorable:** Browserless BrowserQL, Stagehand (agent SDK on browsers), Browser Use, Puppeteer-only hosts, Lambda/Chromium layers (cold start pain), ScrapingBee/ZenRows (scrape APIs more than full CDP).

---

## Comparison matrix

| Platform | Self-host | CDP/Playwright | Session debug | Stealth/proxy | AI-agent focus | Cost pattern |
|----------|-----------|----------------|---------------|---------------|----------------|--------------|
| **Local Playwright** | Yes | Native | Traces | DIY | No | Compute only |
| **Browserless cloud** | Yes (product) | Strong | Good | Varies | Medium | Units/mo |
| **Browserless Docker** | ⭐ Yes | Strong | DIY | DIY | Medium | Infra |
| **Browserbase** | No | Strong | ⭐ Recording | Paid tiers | ⭐ High | Per session |
| **Kernel** | No | Yes | Manual/live | Basic+ | High | Session |
| **Steel / Hyperbrowser** | Limited | Yes | Product-dep | Product-dep | High | Session |
| **Bright Data class** | No | Yes | Vendor | ⭐ Residential | Medium | High |
| **DIY K8s Playwright** | ⭐ Yes | Native | DIY | DIY | No | Eng + infra |

---

## Decision tree

```text
Need a browser?
  → Testing *our* UDS UI in CI?
       Local Playwright ⭐ (no Browserbase required)
  → PDF/screenshot of *our* pages in workers?
       Local Playwright on worker ⭐  or  Browserless REST if pure utility
  → AI agent must drive *external* sites at scale?
       Browserbase ⭐  or Kernel / Hyperbrowser — compare cold start + recording
  → Want self-host, VPC, no session $ tax?
       Browserless Docker ⭐  or DIY Playwright pool
  → Hard anti-bot + residential IP (legal review done)?
       Bright Data-class / vendor stealth
  → Driving *our* product instead of APIs?
       STOP → expose API/webhooks ([`top-rpa-tools-2026.md`](./top-rpa-tools-2026.md))
```

---

## Deep dives

### 1. Local Playwright ⭐ first

Use for: UDS E2E, visual QA, a11y, generating PDFs of *your* authenticated app pages in a worker.

Skip BaaS until concurrency, isolation, or geo forces it.

### 2. Browserless ⭐ control + self-host

| Pros | Cons |
|------|------|
| Cloud *and* self-host story | Cloud units can get expensive |
| REST + CDP; PDF/scrape utilities | You still write automation code |
| DevOps-friendly | Not “AI brain” — just browsers |

**Pick when:** You want infrastructure ownership or already run Docker.

### 3. Browserbase ⭐ managed agents

| Pros | Cons |
|------|------|
| Session model, observability, agent DX | Managed cost; less self-host |
| Playwright/CDP compatible | Cold start can lag faster unikernel rivals |

**Pick when:** Agent product needs reliable remote browsers without ops team.

### 4. Kernel / Steel / Hyperbrowser

2026 alternatives competing on **startup speed**, stealth, or agent packaging. Shortlist if Browserbase pricing/latency fails private bench.

### 5. DIY Playwright fleet

K8s/Fly workers + queue (BullMQ) + browser pool. Highest eng cost, best long-term control for high volume.

---

## Browserless.io vs Browserbase (the common fork)

| | **Browserless** | **Browserbase** |
|--|-----------------|-----------------|
| **Self-host** | ⭐ Strong | Weak / no |
| **AI agent narrative** | Infra | ⭐ Product focus |
| **Session recording** | Available | ⭐ Core story |
| **Best default** | Control, Docker, mixed workloads | Managed agent fleets |

Vendor speed claims conflict (each publishes favorable benches) — **measure your workload**.

---

## Full-stack placement (UDS)

```text
Product UI (UDS) ──► APIs/webhooks ──► workers
                              │
                              ├─ local Playwright (CI / own pages)
                              └─ Browserless / Browserbase (external web only)
```

| Job | Prefer |
|-----|--------|
| E2E our app | Local Playwright + axe |
| Agent browses third-party | Browserbase or Browserless |
| High-volume scrape | Self-host Browserless / DIY + legal review |
| RPA our own UI | **Reject** — first-party API |

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| Browserbase for every unit test | Local Playwright |
| Paying per session for PDF of own app | Worker + Playwright |
| Stealth scrapers without legal review | Official API / partnership |
| Selenium Grid by default in 2026 | Playwright |
| Botting *your* login UI for integrations | OAuth + webhooks |

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | CI: local Playwright; agents: Browserbase; volume later: Browserless Docker |
| **Domain** | Stack · DX |
| **Why** | Separate test vs agent fleet; avoid BaaS cost on unit path |
| **Rejected** | Browserbase for all CI; RPA on our app |
| **Debt risk** | Low–Med |
| **Source** | docs/research/top-browserless-platforms-2026.md |
```

---

## Related

| Doc | Role |
|-----|------|
| [`top-browser-automation-2026.md`](./top-browser-automation-2026.md) | Playwright/Puppeteer/Selenium **libraries** |
| [`top-testing-2026.md`](./top-testing-2026.md) | E2E strategy |
| [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) | Playwright MCP for agents |
| [`top-pdf-print-2026.md`](./top-pdf-print-2026.md) | PDF generation options |
| [`top-operating-systems-2026.md`](./top-operating-systems-2026.md) | Where workers run |

**Last research pass:** 2026-07-17
