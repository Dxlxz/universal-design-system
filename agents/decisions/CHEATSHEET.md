# Decision cheatsheet (one screen)

**Motto:** *Simple. Optimal. No hidden debt.*  
**Optimal** = right-sized (floor + ⭐ default; complexity only if forced or user asks).  
**Pressed — consistency:** same tokens/facade/status/errors/naming — [`docs/design/consistency.md`](../../docs/design/consistency.md).  
**Pressed — reusability:** build once in system/contracts; consume many — [`docs/design/reusability.md`](../../docs/design/reusability.md).  
**Laws · standards · books:** [`docs/research/top-frontend-laws-rules-books-2026.md`](../../docs/research/top-frontend-laws-rules-books-2026.md).  
Full tables: domain files in this folder. Protocol: `00-decision-protocol.md`.

---

## Always default to

| Domain | Pick |
|--------|------|
| **Full-stack UDS** | **System of records** across UI + API + team — FE runtime `@uds/*` · backend layer [`docs/backend/`](../../docs/backend/README.md) · multi-POV [`docs/team/`](../../docs/team/README.md) · **no `@uds/server`** |
| **Consistency** | **One** facade · status vocab · error shape · naming dialect · token path — dual = debt · [`consistency.md`](../../docs/design/consistency.md) |
| **Reusability** | **Facade + tokens + shared modules first** · compose before invent · promote at 2+ uses · no forked kits · [`reusability.md`](../../docs/design/reusability.md) |
| **Optimal (right-sized)** | Meet quality floor · prefer ⭐ · no over-engineering unless forced / told · no underbuilding (async trio, authz, stable codes) |
| **HCI / laws** | Fitts targets · Hick one primary · Jakob familiar · Nielsen #4 consistency · WCAG 2.2 AA · **card** [`LAWS-CHEATCARD.md`](../LAWS-CHEATCARD.md) · research `top-frontend-laws-rules-books-2026` · tables `hci.md` |
| Taste | **Neutral foundation** by default (semantic tokens; current base 2/6/8); explicitly select a documented persona when product context warrants it |
| UI kit | **`@uds/react`** (React+TW) or **`.uds-*`** (else) |
| Consumer profile | **Custom** by default · specialized UI stays domain-local · COTS/vendor UI is isolated behind a reviewed boundary · hybrid = per-surface mix — [`consumer-profiles.md`](../../docs/guides/consumer-profiles.md) |
| Status | **Icon + label + color** |
| Color | **Semantic tokens only** |
| Surfaces | **Canvas + card fill for fields** |
| UX states | **Skeleton + Empty + Error** on every async surface |
| Primary action | **One** primary button per view |
| A11y | **WCAG 2.2 AA**, focus ring, reduced-motion |
| Motion safety | **0ms** for validation/blocking |
| Copy | **What + why + next action** |
| Icons (product) | **One set: Lucide** (or Phosphor if multi-weight) — never mix |
| Architecture | **Modular monolith ⭐** · index [`docs/architecture/README.md`](../../docs/architecture/README.md) · research `top-system-architectures` · `top-frontend-architectures` · `top-fullstack-reference-architectures` |
| Charts | **Recharts** + `--chart-*` tokens; **ECharts** if huge data; **visx** if custom DS charts · guide [`charts-with-uds.md`](../../docs/guides/charts-with-uds.md) · research `top-dashboard-chart-patterns` · `top-dataviz-a11y` · `top-kpi-metric-ui` |
| i18n | **next-intl** (Next) · **react-i18next** (Vite/RN) · always **`Intl`** for dates/numbers |
| Auth | **Better Auth** (own DB) · **Clerk** (speed, headless+UDS) · **Supabase Auth** if on Supabase |
| CSS | **TW v4 + @uds/css + @uds/tailwind** (React) · **@uds/css only** (else) · never Bootstrap/DaisyUI dual |
| Inspiration | **App:** Mobbin + SaaSFrame · **Landing:** Land-book · **Craft:** Godly/Awwwards (filter) · **Bar:** Linear/Stripe |
| API (yours) | **tRPC+Zod** (TS monorepo) · **REST+OpenAPI** (public) · **Hono** (edge) |
| API (vendors) | **Stripe** pay · **Resend** email · storage S3/R2 · Sentry · one analytics |
| Load balancer | **Cloud ALB/NLB** (single cloud) · **Cloudflare** (global) · **Traefik/Caddy** (VPS) · **HAProxy** (high control) |
| Media | **next/image + sharp** · R2/S3 origin · **ImageKit/CF Images** if dynamic · **Mux** for product video |
| OCR / document AI | **Unlimited-OCR** (Baidu, long multi-page) · **PaddleOCR-VL** (Baidu page accuracy) · **Surya 2 / Chandra 2** (Datalab) · **GLM/DeepSeek** bulk · **Mistral OCR 4** managed · **not** vague “Baidu OCR” · async + confidence UI · `top-ocr-tools-2026` |
| Containers | **WSL2 + Docker Desktop + Compose** (local) · **managed K8s** only if multi-service · guide: `docs/guides/docker-kubernetes-wsl.md` |
| Fonts | **0.1 system stack** · ship **Geist** or **IBM Plex** later · mono: Geist/Plex/JetBrains · avoid Inter-only brand |
| DB | **Postgres** · **Drizzle or Prisma** (one) · Neon/Supabase hosted |
| Cache / jobs | **Redis/Upstash** cache · **BullMQ** or **Inngest** jobs (not dual) |
| Product workflows | **Inngest** ⭐ or **BullMQ** ⭐ (have Redis+workers) · **Temporal** for multi-service sagas · not RPA/iPaaS core · `top-workflow-automation-2026` · pair `docs/backend/research/jobs-events-2026.md` |
| iPaaS / no-code | **Edge glue only** · **n8n** self-host ⭐ or Zapier/Make · product exposes **APIs + webhooks** · **never** billing/auth/tenancy path · `top-ipaas-nocode-2026` |
| RPA | **⚠️ REJECT** for greenfield SaaS product core · APIs first · forced only for legacy desktop / mandate · `top-rpa-tools-2026` |
| Browser automation | **Playwright** ⭐ E2E + axe · scrapers in workers (not product UX via bot) · no Cypress dual · `top-browser-automation-2026` · `top-testing-2026` |
| Browserless / BaaS | Local Playwright first · **Browserless** (self-host) · **Browserbase** (managed agents) · `top-browserless-platforms-2026` |
| Dev / prod OS | **Linux** CI/prod · laptop **macOS** or **Windows+WSL2** · monorepo in Linux FS · `top-operating-systems-2026` |
| Hosting | **Vercel** (Next UI) · API on **Fly/Railway/Cloud Run** · PaaS before K8s |
| CI | **GitHub Actions** + Turborepo cache + **Changesets** |
| Test | **Vitest + RTL + MSW** · **Playwright** E2E · **axe** |
| Observability | **Sentry** errors · **PostHog** product · OTel when ready |
| Search | **Postgres FTS** first · Meili/Typesense when UX needs it |
| Realtime | **SSE** first · PartyKit/Ably/Supabase RT when multi-user |
| Payments | **Stripe** · MoR (Paddle/Polar) if tax/compliance burden |
| Email | **Resend** + React Email |
| AI | **Vercel AI SDK** + OpenAI-compatible · simple RAG · no LangChain by default |
| MCP (agents) | **Few servers** · host tools + GitHub + docs · Playwright staging · **no prod write** · `top-mcp-servers-2026` |
| CLIs | **pnpm + turbo + uds + gh** · vitest/playwright · one deploy CLI per host · `top-cli-tools-2026` |
| App SDKs | **AI SDK · Zod · Query · RHF** · one ORM · Stripe · Resend · **`@uds/*` facade** · `top-sdks-libraries-2026` |
| AI builder tools | **Cursor** or **Grok/Claude Code** (one primary) · **Obsidian** = personal PKM not SSOT · **Hermes Agent** = personal/ops not product runtime · `top-ai-tools-2026` |
| Documentation style | **AGENTS.md + llms.txt + CHEATSHEET + Diátaxis** · `top-documentation-styles-2026` |
| Skills / hooks / loops | **SKILL.md** · goal+verify · bounded loop · recursive learning via PR only · `top-agent-skills-hooks-loops-2026` |
| Consistency | Tokens + facade + bans + verify + CHEATSHEET · PR checklist · `top-consistency-phases-modules-2026` · playbook `consistency-phases-modules-playbook` |
| Phases / plans | **Greenfield** install→shell→screens→API→harden · **Brownfield** tokens→new=UDS→migrate touches→delete old kit · vertical slices + Decision blocks · ADR for foundations · `docs/start/*` |
| Modules (code) | **Modular monolith** ⭐ · feature folders FE · server `modules/*` own data + ports · outbox for side effects · no microservices day-one |
| Consume UDS | **`workspace:*`** (product in this monorepo) or **npm `@uds/*`** (separate repo) ⭐ · git **submodule ⚠️** only if org pins full UDS source · **never** submodule + npm dual |
| Naming (code) | **camelCase** TS · **PascalCase** components/types · **kebab** packages/folders/CSS · **snake_case** DB · **camelCase** JSON · map at boundary · `top-naming-standardization-versioning-docs-2026` |
| File names | **kebab/lowercase** paths · no version in folder names · `*.test.ts(x)` · research `top-…-2026.md` · guides `kebab.md` · playbook `naming-standardization-versioning-playbook` |
| Standardize vs normalize | **Standardize** = one policy (facade, status vocab, lint) · **Normalize** = canonical data at boundary (UTC, money, Zod, status enum) |
| Versioning | **SemVer + Changesets** ⭐ · 0.x break between minors OK with changelog · token/class/prop rename = break · [`docs/governance/versioning.md`](../../docs/governance/versioning.md) |
| Documentation | **README + AGENTS + llms.txt + CHEATSHEET + Diátaxis** ⭐ · research informs, decisions win · `top-documentation-styles-2026` · naming/docs map `top-naming-standardization-versioning-docs-2026` |
| Mobile | **PWA only if offline/install needed** · Capacitor to reuse web · Expo if native |
| Flags | **GrowthBook** or PostHog flags · server-side entitlements |
| CMS | **Sanity** or **Payload** · MDX for docs site |
| Edge / WAF | **Cloudflare** (or CloudFront+WAF if AWS-only) |
| Secrets | **Doppler** (or Infisical) · never commit `.env` |
| Monorepo | **pnpm + Turborepo + Changesets** |
| Stack (React, no SEO) | **Vite + TW v4 + `@uds/*` + Query + RHF/Zod** |
| Stack (SEO) | **Next + same UI** |
| Stack (Vue/Svelte) | **`@uds/css` only** |
| Versions / peers | **`docs/research/frontend-version-matrix-2026.md`** + **`uds-peer-compatibility-2026.md`** |
| Framework landscape | **`top-meta-frameworks-2026.md`** · bundlers · runtimes · TS tooling |
| Routing | Next built-in · Vite: TanStack Router or React Router |
| Forms / validation | **RHF + Zod** · see `top-forms-validation-2026.md` |
| Client state | Local/URL → Zustand · server = Query |
| Tables / virtual | TanStack Table + Virtual |
| Lint / format | ESLint flat (+ a11y) or Biome — not dual |
| Browser target | Baseline doc · last 2 evergreen + iOS Safari |
| Perf | Web Vitals · `top-frontend-perf-2026.md` |
| GraphQL | Only if org graph exists · thin/urql — not default |
| MFE / 3D / heavy PWA | **Reject** unless product constraint proves need |
| PDF / print | Print CSS → Playwright PDF → react-pdf |
| Codegen | `@uds/cli` + recipes · no raw Radix generators |
| Layout / theme | Mobile-first shell · semantic dark/brand · status fixed |
| Async states | Skeleton + empty + error — every data surface |
| RBAC UI | Server enforces · UI only reflects · no “hide = secure” |
| Notifications | One toast system (Sonner) · inbox optional |
| Onboarding | Empty-first · tours last |
| Privacy | Minimize cookies · privacy-first analytics when possible |
| HTTP API host | Hono or Fastify · Nest only if team wants framework |
| API design | Cursor lists · stable error `code` · idempotent creates · Zod boundary · JSON not UI · `api-design-playbook` |
| DB features | Postgres ⭐ OLTP · Redis cache/queue not SoR · one ORM · see `database-features-matrix` |
| Ref API / worker | `pnpm dev:api` · `pnpm dev:worker` · `@uds/validation` · guides: OpenAPI, N+1, pooling, idempotency, WS, sagas |
| OLAP analytics | ClickHouse when needed · not primary OLTP · `top-olap-analytics-stores` |
| Ref API/worker | `@uds/api` + `@uds/worker` + `@uds/validation` skeletons · OpenAPI / N+1 / pooling / idempotency / WS / sagas guides |
| Analytics OLAP | ClickHouse when needed · not primary OLTP · `top-olap-analytics-stores` · `clickhouse-analytics` |
| Storage | R2/S3 private + signed URLs |
| Webhooks | HMAC + retries · Svix when customer-critical |
| IaC | Platform previews first · Tofu when real infra |
| Loc ops | Git messages small · TMS multi-locale |
| DS publish | Changesets + GH Packages/npm |
| New dependency | **Refuse** unless no `@uds/*`/stdlib option |
| New local UI primitive | **Refuse** if inventory/facade already covers it — extend `@uds/*` or compose |
| Shared vs app-local | Domain chrome may stay in app · **generic** chrome must be reusable via UDS |
| Billing UX | Clear plans/seats · portal ok · no dark-pattern dunning |
| Multi-tenant | Server isolation · org switcher |
| Jobs / import | Progress + errors · never silent bulk |
| Support widget | One channel · restyle or isolate dual chrome |
| Niche surfaces | Spreadsheet/CRDT/voice/WASM only if product needs |
| Agent stack pick | **`docs/research/agent-stack-pick-playbook.md`** |
| Anti-slop | **`docs/design/anti-slop-gallery.md`** · research **`docs/research/ai-slop-anti-patterns-2026.md`** |
| Full-stack definition | **`docs/research/full-stack-design-system-2026.md`** |
| Consistency · phases · modules | **`docs/research/top-consistency-phases-modules-2026.md`** · playbook **`docs/guides/consistency-phases-modules-playbook.md`** |
| Naming · normalize · version · docs | **`docs/research/top-naming-standardization-versioning-docs-2026.md`** · playbook **`docs/guides/naming-standardization-versioning-playbook.md`** · semver **`docs/governance/versioning.md`** |
| Consistency (pressed) | **`docs/design/consistency.md`** · playbook `consistency-phases-modules-playbook` · RULES 24 |
| Reusability (pressed) | **`docs/design/reusability.md`** · principles P0 · RULES 21–22 |
| Laws · WCAG · books | **`agents/LAWS-CHEATCARD.md`** (one screen) · research **`docs/research/top-frontend-laws-rules-books-2026.md`** · `nielsen-heuristics.md` · `wcag-checklist.md` · `hci.md` |
| Guides index | **`docs/guides/README.md`** (how-tos incl. charts-with-uds) |
| Tips & tricks (FE) | **`docs/guides/tips-and-tricks.md`** |
| Backend layer (Full-Stack UDS) | **`docs/backend/README.md`** · **`docs/backend/decisions/CHEATSHEET.md`** |
| Backend tips | **`docs/backend/tips-and-tricks.md`** |
| Backend versions | **`docs/backend/version-matrix-2026.md`** |
| Team / multi-POV | **`docs/team/README.md`** · roles · review matrix · agent-vs-human |
| Who decides domain | **`docs/team/decision-ownership.md`** |
| Vite / Next wire-up | **`vite-react-uds.md`** · **`nextjs-uds.md`** |
| Forms / async UI | **`forms-rhf-zod.md`** · **`async-states-empty-error.md`** |
| Broken install | **`troubleshooting.md`** |
| Migrate to UDS | **`docs/guides/migrate-to-uds.md`** |
| Full catalog | **`docs/research/README.md`** (~140 topic guides) |
| Golden path | **`docs/guides/golden-path-fullstack.md`** |
| Glossary / FAQ | **`docs/glossary.md`** · **`docs/faq.md`** |
| Full-stack PR | **`agents/PR-CHECKLIST-FULLSTACK.md`** |
| Error codes | **`docs/backend/guides/error-code-registry.md`** · `@uds/validation` |
| Skills | bootstrap · ui-screen · decide · design-ssot · **verify** · **api** |
| System architecture | **`docs/architecture/README.md`** |
| Anti-slop gallery | **`docs/design/anti-slop-gallery.md`** (bad vs good) · **`docs/research/ai-slop-anti-patterns-2026.md`** |

---

## Reject immediately

| Smell | Why |
|-------|-----|
| MUI/Ant/Chakra + UDS | Dual design systems |
| App-local Button/Empty/Modal when facade has it | Not reusable — use `@uds/react` / `.uds-*` |
| Copy-paste `components/ui` across repos to “reuse” | Package/workspace `@uds/*` — copy-paste drifts |
| Abstract “platform” for a single screen | Promote only at 2+ real uses |
| Git submodule of UDS **and** npm `@uds/*` dual install | Two sources of truth — pick one consume mode |
| “Phase 1: perfect DS, Phase 2: product” waterfall | Vertical slices; ship product on tokens early |
| Dual kits “temporarily” with no kill date | Strangler freeze + dated remove old kit |
| God `utils/` + cross-module table peeks | Domain modules own data; talk via ports/events |
| snake_case JSON **and** camelCase JSON for same API | One wire dialect; map DB at boundary |
| Rename public token/prop without Changeset | Semver break — deprecate + changelog |
| Second status synonym (`error` vs `danger`) in UI | Fixed vocab: danger/warning/success/neutral/info |
| Docs only in Notion while Git drifts | Git is SSOT for agents |
| Purple gradient chrome | **AI slop** — generic “premium” mesh |
| Inter-only brand face | **AI slop** — default type as product identity |
| Soft SaaS `rounded-2xl` / 6/12/16 introduced without a persona decision | Undeclared scale drift; use the base or documented persona tokens |
| Emoji status | Unprofessional + a11y |
| Placeholder-as-label | A11y fail |
| Missing empty / loading / error on async surfaces | **AI slop** — unfinished product |
| “Something went wrong” | No next action — **AI copy slop** |
| Tailwind v3 + `@uds/react` | Peer mismatch |
| Second global state lib for server data | Dual cache |
| Micro-frontends “for scale” without multi-team need | Platform tax |
| Apollo + tRPC dual API for same product | Dual client stacks |
| `@uds/server` / API returning CSS class maps or HTML chrome | Package lie + dual kit from server |
| Silent bulk jobs / import with no progress or errors | Product slop |
| Zapier/Make/n8n as billing, auth, or tenancy path | iPaaS is edge glue only — first-party jobs + API |
| RPA / UI bots as greenfield SaaS integration core | Brittle selectors; expose APIs + webhooks |
| Product feature implemented by headless browser on own UI | Server domain + UDS UI — Playwright is for verify |
| Dual Playwright + Cypress E2E | One E2E runner |
| Service worker for a simple SaaS dashboard | Offline debt |
| Modal product tour on every login | Slop + a11y debt |
| Analytics before privacy decision | Compliance risk |
| UI-only permission checks | Security theater |

---

## Decision block (paste)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | |
| **Domain** | UI \| UX \| HCI \| A11y \| DX \| Stack \| Taste \| Content |
| **Why** | |
| **Rejected** | — |
| **Debt risk** | Low \| Med \| High |
| **Source table** | `agents/decisions/….md` § |
```

---

## Domain router

| Question | File |
|----------|------|
| How should it *feel*? | `taste-and-feel.md` |
| Colors, type, radius, components? | `ui.md` |
| Flow, forms, empty states? | `ux.md` |
| Targets, cognitive load, timing? | `hci.md` |
| WCAG, focus, contrast? | `a11y.md` |
| Repo, APIs, facades? | `dx.md` |
| React vs Next vs Vue; libs? | `tech-stack.md` |
| API, DB, jobs, auth server? | `docs/backend/decisions/backend.md` |
| System / product architecture? | `docs/architecture/README.md` |
| Charts / dashboards / KPI? | `docs/guides/charts-with-uds.md` · research chart/dashboard/dataviz/KPI tops |
| Wording? | `content.md` |
