# Top browser automation — 2026 research

**Purpose:** Choose **browser automation** tools with a clean split between **E2E testing**, **scraping / light bots**, and **product features**. UDS default: **Playwright ⭐ for verify UI**; do **not** drive product UX via bots.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Tests must assert UDS **loading / empty / error / focus** and a11y — not only “button clicked.” Production features belong in **APIs + first-party jobs**, not headless Chrome as the app server.  
**Last research pass:** **2026-07-17**

**Platform fleets (Browserless/Browserbase):** [`top-browserless-platforms-2026.md`](./top-browserless-platforms-2026.md)  
**Companions:**  
[`top-testing-2026.md`](./top-testing-2026.md) ⭐ · [`top-visual-qa-2026.md`](./top-visual-qa-2026.md) · [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) · [`top-pdf-print-2026.md`](./top-pdf-print-2026.md) · [`top-workflow-automation-2026.md`](./top-workflow-automation-2026.md) · [`top-rpa-tools-2026.md`](./top-rpa-tools-2026.md) · [`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md) · [`../backend/research/jobs-events-2026.md`](../backend/research/jobs-events-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`../backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md)

Sources: Playwright / Puppeteer / Selenium / Cypress docs; Browserbase / Browserless hosted browser; Stagehand / AI browser agents 2025–2026; testing research.

---

## Three jobs (do not conflate)

| Job | Question | ⭐ Default | Failure if mixed |
|-----|----------|-----------|------------------|
| **E2E testing** | Does the critical journey work in a real browser? | **Playwright** | Using prod scrapers as CI tests without isolation |
| **Scraping / light bots** | Extract or act on **third-party** pages when no API | Playwright/Puppeteer + queue; hosted browsers when scale | Scraping as product core without legal/ToS review |
| **Product features** | What users pay for | **Your API + UI** — not headless driving your own SPA | Headless Chrome as application server |

```text
Verify our UDS app in CI          → Playwright E2E ⭐ (+ axe)
PDF from HTML we own              → Playwright PDF (see top-pdf-print) or print CSS
Partner has API                   → use API ⭐ — not browser
Partner has no API + legal OK     → browser bot in worker + jobs UX
“Feature = bot clicks our UI”     → REJECT ⚠️ — implement server-side
Enterprise desktop RPA            → top-rpa-tools (still reject for greenfield core)
```

---

## Hard rules

| Rule | Why |
|------|-----|
| **Playwright ⭐ for E2E** | One E2E runner; dual Playwright+Cypress = CI tax |
| **Don’t drive product UX via bot** | Features are APIs + React; bots break on every redesign |
| **Pyramid: few E2E** | Many unit/component; E2E for critical paths only |
| **Test user-facing behavior** | roles/labels over brittle CSS; prefer `getByRole` |
| **Assert UDS states** | empty / error / loading / focus ring where product shows them |
| **A11y in E2E smoke** | axe-core + keyboard path on critical flows |
| **Isolate test data** | No prod writes from CI; staging + fixtures |
| **Scrapers are workers** | Queue + retries + rate limits + legal review — not request path |
| **Respect ToS / robots / law** | Scraping is not free of consequences |
| **Hosted browsers for scale** | Browserbase/Browserless when fleet ops hurt |
| **One automation story for agents** | MCP Playwright on **staging** — no prod write ([`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md)) |
| **Flakes are bugs** | Fix waits; don’t blanket `sleep(5000)` |

---

## Top 10 (July 2026)

| # | Name | Primary job | Superpower | UDS stance |
|---|------|-------------|------------|------------|
| **1** | **[Playwright](https://playwright.dev)** | E2E (+ light bots, PDF) | Multi-browser, auto-wait, trace viewer, TS-first | ⭐ **Default E2E + verify UI** |
| **2** | **[Puppeteer](https://pptr.dev)** | Chrome/Firefox automation | CDP control, scripting, PDF/screenshot | Strong Chrome-centric bots; E2E → prefer Playwright |
| **3** | **[Selenium](https://www.selenium.dev)** / WebDriver | Cross-stack E2E legacy | Polyglot, enterprise grid history | Maintain legacy; not greenfield default |
| **4** | **[Cypress](https://www.cypress.io)** | E2E (legacy path) | Time-travel DX, all-in-one | Maintain only — **not** greenfield default |
| **5** | **[Browserbase](https://www.browserbase.com)** | Hosted browsers | Scalable remote browsers for agents/bots | ⭐ When you need fleet without running Chrome |
| **6** | **[Browserless](https://www.browserless.io)** | Hosted Chrome/Playwright/Puppeteer | Drop-in remote browser API | ⭐ Self-host or SaaS browser infra |
| **7** | **[Stagehand](https://github.com/browserbase/stagehand)** / AI browser agents | LLM-driven page actions | Natural-language steps on real pages | Experiment / ops — **not** product core path |
| **8** | **Playwright component testing** | Component in real browser | True layout/browser APIs | When jsdom insufficient |
| **9** | **axe + Playwright** | A11y automation | CI violations on journeys | ⭐ Pair with every critical E2E |
| **10** | **Trace / video / screenshot artifacts** | Debug | Playwright trace viewer, CI artifacts | ⭐ Required for flake triage |

**Honorable:** WebdriverIO, TestCafe, Nightwatch, Chromatic/Percy (visual — see visual-qa), Playwright for MCP staging, Crawlee (scraping framework), Scrapy (HTTP-first scrape — prefer when HTML static), Kaizen/Checkly (synthetic monitoring — different SLO).

---

## Comparison matrix

| Tool | E2E fit | Bot/scrape fit | Multi-browser | TS DX | Parallel CI | Debt if misused |
|------|---------|----------------|---------------|-------|-------------|-----------------|
| **Playwright** | **Best ⭐** | **Strong** | Chromium/Firefox/WebKit | **Best** | Excellent | 100% coverage via E2E only |
| **Puppeteer** | Good | **Strong** | Chrome-first | Good | Good | Dual with Playwright |
| **Selenium** | Legacy good | Med | **Broad** | Med | Grid ops | Slow, flaky without discipline |
| **Cypress** | Good (in-domain) | Weak for multi-tab/origin historically | Improving | Good | Med | Greenfield + Playwright dual |
| **Browserbase** | Via PW/Puppeteer | **Fleet ⭐** | Via engine | API | Hosted | Cost without caching strategy |
| **Browserless** | Via PW/Puppeteer | **Fleet ⭐** | Via engine | API | Hosted/self-host | Treating as product app host |
| **Stagehand / AI agents** | Weak as test SSOT | Novel bots | Via browser | High-level | Varies | Non-deterministic prod features |
| **PW component** | Component | N/A | Real browser | Good | Med | Duplicating RTL tests |
| **axe+PW** | A11y gate | N/A | Via PW | N/A | Easy | Skipping manual keyboard |
| **Traces/artifacts** | Debug | Debug | N/A | N/A | CI storage | No retention policy / PII leaks |

---

## Deep dives

### 1. Playwright ⭐ default E2E

| | |
|--|--|
| **Use for** | Critical user journeys, multi-browser smoke, a11y hooks, HTML→PDF, light staging bots |
| **Pros** | Auto-wait, selectors by role, trace viewer, one config for CI |
| **Cons** | Slow vs unit; overuse inverts pyramid |
| **UDS** | Assert skeleton→content, empty, error+next action, focus visible |
| **Pair with** | Vitest + RTL + MSW + axe; Chromatic for kit visuals |
| **Not for** | Implementing checkout by clicking your own UI in production workers |

### 2. Puppeteer

| | |
|--|--|
| **Use for** | Chrome-specific scripting, existing Puppeteer codebases, some PDF pipelines |
| **Prefer Playwright when** | New E2E suite, WebKit/Firefox needed, better assertions/trace |

### 3. Selenium

| | |
|--|--|
| **Use for** | Legacy grids, polyglot enterprise standard already deployed |
| **Greenfield** | Playwright unless org mandate |

### 4. Cypress

| | |
|--|--|
| **Use for** | Existing suites investment |
| **Greenfield** | Don’t add beside Playwright |

### 5–6. Browserbase / Browserless ⭐ hosted browsers

| | |
|--|--|
| **Use for** | Scale scrapers/agents, isolate Chrome ops from app cluster |
| **Pair with** | Job queue (BullMQ/Inngest), rate limits, proxy policy, cost caps |
| **Don’t** | Run unbounded bots without backlog/DLQ |

### 7. Stagehand / AI browser agents

| | |
|--|--|
| **Use for** | Exploratory ops, fragile partner UIs with human supervision |
| **Don’t** | Non-deterministic path for billing/auth; unreviewed prod autonomy |
| **Relate** | Still not a substitute for APIs; see RPA reject spirit |

### 8–10. Component, a11y, artifacts

| Pick | When |
|------|------|
| **PW component testing** | Browser-only APIs, real layout bugs |
| **axe + Playwright** | Every critical journey in CI |
| **Traces on retry/fail** | Default CI artifact for E2E |

---

## Decision tree

```text
What are you automating?
  → Our product’s correctness in CI?
       → Playwright E2E ⭐ · few tests · axe smoke
  → Component behavior without full app?
       → RTL/Vitest first; PW component if browser-hard
  → Visual kit drift?
       → Storybook + Chromatic/Percy (visual-qa doc)
  → PDF of HTML we own?
       → Print CSS → Playwright PDF → react-pdf (pdf-print doc)
  → Third-party site, API exists?
       → API ⭐
  → Third-party site, no API, legal OK?
       → Playwright/Puppeteer in **worker** + hosted browser if scale
       → Prefer queue + idempotency + UDS job UI if user-visible
  → Desktop / enterprise RPA mandate?
       → top-rpa-tools ⚠️ — still not greenfield SaaS core
  → “Ship a feature that is a bot clicking our SPA”?
       → REJECT ⚠️ · implement server-side domain + UDS UI
  → Coding agent needs to click staging?
       → MCP Playwright on staging · no prod write
```

---

## Full-stack UDS stance

```text
Developers / CI
  → Playwright verifies UDS screens (states, a11y, journeys)

Production product
  → React + @uds/* UI
  → API authz + jobs/workflows
  → Optional: browser worker only for external pages without API

Never
  → Headless browser as the write path for our own domain
  → Dual E2E frameworks
  → Silent scraper failures for user-promised data
```

| Concern | Owner |
|---------|--------|
| **UI correctness** | Playwright + unit/component pyramid |
| **Domain correctness** | API tests + job handler tests |
| **External page fetch** | Worker + storage + Zod parse |
| **User-visible async** | UDS progress / error / empty |
| **Agent automation** | Staging only; secrets scoped |

---

## CI & ops notes

| Topic | Guidance |
|-------|----------|
| **CI** | GitHub Actions + Playwright browsers cache; shard E2E; fail on flake budget |
| **Env** | Ephemeral staging / preview; seed fixtures; never prod credentials in CI |
| **Artifacts** | Trace + screenshot on failure; PII retention policy |
| **Browsers** | Pin versions via Playwright; don’t rely on system Chrome drift |
| **Synthetics** | Optional Checkly-class monitors for prod **read-only** smoke — not full RPA |
| **Cost** | Hosted browser minutes = budget + concurrency caps |
| **Scrapers** | Backoff, robots/ToS, IP reputation, circuit breaker |

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| Cypress **and** Playwright in one app | **One** E2E runner (Playwright ⭐) |
| 200 E2E, zero unit tests | Pyramid rebalance |
| `waitForTimeout(10000)` everywhere | Auto-wait + web-first assertions |
| Selectors on hashed CSS modules | Role/label/`data-testid` stable contract |
| Production feature = Puppeteer against own UI | Domain API + job |
| Scraping in HTTP request thread | Async worker |
| AI agent with prod write for money | Human approval + first-party path |
| No axe on checkout/auth paths | axe + keyboard smoke |
| MCP Playwright with prod admin | Staging + read-mostly tools |
| Ignoring ToS for “growth scraping” | Legal review + partnerships |
| Dual visual tools + dual E2E | One E2E, one visual lane |

---

## Decision block examples

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | **Playwright** E2E + axe on critical paths; Vitest/RTL for pyramid base |
| **Domain** | DX · Stack · A11y |
| **Why** | UDS default; multi-browser; traces; one runner |
| **Rejected** | Cypress greenfield dual; Selenium for new suite |
| **Debt risk** | Low |
| **Source** | docs/research/top-browser-automation-2026.md · top-testing-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | **Playwright worker + Browserless** for partner HTML without API; results via job status UI |
| **Domain** | Stack · Backend |
| **Why** | Legal OK; no partner API; must not block HTTP; UDS progress/error |
| **Rejected** | Inline scrape in Next route; RPA suite for web-only; feature-as-bot on our SPA |
| **Debt risk** | Med (brittleness + vendor page change) |
| **Source** | docs/research/top-browser-automation-2026.md · jobs-events-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| **Playwright** for verify UI | Dual E2E frameworks |
| Assert UDS empty/error/loading | Screenshot-only “tests” without assertions |
| Queue scrapers + hosted browsers at scale | Headless as product core for own domain |
| Prefer APIs over bots | Scrape when OAuth API exists |
| Staging MCP browser tools | Prod write via agent browser |

---

## Related

| Doc | Role |
|-----|------|
| [`top-testing-2026.md`](./top-testing-2026.md) | Pyramid SSOT — Vitest + Playwright |
| [`top-visual-qa-2026.md`](./top-visual-qa-2026.md) | Chromatic/Percy |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | axe, AT |
| [`top-cicd-2026.md`](./top-cicd-2026.md) | CI wiring |
| [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) | Agent Playwright staging |
| [`top-pdf-print-2026.md`](./top-pdf-print-2026.md) | Playwright PDF |
| [`top-workflow-automation-2026.md`](./top-workflow-automation-2026.md) | Product jobs ≠ browser |
| [`top-rpa-tools-2026.md`](./top-rpa-tools-2026.md) | Desktop/enterprise RPA reject |
| [`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md) | API glue over scrape |
| [`../backend/research/jobs-events-2026.md`](../backend/research/jobs-events-2026.md) | Async workers |
| [`../guides/async-states-empty-error.md`](../guides/async-states-empty-error.md) | Job UI |

**Last research pass:** 2026-07-17 — Playwright ⭐ E2E; separate test vs scrape vs product; no bot-driven product UX.
