# Top documentation platforms for design systems (2026 research)

**Purpose:** Choose where UDS docs live — component playgrounds, MD guidelines, API references — without three conflicting “sources of truth.”  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** **Canon for implementers** is repo docs (`docs/design/*`, `AGENTS.md`, `agents/decisions/*`) + **Storybook** for interactive components. Marketing/site generators support; they do not override design-system.md or conflict order.  
**Companions:** [`docs/research/README.md`](./README.md) · [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md) · [`top-design-ops-figma-2026.md`](./top-design-ops-figma-2026.md)

Sources: Storybook 8/9 docs; Docusaurus; Mintlify; Nextra; Starlight; zeroheight; GitBook; ReadMe; VitePress; Fumadocs; DS documentation surveys 2025–2026.

---

## Documentation types (split responsibilities)

| Type | Audience | Best home |
|------|----------|-----------|
| **Interactive components** | Eng + design | **Storybook** |
| **Design rules / tokens / a11y** | Eng + agents + design | **In-repo MD** (`docs/design`, `AGENTS.md`) |
| **Decision tables** | Agents + eng | `agents/decisions/*` |
| **Public product docs** | Customers | Mintlify / ReadMe / GitBook / Starlight site |
| **Design-facing DS brand site** | Designers, PMs | zeroheight or polished static site |
| **API reference** | Integrators | OpenAPI → ReadMe / Redoc / Scalar / Mintlify |
| **Changelog** | Everyone | Changesets + repo RELEASE notes |

**Rule:** Interactive **behavior** lives next to code (Storybook). **Policy** lives in versioned git markdown. SaaS doc sites **publish** — they don’t silently become canon over `AGENTS.md`.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Conflict order wins** | Research/docs platforms never override `design-system.md` |
| **One interactive playground** | Storybook *or* custom — not two kits of stories |
| **Docs as code for eng rules** | PR review, blame, agents can read files |
| **No dual component APIs** | Story controls must match `@uds/react` props |
| **Agent-readable SSOT** | `AGENTS.md` + decisions remain entrypoints |
| **Public docs ≠ private DS debt** | Customer Help Center is not token SSOT |

---

## Top 10 platforms

| # | Platform | Type | Best for | UDS stance |
|---|----------|------|----------|------------|
| **1** | **[Storybook](https://storybook.js.org)** | Component workshop | Interactive UI docs, a11y addon, visual tests | ⭐ **Default component docs** |
| **2** | **[Docusaurus](https://docusaurus.io)** | React static docs | Large versioned doc sites, monorepos | ⭐ Strong eng docs site |
| **3** | **[Mintlify](https://mintlify.com)** | Hosted docs-as-code | Beautiful product docs, API, fast DX | ⭐ Public product docs |
| **4** | **[Nextra](https://nextra.site)** | Next.js docs theme | Next-centric MDX sites | Good if already Next |
| **5** | **[Starlight](https://starlight.astro.build)** | Astro docs | Fast content sites, i18n, clean defaults | ⭐ Excellent static DS/guidelines site |
| **6** | **[zeroheight](https://zeroheight.com)** | Design system portal | Figma-linked DS guidelines | ⭐ Design audience |
| **7** | **[GitBook](https://www.gitbook.com)** | Hosted knowledge | Team wikis, partner docs | OK for non-canon knowledge |
| **8** | **[ReadMe](https://readme.com)** | API + developer hub | API keys, interactive API ref | API products |
| **9** | **[VitePress](https://vitepress.dev)** | Vite + Vue docs | Fast MD docs, Vue ecosystem | ⭐ Lean eng docs |
| **10** | **[Fumadocs](https://fumadocs.dev)** | Next.js docs framework | Modern Next MDX docs, strong DX | Strong Next alternative to Nextra |

**Honorable:** Notion (process only — not DS SSOT), Confluence (enterprise wiki debt), GitHub wiki (weak review), Mintlify alternatives (Documatic…), Sphinx (Python), mkdocs-material, Redoc/Scalar (API only), Chromatic (visual review beside Storybook), Backlight, Supernova docs module.

---

## Comparison matrix

| Platform | Component playground | MD/MDX | Versioning | Hosted SaaS | Agent/git friendly | Debt risk |
|----------|---------------------|--------|------------|-------------|--------------------|-----------|
| **Storybook** | **Best** | MDX stories | Via git | Chromatic opt. | High (repo) | Low |
| **Docusaurus** | Via embeds | **Excellent** | **Excellent** | Self/host | High | Low–Med |
| **Mintlify** | Limited | MDX | Good | **Yes** | Med–High | Med lock-in |
| **Nextra** | Embeds | Excellent | Manual/good | Self | High | Low–Med |
| **Starlight** | Embeds | Excellent | Good | Self | High | **Low** |
| **zeroheight** | Figma-centric | Structured | Product | **Yes** | Low–Med | Med |
| **GitBook** | Weak | Good | Good | **Yes** | Med | Med |
| **ReadMe** | API try-it | Good | Good | **Yes** | Med | Med |
| **VitePress** | Embeds | Excellent | Manual | Self | **High** | **Low** |
| **Fumadocs** | Embeds | Excellent | Good | Self | High | Low–Med |

---

## Deep dives

### 1. Storybook ⭐ component SSOT (interactive)

| | |
|--|--|
| **What** | Isolated component development + docs + addons |
| **Pros** | Controls, a11y addon, visual test ecosystem, MDX, multi-framework |
| **Cons** | Not a full marketing site; build config; story debt if abandoned |
| **UDS** | **Required** path for `@uds/react` — every shipped component has stories: default, states, a11y, themes |
| **Must cover** | empty / loading / error; dark/brand modes; keyboard notes |

```text
packages/react → Storybook
  stories: Button, Dialog, forms, status patterns
  addon-a11y + theme switcher (UDS tokens)
```

---

### 2. Docusaurus ⭐ large versioned eng docs

| | |
|--|--|
| **Pros** | Versioning, i18n, plugin ecosystem, monorepo-friendly, React |
| **Cons** | Heavier than VitePress; upgrade work across majors |
| **Choose when** | Multi-version public eng docs + guides + API pages |
| **UDS** | Can host human-facing copy of principles; **link** to canon paths; don’t fork decision tables without sync |

---

### 3. Mintlify ⭐ polished product docs

| | |
|--|--|
| **Pros** | Excellent UX, AI search often, OpenAPI, very fast to pretty |
| **Cons** | SaaS center of gravity; less ideal as only place for agent rules |
| **Choose when** | Customer-facing product documentation |
| **UDS** | Product “How to use the app” — not a replacement for `AGENTS.md` |

---

### 4. Nextra

| | |
|--|--|
| **Pros** | Next + MDX; familiar to Next teams; flexible themes |
| **Cons** | Tied to Next major churn; maintenance |
| **Choose when** | Docs site already is a Next app |
| **Alt** | Fumadocs for newer Next docs DX |

---

### 5. Starlight (Astro) ⭐ content-first static

| | |
|--|--|
| **Pros** | Performance, great defaults, i18n, content collections, low JS |
| **Cons** | Component playground still Storybook |
| **Choose when** | Guidelines, long-form design rules, multi-language docs |
| **UDS fit** | Strong for publishing `docs/design` style content to the web |

---

### 6. zeroheight ⭐ design-system portal

| | |
|--|--|
| **Pros** | Designers live here; Figma embeds; governance narrative |
| **Cons** | Dual-write risk vs Storybook props; cost |
| **Choose when** | Org has more designers than eng reading Storybook |
| **Rule** | Props/behavior: Storybook wins; brand prose: zeroheight OK |

---

### 7. GitBook

| | |
|--|--|
| **Pros** | Easy editing, spaces, Git sync options |
| **Cons** | Easy to become unstructured wiki |
| **Choose when** | Partner runbooks, internal knowledge not driving tokens |
| **Not for** | Component API SSOT |

---

### 8. ReadMe

| | |
|--|--|
| **Pros** | API-first developer hubs, API keys, logs, interactive reference |
| **Cons** | Overkill for pure DS; cost |
| **Choose when** | Public HTTP API is the product |
| **UDS** | Style API portal chrome with brand tokens if you control CSS; don’t import a second UI kit |

---

### 9. VitePress ⭐ lean markdown docs

| | |
|--|--|
| **Pros** | Vite speed, simple config, Vue-powered, great DX for MD |
| **Cons** | Vue-centric theming (fine for content); fewer batteries than Docusaurus |
| **Choose when** | Small–medium eng docs site, guides, research publishing |
| **UDS** | Excellent for rendering research + principles from monorepo |

---

### 10. Fumadocs

| | |
|--|--|
| **Pros** | Modern Next docs framework, strong content pipeline, good DX 2025–2026 |
| **Cons** | Younger ecosystem than Docusaurus |
| **Choose when** | Next monorepo wants first-class docs app without Mintlify |
| **Pair** | Storybook still for components |

---

## Recommended UDS documentation architecture

| Layer | Platform | Contents |
|-------|----------|----------|
| **Agent + eng canon** | Git markdown | `AGENTS.md`, `agents/*`, `docs/design/*`, `DESIGN.md` |
| **Interactive components** | **Storybook** | `@uds/react`, tokens themes, a11y |
| **Optional public guidelines** | Starlight / VitePress / Docusaurus | Published principles, getting started |
| **Optional design portal** | zeroheight | Figma usage, brand narrative |
| **Optional product help** | Mintlify / GitBook | End-user product docs |
| **Optional API hub** | ReadMe / Mintlify OpenAPI | HTTP APIs |

```text
Never:
  Notion as token SSOT
  GitBook props tables that disagree with Storybook
  Second Storybook for “marketing components” using another kit
```

---

## Decision tree

```text
Documenting @uds/react components?
  → Storybook (required)

Documenting rules for humans + AI agents?
  → In-repo markdown (AGENTS.md, docs/design, decisions)
  → Optional publish via VitePress/Starlight/Docusaurus

Need a pretty customer-facing product manual?
  → Mintlify (or GitBook)
  → Not the DS token SSOT

Designers need Figma-centric portal?
  → zeroheight
  → Behavior/API still Storybook

API product with keys and explorer?
  → ReadMe or Mintlify OpenAPI

Next.js monorepo wants integrated docs app?
  → Fumadocs or Nextra
  → Keep Storybook separate

Only need simple eng docs site?
  → VitePress or Starlight

Tempted to move AGENTS.md only into Notion?
  → No — agents + CI + blame need git files
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Storybook for components; git markdown canon; VitePress/Starlight if publishing guides; Mintlify only for product help |
| **Domain** | DX |
| **Why** | Separates interactive UI, agent-readable policy, and customer docs without dual SSOT |
| **Rejected** | zeroheight-only system — weak for eng/agents and runtime truth |
| **Debt risk** | Low if conflict order respected; High if three sites invent props |
| **Source** | docs/research/top-docs-platforms-2026.md |
```

---

## Content ownership matrix

| Content | Owner | Primary store | Publish mirror |
|---------|-------|---------------|----------------|
| Tokens / radius / motion | DS eng | `@uds/tokens` + `design-system.md` | Storybook theme; optional site |
| Component API | DS eng | TypeScript + Storybook | — |
| Decision tables | DS eng | `agents/decisions/*` | Optional site excerpt |
| Brand story | Design | zeroheight or brand MD | Marketing site |
| Product how-to | Product/docs | Mintlify/GitBook | — |
| Research evidence | DS eng | `docs/research/*` | Optional |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Storybook for every public component | Undocumented facade exports |
| Keep `AGENTS.md` in git | Canon only in SaaS editors |
| Embed Storybook where useful | Fork props tables by hand in 3 tools |
| Version docs with code | Random Confluence paste as v1 |
| One playground | Storybook + custom Ladle + Styleguidist soup |
| Link conflict order from public docs | Let marketing site redefine radius |
| MDX/MD for long rules | Screenshots of Figma as only guidance |

---

## Storybook quality bar (UDS)

| Requirement | Detail |
|-------------|--------|
| **States** | default, hover/focus, disabled, loading, empty, error |
| **Themes** | light/dark + brand mode if applicable |
| **A11y addon** | axe on stories |
| **Naming** | Match package export names |
| **Docs page** | When / why / a11y notes / do-don’t |
| **No raw Radix** | Stories import `@uds/react` only |

---

## References

- Storybook documentation + addon-a11y  
- Docusaurus · Mintlify · Nextra · Starlight · VitePress · Fumadocs  
- zeroheight · GitBook · ReadMe  
- Chromatic (visual testing companion)  
- UDS conflict order: `agents/CONFLICT-ORDER.md`  
- Research index: `docs/research/README.md`  

**Last research pass:** 2026-07-17
