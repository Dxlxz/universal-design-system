# Top API documentation portals (2026 research)

**Purpose:** Pick **OpenAPI-driven reference UIs and developer portals** (Scalar, Redoc, Stoplight, Swagger UI, Mintlify API, etc.) — including **portal auth** — so public/partner APIs are usable without three conflicting doc sites or unstyled iframe kits as product brand.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Marketing/docs chrome may use the docs platform theme; **in-app API key management** stays `@uds/react` / `.uds-*`, semantic tokens, form card surfaces, status **icon + label + color**, empty/loading/error on key lists. Don’t import Swagger’s default topbar into the product shell as a second DS.  
**Default:** **OpenAPI 3.x as SSOT** → **Scalar** (or Redoc) for reference; **Mintlify** (or similar) when product docs + API live together; **try-it** only with safe auth model; portal auth via **API keys / OAuth** documented clearly.

Sources: Scalar vs Redoc vs Swagger UI 2025–2026 comparisons, Stoplight platform notes, Mintlify API pages, ReadMe/Stoplight portal auth patterns, OpenAPI 3.1 adoption, Bump.sh/Stoplight governance, WCAG for docs sites, tRPC-to-OpenAPI bridge caveats.

**Companions:** [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md) · [`top-api-2026.md`](./top-api-2026.md) · [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) · [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) · [`top-rate-limiting-abuse-2026.md`](./top-rate-limiting-abuse-2026.md) · [`top-package-publish-registry-2026.md`](./top-package-publish-registry-2026.md)

---

## Core problems (don’t mix them)

| Problem | Audience | Prefer |
|---------|----------|--------|
| **Reference accuracy** | Integrators | Generated from OpenAPI SSOT |
| **Guides / concepts** | Integrators | MDX product docs |
| **Try requests** | Integrators | Try-it with scoped keys |
| **Changelog** | Integrators | Versioned API + release notes |
| **Portal login** | Partners | Auth to see private specs / keys |
| **SDK install** | Integrators | Code samples per language |
| **Design-time governance** | Your team | Lint OpenAPI in CI |
| **Component Storybook** | UI eng | **Not** API portal — separate |

**Hard rule:** **OpenAPI (or equivalent schema) is the contract SSOT.** Hand-written endpoint pages that drift from code are hidden debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One public API doc home** | Split-brain Scalar + ReadMe + Notion |
| **Generate or CI-check examples** | Stale curl blocks trust |
| **Version strategy explicit** | `/v1` vs header versioning documented |
| **Auth schemes in spec** | Security schemes complete |
| **Try-it safety** | No prod god-keys in browser docs |
| **Rate limits published** | See rate-limit research |
| **Webhook docs first-class** | Event catalog + signatures |
| **In-app keys ≠ docs theme** | UDS for dashboard key mgmt |
| **No dual API kits** | One SDK style guide |
| **A11y on docs** | Keyboard, contrast — vendor dependent |
| **Private vs public specs** | Authz on portal routes |
| **Deprecation visible** | Sunset headers + doc banners |

---

## Top API reference & portal tools (2026)

| # | Tool | Type | Best for | Stance |
|---|------|------|----------|--------|
| **1** | **[Scalar](https://scalar.com)** | OpenAPI reference UI | Modern try-it, beautiful default | ⭐ **Default reference UI** |
| **2** | **[Redoc](https://github.com/Redocly/redoc)** (+ Redocly) | OpenAPI reference | Clean three-panel reference | ⭐ **Strong default / enterprise Redocly** |
| **3** | **[Swagger UI](https://swagger.io/tools/swagger-ui/)** | OpenAPI reference | Ubiquitous, quick embed | OK legacy; prefer Scalar/Redoc greenfield |
| **4** | **[Mintlify](https://mintlify.com)** | Product docs + API | Unified guides + OpenAPI | ⭐ **Default docs+API site** |
| **5** | **[Stoplight](https://stoplight.io)** | Design + portal | Governance, design-first | ⭐ Teams needing platform |
| **6** | **[ReadMe](https://readme.com)** | Developer hub | Guides, API ref, logs/metrics | Strong customer-facing hub |
| **7** | **[Bump.sh](https://bump.sh)** | API doc hosting + diff | Change detection, deploy docs | ⭐ Changelog discipline |
| **8** | **[RapiDoc](https://rapidocweb.com)** | Web component ref | Embeddable customizable | Niche embed |
| **9** | **Spotlight / Fern / Speakeasy portals** | SDK-first platforms | Generated SDKs + docs | When SDK gen is core |
| **10** | **DIY** (Starlight/Docusaurus + OpenAPI plugin) | Static | Full control in monorepo | ⭐ If docs-as-code hard requirement |

**Honorable:** Postman public workspaces (not long-term SSOT), Insomnia, Stainless/Fern SDK docs, Apidog, SwaggerHub, GitBook API, Docusaurus OpenAPI plugins, tRPC panel (internal only — not public multi-lang).

---

## Comparison matrix — reference UIs

| Tool | Look/DX | Try-it | OpenAPI 3.1 | Customize | Bundle/embed | Debt if misused |
|------|---------|--------|-------------|-----------|--------------|-----------------|
| **Scalar ⭐** | Excellent modern | Strong | Strong | Good | Easy | Treating as design governance only |
| **Redoc ⭐** | Excellent readable | Via Redocly / extras | Strong | Themes | Easy | Ignoring lint platform |
| **Swagger UI** | Dated default | Classic | Good | CSS fight | Ubiquitous | Shipping default blue as brand |
| **RapiDoc** | Compact | Yes | Good | High | Web component | Niche support |
| **Mintlify API pages ⭐** | Polished | Yes | Good | Site-themed | Hosted | Dual Mintlify + other ref without need |
| **ReadMe** | Hub polish | Yes | Good | Good | Hosted | Cost; content silos |
| **Stoplight** | Platform | Yes | Strong | Platform | Hosted | Overkill solo |

---

## Comparison matrix — portal jobs

| Job | Scalar/Redoc alone | Mintlify/ReadMe hub | Stoplight | DIY static |
|-----|--------------------|---------------------|----------|------------|
| **Reference** | ⭐ | ⭐ | ⭐ | Plugin |
| **Guides** | Weak | ⭐ | Med | ⭐ MD |
| **API changelog** | Manual | Good | Good | ⭐ git |
| **API key login** | Limited | ⭐ | ⭐ | DIY |
| **SDK pages** | Manual | Good | Varies | Manual |
| **Design lint** | External | External | ⭐ | spectral CI |
| **Cost/ops** | Low | Med | Med–High | Eng time |

```text
Need pretty reference only?
  → Scalar or Redoc ⭐

Need product docs + API + search?
  → Mintlify ⭐ (or ReadMe / Starlight+OpenAPI)

Need org-wide API design governance?
  → Stoplight or Redocly + Spectral CI ⭐
```

---

## OpenAPI workflow ⭐

| Step | Practice |
|------|----------|
| **Source** | Hand-written YAML **or** generated from code (Nest/tSOA/Zod→OpenAPI/oRPC) |
| **Lint** | Spectral (or Redocly CLI) in CI |
| **Break detection** | oasdiff / Bump.sh / Optic |
| **Publish** | Build portal on main; version artifacts |
| **Examples** | Realistic; include error shapes |
| **Webhooks** | `webhooks` in OAS or companion AsyncAPI |

**tRPC internal default** ([`top-api-2026.md`](./top-api-2026.md)): for **public multi-language** APIs, prefer REST+OpenAPI (or bridge). Don’t publish tRPC as the only partner contract.

---

## Portal authentication & try-it safety

| Mode | Use | Notes |
|------|-----|-------|
| **Public docs, public API** | No portal login | Still need user API keys for try-it |
| **Public docs, keyed API** | Try-it prompts for key | Never hardcode secrets in repo |
| **Partner portal login** | SSO / magic link to see private OAS | RBAC which specs visible |
| **User dashboard keys** | Create/revoke in **product** (UDS) | Docs explain; app is SSOT for secrets |
| **OAuth2 try-it** | Authorization code with demo app | Redirect allowlist; PKCE |
| **Session cookie try-it** | Same-site only | CSRF care; prefer tokens for public APIs |

| Risk | Mitigation |
|------|------------|
| **Leaked doc API key** | Scoped, rotatable, rate-limited demo keys |
| **SSRF via try-it** | Server-side proxy allowlist or client-only to public API |
| **Prod data mutation** | Read-only demo tenant; separate sandbox base URL ⭐ |
| **Credential in screenshots** | Redact; use fake keys in guides |

**In-app API keys UI:** list + create + revoke + last-used; loading/empty/error; status chips — not Swagger chrome.

---

## Pattern index (ranked defaults)

| # | Pattern | When | Stance |
|---|---------|------|--------|
| **1** | **OpenAPI SSOT + CI lint** | Any public API | ⭐ |
| **2** | **Scalar or Redoc reference** | Reference site | ⭐ |
| **3** | **Mintlify-class unified docs** | Guides + API | ⭐ |
| **4** | **Sandbox base URL** | Try-it / onboarding | ⭐ |
| **5** | **Versioned docs** | Breaking changes | ⭐ |
| **6** | **Webhook event catalog** | Integrations | ⭐ |
| **7** | **Spectral in CI** | Governance light | ⭐ |
| **8** | **Partner-auth portal** | Private APIs | When needed |
| **9** | **SDK generation pipeline** | Many languages | When scale demands |
| **10** | **Postman collection export** | Secondary DX | Generate from OAS — don’t dual-SSOT |

---

## Content architecture

| Section | Contents |
|---------|----------|
| **Quickstart** | 5-minute first successful call |
| **Auth** | Schemes, headers, key creation link |
| **Concepts** | Idempotency, pagination, errors, rate limits |
| **Reference** | Generated OAS UI |
| **Webhooks** | Events, signatures, retries |
| **Changelog** | Breaking vs additive |
| **SDKs** | Install + links |
| **Support** | Status page + contact |

**Error model:** Document standard error envelope; align with API implementation.

**Rate limits:** Publish numerical limits and 429 headers — [`top-rate-limiting-abuse-2026.md`](./top-rate-limiting-abuse-2026.md).

---

## Mapping to UDS / product UI

| Surface | Approach |
|---------|----------|
| **Public docs site** | Mintlify/Scalar theme OK |
| **API keys in dashboard** | `@uds/react` tables/forms ⭐ |
| **Webhook endpoint config** | UDS forms + test ping |
| **Copy secret once** | Warning status + reveal pattern |
| **Empty keys** | One CTA “Create API key” |
| **Revoked key** | neutral/danger chip icon+label |

**Rule:** Docs platforms don’t override `AGENTS.md` / design tokens for the **main product**.

---

## Decision tree

```text
Public or partner API?
  → Yes: OpenAPI SSOT + lint CI ⭐

Docs shape:
  → Reference only → Scalar or Redoc ⭐
  → Guides + reference → Mintlify (or ReadMe/Starlight) ⭐
  → Design-first org governance → Stoplight / Redocly platform

Try-it?
  → Sandbox URL + user-supplied keys ⭐
  → Never commit live secrets

Internal TS-only API?
  → tRPC OK; optional internal OpenAPI bridge
  → Don’t force Scalar on pure internal RPC

Swagger UI default skin in product shell?
  → Reject — link out or re-skin carefully
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | OpenAPI 3.x SSOT + Spectral CI; Scalar reference (or Mintlify unified); sandbox try-it; UDS for in-app API keys |
| **Domain** | DX / docs |
| **Why** | Accurate contract, modern DX, no dual hubs |
| **Rejected** | Hand-maintained endpoint wiki; Swagger default as brand; prod keys in docs |
| **Debt risk** | Low–Med (spec drift if CI skipped) |
| **Source** | docs/research/top-api-docs-portals-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Notion API docs only | Drift + no machine client |
| Dual ReadMe + Mintlify + Scalar | Split brain |
| Try-it with shared prod admin key | Security incident |
| Undocumented webhooks | Integration failure |
| No versioning story | Surprise breaks |
| tRPC as sole external partner API | Multi-lang clients suffer |
| Color-only “deprecated” | A11y |
| Empty reference with 200 empty paths | Trust kill |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| OpenAPI + CI lint/break detect | Wiki SSOT |
| One customer-facing doc home | Three half-updated portals |
| Sandbox for try-it | Prod god mode in browser |
| Document auth, errors, limits | Happy-path only |
| UDS for key management UI | Embed raw Swagger as app settings |
| Webhook signature docs | “We’ll email you events” only |
| Deprecation banners | Silent field removal |

---

## Accessibility checklist

| Concern | Practice |
|---------|----------|
| **Reference UI** | Test keyboard for try-it; vendor a11y varies |
| **Docs site** | Headings, skip link, contrast |
| **Code samples** | Copy button labeled; not color-only language tabs |
| **Auth forms** | In-app keys: proper labels/errors |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md) | Storybook vs product docs split |
| [`top-api-2026.md`](./top-api-2026.md) | tRPC vs REST/OpenAPI |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | Event delivery docs |
| [`top-rate-limiting-abuse-2026.md`](./top-rate-limiting-abuse-2026.md) | Limits in docs + 429 |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | OAuth/API key issuance |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Secret scanning docs repo |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Key list states |

---

## References

- OpenAPI Specification 3.x / 3.1  
- Scalar, Redoc/Redocly, Swagger UI documentation  
- Mintlify, ReadMe, Stoplight product docs  
- Spectral OpenAPI linting  
- oasdiff / Bump.sh breaking-change detection  
- OWASP tips for API documentation & key handling  
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  

**Last research pass:** 2026-07-17
