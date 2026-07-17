# Top CMS & content platforms (2026 research)

**Purpose:** Pick **where product content lives** (marketing, docs, blog, in-app copy) for apps using UDS — without letting the CMS dictate a second UI kit.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Headless CMS returns **data**; presentation is always `@uds/react` / `.uds-*` / your app. Never ship Sanity/Contentful preview chrome as production brand.  
**NDOS path:** Sanity or Payload for structured product content; Keystatic/MDX for docs-in-git; WordPress headless only if editorial org already lives there.

Sources: Sanity / Payload / Contentful / Strapi / Directus / Keystatic / Contentlayer / Tina / Storyblok comparisons 2025–2026, headless CMS market guides, Next.js content tutorials.

---

## Content shapes (pick honestly)

| Shape | Examples | Best homes |
|-------|----------|------------|
| **Marketing pages** | Landing, pricing, blog | Sanity, Storyblok, Contentful, WP headless |
| **Product docs** | API docs, guides | MDX / Keystatic / git-based |
| **In-app structured content** | Help tips, feature copy, status banners | Payload / Sanity / Flags+copy or git |
| **Media library** | Images, video posters | CMS + CDN (see media research) |
| **Multi-locale editorial** | 12 languages, translation workflow | Contentful, Sanity, Storyblok |
| **Developer-owned content** | Changelog in repo | MDX / Keystatic / Tina |

**Rule:** One primary CMS for editorial. Docs may be git-based **alongside** — not three headless vendors.

---

## Hard rules

| Rule | Why |
|------|-----|
| **CMS ≠ UI kit** | Render with UDS; ignore vendor page builders in product app |
| **Schema is product** | Unstructured “blob HTML” becomes unstyleable debt |
| **Preview is required** | Editors need draft → preview against real UDS chrome |
| **Images via CDN** | CMS asset pipeline + responsive transforms (Sharp/ImageKit/etc.) |
| **Secrets server-side** | Preview tokens never in client bundles |
| **Don’t put tokens in CMS** | Design tokens stay in `@uds/tokens` |
| **Empty/error for content fetch** | Network/CMS outage still needs UDS states |
| **Personalization ≠ free HTML** | Structured fields + app logic |

---

## Top 10

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[Sanity](https://www.sanity.io)** | Headless, content lake + Studio | Structured content, custom studio, real-time | ⭐ **Default structured editorial** |
| **2** | **[Payload](https://payloadcms.com)** | Code-first CMS (Next-native era) | TS monorepo, own DB, admin in your app | ⭐ **Default code-first / own data** |
| **3** | **[Contentful](https://www.contentful.com)** | Enterprise headless SaaS | Large editorial orgs, locales, governance | Enterprise editorial |
| **4** | **[Strapi](https://strapi.io)** | OSS Node CMS | Self-host classic headless, plugins | Self-host generalist |
| **5** | **[Directus](https://directus.io)** | DB wrapper CMS/API | Existing SQL DB → instant API + admin | ⭐ DB already exists |
| **6** | **[Keystatic](https://keystatic.com)** | Git-based CMS | Next/Astro content in repo | ⭐ Docs/marketing in git |
| **7** | **MDX + Contentlayer** (or successors) | Git + typegen | Developer blogs/docs, typed frontmatter | ⭐ Dev-owned content |
| **8** | **WordPress headless** | Legacy editorial giant | Existing WP editorial teams | Only if org already WP |
| **9** | **[Tina](https://tina.io)** | Git-backed visual editing | MDX with live edit UX | Git + editor UX |
| **10** | **[Storyblok](https://www.storyblok.com)** | Visual headless | Marketers want component storyboard | Visual CMS; map blocks → UDS |

**Honorable:** Hygraph (GraphQL content), Prismic (slices), Notion-as-CMS (fragile), Ghost headless, Decap, Forestry legacy → Tina path, Builder.io / Plasmic (page builders — high dual-UI risk), CloudCannon.

---

## Comparison matrix

| CMS | Data ownership | Editor UX | Schema DX | Next/React fit | Self-host | Debt if misused |
|-----|----------------|-----------|-----------|----------------|-----------|-----------------|
| **Sanity** | Cloud / portable | Excellent Studio | GROQ + schemas | **Excellent** | Studio yes; care on backend | Freeform portable text chaos |
| **Payload** | **Your DB** | Good admin | **TS code-first** | **Best monorepo** | **Yes** | Building a second product in CMS |
| **Contentful** | Vendor | Strong | UI + migrations | Excellent | No | Cost + lock-in |
| **Strapi** | Yours | Good | UI + code | Good | **Yes** | Plugin/version upgrades |
| **Directus** | **Your SQL** | Strong | DB-driven | Good | **Yes** | Treating as app framework forever |
| **Keystatic** | **Git** | Good enough | Config schemas | Great (Next) | N/A (git) | Large non-dev editorial orgs |
| **MDX/Contentlayer** | **Git** | PR-based | Frontmatter types | Excellent | N/A | No real editorial workflow |
| **WP headless** | Yours / host | **Familiar** | WP-ish | Via REST/GraphQL | Yes | Theme plugins + dual stack |
| **Tina** | Git | Visual | Schema | Good | Cloud/git | Scale of huge teams |
| **Storyblok** | Vendor | **Visual** | Components | Good | No | Blocks that ignore UDS |

---

## Deep dives

### 1. Sanity ⭐ structured editorial default

| | |
|--|--|
| **What** | Content platform with highly customizable Studio; GROQ queries; real-time |
| **Pros** | Best-in-class structured content modeling; portable text; previews; ecosystem |
| **Cons** | Pricing at scale; GROQ learning; ops for private datasets |
| **Debt** | Low–Med if schemas stay disciplined |
| **Choose when** | Marketing + product content, multiple content types, custom editorial UX |
| **UDS** | Map Sanity block content → UDS Typography / Prose components; never raw CMS CSS |

---

### 2. Payload ⭐ code-first / own DB

| | |
|--|--|
| **What** | TypeScript CMS you run (often on Next); collections as code; your database |
| **Pros** | Ownership; monorepo-native; auth/access control in code; no per-seat CMS tax early |
| **Cons** | You operate DB/backups; admin UX is eng-shaped |
| **Debt** | Low for TS teams |
| **Choose when** | Product + content share one Next monorepo; compliance wants data in your VPC |
| **UDS monorepo** | Excellent neighbor to `@uds/*` packages |

---

### 3. Contentful

| | |
|--|--|
| **Pros** | Enterprise features, locales, roles, reliability, ecosystem |
| **Cons** | Cost; modeling limits vs Sanity flexibility; vendor lock |
| **Debt** | Med–High commercial |
| **Choose when** | Large editorial org, procurement already Contentful |

---

### 4. Strapi

| | |
|--|--|
| **Pros** | Popular OSS; REST/GraphQL; plugins; self-host |
| **Cons** | Upgrade paths historically painful; less “content lake” sophistication than Sanity |
| **Debt** | Med |
| **Choose when** | Team wants classic self-host Node CMS with admin UI |

---

### 5. Directus ⭐ wrap existing SQL

| | |
|--|--|
| **What** | Instant admin + API over your database |
| **Pros** | Don’t migrate data into a CMS product; great for internal tools + content tables |
| **Cons** | Content modeling is table modeling; not always marketer-first |
| **Debt** | Low if DB is already SSOT |
| **Choose when** | Postgres already holds the content domain |

---

### 6. Keystatic ⭐ git CMS for Next

| | |
|--|--|
| **What** | Git-based content admin that commits to the repo |
| **Pros** | PRs for content; no separate DB; works with Markdoc/JSON/YAML |
| **Cons** | Not ideal for huge non-technical newsrooms |
| **Debt** | Low |
| **Choose when** | Docs, changelog, marketing copy owned by eng/design |

---

### 7. MDX + Contentlayer (and successors)

| | |
|--|--|
| **What** | Markdown/MDX in repo + type-safe content layer at build |
| **Pros** | Free; versioned; perfect for design-system docs and blogs |
| **Cons** | Contentlayer maintenance history → verify current recommended toolchain (Contentlayer alternatives / next-mdx / Velite / etc.) |
| **Debt** | Low for dev docs |
| **Choose when** | UDS docs site, engineering blogs, no dedicated editors |
| **2026 note** | Treat “Contentlayer” as the *pattern* (typed git content); pick the actively maintained generator |

---

### 8. WordPress headless

| | |
|--|--|
| **Pros** | Editors already trained; huge plugin world; hiring pool |
| **Cons** | Security/plugins surface; WP-isms leak into schemas; dual hosting |
| **Debt** | **High** for greenfield if team isn’t already WP |
| **Choose when** | Org mandate or existing WP content empire |
| **UDS** | REST/GraphQL → map fields to UDS; do not theme with WP themes |

---

### 9. Tina

| | |
|--|--|
| **Pros** | Visual editing on top of git/MDX; good DX for hybrid teams |
| **Cons** | Cloud features pricing; scale of enterprise editorial |
| **Debt** | Low–Med |
| **Choose when** | Want git SSOT with friendlier edit UX than raw PRs |

---

### 10. Storyblok

| | |
|--|--|
| **Pros** | Visual editor, component storyboard marketers understand |
| **Cons** | Blocks can become a parallel design system |
| **Debt** | **High** if blocks ≠ UDS components |
| **Choose when** | Marketing site with heavy non-dev composition **and** you enforce block→UDS mapping |
| **Hard rule** | Every Storyblok blok maps 1:1 to a UDS/section component — no free styling kit |

---

## Presentation architecture (UDS)

```text
CMS / git content
    → typed client (SDK or generated types)
    → map to domain models
    → render with @uds/react + semantic tokens
    → images via next/image or CDN transforms
```

| Content field | Render with |
|---------------|-------------|
| Title / body | UDS Heading / Text / prose |
| CTA | UDS Button (link variant) |
| Status callout | UDS status: icon + label + color |
| Card grid | UDS surfaces (`bg-card`, radius tokens) |
| Rich text | Controlled portable text / MDX components map |

**Banned:** CMS-injected arbitrary CSS, Inter-only marketing override fighting brand tokens, purple gradient hero blocks as system default.

---

## Decision tree

```text
Content mostly docs/changelog owned by engineers?
  → MDX/typed git content or Keystatic

Need full editorial studio, structured types, marketing + product?
  → Sanity

TS monorepo, own Postgres, want CMS as code?
  → Payload

SQL database already is the content?
  → Directus

Enterprise newsroom + locales + existing Contentful?
  → Contentful

Marketers demand visual page builder?
  → Storyblok only with strict UDS block mapping
  → else Sanity + page builder sections as data

Org lives in WordPress already?
  → WordPress headless + UDS front-end

Want git SSOT with nicer editor than raw MDX?
  → Tina or Keystatic

Self-host classic Node CMS without Payload?
  → Strapi
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Sanity for marketing/product content; MDX/Keystatic for engineering docs |
| **Domain** | Stack · Content |
| **Why** | Structured schemas + excellent studio; docs stay versioned in git |
| **Rejected** | Storyblok freeform blocks — dual design system risk |
| **Debt risk** | Low–Med — enforce portable text → UDS component map |
| **Source** | docs/research/top-cms-2026.md |
```

---

## Recommended with UDS stacks

| Need | Pick |
|------|------|
| **Design system docs (this monorepo)** | MDX / Storybook + git |
| **Product marketing site** | Sanity or Payload |
| **SaaS in-app help content** | Payload/Sanity structured | 
| **Enterprise multi-locale** | Contentful or Sanity |
| **Existing Postgres domain data** | Directus |
| **Editor team on WordPress** | WP headless |
| **Visual marketing composition** | Storyblok **with** UDS block contract |

---

## Preview & draft workflow

| Step | Requirement |
|------|-------------|
| Draft content | Editors write without publishing |
| Preview URL | Renders **real** app chrome + UDS |
| Auth | Preview token server-only |
| ISR/on-demand revalidation | Publish webhook → revalidate paths |
| Fallback | UDS error/empty if CMS down |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Structured fields + component map | `richTextHtml` dumped into `dangerouslySetInnerHTML` without sanitize |
| One editorial system of record | Sanity + Contentful + WP for same site |
| Own presentation in UDS | Ship CMS theme as product UI |
| CDN images + dimensions | Hotlink multi-MB PNGs |
| Preview with design system | Preview only in vendor iframe skin |
| Type content at boundary | `any` everywhere from CMS SDK |
| Plan locales early if needed | Bolting i18n onto freeform blobs later |

---

## Checklist

- [ ] Content schema reviewed like API schema  
- [ ] Component map doc (CMS type → UDS component)  
- [ ] Preview against production-like styles  
- [ ] Revalidation / webhook path  
- [ ] Asset CDN and size limits  
- [ ] Roles: who can publish  
- [ ] Offline/error UI for content fetches  
- [ ] No design tokens stored as CMS “brand colors” SSOT  

---

## References

- Sanity, Payload, Contentful, Strapi, Directus official docs  
- Keystatic, Tina, Storyblok product docs  
- Next.js content & MDX guides; typed content layer ecosystem posts  
- Headless CMS comparison roundups 2025–2026  
- UDS presentation rules: `AGENTS.md`, `agents/BANNED-PATTERNS.md`  

**Last research pass:** 2026-07-17
