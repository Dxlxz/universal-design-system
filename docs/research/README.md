# Research index

Evidence and **top-10 decision guides** for UDS.  
**Canon for implementers:** `docs/design/*` + `agents/decisions/*` win on conflict.  
**Motto:** *Simple. Optimal. No hidden debt.*

---

## Foundations (rules, not ranked lists)

| Doc | Purpose |
|-----|---------|
| [`top-documentation-styles-2026.md`](./top-documentation-styles-2026.md) | **★ Critical** — AGENTS.md, llms.txt, Diátaxis; AI + human readable docs |
| [`top-agent-skills-hooks-loops-2026.md`](./top-agent-skills-hooks-loops-2026.md) | **★ Critical** — SKILL.md, hooks, goals, verify loops, recursive learning |
| [`full-stack-design-system-2026.md`](./full-stack-design-system-2026.md) | **Full-Stack UDS definition** — layers, ownership, upgrade path |
| [`ai-slop-anti-patterns-2026.md`](./ai-slop-anti-patterns-2026.md) | **AI slop 2026** — visual/layout/copy/full-stack tells + countermeasures |
| [`top-consistency-phases-modules-2026.md`](./top-consistency-phases-modules-2026.md) | **★ Critical** — consistency mechanisms · greenfield/brownfield phases · modules · git submodule vs npm/workspace |
| [`top-naming-standardization-versioning-docs-2026.md`](./top-naming-standardization-versioning-docs-2026.md) | **★ Critical** — naming · file names · standardize vs normalize · SemVer · top documentation map |
| [`top-frontend-laws-rules-books-2026.md`](./top-frontend-laws-rules-books-2026.md) | **★ Critical** — HCI laws · Nielsen · WCAG · ADA/EAA · books/PDFs |
| [`../design/consistency.md`](../design/consistency.md) | **Pressed** — consistency principle (pairs with reusability) |
| [`../design/reusability.md`](../design/reusability.md) | **Pressed** — reusability principle |
| [`design-system-rules.md`](./design-system-rules.md) | R0–R11 industry-distilled rules |
| [`references.md`](./references.md) | External standards & links |
| [`agent-stack-pick-playbook.md`](./agent-stack-pick-playbook.md) | Agent flow: matrix → cheatsheet → Decision |
| [`../INDEX.md`](../INDEX.md) | **Master index** of the whole UDS folder |
| [`../STRUCTURE.md`](../STRUCTURE.md) | Directory map (one folder, everything inside) |
| [`../start/README.md`](../start/README.md) | INSTALL · GREENFIELD · BROWNFIELD |
| [`research-freshness-cadence.md`](./research-freshness-cadence.md) | Re-verify version matrix / peers |
| [`decision-research-link-audit.md`](./decision-research-link-audit.md) | Decision tables ↔ research links |
| [`../design/principles.md`](../design/principles.md) | Design principles |
| [`../design/token-rules.md`](../design/token-rules.md) | Token layers |
| [`../design/token-change-impact.md`](../design/token-change-impact.md) | Token rename/value rollout |
| [`../design/component-rules.md`](../design/component-rules.md) | Component states/docs |
| [`../design/component-do-dont-template.md`](../design/component-do-dont-template.md) | Per-component Do/Don't template |
| [`../design/anti-slop-gallery.md`](../design/anti-slop-gallery.md) | Bad vs good — visual **and** full-stack slop |
| [`../design/wcag-checklist.md`](../design/wcag-checklist.md) | WCAG 2.2 AA |
| [`../design/nielsen-heuristics.md`](../design/nielsen-heuristics.md) | Heuristics → UDS |
| [`../guides/README.md`](../guides/README.md) | **FE how-to guides** — start here for UI recipes |
| [`../guides/tips-and-tricks.md`](../guides/tips-and-tricks.md) | FE power-user tips |
| [`../backend/README.md`](../backend/README.md) | **Backend layer of Full-Stack UDS** |
| [`../team/README.md`](../team/README.md) | **Team multi-POV** — roles, RACI, review, agent vs human |
| [`../backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) | Backend one-screen defaults |
| [`../backend/version-matrix-2026.md`](../backend/version-matrix-2026.md) | Backend version pins |
| [`../guides/consume-smoke-tests.md`](../guides/consume-smoke-tests.md) | Blank app + `@uds/*` smoke |
| [`../guides/migrate-to-uds.md`](../guides/migrate-to-uds.md) | MUI/Chakra/Radix → UDS |
| [`../guides/troubleshooting.md`](../guides/troubleshooting.md) | Dual React, TW3, tokens, FOUC |
| [`../architecture/README.md`](../architecture/README.md) | **System architecture index** — product deploy shape, FE/BE boundaries |

---

## System architecture

Cross-cutting product architecture (not tool catalogs). Backend modular-monolith detail: [`../backend/research/architecture-patterns-2026.md`](../backend/research/architecture-patterns-2026.md). Index: [`../architecture/README.md`](../architecture/README.md).

| Doc | Topic |
|-----|--------|
| [`top-system-architectures-2026.md`](./top-system-architectures-2026.md) | Deploy shapes, modular monolith, BFF, when to split |
| [`top-frontend-architectures-2026.md`](./top-frontend-architectures-2026.md) | SPA / Next / islands / BFF / FSD / hexagonal FE |
| [`top-fullstack-reference-architectures-2026.md`](./top-fullstack-reference-architectures-2026.md) | Copy-paste reference stacks with full mermaid |

---

## Frontend stack, versions & compatibility

| Doc | Topic |
|-----|--------|
| [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) | **SSOT** — target majors, living pins, known breakages |
| [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) | **`@uds/*` peers**, hosts, CSS order, install fixes |
| [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) | Next, Vite SPA, TanStack Start, Astro, Nuxt… |
| [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) | Vite, Turbopack, Rspack, tsup, SWC, Oxc… |
| [`top-js-runtimes-2026.md`](./top-js-runtimes-2026.md) | Node LTS, Bun, Deno, edge workers |
| [`top-typescript-tooling-2026.md`](./top-typescript-tooling-2026.md) | TS 5.x strict, monorepo refs, transpile |
| [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md) | Baseline / Browserslist, OKLCH, polyfills |
| [`top-routing-2026.md`](./top-routing-2026.md) | App Router, React Router, TanStack Router |
| [`top-forms-validation-2026.md`](./top-forms-validation-2026.md) | RHF, TanStack Form, Zod / Valibot / ArkType |
| [`top-state-management-2026.md`](./top-state-management-2026.md) | URL → local → Zustand; Query for server |
| [`top-data-tables-virtual-2026.md`](./top-data-tables-virtual-2026.md) | TanStack Table/Virtual, AG Grid |
| [`top-rich-text-editors-2026.md`](./top-rich-text-editors-2026.md) | TipTap, Lexical, BlockNote, ProseMirror |
| [`top-dnd-file-upload-2026.md`](./top-dnd-file-upload-2026.md) | dnd-kit, Uppy, dropzone, presigned uploads |
| [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md) | cmdk, Radix overlays, Sonner |
| [`top-lint-format-2026.md`](./top-lint-format-2026.md) | ESLint flat, Biome, oxlint, Prettier |
| [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) | Web Vitals, React Compiler, budgets |

---

## Specialized / opt-in frontend (use only when justified)

| Doc | Topic |
|-----|--------|
| [`top-graphql-clients-2026.md`](./top-graphql-clients-2026.md) | urql, Apollo, gql.tada — **REST/tRPC default** |
| [`top-web-components-2026.md`](./top-web-components-2026.md) | Lit / CE — multi-host widgets; React facade default |
| [`top-micro-frontends-2026.md`](./top-micro-frontends-2026.md) | **Reject by default** — monorepo / packages first |
| [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) | Workbox, SW, Serwist — **no PWA unless offline needed** |
| [`top-3d-canvas-2026.md`](./top-3d-canvas-2026.md) | Three.js / R3F — **avoid in typical SaaS** |
| [`top-pdf-print-2026.md`](./top-pdf-print-2026.md) | Print CSS, Playwright PDF, react-pdf |
| [`top-component-codegen-2026.md`](./top-component-codegen-2026.md) | `@uds/cli`, Plop, Orval — avoid generator sprawl |

---

## Design system patterns & governance

| Doc | Topic |
|-----|--------|
| [`top-layout-responsive-2026.md`](./top-layout-responsive-2026.md) | Breakpoints, density, app shell, container queries |
| [`top-theming-multi-brand-2026.md`](./top-theming-multi-brand-2026.md) | Light/dark, brand packs, semantic tokens |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | Skeleton, empty, error, offline patterns |
| [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md) | Semver, deprecation, ADR, contribution |
| [`top-package-publish-registry-2026.md`](./top-package-publish-registry-2026.md) | npm / GitHub Packages, Changesets, OIDC |

---

## Product UX patterns

| Doc | Topic |
|-----|--------|
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | RBAC UI, gated nav, server-side truth |
| [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) | Toast vs center vs email/push |
| [`top-onboarding-tours-2026.md`](./top-onboarding-tours-2026.md) | Empty-first, checklists, tours last resort |
| [`top-cookie-consent-privacy-2026.md`](./top-cookie-consent-privacy-2026.md) | GDPR/CCPA, CMP, non-dark-pattern banners |
| [`top-analytics-telemetry-2026.md`](./top-analytics-telemetry-2026.md) | PostHog, Plausible, GA4, privacy defaults |
| [`top-billing-subscription-ux-2026.md`](./top-billing-subscription-ux-2026.md) | Plans, seats, trials, dunning, invoices |
| [`top-multi-tenancy-2026.md`](./top-multi-tenancy-2026.md) | Org switcher, tenant chrome, isolation |
| [`top-audit-logs-2026.md`](./top-audit-logs-2026.md) | Actor/action logs, filters, export |
| [`top-status-incidents-2026.md`](./top-status-incidents-2026.md) | Status pages, in-app incident banners |
| [`top-search-ui-2026.md`](./top-search-ui-2026.md) | CmdK results, facets, no-results UX |
| [`top-calendar-scheduling-ui-2026.md`](./top-calendar-scheduling-ui-2026.md) | Calendars, booking, timezones |
| [`top-chat-messaging-ui-2026.md`](./top-chat-messaging-ui-2026.md) | Threads, inbox, presence, composer |
| [`top-data-import-export-2026.md`](./top-data-import-export-2026.md) | CSV/JSON wizards, mapping, bulk |
| [`top-background-job-ux-2026.md`](./top-background-job-ux-2026.md) | Processing, poll/push, cancel, failure |
| [`top-support-help-center-2026.md`](./top-support-help-center-2026.md) | Chat widgets, docs, feedback chrome |
| [`top-illustration-empty-art-2026.md`](./top-illustration-empty-art-2026.md) | Empty-state art system (not icons) |
| [`top-keyboard-shortcuts-2026.md`](./top-keyboard-shortcuts-2026.md) | Hotkeys, conflicts, cheat sheet UI |
| [`top-changelog-release-notes-2026.md`](./top-changelog-release-notes-2026.md) | Keep a Changelog, in-app What's New |

---

## Frontend & design system

| Doc | Topic |
|-----|--------|
| [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) | UI kits (Radix, shadcn, MUI…) |
| [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) | Query, RHF, Zustand, Motion… |
| [`top-css-libraries-2026.md`](./top-css-libraries-2026.md) | Tailwind, vars, UnoCSS, Panda… |
| [`top-icon-libraries-2026.md`](./top-icon-libraries-2026.md) | Lucide, Phosphor, Heroicons… |
| [`top-fonts-2026.md`](./top-fonts-2026.md) | Geist, Plex, Inter, system… |
| [`top-animation-2026.md`](./top-animation-2026.md) | Motion, GSAP, Lottie, Rive… |
| [`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md) | Recharts, ECharts, visx… |
| [`top-dashboard-chart-patterns-2026.md`](./top-dashboard-chart-patterns-2026.md) | Line/bar/area/KPI patterns, density, chart trio |
| [`top-dataviz-a11y-2026.md`](./top-dataviz-a11y-2026.md) | Color not only signal, tables, SR summaries |
| [`top-kpi-metric-ui-2026.md`](./top-kpi-metric-ui-2026.md) | Metric cards, sparklines, deltas (no dual kit) |
| [`top-color-tools-2026.md`](./top-color-tools-2026.md) | OKLCH, Leonardo, contrast… |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | axe, WAVE, screen readers… |
| [`top-design-ops-figma-2026.md`](./top-design-ops-figma-2026.md) | Figma, Tokens Studio, SD… |
| [`top-design-inspiration-2026.md`](./top-design-inspiration-2026.md) | Mobbin, Godly, Linear… |
| [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md) | Storybook, Docusaurus, Mintlify… |
| [`top-email-html-2026.md`](./top-email-html-2026.md) | React Email, MJML… |

---

## App platform

| Doc | Topic |
|-----|--------|
| [`top-api-2026.md`](./top-api-2026.md) | tRPC, REST, Hono + vendor APIs |
| [`top-backend-http-frameworks-2026.md`](./top-backend-http-frameworks-2026.md) | Hono, Fastify, Nest, Express, Elysia… |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | Better Auth, Clerk, Supabase… |
| [`top-i18n-libraries-2026.md`](./top-i18n-libraries-2026.md) | next-intl, i18next, Lingui… |
| [`top-localization-ops-2026.md`](./top-localization-ops-2026.md) | TMS, git JSON, ICU, pseudo-loc, RTL ops |
| [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) | Postgres, Drizzle, Prisma, Neon… |
| [`top-olap-analytics-stores-2026.md`](./top-olap-analytics-stores-2026.md) | ClickHouse, BQ, Snowflake, DuckDB — **analytics ≠ OLTP** |
| [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) | Redis, BullMQ, Inngest… |
| [`top-search-2026.md`](./top-search-2026.md) | PG FTS, Meilisearch, Algolia… |
| [`top-realtime-2026.md`](./top-realtime-2026.md) | SSE, WS, Ably, Supabase RT… |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | Outbound/inbound webhooks, Svix, HMAC |
| [`top-object-storage-2026.md`](./top-object-storage-2026.md) | R2, S3, signed URLs, lifecycle |
| [`top-date-time-2026.md`](./top-date-time-2026.md) | Temporal, date-fns, Luxon… |
| [`top-maps-geo-2026.md`](./top-maps-geo-2026.md) | MapLibre, Turf, PMTiles… |
| [`top-media-tools-2026.md`](./top-media-tools-2026.md) | Sharp, ImageKit, Mux… |
| [`top-ocr-tools-2026.md`](./top-ocr-tools-2026.md) | PaddleOCR, Textract, Document AI, Tesseract… |
| [`top-payments-2026.md`](./top-payments-2026.md) | Stripe, Paddle, Polar… |
| [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) | Resend, SES, Twilio, FCM… |
| [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) | GrowthBook, Unleash, LD… |
| [`top-cms-2026.md`](./top-cms-2026.md) | Sanity, Payload, MDX… |
| [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) | AI SDK, providers, RAG… |
| [`top-vector-db-rag-infra-2026.md`](./top-vector-db-rag-infra-2026.md) | pgvector, Pinecone, Qdrant… |
| [`top-api-docs-portals-2026.md`](./top-api-docs-portals-2026.md) | Scalar, Redoc, Stoplight, portals |
| [`top-app-env-config-2026.md`](./top-app-env-config-2026.md) | Env taxonomy, Zod parse, 12-factor |
| [`top-email-deliverability-2026.md`](./top-email-deliverability-2026.md) | SPF/DKIM/DMARC, bounces, warm-up |
| [`top-rate-limiting-abuse-2026.md`](./top-rate-limiting-abuse-2026.md) | 429 UX, captcha, WAF abuse |
| [`top-mobile-2026.md`](./top-mobile-2026.md) | PWA, Expo, Capacitor… |
| [`top-seo-2026.md`](./top-seo-2026.md) | Metadata, sitemap, hreflang… |

---

## Niche / opt-in product surfaces

| Doc | Topic |
|-----|--------|
| [`top-spreadsheet-grid-editing-2026.md`](./top-spreadsheet-grid-editing-2026.md) | AG Grid, Handsontable — heavy grids |
| [`top-collaborative-crdt-2026.md`](./top-collaborative-crdt-2026.md) | Yjs, Liveblocks, multiplayer |
| [`top-desktop-shells-2026.md`](./top-desktop-shells-2026.md) | Tauri, Electron, UDS in shell |
| [`top-browser-extensions-2026.md`](./top-browser-extensions-2026.md) | MV3, CSP, limited chrome |
| [`top-server-driven-ui-2026.md`](./top-server-driven-ui-2026.md) | htmx, LiveView, Hotwire, SDUI |
| [`top-bi-embedded-analytics-2026.md`](./top-bi-embedded-analytics-2026.md) | Metabase, Cube, embeds |
| [`top-marketplace-plugins-2026.md`](./top-marketplace-plugins-2026.md) | Plugin architecture, sandbox |
| [`top-voice-multimodal-ui-2026.md`](./top-voice-multimodal-ui-2026.md) | Voice agents — not default SaaS |
| [`top-wasm-frontend-2026.md`](./top-wasm-frontend-2026.md) | WASM islands — codecs/parse only |

---

## Agent tooling · CLI · SDKs

Runtime **app imports**, **team CLIs**, and **agent MCP servers** — separate layers; don’t conflate them.

| Doc | Topic |
|-----|--------|
| [`top-mcp-servers-2026.md`](./top-mcp-servers-2026.md) | MCP for coding agents — GitHub, Playwright, docs, search; few servers, no prod write |
| [`top-cli-tools-2026.md`](./top-cli-tools-2026.md) | pnpm, turbo, uds CLI, gh, vitest/playwright, deploy & data CLIs |
| [`top-sdks-libraries-2026.md`](./top-sdks-libraries-2026.md) | App import stack — AI SDK, Zod/Query/RHF, Stripe/Resend, `@uds/*` |
| [`top-ai-tools-2026.md`](./top-ai-tools-2026.md) | Builder tools: Cursor, Claude Code, **Obsidian**, **Hermes Agent**, Copilot… |
| [`top-documentation-styles-2026.md`](./top-documentation-styles-2026.md) | Doc frameworks for AI+human (also under Foundations) |
| [`top-agent-skills-hooks-loops-2026.md`](./top-agent-skills-hooks-loops-2026.md) | Skills, hooks, goals, loops (also under Foundations) |

---

## Automation

Product workflows, edge iPaaS, RPA policy, and browser automation — **do not conflate**. Pair jobs patterns with [`../backend/research/jobs-events-2026.md`](../backend/research/jobs-events-2026.md).

| Doc | Topic |
|-----|--------|
| [`top-workflow-automation-2026.md`](./top-workflow-automation-2026.md) | First-party durable workflows — Inngest ⭐, BullMQ, Temporal, Trigger, Step Functions… |
| [`top-ipaas-nocode-2026.md`](./top-ipaas-nocode-2026.md) | Zapier / Make / n8n ⭐ self-host — **edge glue only**; never core billing/auth |
| [`top-rpa-tools-2026.md`](./top-rpa-tools-2026.md) | UiPath / PAD / AA — **⚠️ REJECT** greenfield SaaS core; APIs first |
| [`top-browser-automation-2026.md`](./top-browser-automation-2026.md) | Playwright ⭐ E2E; separate test vs scrape vs product — no bot-driven UX |

**Automation snapshot defaults**

| Need | Pick |
|------|------|
| Product multi-step / waits | **Inngest** ⭐ (or **BullMQ** if Redis+workers already) |
| Multi-service saga / long-lived | **Temporal** ⭐ |
| Internal ops / customer Zaps | **n8n** self-host ⭐ or Zapier/Make — **not** billing/auth path |
| Greenfield SaaS core via UI bots | **REJECT RPA** ⚠️ · expose APIs + webhooks |
| E2E / verify UDS UI | **Playwright** ⭐ (+ axe); not Cypress dual |
| Third-party page, no API | Browser worker + queue (legal OK); prefer API when it exists |

---

## Quality & ops

| Doc | Topic |
|-----|--------|
| [`top-testing-2026.md`](./top-testing-2026.md) | Vitest, Playwright, RTL, axe… |
| [`top-contract-testing-2026.md`](./top-contract-testing-2026.md) | Pact, OpenAPI contract tests |
| [`top-visual-qa-2026.md`](./top-visual-qa-2026.md) | Chromatic, Percy, screenshots… |
| [`top-observability-2026.md`](./top-observability-2026.md) | Sentry, OTel, PostHog… |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Dependabot, Trivy, ZAP, CSP… |
| [`top-cicd-2026.md`](./top-cicd-2026.md) | GitHub Actions, Changesets… |
| [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) | pnpm, Turborepo, Nx… |
| [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) | Doppler, Vault, SOPS… |
| [`top-finops-cloud-cost-2026.md`](./top-finops-cloud-cost-2026.md) | Budgets, tags, preview TTL |
| [`top-backup-dr-2026.md`](./top-backup-dr-2026.md) | RPO/RTO, backups, restore drills |

---

## Infrastructure

| Doc | Topic |
|-----|--------|
| [`top-hosting-2026.md`](./top-hosting-2026.md) | Vercel, Cloudflare, Fly, AWS… |
| [`top-iac-preview-envs-2026.md`](./top-iac-preview-envs-2026.md) | Tofu/Pulumi/CDK/SST, platform previews |
| [`top-load-balancers-2026.md`](./top-load-balancers-2026.md) | ALB, Cloudflare, HAProxy… |
| [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) | Cloudflare, CloudFront, Fastly… |
| [`top-containers-k8s-wsl-2026.md`](./top-containers-k8s-wsl-2026.md) | Docker, K8s, WSL summary |
| [`top-operating-systems-2026.md`](./top-operating-systems-2026.md) | Dev laptop, WSL, Linux prod/CI, containers |
| [`top-browserless-platforms-2026.md`](./top-browserless-platforms-2026.md) | Browserless, Browserbase, Kernel, self-host fleets |
| [`top-message-brokers-2026.md`](./top-message-brokers-2026.md) | SQS, Kafka, NATS, RabbitMQ… |
| *Guide* | [`../guides/docker-kubernetes-wsl.md`](../guides/docker-kubernetes-wsl.md) |

---

## Snapshot defaults (agent quick map)

| Area | Default pick |
|------|----------------|
| Versions / peers | [`frontend-version-matrix`](./frontend-version-matrix-2026.md) + [`uds-peer-compatibility`](./uds-peer-compatibility-2026.md) |
| Meta-framework | **Vite + React** (app) · **Next App Router** (SEO/RSC) |
| UI kit | `@uds/react` (Radix) — not MUI/Ant dual |
| CSS | **TW v4 only** + `@uds/css` + `@uds/tailwind` |
| Runtime | **Node 22 LTS** (engines `>=20`) · pnpm 9 |
| Bundler | **Vite** (SPA) · Next/Turbopack (Next) · **tsup** (libs) |
| TS | **5.8+** strict · `@uds/tsconfig` |
| Browser | Last 2 evergreen + current iOS Safari — see baseline doc |
| Routing | Next built-in · Vite: **TanStack Router** or React Router |
| Forms | **RHF + Zod** |
| Client state | Local/URL → **Zustand** only if needed |
| Server state | **TanStack Query** (not Redux) |
| Tables | **TanStack Table + Virtual** |
| Rich text | TipTap / BlockNote (if needed) |
| DnD / upload | **dnd-kit** · dropzone or Uppy |
| Overlays | **@uds/react** Radix · cmdk · Sonner |
| Lint | ESLint flat + a11y **or** Biome (not both) |
| Perf | Web Vitals budgets · React Compiler when ready |
| Icons | Lucide (one set) |
| Fonts | System stack → Geist or Plex |
| Charts | **Recharts** + `--chart-*` · ECharts if huge data · guide: `charts-with-uds` |
| Dashboard / KPI | Dashboard patterns · KPI metrics UI · dataviz a11y |
| System architecture | Modular monolith ⭐ · [`../architecture/README.md`](../architecture/README.md) · `top-system-architectures` · `top-frontend-architectures` · `top-fullstack-reference-architectures` |
| Layout / density | Mobile-first + CQ · comfortable default · shell sidebar |
| Theming | Semantic vars · `.dark` · brand packs · status fixed |
| Async UI states | Skeleton + empty + error (what/why/next) |
| DS governance | Semver + Changesets + ADR for foundations |
| Package publish | GitHub Packages (private) / npm (public) + Changesets |
| RBAC UI | Server truth · gated nav · request-access empties |
| Notifications | **Sonner** toasts · center only if product needs inbox |
| Onboarding | Empty-first + checklist · tours last resort |
| Privacy / cookies | Minimize trackers · a11y CMP · no forever wall |
| Analytics | PostHog or privacy-first (Plausible) · Sentry separate |
| API | tRPC + Zod (internal); GraphQL only if org already has it |
| HTTP framework | **Hono** (portable/edge) or **Fastify** (Node RPS); Nest only if team wants it |
| Object storage | **R2** or **S3** private + signed URLs |
| Webhooks | DIY thin early; Svix-class when customers depend on delivery |
| IaC / previews | Platform UI previews; Tofu/Pulumi for long-lived infra |
| Loc ops | Git JSON small; TMS when many locales/translators |
| GraphQL client | Thin / urql / gql.tada — Apollo only if cache complexity is real |
| Web Components | **No** for default product UI — Lit only multi-host/embed |
| MFE | **Reject** — monorepo packages; `@uds/css` if forced |
| PWA / offline | **Online-first** — PWA only field/install requirements |
| 3D / canvas | **Avoid** unless product is a configurator/viz |
| PDF / print | Print CSS → server Playwright → `@react-pdf` |
| Codegen | **`@uds/cli` + recipes** — tokens stay SSOT |
| Auth | Better Auth / Supabase / Clerk headless |
| i18n | next-intl (Next) / i18next (Vite) |
| DB | Postgres + Drizzle or Prisma |
| Cache/jobs | Redis + BullMQ or Inngest |
| Product workflows | **Inngest** or **BullMQ** ⭐ · **Temporal** for sagas · not RPA — `top-workflow-automation-2026` |
| iPaaS / no-code | **Edge only** · n8n self-host ⭐ / Zapier/Make · never billing/auth — `top-ipaas-nocode-2026` |
| RPA | **REJECT** greenfield SaaS core ⚠️ · APIs first — `top-rpa-tools-2026` |
| Browser automation | **Playwright** E2E ⭐ · scrapers in workers · no bot-driven product UX — `top-browser-automation-2026` |
| Hosting | Vercel (UI) + managed DB |
| Containers | WSL + Docker Compose; K8s only if needed |
| Dev / prod OS | **Linux CI/prod** · Windows+**WSL2** or **macOS** for laptop · `top-operating-systems` |
| Headless browsers | Local **Playwright** first · **Browserless** self-host / **Browserbase** agents · `top-browserless-platforms` |
| Test | Vitest + RTL + Playwright + axe |
| Errors | Sentry |
| Payments | Stripe · billing UX: portal + clear plans |
| Multi-tenant | RLS or schema · org switcher chrome |
| Audit log | Immutable events · filterable UI |
| Status / incidents | Status page + optional in-app banner |
| Job UX | Progress + cancel + failure recovery |
| Import/export | Wizard + validation errors + progress |
| Email | Resend + React Email · deliverability ops separate |
| Media | next/image + sharp |
| OCR / docs | **Unlimited-OCR** (long docs) · **PaddleOCR-VL** / **GLM-OCR** / **DeepSeek-OCR** · **Datalab Surya 2 / Chandra 2** · **Mistral OCR 4** managed · async worker · `top-ocr-tools-2026` |
| Search | PG FTS → Meili/Typesense · Search UI patterns doc |
| Realtime | SSE first; Ably/PartyKit when multi-user |
| AI (in product) | Vercel AI SDK + simple RAG · pgvector first |
| AI (builder tools) | Cursor or Grok/Claude Code · Obsidian personal notes · Hermes = personal/ops not product core · `top-ai-tools` |
| Docs style | **AGENTS.md + llms.txt + CHEATSHEET + Diátaxis docs/** · `top-documentation-styles-2026` |
| Agent skills / loops | **SKILL.md + goal+verify loop** · recursive skills via PR only · `top-agent-skills-hooks-loops-2026` |
| Agent MCP | Few servers · GitHub + docs + host tools · no prod write — `top-mcp-servers` |
| Team CLIs | pnpm + turbo + uds + gh · one deploy CLI per host — `top-cli-tools` |
| App SDKs | AI SDK · Zod/Query/RHF · one ORM · Stripe/Resend · `@uds/*` — `top-sdks-libraries` |
| API docs | Scalar/Redoc when public API |
| Abuse | Rate limit + 429 UX · Turnstile if needed |
| Support chrome | One channel · match UDS (no dual kit widget skin) |
| Spreadsheet / CRDT / voice / WASM | **Opt-in only** when product requires |
| Flags | GrowthBook / PostHog flags |
| CMS | Sanity or Payload (or MDX for docs) |
| Edge | Cloudflare |
| Monorepo | pnpm + Turborepo + Changesets |
| Agent pick flow | [`agent-stack-pick-playbook.md`](./agent-stack-pick-playbook.md) |

---

## How agents should use this

1. Follow [`agent-stack-pick-playbook.md`](./agent-stack-pick-playbook.md)  
2. For install/upgrade → **version matrix** + **peer compatibility** first  
3. Open the topic `top-*.md`  
4. Prefer ⭐ defaults  
5. Emit Decision block from `agents/decisions/00-decision-protocol.md`  
6. Implement with UDS tokens/facade  
7. Anti-slop: [`../design/anti-slop-gallery.md`](../design/anti-slop-gallery.md)  

**Count:** ~122 topic guides (≈119 `top-*` + version matrix + browser baseline + UDS peers) + process/foundation docs (includes **full-stack DS** + **AI slop 2026**).  
**Recent adds:** **Automation** quartet (`top-workflow-automation`, `top-ipaas-nocode`, `top-rpa-tools`, `top-browser-automation`) + agent tooling trio + system-architecture + chart/dashboard tops — see also [`../architecture/README.md`](../architecture/README.md).  
**Last bulk pass:** 2026-07-17 (Automation research; MCP · CLI · SDKs; architecture + chart index; Full-Stack UDS + AI-slop)
