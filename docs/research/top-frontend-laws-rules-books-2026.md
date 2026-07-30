# Frontend laws · rules · standards · books · PDFs (2026 research)

**Purpose:** Ground Full-Stack UDS in **real** HCI/UX laws, **legal/accessibility standards**, **industry rules of thumb**, and **books/PDFs** — so agents cite evidence, not vibes.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last research pass:** 2026-07-17  
**Not legal advice** — compliance depends on jurisdiction and product type; use counsel for binding requirements.

**UDS already maps:** [`../design/nielsen-heuristics.md`](../design/nielsen-heuristics.md) · [`../design/wcag-checklist.md`](../design/wcag-checklist.md) · [`../design/consistency.md`](../design/consistency.md) · [`hci.md`](../../agents/decisions/hci.md) · [`references.md`](./references.md)

---

## How to read this doc

| Kind | Force | UDS stance |
|------|-------|------------|
| **Scientific / HCI law** | Strong predictive model (often lab-validated) | Apply in components (targets, choices, layout) |
| **Heuristic / rule of thumb** | Evaluation checklist, not physics | Ship gates + PR review |
| **Standard (W3C, ISO)** | Industry technical bar | **WCAG 2.2 AA** ⭐ intent |
| **Law / regulation** | Legal obligation in scope | Design for AA; track ADA/EAA/508 when product is in scope |
| **Book / PDF** | Teaching + craft | Inform taste/decisions; **does not override** DESIGN/tokens |

**Conflict:** Visual SSOT + decisions win over book preference. Research informs.

---

# Part A — UX / HCI “laws” (classic)

## Evidence discipline (research update: 2026-07-30)

Treat these concepts according to their evidence and force — never as a single interchangeable checklist:

| Tag | Meaning | UDS use |
|-----|---------|---------|
| **Normative standard** | Testable requirement published by a standards body | WCAG 2.2 AA is the component and review floor |
| **Empirical HCI model** | Research model that predicts a narrow class of behaviour | Apply to the relevant interaction; validate in product context |
| **Heuristic / evaluation principle** | Expert review rule, not a compliance criterion | Use for screen and PR review, especially Nielsen |
| **Perceptual / cognitive principle** | Useful model of attention, grouping or memory | Shape hierarchy, grouping and progressive disclosure; do not turn into magic numbers |
| **Craft / process principle** | A decision aid for scope and architecture | Apply proportionately; it never overrides the visual SSOT or accessibility requirements |

[Laws of UX](https://lawsofux.com/) is a curated catalogue and practical synthesis, not a normative standard or a substitute for the primary studies behind each named concept. Use its labels to prompt design review, then apply the appropriate evidence class above.

### Additional frontend HCI concepts (catalogue extension)

| Concept | Evidence tag | Plain meaning | Safe UDS application |
|---------|--------------|---------------|----------------------|
| **Choice overload** | Heuristic / cognitive principle | Too many comparable options can block a decision | Use hierarchy, sensible defaults and progressive disclosure; it reinforces Hick rather than creating a second rule |
| **Chunking** | Cognitive principle | Meaningfully grouped information is easier to scan and process | Split long forms and settings into labelled sections; keep a field, help and error together |
| **Cognitive load** | Cognitive principle | Interfaces consume limited attention and working memory | Remove irrelevant options, jargon, state changes and unnecessary context switches before adding visual polish |
| **Cognitive bias** | Cognitive principle | Judgement is systematically affected by framing and context | Do not exploit bias for dark patterns; make defaults, costs, destructive outcomes and consent explicit |
| **Flow** | Cognitive principle | Sustained focus is harmed by unrelated interruption | Preserve work-in-progress, avoid unnecessary modal interruptions and make recovery routes obvious |
| **Uniform connectedness** | Perceptual principle | Visually connected elements appear more related | Use connectors, steppers and dividers only when a real relationship exists; do not fake dependency with decoration |
| **Mental models** | Descriptive principle | People act using expectations formed elsewhere | Use familiar control behaviour and plain verb+noun labels; test deviations before standardising them |
| **Paradox of the active user** | Usability observation | People usually act before reading documentation | Make first-use paths self-explanatory with defaults, empty states and contextual help instead of manuals alone |
| **Selective attention** | Cognitive principle | Users focus on the subset relevant to their goal | Maintain one primary action and reserve emphasis for genuine status or risk; avoid badge and CTA spam |
| **Working memory** | Cognitive principle | Active information is limited and transient | Prefer recognition over recall; do not interpret Miller’s 7±2 as a fixed navigation or form-item limit |
| **Zeigarnik effect** | Memory effect | Interrupted tasks remain salient | Preserve draft progress, show honest completion state and provide a clear return path; never manufacture anxiety to drive conversion |

Primary catalog: [Laws of UX](https://lawsofux.com/) (Jon Yablonski) — popular synthesis of older research. Below: **UDS-relevant subset** with enforcement.

| # | Law | Plain meaning | UDS application |
|---|-----|---------------|-----------------|
| **1** | **Fitts’s Law** | Time to hit a target ↑ with distance and ↓ with size | Control heights **32/40/48**; touch ≥44 where needed; primary CTA easy to hit; no tiny icon-only critical actions |
| **2** | **Hick’s Law** | Decision time ↑ with number/complexity of choices | **One primary CTA**; progressive disclosure; CHEATSHEET ⭐ (agents); avoid 12 equal nav items |
| **3** | **Jakob’s Law** | Users prefer sites that work like sites they already know | Familiar form patterns; facade conventions; don’t invent weird chrome for ego |
| **4** | **Miller’s Law** | Working memory ~7±2 chunks (often over-cited; treat as “don’t overload”) | Chunk forms; step wizards; scannable tables |
| **5** | **Tesler’s Law** | Complexity is conserved — someone must absorb it | Put complexity in **system/defaults** (tokens, facade), not every user/agent decision |
| **6** | **Postel’s Law** (Robustness) | Be conservative in what you send, liberal in what you accept | Zod at boundary; normalize input; emit strict JSON |
| **7** | **Pareto (80/20)** | Few causes drive most effects | Ship core screens first; don’t perfect 100% of components day one |
| **8** | **Aesthetic–Usability Effect** | Pretty UIs feel more usable | Authority-modern restraint **yes**; pretty that hides errors **no** |
| **9** | **Von Restorff (Isolation)** | Distinct items remembered better | **One** primary button; status must stand out via icon+label+color |
| **10** | **Serial Position** | First/last items remembered better | Critical actions start/end of flows; not buried mid-page only |
| **11** | **Peak–End Rule** | Peaks and endings dominate memory | Error recovery + success confirmation matter as much as mid-flow |
| **12** | **Doherty Threshold** | ~400ms response feels instant | Skeletons & optimistic UI; don’t fake delay for “premium” |
| **13** | **Goal-Gradient Effect** | Effort ↑ as goal nears | Progress on multi-step; show remaining steps |
| **14** | **Law of Prägnanz** (Gestalt) | Mind prefers simple whole forms | Clear hierarchy; group related fields; avoid visual noise |
| **15** | **Proximity / Similarity / Common region** (Gestalt) | Grouped things feel related | Form field + label + error as one unit; card groupings |
| **16** | **Occam’s razor** (craft) | Prefer fewer assumptions/entities | Simple motto beat; refuse extra deps |
| **17** | **Parkinson’s Law** (process) | Work expands to fill time | Time-box research; Decision block; ship vertical slices |
| **18** | **Brooks’s Law** (teams) | Adding people late slows projects | Modular monolith; clear ownership — not “more agents = faster” without structure |

### Laws → UDS defaults (cheat)

| Law | Default |
|-----|---------|
| Fitts | Large enough controls; focus rings; no 12px click targets for primary |
| Hick | One primary; CHEATSHEET; progressive disclosure |
| Jakob | Familiar patterns; one facade |
| Tesler | Complexity in DS, not every feature PR |
| Postel | Validate/normalize at edge; strict outbound contracts |
| Doherty | Real loading states; no decorative blocking animation |

**Deep HCI decisions:** [`agents/decisions/hci.md`](../../agents/decisions/hci.md) (every section law-tagged).  
**Agent one-screen:** [`agents/LAWS-CHEATCARD.md`](../../agents/LAWS-CHEATCARD.md) — Fitts · Hick · Jakob · Nielsen · WCAG only.

---

# Part B — Heuristics & rules (not “laws,” still mandatory craft)

## Nielsen’s 10 usability heuristics

**Source:** [NN/g Ten Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)  
**UDS map:** [`../design/nielsen-heuristics.md`](../design/nielsen-heuristics.md)

| # | Heuristic | UDS one-liner |
|---|-----------|---------------|
| 1 | Visibility of system status | Skeleton / badge / toast — never silent |
| 2 | Match real world | Plain language; familiar icons |
| 3 | User control & freedom | Cancel, Esc, undo destructive |
| 4 | **Consistency & standards** | Tokens, facade, fixed status — **pressed** |
| 5 | Error prevention | Disable invalid submit; confirm delete |
| 6 | Recognition over recall | Labels visible; status icon+text |
| 7 | Flexibility & efficiency | Defaults + optional shortcuts |
| 8 | Aesthetic & minimalist | Borders first; one primary |
| 9 | Recognize / diagnose / recover errors | What + why + next |
| 10 | Help & documentation | Empty states teach; AGENTS for builders |

**Ship gate:** no Fail on heuristics 1, 3, 4, 5, 9 for production flows.

## Other industry rule sets

| Ruleset | What it is | UDS use |
|---------|------------|---------|
| **USWDS design principles** | Public-sector product principles | Adapted in [`design-system-rules.md`](./design-system-rules.md) R1 |
| **Apple HIG / Material** | Platform conventions | External consistency (Jakob); don’t dual-import Material into UDS apps |
| **Inclusive Design principles** (Microsoft et al.) | Recognize exclusion, learn from diversity | A11y + content defaults |
| **Diátaxis** | Docs types (tutorial/how-to/reference/explanation) | `docs/` layout |
| **Conventional Commits / SemVer** | Change communication | versioning.md |
| **OWASP (web)** | Security top risks | Backend security guides — XSS, authz, secrets |

---

# Part C — Standards (technical, not “laws” but often cited *by* laws)

| Standard | Body | Role | UDS ⭐ |
|----------|------|------|-------|
| **[WCAG 2.2](https://www.w3.org/TR/WCAG22/)** | W3C WAI | Web content accessibility | **AA intent** baked into components |
| **WCAG 2.1 AA** | W3C | Still common legal reference | Subset of 2.2 path |
| **[ISO/IEC 40500](https://www.iso.org/standard/91029.html)** | ISO | WCAG 2.2 as ISO (2025 alignment) | Same technical bar |
| **ARIA 1.2** | W3C | Accessible rich widgets | Prefer native HTML; ARIA when needed (facade) |
| **HTML living standard** | WHATWG | Semantics | Correct elements before ARIA |
| **ECMAScript / TypeScript** | Ecma / MS | Language | Strict TS in packages |
| **OpenAPI** | OpenAPI Initiative | HTTP contracts | Public REST |
| **RFC 7807 / Problem Details** | IETF | Error document shape | API error playbook alignment |
| **DTCG / Design Tokens** | W3C community | Token exchange | Future dual-write; hand CSS SSOT now |
| **EN 301 549** | CEN/CENELEC (EU ICT) | ICT accessibility (refs WCAG) | EAA-related products |

**UDS checklist:** [`../design/wcag-checklist.md`](../design/wcag-checklist.md)  
**Tools research:** [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md)

### WCAG POUR (remember)

| Letter | Principle |
|--------|-----------|
| **P** | Perceivable |
| **O** | Operable |
| **U** | Understandable |
| **R** | Robust |

---

# Part D — Laws & regulations (accessibility & related) — 2026 snapshot

> **Not legal advice.** Scope varies by public sector, B2C, employer, geography, and entity size. Product counsel decides applicability.

| Instrument | Region | Frontend-relevant bar (typical) | Notes (2025–2026) |
|------------|--------|----------------------------------|-------------------|
| **ADA** (Americans with Disabilities Act) | US | Digital often litigated; WCAG commonly used as yardstick | Title II web rule for **state/local gov** references **WCAG 2.1 AA**; compliance dates have been adjusted — verify current ADA.gov |
| **Section 508** | US federal | ICT accessibility; aligns WCAG via Revised 508 | USWDS / federal sites |
| **Section 504** | US (funding recipients) | Broader disability nondiscrimination | Education / healthcare contexts |
| **European Accessibility Act (EAA)** | EU | Many products/services; **EN 301 549** / WCAG-aligned | Applicable obligations phased; **28 June 2025** often cited for applicability — confirm product category |
| **EN 301 549** | EU | Harmonized ICT a11y standard | Technical bridge to WCAG |
| **AODA** | Ontario, CA | Accessibility for Ontarians | Phased web requirements historically |
| **Equality Act / PSBAR** etc. | UK | Public sector body accessibility regulations often WCAG-based | Check GOV.UK guidance |
| **Privacy (GDPR, CCPA/CPRA…)** | EU / CA / others | Cookie consent, data minimization | Affects analytics, consent UI — not visual tokens |
| **Copyright / trademark** | Global | Assets, fonts, logos | License fonts; don’t scrape brand assets |

**UDS default for all products (whether or not regulated):** design and test to **WCAG 2.2 AA intent** so you are not redesigning under lawsuit or RFP pressure.

**Policy index:** [W3C WAI — Web Accessibility Laws & Policies](https://www.w3.org/WAI/policies/)

### What agents should *not* do

| Don’t | Do |
|-------|-----|
| Claim “ADA certified” without process | Implement AA patterns + document |
| Ship color-only status | Icon + label + color |
| Rely on Lighthouse 100 alone | axe + keyboard + SR sample |
| Invent legal opinions | Flag “may be in scope — ask counsel” |

---

# Part E — Books (frontend, UX, a11y, engineering craft)

⭐ = high leverage for UDS agents/humans. Not an affiliate list.

### UX / product design

| Book | Author | Why it matters for FE |
|------|--------|----------------------|
| **Don’t Make Me Think** ⭐ | Steve Krug | Usability common sense; testing cheap |
| **The Design of Everyday Things** ⭐ | Don Norman | Affordances, feedback, mental models |
| **The Design of Everyday Things** (rev.) | Norman | Same core; modern examples |
| **About Face** | Alan Cooper et al. | Interaction design / personas (use lightly) |
| **Laws of UX** (book) ⭐ | Jon Yablonski | Compact law catalog + visuals |
| **Refactoring UI** ⭐ | Adam Wathan & Steve Schoger | Visual craft without dual kits — pair with UDS tokens |
| **Designing Interfaces** | Tidwell et al. | Pattern library thinking |
| **Sprint** | Knapp et al. | Time-boxed product decisions |
| **Inspired / Empowered** | Cagan | Product process (context for agents) |

### Accessibility / inclusive

| Book | Author | Why |
|------|--------|-----|
| **Inclusive Design Patterns** ⭐ | Heydon Pickering | Front-end inclusive patterns |
| **Form Design Patterns** | Adam Silver | Forms that don’t fail a11y/UX |
| **Accessibility for Everyone** | Laura Kalbag | Org + craft intro |
| **A Web for Everyone** | Horton & Quesenbery | Process + personas with disability |
| **App and Website Accessibility Developments…** / various Smashing a11y titles | Multiple | Practical FE checklists |

### Frontend engineering

| Book | Author | Why |
|------|--------|-----|
| **JavaScript: The Good Parts** (classic) / modern ES guides | Crockford / others | Language discipline (pair with TS strict) |
| **You Don’t Know JS** (series) | Kyle Simpson | Deep JS mental models |
| **Designing Data-Intensive Applications** | Kleppmann | Backend-adjacent; APIs/data — full-stack UDS |
| **A Philosophy of Software Design** | John Ousterhout | Complexity / modules — maps to modular monolith |
| **Clean Code** / **Clean Architecture** | Martin | Use selectively — don’t over-abstract UI |
| **Domain-Driven Design** (distilled) | Evans / Vernon | Module boundaries for product FE+BE |

### Design systems

| Resource | Why |
|----------|-----|
| **Design Systems** (Alla Kholmatova) | Shared language, patterns |
| **Laying the Foundations** (Andrew Couldwell) | DS practice |
| **Sparkebox / Brad Frost** (atomic design essays) | Composition hierarchy — don’t over-atomize |
| **USWDS documentation** | Public principles + a11y in components |

---

# Part F — Free PDFs / primary specs (bookmark)

| Resource | URL / form | Use |
|----------|------------|-----|
| **WCAG 2.2 Recommendation** | https://www.w3.org/TR/WCAG22/ | Normative criteria |
| **WCAG 2.2 Quickref** | https://www.w3.org/WAI/WCAG22/quickref/ | Filterable checklist |
| **Understanding WCAG** | W3C Understanding docs | Intent of each SC |
| **ADA Title II web rule materials** | https://www.ada.gov/ (fact sheets + rule PDFs) | US public sector digital |
| **Section 508 / ICT** | access-board.gov | Federal ICT |
| **EN 301 549** | ETSI / CEN downloads | EU ICT a11y technical |
| **EAA text** | EUR-Lex | Scope of products/services |
| **Laws of UX** (site) | https://lawsofux.com/ | Quick law cards |
| **NN/g heuristics article** | nngroup.com | Heuristic definitions |
| **ISO/IEC 40500** | iso.org (WCAG as ISO) | Formal citation when needed |
| **RFC 7807** | rfc-editor.org | Problem Details errors |
| **OpenAPI Specification** | spec.openapis.org | Public API contracts |

Prefer **official** PDFs/HTML over random blog PDFs for compliance claims.

---

# Part G — Map to UDS (agents: start here)

| External source | UDS home |
|-----------------|----------|
| Fitts / targets | tokens control heights · a11y checklist · hci.md |
| Hick / choices | one primary CTA · CHEATSHEET · decide skill |
| Jakob / conventions | facade · consistency.md · anti-slop |
| Nielsen #4 consistency | **consistency.md** (pressed) · tokens · facade |
| Tesler | DS absorbs complexity · Optimal right-sized |
| Postel | Zod boundary · api-design-playbook |
| WCAG / legal pressure | wcag-checklist · RULES a11y · top-a11y-tools |
| Books (Refactoring UI) | taste authority-modern · **not** second radius scale |
| SemVer / change | governance/versioning.md |

### Decision block

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Enforce Fitts (control sizes) + Hick (one primary) + Nielsen consistency via facade; WCAG 2.2 AA intent regardless of jurisdiction |
| **Domain** | HCI · A11y · UI |
| **Why** | Laws/heuristics are predictive; legal standards need a technical floor |
| **Rejected** | Pretty-only UI that fails targets/status/errors |
| **Source** | top-frontend-laws-rules-books-2026.md |
```

---

## Anti-patterns (research misuse)

| Smell | Prefer |
|-------|--------|
| Quote 20 laws in a PR with no change | Apply 1–2 laws to the UI under review |
| “Miller said 7 items” as rigid nav law | Chunk; test with users |
| WCAG AAA everywhere day one | AA intent; AAA only where required |
| Book taste overrides tokens | Tokens win (CONFLICT-ORDER) |
| Fake “certified ADA” badge | Patterns + tests + process |

---

## Related UDS docs

| Doc | Role |
|-----|------|
| [`../design/consistency.md`](../design/consistency.md) | Pressed consistency principle |
| [`../design/reusability.md`](../design/reusability.md) | Pressed reuse principle |
| [`../design/nielsen-heuristics.md`](../design/nielsen-heuristics.md) | Heuristic → UDS map |
| [`../design/wcag-checklist.md`](../design/wcag-checklist.md) | AA checklist |
| [`references.md`](./references.md) | Link SSOT |
| [`top-consistency-phases-modules-2026.md`](./top-consistency-phases-modules-2026.md) | Consistency mechanisms |
| [`agents/decisions/hci.md`](../../agents/decisions/hci.md) | HCI decision tables (law-tagged) |
| [`agents/LAWS-CHEATCARD.md`](../../agents/LAWS-CHEATCARD.md) | One-screen agent card |

**Last research pass:** 2026-07-17
