# Top illustration & empty-state art (2026 research)

**Purpose:** Define an **empty-state illustration system**, brand art rules, **icons vs illustration**, and **license** discipline so UDS apps get clarity and warmth without purple-blob SaaS slop or illegal asset reuse.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Illustration is **optional decoration** around a solid empty pattern (message + one primary action). Status meaning never relies on the art alone — **icon + label + color** for status. Radius, type, and semantic tokens still govern chrome. Prefer simple, mono-line or flat brand-aligned art over generic 3D inflatable gradients.  
**Default:** **Copy + primary CTA first**; add **one simple illustration family** (or none) for first-run empties; use **icons** for inline/status/dense UI; buy or commission with **clear license** — don’t scrape Dribbble.

Sources: Baymard / empty-state UX studies; Nielsen empty & onboarding; Phosphor/Lucide icon practice; unDraw/Storyset/Humaaans license notes; brand illustration systems (Stripe, Linear-adjacent restraint); WCAG non-text content; UDS anti-slop rules 2025–2026. Companions: [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) · [`top-icon-libraries-2026.md`](./top-icon-libraries-2026.md) · [`top-onboarding-tours-2026.md`](./top-onboarding-tours-2026.md) · [`top-theming-multi-brand-2026.md`](./top-theming-multi-brand-2026.md) · [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md).

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Zero data first-run** | No projects yet | Empty copy + CTA (+ optional art) ⭐ |
| **Filtered empty** | No search hits | Copy + clear filters — **usually no big art** |
| **Error / offline** | Failed load | Status pattern — not cute failure mascot only |
| **Marketing hero** | Landing page | Brand art OK — not in app chrome density |
| **Status communication** | Success/danger | Icons + label — **not** illustration-only |
| **License risk** | Random PNG from web | Licensed pack or commissioned |
| **Theme break** | Art only works on white | Themeable SVG fills / dual assets |
| **Slop** | Purple gradient blobs, 3D clay people | Restrained system ⭐ |

**Hard rule:** Illustration **never replaces** the empty-state contract: title, description, primary action, and correct empty *type* (first-run vs filtered vs no-access).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Content first** | Art without CTA is decoration debt |
| **One illustration language** | Mixed clipart = amateur |
| **Icons for status & dense UI** | Scalability & a11y |
| **License documented** | Legal & redistribution |
| **Decorative images `alt=""` / aria-hidden** | SR noise |
| **Meaningful images need alt** | When art carries info (rare in empty) |
| **Theme-aware** | Light/dark; brand packs |
| **No emoji-as-illustration system** | Banned status/empty pattern |
| **No purple/pink chrome gradients as “premium”** | UDS anti-slop |
| **Performance** | SVG preferred; compress raster; lazy |
| **Don’t animate endlessly** | Reduced motion; distraction |
| **Match empty type** | Different art optional — never same “No data” for filter miss |

---

## Icons vs illustration vs photo

| Form | Typical size | Use | Don’t use for |
|------|--------------|-----|---------------|
| **Icon (16–24)** | Dense UI | Actions, status, nav ⭐ | Full-page empty alone without copy |
| **Spot illustration** | ~120–280px | First-run empty, onboarding step | Every table filter miss |
| **Hero illustration** | Large | Marketing, empty app shell rare | Settings subpages |
| **Photo / 3D render** | Large | Marketing only | Default SaaS app empties (slop risk) |
| **Lottie/Rive** | Variable | Delight with purpose | Status meaning; reduced-motion ignore |

| Signal | Lean **icon** | Lean **illustration** |
|--------|---------------|------------------------|
| Status / semantic | ⭐ | No |
| Toolbar density | ⭐ | No |
| First-run emotional cue | Optional small | ⭐ Optional |
| Error recovery | Status icon ⭐ | Light support only |
| Multi-brand white-label | Stroke icons theme easy | Art may need variants |

Pair [`top-icon-libraries-2026.md`](./top-icon-libraries-2026.md) for icon SSOT (Lucide/Phosphor-class). UDS 0.1: **icon slots as `ReactNode`** — no mandatory peer.

---

## Top sources & approaches (2026)

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **Custom brand SVG set** | Commission / in-house | Distinct product | ⭐ **Best when budget** |
| **2** | **Copy-only empty (no art)** | Pattern | Dense B2B, data tools | ⭐ **Valid default** |
| **3** | **Icon + copy empty** | Pattern | Most app empties | ⭐ **Pragmatic default** |
| **4** | **[unDraw](https://undraw.co)** | Free SVG (license check) | Fast prototypes | OK prototype; rebrand before flagship |
| **5** | **[Storyset](https://storyset.com)** / Freepik families | Configurable | Marketing & empty | License carefully; easy slop |
| **6** | **[Humaaans](https://www.humaaans.com)** / Blush | People scenes | Friendly onboarding | License; diversity care |
| **7** | **Streamline / payments packs** | Paid libraries | Consistent large set | ⭐ When buying consistency |
| **8** | **Lottie from licensed pack** | Motion | Onboarding delight | Optional; reduced motion |
| **9** | **AI-generated art** | Generative | Exploration only | ❌ Not production without rights review & art direction |
| **10** | **Illustration design system in Figma** | Ops | Multi-product consistency | ⭐ When art is recurring |

**Honorable:** DrawKit, ManyPixels, Control.Kicks, custom Rive characters, brand mascot (high maintenance), icon-only duotone spots, Subtle patterns (background texture — use sparingly).

---

## Comparison matrix — empty with art?

| Empty type | Art? | Primary UI ⭐ |
|------------|------|--------------|
| **First-run zero data** | Optional spot | Title + value prop + Create/Import |
| **Filtered / search zero** | Usually **no** | “No matches” + Clear filters |
| **No permission** | No / lock icon | Request access / switch org |
| **404 entity** | Optional simple | Back to list |
| **Error** | Status icon not cartoon | Retry + support |
| **Success completion** | Optional brief | Next step CTA |
| **Onboarding checklist** | Light spots OK | Checklist > tour |

---

## Brand art rules (system)

### Visual principles for UDS-aligned art

| Principle | Practice |
|-----------|----------|
| **Restrained palette** | Pull from semantic / brand tokens (OKLCH), not random rainbow |
| **Stroke / flat consistency** | Pick one construction (stroke weight, corner radius mirroring 2/6/8) |
| **No second personality** | Art matches product tone (authority-modern ≠ playground sticky) |
| **Limited perspective** | Flat or mild isometric — avoid noisy 3D clay defaults |
| **Scalable SVG** | CurrentColor or CSS variables for theme |
| **Whitespace** | Art doesn’t crowd the CTA |
| **One metaphor family** | Boxes / documents / nodes — not random zoo |

### Theme & multi-brand

| Approach | Notes |
|----------|-------|
| **CSS variables on SVG** | ⭐ Best for light/dark |
| **Dual asset** | `empty-dark.svg` / `empty-light.svg` |
| **Monochrome + brand accent** | Safe for white-label |
| **Full color raster** | Hardest to theme — avoid as SSOT |

Pair [`top-theming-multi-brand-2026.md`](./top-theming-multi-brand-2026.md).

---

## Anatomy (UDS empty + art)

```text
┌─────────────────────────────┐
│     [optional spot art]     │  decorative, aria-hidden
│     [status/feature icon]   │  if no art — meaningful or decorative carefully
│     Title                   │
│     Description             │
│     [ Primary CTA ]         │
│     Secondary (docs)        │
└─────────────────────────────┘
```

| Element | Required? |
|---------|-----------|
| Title | ⭐ Yes |
| Description | ⭐ Yes (short) |
| Primary action | ⭐ Yes for first-run |
| Illustration | No |
| Secondary link | Optional |
| Status chip | When state is warning/info (permission, pending) |

---

## License matrix (non-legal-advice — verify current terms)

| Source class | Typical rights | Production app? | Redistribute in DS? |
|--------------|----------------|-----------------|---------------------|
| **Commissioned work (contract)** | Per contract — seek ownership / exclusive | ⭐ Yes | If contract allows |
| **Paid stock with app license** | Check seat / unlimited app | Yes if license fits | Often **no** re-license to customers |
| **Open free (unDraw-class)** | Often free w/ attribution optional — **re-read** | Prototype ⭐; prod if terms OK | Check; may need strip/replace for package ship |
| **MIT/Apache icon packs** | Permissive | ⭐ Icons yes | Yes with NOTICE |
| **“Free for personal” only** | Not commercial | ❌ | ❌ |
| **AI generator ToS** | Training & ownership murky | Risky without counsel | Risky |
| **Screenshots of others’ apps** | Not your art | ❌ | ❌ |

**Hard rules for UDS monorepo:**

| Rule | Why |
|------|-----|
| **Track license file per asset pack** | Audit |
| **Don’t vendor unlicensed SVG into `@uds/*`** | Legal + reputation |
| **Prefer icons with known OSS license** | Lucide MIT-class |
| **Consumer apps:** document pack in `THIRD_PARTY_NOTICES` if required | Compliance |
| **Attribution** | Show if license requires (footer/docs) |

**Always re-check** the project’s current license page before ship — terms change.

---

## Deep dives

### 1. Copy-only / icon-only empties ⭐ default for dense apps

| | |
|--|--|
| **What** | No spot art; icon optional; strong copy + CTA |
| **Pros** | Fast, theme-proof, no license drama, less slop |
| **Cons** | Less “delight” on first-run |
| **Choose when** | Data tools, admin, high density |
| **UDS** | ⭐ Excellent fit for authority-modern |

---

### 2. Custom SVG family ⭐ when brand matters

| | |
|--|--|
| **What** | 5–15 spots: empty, success, error-soft, search, permissions |
| **Pros** | Unique; controlled; themeable |
| **Cons** | Cost; design ops |
| **Rule** | Same grid, stroke, palette tokens |
| **Deliverable** | Figma + SVG exports + usage table |

---

### 3. Free/paid packs

| | |
|--|--|
| **Pros** | Speed |
| **Cons** | Seen everywhere; license footguns; style clash with radius/type |
| **Mitigation** | Recolor to brand; limit to onboarding; replace later |
| **Debt** | Med if pack becomes accidental brand |

---

### 4. Motion art (Lottie/Rive)

| Rule | Practice |
|------|----------|
| **Purposeful** | Onboarding once — not infinite empty loop |
| **`prefers-reduced-motion`** | Static fallback SVG ⭐ |
| **Size** | Budget KB; lazy load |
| **Status** | Never use animation color alone for success/fail |

Pair [`top-animation-2026.md`](./top-animation-2026.md).

---

### 5. AI-generated illustration

| | |
|--|--|
| **OK** | Moodboards, exploration, internal mocks |
| **Not OK without process** | Production brand SSOT, legal unclear, inconsistent hands/text |
| **If used** | Human art direction + license review + traceability of prompts/tools |

---

### 6. Accessibility of art in empties

| Concern | Practice |
|---------|----------|
| **Decorative spot** | `alt=""` and/or `aria-hidden="true"` |
| **Meaning in image** | Don’t — put meaning in text |
| **Contrast** | Art not required for contrast; text must pass |
| **Focus** | Art not focusable |
| **Seizure** | No flashing loops |

---

## Asset ops

| Practice | Why |
|----------|-----|
| **Naming** | `empty-projects.svg`, `empty-search.svg` |
| **Folder** | `apps/…/assets/illustrations/` or design package |
| **Do not** | Base64 megastring in components |
| **Storybook** | Gallery of empties with/without art |
| **Review** | PR checklist: license + reduced motion + empty type |

---

## Decision tree

```text
Is this filtered/search empty or error?
  → Icon + copy (+ clear/retry) — skip big art ⭐

Is this first-run zero data?
  → Strong copy + CTA required
  → Need brand warmth and budget?
       → Custom SVG family ⭐
       → Else icon-only empty ⭐
       → Pack SVG only if license OK and recolored

Status or danger/success?
  → UDS status icon + label + color — not illustration-only

Shipping inside @uds/*?
  → Only permissively licensed or owned assets with notices

Motion?
  → Only with static reduced-motion fallback
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Icon + copy empties by default; optional custom SVG spots for first-run; no stock purple blobs; licenses tracked |
| **Domain** | Illustration / empty art |
| **Why** | Content-first; themeable; low legal risk; anti-slop |
| **Rejected** | Art-only empties; AI prod SSOT; unlicensed scrapes; emoji empty systems |
| **Debt risk** | Low |
| **Source** | docs/research/top-illustration-empty-art-2026.md |
```

---

## UDS UI notes

| Concern | Practice |
|---------|----------|
| **Tokens** | Illustration accents from brand/semantic — no raw hex in React |
| **Radius** | Spot containers respect layout; no `rounded-2xl` fad frames |
| **Typography** | Heading/Text roles carry message |
| **Status** | Never art-only danger |
| **Dark mode** | Variable SVG or dual asset |
| **Banned** | Purple/pink gradient blobs, emoji status, Inter-as-identity via art text |
| **Motion** | ≤ chrome/overlay; honor reduced motion |
| **Facade** | Empty component in `@uds/react` accepts `icon` / `illustration` slots |

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Huge art, weak copy, no CTA | Pretty dead-end |
| Same art for filter & first-run | Wrong recovery |
| Color-only red splat for errors | A11y fail |
| Unlicensed Dribbble export | Legal debt |
| Different clipart per page | No system |
| Infinite Lottie on empty | Distraction + motion a11y |
| 3D clay people default | Generic slop 2020s |
| Text baked into raster art | i18n pain |
| Shipping AI faces as brand without rights | Risk |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Write the empty copy first | Start with Dribbble shopping |
| Prefer SVG + tokens | Heavy PNG heroes in app shell |
| Document licenses | “Found on Google Images” |
| Hide decorative art from SR | Make SR read filename spam |
| Match art language | Mix isometric + flat + anime |
| Provide dark variant | White-only strokes on white |
| Use icons for status | Emoji ✅ as system |
| Cap art on dense tables | Illustrate every zero filter |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| **Text alternative** | Empty title/description are the accessible content |
| **Decorative** | `alt=""` / `aria-hidden` |
| **Contrast** | CTA and text AA independent of art |
| **Zoom** | SVG scales; layout doesn’t clip CTA |
| **Motion** | Static fallback |
| **Language** | No essential words only inside image |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | **Core empty/loading/error contracts** — this doc is art layer |
| [`top-icon-libraries-2026.md`](./top-icon-libraries-2026.md) | Icon SSOT |
| [`top-onboarding-tours-2026.md`](./top-onboarding-tours-2026.md) | First-run education; art optional |
| [`top-theming-multi-brand-2026.md`](./top-theming-multi-brand-2026.md) | Themeable assets |
| [`top-animation-2026.md`](./top-animation-2026.md) | Lottie/Rive |
| [`top-fonts-2026.md`](./top-fonts-2026.md) | Don’t put type in rasters |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | Audit empties |
| [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) | Anti-slop enforcement |

---

## References

- Keep a Changelog-adjacent product empties — Baymard empty-state research summaries  
- WCAG 1.1.1 Non-text content; 2.3 animation; 2.2.2 pause/stop/hide  
- unDraw, Storyset, Humaaans — license pages (verify current)  
- Lucide / Phosphor — OSS icon licenses  
- Brand illustration system case studies (restrained SaaS)  
- `docs/research/top-empty-loading-error-2026.md` — behavioral SSOT  
- UDS `agents/BANNED-PATTERNS.md` — slop & emoji status bans  

**Last research pass:** 2026-07-17
