# Top RPA tools — 2026 research

**Purpose:** Catalog **Robotic Process Automation** tools and state UDS Full-Stack policy: **⚠️ REJECT RPA for greenfield SaaS product core**. Prefer APIs, webhooks, and first-party jobs. Document when enterprises force UI bots and how to contain the damage.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** RPA that drives *your* product UI as a “feature” is anti-pattern. Product UX is for humans + assistive tech; integrations are **APIs**.  
**Last research pass:** **2026-07-17**

**Companions:**  
[`top-workflow-automation-2026.md`](./top-workflow-automation-2026.md) · [`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md) · [`top-browser-automation-2026.md`](./top-browser-automation-2026.md) · [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) · [`top-api-2026.md`](./top-api-2026.md) · [`../backend/research/jobs-events-2026.md`](../backend/research/jobs-events-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-testing-2026.md`](./top-testing-2026.md) · [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) · [`../backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md)

Sources: UiPath / Automation Anywhere / Power Automate Desktop / Robocorp / Robot Framework / TagUI product docs and enterprise RPA 2025–2026 analyses; industry failure modes (selector rot, credential sprawl).

---

## UDS stance (read this first)

| Verdict | Scope |
|---------|--------|
| **⚠️ REJECT** | RPA as architecture for **greenfield SaaS product core** (billing, auth, multi-tenant domain, customer-facing automation of *your* app) |
| **⚠️ REJECT** | “We’ll integrate by clicking their website” when an API exists |
| **Conditional** | Legacy **desktop** apps, mainframe terminals, vendor with **no API**, or **enterprise customer mandate** with contractual RPA |
| **Prefer always** | Official APIs · signed webhooks · first-party workflows ([`top-workflow-automation-2026.md`](./top-workflow-automation-2026.md)) · API-based iPaaS connectors ([`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md)) |

```text
Greenfield product feature?
  → API + jobs/workflows ⭐  — not UiPath

Need to talk to another system?
  → Public/partner API or webhooks ⭐
  → No API, desktop only, contract forces bots?
       → RPA contained in integration adapter (see “When forced”)
```

**Why reject for product core:** brittle selectors, silent break on CSS change, credential storage on bot VMs, untestable races, a11y-hostile click paths, dual “automation users,” no honest idempotency, audit nightmares, and **hidden debt** that surfaces on every redesign.

---

## Hard rules

| Rule | Why |
|------|-----|
| **No RPA in greenfield SaaS core** | Product must be API-integrable and redesign-safe |
| **API-first integrations** | RPA is last resort after API/export/webhook options exhausted |
| **Contain RPA behind an adapter** | One module owns bots; domain never imports UiPath SDK everywhere |
| **Dedicated bot identities** | Not shared human passwords; least privilege; rotation |
| **No bot accounts that bypass authz** | Server truth still applies; don’t invent “superuser clicker” |
| **Detect UI change / fail loud** | Silent wrong-click is worse than hard fail |
| **Human-in-the-loop for money/PII** | High-risk steps need review queues |
| **Don’t confuse with E2E tests** | Playwright for **verify**; RPA for **legacy ops** — different SLO |
| **Don’t confuse with iPaaS** | Prefer API connectors in n8n/Zapier over desktop RPA |
| **Document break-glass owner** | Who fixes the bot at 2am when vendor ships a new UI |
| **Secrets not in bot scripts** | Vault / orchestrator secret store |
| **Escalation** | Customer mandate for RPA → human decision per [`docs/team/agent-vs-human.md`](../team/agent-vs-human.md) |

---

## Top 10 (July 2026) — inventory, not endorsement for product core

| # | Name | Class | Superpower | UDS stance |
|---|------|-------|------------|------------|
| **1** | **[UiPath](https://www.uipath.com)** | Enterprise RPA suite | Largest enterprise footprint, Orchestrator, attended/unattended | ⚠️ Enterprise mandate / legacy — **not** SaaS core default |
| **2** | **[Microsoft Power Automate Desktop](https://powerautomate.microsoft.com)** | Desktop RPA + cloud flows | M365 gravity, cheap entry for Windows estates | ⚠️ Internal Microsoft shops; avoid product core |
| **3** | **[Automation Anywhere](https://www.automationanywhere.com)** | Enterprise RPA | Cloud-first enterprise bots | ⚠️ Same class as UiPath — mandate only |
| **4** | **[Robocorp](https://robocorp.com)** / Sema4.ai lineage | Python RPA + Control Room | Code-centric bots, developer ergonomics | Better than pure click-record **if** forced to bot |
| **5** | **[Robot Framework](https://robotframework.org)** | Open keyword-driven | Test + RPA libraries, extensible | ⭐ **Test** use OK; prod RPA only if no API |
| **6** | **[TagUI](https://github.com/aisingapore/TagUI)** (Open RPA line) | Open RPA / CI-friendly | Simple scripts, low cost | Niche / lightweight last resort |
| **7** | **Blue Prism** (SS&C) | Enterprise RPA | Regulated enterprise installed base | Mandate / legacy only |
| **8** | **[Playwright](https://playwright.dev) / Puppeteer as “light bot”** | Browser automation | Reliable auto-wait, code-owned | ⭐ **Tests**; product bots only with extreme caution — see browser-automation doc |
| **9** | **SAP / Oracle / mainframe terminal tools** | Domain-specific | Green-screen / thick client bridges | When ERP has no sane API |
| **10** | **Attended RPA / copilot clickers** | Human-assisted | User watches bot fill forms | Ops productivity — still not your SaaS core path |

**Honorable:** OpenRPA, Automagica (legacy), Selenium IDE macros (reject for prod), commercial “AI RPA” overlays (same brittleness, more hype).

---

## Comparison matrix

| Tool | Enterprise governance | Code-first | Desktop | Browser | Self-host / control | Fit for UDS product core |
|------|----------------------|------------|---------|---------|---------------------|---------------------------|
| **UiPath** | **Strong** | Mixed | **Yes** | Yes | Orchestrator model | **No** ⚠️ |
| **PAD** | M365-tied | Low | **Yes** | Yes | Microsoft cloud | **No** ⚠️ |
| **Automation Anywhere** | **Strong** | Mixed | Yes | Yes | Cloud-centric | **No** ⚠️ |
| **Robocorp / Python RPA** | Med | **Strong** | Via libs | Yes | Good | Still last resort |
| **Robot Framework** | DIY | Strong | Via libs | Yes | **Yes** | Test ⭐ / RPA conditional |
| **TagUI** | DIY | Scripts | Limited | Yes | **Yes** | Niche last resort |
| **Blue Prism** | **Strong** | Low–Med | Yes | Yes | Enterprise | Mandate only |
| **Playwright “bot”** | DIY | **Strong** | No | **Yes** | **Yes** | Tests ⭐; prod ⚠️ |
| **Terminal/ERP bridges** | Varies | Varies | **Yes** | N/A | Varies | Integration adapter only |

---

## When forced (containment playbook)

Use only if **at least one** is true:

1. Vendor/system has **no API**, no bulk export, no webhook.  
2. **Desktop** or mainframe client is the only interface.  
3. **Enterprise customer contract** mandates their RPA stack (they run bots against *you* or shared process).  
4. Short-lived **migration** while API is built (time-boxed).

### Containment architecture ⭐

```text
Domain service (authz, tenancy, audit)
  → Integration adapter interface (Port)
       → Preferred: API connector
       → Fallback: RPA worker (anti-corruption layer)
            → bot credentials from vault
            → structured result JSON back to domain
  → Never: domain controllers calling UiPath activities inline
```

| Practice | Detail |
|----------|--------|
| **Anti-corruption layer** | Map bot outputs through Zod; don’t leak UI strings into domain |
| **Idempotency** | Business key before click path; bots retry dangerously |
| **Observability** | Screenshot/video on failure **with PII policy**; metrics on success rate |
| **SLO** | Expect **worse** reliability than API; budget manual ops |
| **Kill switch** | Feature flag to disable bot path; queue backlog alert |
| **UI contract** | If *they* bot *you*, publish stable `data-testid` / API instead — don’t freeze bad UX for bots |
| **Sunset plan** | Ticket + date to replace with API |

---

## Security & compliance notes

| Topic | Risk | Mitigation |
|-------|------|------------|
| **Credentials on bot VMs** | Theft, shared passwords | Vault, bot identities, MFA where possible, no shared human logins |
| **Attended bots on user desktops** | Endpoint malware / shoulder-surf | Conditional access, screen policies |
| **Over-privileged bot users** | Lateral movement | Least privilege, separate roles, no global admin |
| **PII in recordings** | GDPR/CCPA exposure | Retention limits, redaction, DPA with RPA vendor |
| **Unapproved RPA (“shadow bots”)** | Unaudited data exfil | Inventory, CASB/DLP, approve-list tools |
| **Audit trail** | “Who changed the ERP?” | Log bot id + correlation id into *your* audit log |
| **Change management** | UI patch breaks bot → wrong money movement | Fail closed; human approval for high-value |
| **SOC2 / ISO** | Auditors dislike brittle money paths | Keep RPA **out** of CDE/billing when possible |
| **Customer bots against your SaaS** | ToS, rate limits, fragile selectors | Offer API; rate-limit; don’t support RPA as official integration |
| **Secrets in .xaml / scripts** | Repo leaks | Secret store only |

---

## RPA vs iPaaS vs browser automation vs product workflows

| Approach | Mechanism | UDS default |
|----------|-----------|-------------|
| **Product workflows** | Inngest / BullMQ / Temporal | ⭐ Core domain |
| **iPaaS** | API connectors (Zapier/n8n) | ⭐ Edge glue |
| **Browser automation** | Playwright for tests / careful scrapers | ⭐ E2E tests; scrapers separate |
| **RPA** | UI click on desktop/web as system interface | ⚠️ Reject greenfield core |

```text
Have API?           → use it
Have webhooks?      → use them
Have CSV export?    → batch job beats RPA often
Only UI / desktop?  → RPA adapter, time-boxed
Building our SaaS?  → never depend on RPA for our own features
```

---

## Decision tree

```text
Is this greenfield product core (our SaaS domain)?
  → YES → REJECT RPA ⚠️ · build API + jobs
  → NO ↓

Is there an official API, export, or webhook?
  → YES → use that ⭐ (iPaaS OK for glue)
  → NO ↓

Desktop / mainframe / contractual RPA mandate?
  → YES → RPA behind adapter · vault creds · sunset plan
       → Enterprise suite if org standard (UiPath / AA / PAD)
       → Code-first (Robocorp / Robot Framework) if eng-owned
  → “AI will click better”?
       → Still REJECT as core architecture — same brittleness class
```

---

## Anti-patterns

| Smell | Prefer |
|-------|--------|
| UiPath as microservice replacement | Real services + APIs |
| Bot logs in as a real customer user | Dedicated integration identity + API |
| Product feature “works via browser macro” | First-party workflow |
| Freezing CSS classes for customer bots | Versioned public API |
| RPA for load testing / E2E CI | Playwright/Vitest pyramid |
| Recording prod credentials into robot | Vault + short-lived tokens |
| No owner for broken selectors | Named on-call + kill switch |
| Power Automate Desktop writing ledger rows | Server-side domain + audit |
| Scraping competitor as business model without legal review | Legal + ToS + prefer partnerships |

---

## Decision block examples

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | **REJECT RPA** for product core; **Inngest + REST** for domain automation |
| **Domain** | Stack · Backend · Security |
| **Why** | Greenfield SaaS; APIs redesign-safe; no selector debt |
| **Rejected** | UiPath/PAD as integration strategy; browser macros as features |
| **Debt risk** | Low |
| **Source** | docs/research/top-rpa-tools-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | **UiPath unattended** only for legacy desktop ERP export → landing zone; adapter + Zod |
| **Domain** | Stack · Backend |
| **Why** | No API; migration window 90 days; kill switch + vault bot identity |
| **Rejected** | Spreading UiPath into billing service; human shared passwords |
| **Debt risk** | **High** (accepted, time-boxed) |
| **Source** | docs/research/top-rpa-tools-2026.md · jobs-events-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|--------|
| Ship **APIs + webhooks** so nobody needs to bot you | Advertise RPA as the official integration |
| Reject RPA for greenfield core | Build the company on click-paths |
| Contain forced bots in an **adapter** | Call orchestrators from every feature |
| Fail loud + human review for money | Silent wrong-click “success” |
| Prefer Playwright for **tests** | Use test suite as production RPA without ops design |

---

## Related

| Doc | Role |
|-----|------|
| [`top-workflow-automation-2026.md`](./top-workflow-automation-2026.md) | First-party durable workflows ⭐ |
| [`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md) | API-based edge glue |
| [`top-browser-automation-2026.md`](./top-browser-automation-2026.md) | Playwright vs scraping vs product |
| [`top-api-2026.md`](./top-api-2026.md) | Integration contracts |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | Reliable event delivery |
| [`../backend/research/jobs-events-2026.md`](../backend/research/jobs-events-2026.md) | Idempotent jobs |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) | Creds & posture |
| [`top-testing-2026.md`](./top-testing-2026.md) | E2E ≠ RPA |
| [`../team/agent-vs-human.md`](../team/agent-vs-human.md) | Escalate customer RPA mandates |

**Last research pass:** 2026-07-17 — RPA reject-by-default for greenfield SaaS; containment when forced.
