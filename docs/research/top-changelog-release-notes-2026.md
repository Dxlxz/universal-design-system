# Top changelogs & release notes (2026 research)

**Purpose:** Design **Keep a Changelog discipline, in-app What’s New, Changesets-generated notes, and marketing vs engineering changelogs** so UDS and consumer apps communicate change without doc drift or dual unmaintained “news” systems.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** In-app What’s New is a **product surface** (dialog/page with empty/loading/error) using UDS components — not a third-party iframe with alien chrome. Status for “New” badges = label + optional info chip, not emoji-only.  
**Default:** **Keep a Changelog + SemVer** for eng artifacts; **Changesets** for monorepo package releases; **curated human “What’s New”** for end users (short, benefit-led); don’t auto-dump every commit into customer UI.

Sources: Keep a Changelog; Semantic Versioning; Changesets; GitHub Releases; Linear/Vercel/Notion “What’s New” patterns; conventional commits debates; docs-as-product 2025–2026. Companions: [`top-package-publish-registry-2026.md`](./top-package-publish-registry-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md) · [`top-naming-standardization-versioning-docs-2026.md`](./top-naming-standardization-versioning-docs-2026.md) · [`../governance/versioning.md`](../governance/versioning.md) · [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md) · [`top-onboarding-tours-2026.md`](./top-onboarding-tours-2026.md).

---

## Core problems (don’t mix them)

| Problem | Audience | Prefer |
|---------|----------|--------|
| **What changed in the package?** | Engineers, integrators | `CHANGELOG.md` / GitHub Release ⭐ |
| **What should users notice?** | End users, admins | Curated What’s New ⭐ |
| **What do we market?** | Prospects, launch | Marketing release notes / blog |
| **What broke?** | Integrators | Migration guide + SemVer major |
| **Monorepo many packages** | Maintainers | Changesets ⭐ |
| **In-app education** | Existing users | What’s New modal/page + optional badge |
| **Commit spam** | Everyone | Don’t auto-publish raw commits as UX |

**Hard rule:** **Engineering changelog ≠ marketing notes ≠ in-app What’s New.** Same release may feed all three; each has different **voice, granularity, and retention**.

---

## Hard rules

| Rule | Why |
|------|-----|
| **SemVer for packages** | Trust & tooling |
| **Keep a Changelog structure** | Scannable categories |
| **Human curation for customers** | Commits are not UX copy |
| **One in-app What’s New system** | Dual banners + modal + email chaos |
| **Link to migrations on breaking** | Don’t hide breaks in “Improvements” |
| **Date + version identity** | Traceability |
| **Unreleased section** | WIP visibility for eng |
| **Don’t require users to read eng changelog** | Wrong altitude |
| **Empty/loading/error** for remote What’s New feed | Required |
| **A11y for “New” UI** | Focus, dismiss, don’t trap |
| **i18n plan** if product is localized | Notes are content |
| **UDS monorepo: Changesets when publishing** | Align governance |

---

## Top patterns & tools (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **[Keep a Changelog](https://keepachangelog.com)** | Format | Human eng changelogs | ⭐ **Default format** |
| **2** | **[Semantic Versioning](https://semver.org)** | Version rules | Packages & APIs | ⭐ **Default** |
| **3** | **[Changesets](https://github.com/changesets/changesets)** | Monorepo release | Multi-package notes + version bump | ⭐ **UDS packages** |
| **4** | **GitHub Releases** | Distribution | Tagged release + assets | ⭐ Pair with changelog |
| **5** | **Curated What’s New (in-app)** | Product UX | End-user education | ⭐ Short, benefit-led |
| **6** | **Conventional Commits → generated notes** | Automation | High-volume eng notes | Assist; don’t replace curation for users |
| **7** | **Migration guides** | Docs | Breaking majors | ⭐ Required on major |
| **8** | **Marketing changelog / blog** | GTM | Launches, SEO | Separate voice |
| **9** | **Email digest “new this month”** | Lifecycle | Re-engage | Opt-in norms |
| **10** | **RSS/Atom for eng releases** | Subscribe | Power users / status | Optional |

**Honorable:** `release-please`, semantic-release, git-cliff, towncrier, Notion release DB, LaunchDarkly “new” coupled to flags (careful), App Store “What’s New” field (mobile), Discord #releases.

---

## Comparison matrix — three artifacts

| Artifact | Audience | Granularity | Voice | Cadence | SSOT |
|----------|----------|-------------|-------|---------|------|
| **CHANGELOG.md / package notes** | Devs | PR-level features/fixes | Technical, precise | Every release | ⭐ Eng |
| **In-app What’s New** | End users | 1–5 highlights | Benefit, plain language | When UX-visible changes | Product content |
| **Marketing notes / blog** | Market | Narrative themes | Brand, aspirational | Launches | GTM |

| Auto-generate from commits? | Eng changelog | What’s New | Marketing |
|----------------------------|---------------|------------|-----------|
| Useful as draft | ⭐ Often | Weak | Weak |
| Ship without edit | Risky | ❌ | ❌ |

---

## Keep a Changelog (eng default)

### Categories

| Category | Use |
|----------|-----|
| **Added** | New features |
| **Changed** | Changes in existing functionality |
| **Deprecated** | Soon-to-remove |
| **Removed** | Removed |
| **Fixed** | Bug fixes |
| **Security** | Vulnerability fixes |

### Shape

```markdown
# Changelog

## [Unreleased]

## [1.2.0] - 2026-07-17
### Added
- …
### Fixed
- …

## [1.1.0] - 2026-06-01
…
```

| Rule | Practice |
|------|----------|
| **Latest first** | Newest at top |
| **Compare links** optional | GitHub compare URLs |
| **Yanked** | Mark bad releases if needed |
| **No PR spam** | Group; don’t list 80 “fix typo” |

---

## SemVer (practical)

| Bump | When | User expectation |
|------|------|------------------|
| **MAJOR** | Breaking API / contract | Must read migration |
| **MINOR** | Backward-compatible feature | Safe to adopt |
| **PATCH** | Backward-compatible fix | Safe |
| **0.x** | Pre-stable (UDS 0.x OK) | Breaks allowed but document |

**UI libraries:** Removing a component prop = major (or deprecation cycle per governance). Visual token changes that break consumers = treat as breaking when you promised stability.

Pair [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md).

---

## Changesets (monorepo) ⭐

| | |
|--|--|
| **What** | PR adds a markdown “changeset” describing impact + bump type; release aggregates |
| **Pros** | Multi-package versioning; forces human summary; CI-friendly |
| **Cons** | Discipline; noisy if every chore needs one (configure ignore) |
| **UDS** | ⭐ When `@uds/*` publish pipeline lands |
| **Output** | Changelog entries + version bumps + optional GitHub Release |

```text
PR → .changeset/*.md → CI release PR/tag → CHANGELOG + npm publish
```

**Hard rule:** Changeset **summary is eng-facing**. Rewrite for What’s New if the same work is user-visible.

---

## In-app What’s New

### When to show

| Trigger | Pattern |
|---------|---------|
| **First session after release** | Modal or slide-over once ⭐ |
| **Badge on help/bell** | Quiet rediscovery |
| **Changelog page** | `/whats-new` always available |
| **Per-feature spotlight** | Onboarding checklist — not every patch |

### Content rules

| Do | Don’t |
|----|-------|
| 1–5 items max per blast | Dump full eng changelog |
| Benefit-led titles | “Refactor auth middleware” |
| Screenshot/GIF optional | Purple gradient hero slop |
| Link “Learn more” | Trap in endless carousel |
| Dismiss persistent (server/local) | Re-show every refresh |
| Version or date stamp | Undated mysteries |

### Anatomy (UDS)

```text
[What’s New — June 2026]
  • Title — one-line benefit
    Short body (optional media)
  Primary: Got it / Explore
  Secondary: Full release notes (eng or docs)
```

| State | UI |
|-------|-----|
| **Loading** | Skeleton cards |
| **Empty** | “You’re up to date” |
| **Error** | Retry; fail soft (don’t block app) |
| **Unread** | Badge with count or “New” label + icon |

**Hard rule:** What’s New **must not block** critical path (login, checkout) more than once with clear dismiss. Prefer non-modal page for dense products.

---

## Marketing vs eng

| Dimension | Eng | Marketing |
|-----------|-----|-----------|
| **Accuracy** | Highest | High but thematic |
| **Breaking changes** | Explicit | “Improved” only if not lying — link eng notes |
| **Internal refactors** | Optional short | Omit |
| **SEO** | Low | High (blog) |
| **Legal/security** | Security section | Coordinated disclosure timing |

**Never** contradict eng notes (“no breaking changes”) when SemVer major shipped.

---

## Automation spectrum

| Approach | Eng effort | Quality | Choose |
|----------|------------|---------|--------|
| **Fully manual CHANGELOG** | High | High if staffed | Small repos |
| **Changesets per PR** ⭐ | Med | High | Monorepos |
| **Conventional commits → cliff/release-please** | Low | Med | High PR volume |
| **Auto + human edit gate** | Med | **Best** | ⭐ Releases that customers see |
| **Raw commit list as What’s New** | Lowest | Poor | ❌ |

---

## Deep dives

### 1. Deprecation communication

| Channel | Content |
|---------|---------|
| **CHANGELOG Deprecated** | What + remove version target |
| **JSDoc / types** | `@deprecated` |
| **Docs** | Migration path |
| **What’s New** | Only if user-visible behavior changes |
| **Runtime warning** | Dev-only once |

Governance research owns policy; this doc owns **note placement**.

---

### 2. Security releases

| Practice | Why |
|----------|-----|
| **Security section** in changelog | Scannable |
| **Credit / CVE** when public | Norms |
| **Don’t tip exploit before patch** | Coord disclosure |
| **Patch version** usually | Unless break required |

---

### 3. Multi-audience product (B2B)

| Audience | Artifact |
|----------|----------|
| **Admins** | What’s New + email optional |
| **End users** | Shorter; only UX they see |
| **Integrators / API** | Eng changelog + OpenAPI diff |
| **Design system consumers** | Package CHANGELOG + Storybook |

---

### 4. “New” badges in UI

| Rule | Practice |
|------|----------|
| **TTL** | Auto-expire badge (e.g. 14–30 days) |
| **Dismiss** | Per-user |
| **A11y** | Not color-only; text “New” |
| **Don’t** | Badge every nav item forever |

---

## Decision tree

```text
Is this a package / API release?
  → SemVer + Keep a Changelog (Changesets if monorepo) ⭐

Is change user-visible in the app?
  → YES: add curated What’s New item (short)
  → NO: eng changelog only

Breaking for integrators?
  → MAJOR + migration guide + explicit Removed/Changed

Need marketing launch?
  → Separate blog/notes from eng truth; link back

In-app surface?
  → Page always-on + optional one-shot dialog; never block critical flows repeatedly
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Keep a Changelog + SemVer + Changesets for @uds/*; curated in-app What’s New for product apps |
| **Domain** | Changelogs / release notes |
| **Why** | Separates eng truth from user education; monorepo-ready; avoids commit spam UX |
| **Rejected** | Auto-dump commits into modal; marketing-only vague notes without eng SSOT |
| **Debt risk** | Low |
| **Source** | docs/research/top-changelog-release-notes-2026.md |
```

---

## UDS UI notes

| Concern | Practice |
|---------|----------|
| **Dialog/page** | `@uds/react` Dialog or route; card surfaces |
| **Media** | Simple screenshots; no purple SaaS gradient chrome |
| **Badge** | Info/neutral chip + “New” text |
| **Typography** | Heading hierarchy; readable body |
| **Motion** | Enter ≤ overlay tier; reduced motion |
| **Facade** | No second “announcement kit” vendor skin |
| **Toasts** | Optional “See what’s new” once — one toaster |

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Customer modal = git log | Unreadable, scary |
| No changelog at all | Integrator pain |
| “Miscellaneous bug fixes” only forever | No trust signal |
| Breaking change buried in Fixed | Betrayal |
| Three What’s New widgets | Dual chrome + dismiss state hell |
| Undismissable blocking popup | Dark pattern |
| Emoji-only “new” 🔥 | Status/a11y debt |
| Changelog in Discord only | Not durable SSOT |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Curate user notes | Paste PR titles raw |
| Version + date | Floating undated claims |
| Migration on break | Silent break |
| Changesets in monorepo | Manual version chaos across packages |
| Expire “New” badges | Permanent glitter |
| Link eng details | Make marketers invent API claims |
| i18n user-facing notes | English-only when app is localized |
| Store dismiss server-side for multi-device | LocalStorage only if product is single-device |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| **Modal** | Focus trap; Escape; return focus |
| **Live region** | Don’t announce every badge on load |
| **Media** | Alt text for screenshots |
| **Lists** | Semantic lists for note items |
| **Language** | Plain language; expand acronyms |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-package-publish-registry-2026.md`](./top-package-publish-registry-2026.md) | Publish + Changesets plumbing |
| [`top-cicd-2026.md`](./top-cicd-2026.md) | Release workflows |
| [`top-design-system-governance-2026.md`](./top-design-system-governance-2026.md) | Deprecation & semver policy |
| [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md) | Hosting long-form notes |
| [`top-onboarding-tours-2026.md`](./top-onboarding-tours-2026.md) | Don’t replace empty-state onboarding with release spam |
| [`top-email-notifications-2026.md`](./top-email-notifications-2026.md) | Digest mail |
| [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) | Badge/inbox delivery |
| [`top-i18n-libraries-2026.md`](./top-i18n-libraries-2026.md) | Translating What’s New |

---

## References

- https://keepachangelog.com — format & principles  
- https://semver.org — Semantic Versioning  
- https://github.com/changesets/changesets — monorepo versioning & notes  
- GitHub Releases documentation  
- Conventional Commits — optional automation input  
- git-cliff / release-please — generated changelog tools  
- Product “What’s New” patterns (B2B SaaS) 2025–2026  

**Last research pass:** 2026-07-17
