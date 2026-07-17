# Top SEO practices & tooling (2026 research)

**Purpose:** Make UDS-powered web apps discoverable and shareable without bolting on five SEO plugins that fight the Metadata API.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** Next.js Metadata / next-seo, sitemap, robots, Schema.org JSON-LD, Lighthouse SEO, Ahrefs/Semrush research, Search Console, OG images, canonical, i18n hreflang.  
**UI note:** SEO is mostly document head + content structure; UDS still owns readable type scale, contrast, and not hiding content only in canvas/JS traps.

Sources: Next.js Metadata API docs, Google Search Central, Schema.org, Lighthouse SEO audits, Ahrefs/Semrush platform docs, open-graph protocol, hreflang guidance.

---

## SEO layers (stack them in order)

| Layer | Job | Owner |
|-------|-----|-------|
| **1. Crawl access** | robots, sitemap, no accidental `noindex` | Engineering |
| **2. Canonical truth** | One preferred URL per document | Engineering |
| **3. Metadata** | title, description, robots, icons | Engineering + content |
| **4. Content & IA** | Headings, copy, internal links | Content / product |
| **5. Structured data** | JSON-LD types Google understands | Engineering |
| **6. Performance / CWV** | LCP, INP, CLS — ranking/UX correlate | Engineering |
| **7. Off-site / research** | Backlinks, keywords, competitors | Marketing (Ahrefs/Semrush) |
| **8. Measurement** | Search Console, analytics | Marketing + eng |

**Rule:** Fix layers 1–3 before buying more SEO SaaS.

---

## Top toolkit (2026)

| # | Tool / practice | Role | Stance |
|---|-----------------|------|--------|
| **1** | **Next.js Metadata API** | First-party titles, OG, robots, alternates | ⭐ **Default on Next** |
| **2** | **[next-seo](https://github.com/garmeeh/next-seo)** / similar helpers | Older/pages or multi-framework patterns | Use if not on App Router Metadata |
| **3** | **Sitemap** (`app/sitemap.ts` or static) | URL inventory for crawlers | ⭐ Required for non-trivial sites |
| **4** | **robots.txt** (`app/robots.ts`) | Crawl allow/deny | ⭐ Required |
| **5** | **Schema.org JSON-LD** | Rich results eligibility | ⭐ Key pages |
| **6** | **Lighthouse SEO + CWV** | Automated hygiene + perf signals | ⭐ CI / pre-release |
| **7** | **Google Search Console** | Indexation, queries, issues | ⭐ Source of truth |
| **8** | **Ahrefs / Semrush** | Keyword & competitive research | ⭐ Research (marketing) |
| **9** | **OG images** (dynamic `opengraph-image`) | Social/link preview quality | ⭐ Marketing pages |
| **10** | **Canonical + hreflang** | Duplicates & locales | ⭐ When multi-URL/i18n |

**Honorable:** Bing Webmaster Tools, Plausible/GA for landing funnels, Screaming Frog (crawls), Sanitized `next-sitemap` for non-App-Router, Prerender strategies for heavy CSR (prefer SSR/SSG instead).

---

## Next.js Metadata API vs next-seo

| | **Metadata API** (App Router) | **next-seo** |
|--|------------------------------|--------------|
| **Where** | `layout.tsx` / `page.tsx` `metadata` / `generateMetadata` | Component `<NextSeo />` / DefaultSeo |
| **2026 default** | ⭐ Yes for App Router | Legacy Pages Router or non-Next |
| **Dynamic data** | `generateMetadata` async | Props per page |
| **OG/Twitter** | Built-in fields + file conventions | Props |
| **Robots / alternates** | First-class | Supported |
| **Debt** | Low — framework native | Med if dual with Metadata API |

**Rule:** On App Router, **don’t use both** Metadata API and next-seo for the same page. One owner of `<head>`.

### Metadata checklist (every indexable page)

| Field | Rule |
|-------|------|
| **`title`** | Unique; brand template (`%s · Product`) |
| **`description`** | Human, ~150 chars, not keyword spam |
| **`robots`** | Index only what should rank; `noindex` app shells/auth |
| **`alternates.canonical`** | Absolute preferred URL |
| **`openGraph`** | title, description, url, images, type, locale |
| **`twitter`** | card + image parity |
| **`icons` / manifest** | Consistent brand |

---

## Sitemap & robots

### Sitemap

| Practice | Detail |
|----------|--------|
| **Include** | Canonical marketing + docs + public content URLs |
| **Exclude** | Auth pages, app dashboards, infinite filter URLs, preview tokens |
| **Dynamic** | `app/sitemap.ts` from CMS/DB |
| **Size** | Split if huge; use sitemap index |
| **Update** | `lastModified` when content changes |
| **Submit** | Search Console |

### robots.txt

| Practice | Detail |
|----------|--------|
| **Allow** public marketing | |
| **Disallow** private app routes, APIs, preview | |
| **Sitemap URL** | Absolute `https://example.com/sitemap.xml` |
| **Staging** | Entire staging host `Disallow: /` + auth |
| **Don’t** | Block assets required to render (CSS/JS) if you care about rendering — modern Google usually renders, still don’t be clever |

```text
# Intent sketch (product-specific)
User-agent: *
Allow: /
Disallow: /app/
Disallow: /api/
Sitemap: https://example.com/sitemap.xml
```

---

## Schema.org JSON-LD

| Type | Use on |
|------|--------|
| **Organization** | Sitewide footer/home |
| **WebSite** + SearchAction | Home (if site search exists) |
| **Article** / **BlogPosting** | Blog/docs articles |
| **Product** / **Offer** | Commerce |
| **FAQPage** | True FAQ content (not spam) |
| **BreadcrumbList** | Nested IA |
| **SoftwareApplication** | Product landing if accurate |

**Rules:**

- Prefer **JSON-LD** in the document (Next: JSON-LD `<script type="application/ld+json">`)
- Must match **visible** content (no invisible keyword schema)
- Validate with Google rich results / schema testers
- One clear primary entity per page; don’t dump every type

---

## Lighthouse SEO (hygiene, not strategy)

| Audit area | Action |
|------------|--------|
| Document has title/description | Metadata API |
| Crawlable links | Real `<a href>` not click-only divs |
| robots validity | Don’t block everything |
| Image alt | Meaningful alts (UDS content rules) |
| hreflang validity | If used |
| Font legible / viewport | Layout + tokens |

**Pair with CWV:** LCP (hero image/font), INP (JS discipline), CLS (image dimensions — see media research). SEO tooling without performance is incomplete.

---

## Ahrefs / Semrush (research, not runtime)

| Use for | Don’t use for |
|---------|----------------|
| Keyword difficulty & intent | Runtime page generation logic |
| Competitor gap analysis | As only source of truth vs Search Console |
| Backlink audits | Replacing technical SEO fixes |
| Content brief inputs | Stuffing density scores into UI copy |

**Stance:** Marketing owns these; engineering exposes clean URLs, performance, and metadata. **No** hard dependency in the app monorepo required.

---

## Google Search Console (measurement SSOT)

| Check regularly | Why |
|-----------------|-----|
| Index coverage / pages | Find `noindex`, soft 404, duplicates |
| Performance queries | What actually ranks |
| Experience / CWV reports | Field data |
| Sitemaps | Submission status |
| Manual actions / security | Emergencies |
| International targeting / hreflang issues | i18n sites | 

**Also:** Bing Webmaster Tools if Bing traffic matters.

---

## OG images

| Approach | When |
|----------|------|
| **Static OG per major page** | Simple marketing |
| **Next `opengraph-image.tsx` / ImageResponse** | Dynamic titles, docs, blog |
| **Design system aligned** | Use brand colors/tokens; avoid purple slop gradients (UDS anti-slop) |
| **Size** | 1200×630 common; keep text large |
| **Cache** | Stable URLs or versioned; social crawlers cache hard |

**Twitter/X:** Set `twitter:card` (`summary_large_image`) and matching image.

---

## Canonical URLs

| Scenario | Canonical |
|----------|-----------|
| Trailing slash variants | Pick one sitewide policy |
| `www` vs apex | Redirect + canonical to preferred |
| UTM / sort / filter params | Canonical to clean URL |
| HTTP → HTTPS | Always |
| Paginated series | Per Google’s current guidance; don’t canonicalize all to page 1 blindly if pages are unique |
| AMP or reprints | Point to preferred primary |

**Hard rule:** Redirects + canonical should **agree**. Conflicting signals waste crawl budget.

---

## i18n & hreflang

| Practice | Detail |
|----------|--------|
| **`hreflang` alternates** | Every language/region version references all siblings + `x-default` |
| **Next** | `alternates.languages` in Metadata API |
| **URL strategy** | `/en/...` vs subdomains vs ccTLD — pick one; document |
| **Content** | Real translations; don’t auto-translate thin spam |
| **Canonical** | Each locale self-canonical + hreflang cluster |
| **UI** | Language switcher uses real links (crawlable) |

See also: [`top-i18n-libraries-2026.md`](./top-i18n-libraries-2026.md).

---

## App Router vs marketing site split

| Surface | SEO stance |
|---------|------------|
| **Marketing / docs / blog** | Full index, rich metadata, schema |
| **Authenticated app** | `noindex`, behind auth, not in sitemap |
| **Public user content** | Index only if product intends; moderation + canonical |
| **Preview deployments** | `noindex` + robots deny |

---

## Comparison matrix (implementation)

| Concern | Simple optimal | Hidden debt |
|---------|----------------|-------------|
| Titles | Metadata API templates | Manual tags in 3 libraries |
| Sitemap | `app/sitemap.ts` | Stale hand XML |
| Social | OG file routes | Screenshot PNGs nobody updates |
| i18n | `alternates.languages` | hreflang only in blog post |
| Research | Search Console + one of Ahrefs/Semrush | Five overlapping SEO SaaS |
| SPA-only CSR | Avoid for indexable content | Prerender hacks forever |

---

## Decision tree

```text
Next.js App Router site?
  → Metadata API + sitemap.ts + robots.ts
  → Not next-seo in parallel

Pages Router / other framework?
  → next-seo or framework head API — one only

Multi-locale?
  → hreflang via alternates + self-canonicals + real translations

Need rich results?
  → JSON-LD matching visible content (Article/Org/Product/FAQ as appropriate)

Measuring indexation?
  → Google Search Console first

Keyword / competitor research?
  → Ahrefs or Semrush (marketing) — not both full seats unless org size warrants

Social previews weak?
  → Dynamic OG images aligned to brand tokens

App routes ranking by accident?
  → noindex + remove from sitemap
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Next Metadata API + sitemap/robots + JSON-LD on key pages + Search Console |
| **Domain** | Stack / Content |
| **Why** | Framework-native head tags, crawl hygiene, measurable indexation — no plugin pile |
| **Rejected** | next-seo + Metadata dual — conflicting head ownership |
| **Debt risk** | Low |
| **Source** | docs/research/top-seo-2026.md |
```

---

## Recommended stack with UDS

| Layer | Pick |
|-------|------|
| **Head tags** | Next **Metadata API** / `generateMetadata` |
| **Sitemap / robots** | `app/sitemap.ts`, `app/robots.ts` |
| **Schema** | JSON-LD components on marketing/docs |
| **OG** | `opengraph-image` with brand-safe layout (no anti-slop gradients) |
| **i18n SEO** | `alternates.languages` + hreflang-complete cluster |
| **Research** | Ahrefs **or** Semrush |
| **Measurement** | Search Console (+ Bing optional) |
| **Quality gate** | Lighthouse SEO + CWV in CI |
| **UI content** | Real headings (`Heading` roles), alt text, crawlable links |

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **One head owner** | Metadata API *or* next-seo, not both |
| **noindex private app** | Dashboards are not blog posts |
| **Canonical consistency** | Align redirects, sitemap, and link graph |
| **Schema honesty** | Visible content only |
| **CWV is SEO-adjacent** | Optimize LCP/INP/CLS |
| **i18n completeness** | Broken hreflang clusters worse than none |
| **Content > tools** | SaaS research doesn’t fix thin pages |
| **Anti-slop OG** | No purple chrome gradients as “premium” previews |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Unique titles/descriptions | Same title on 200 pages |
| Sitemap of canonical URLs | Include faceted infinite URLs |
| JSON-LD for real entities | Hidden keyword schema |
| Search Console weekly (or alerts) | Guess why you dropped |
| Crawlable language switcher | JS-only locale with no URL |
| `noindex` staging | Hope robots never find Vercel previews |
| One research suite | Ahrefs + Semrush + 3 rank trackers for a 5-page site |

---

## Minimal launch checklist

- [ ] Production host preferred domain (apex/www) + HTTPS  
- [ ] Metadata defaults in root layout + per-page overrides  
- [ ] `robots.ts` + `sitemap.ts` live and submitted  
- [ ] Canonical on key templates  
- [ ] OG/Twitter images on marketing home + pricing + blog  
- [ ] Organization JSON-LD  
- [ ] Search Console verified  
- [ ] Staging `noindex`  
- [ ] Lighthouse SEO clean on home + one article  
- [ ] If i18n: hreflang + `x-default` verified  

---

## References

- Next.js Metadata, sitemap, robots, opengraph-image documentation  
- Google Search Central — crawlers, canonical, hreflang, structured data  
- Schema.org type documentation  
- Open Graph protocol  
- Lighthouse SEO category docs  
- Ahrefs & Semrush product documentation (research workflows)  
- next-seo repository (Pages Router / legacy patterns)  

**Last research pass:** 2026-07-17
