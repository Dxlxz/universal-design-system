# Top design ops & Figma toolchain (2026 research)

**Purpose:** Choose design ops tooling so Figma, tokens, and code stay one system — not dual palettes, dual components, and tribal handoff.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Runtime SSOT is **hand CSS / `@uds/tokens` → `@uds/css`** (and React facade). Figma is the **visual & collaboration** surface; it must **consume or mirror** tokens, not invent a second product language. Semantic radius tokens use a current base of **2 / 6 / 8**, while product personas are documented choices; color semantics and status remain fixed.
**Companions:** [`docs/design/token-rules.md`](../design/token-rules.md) · [`docs/design/how-it-works.md`](../design/how-it-works.md) · [`top-docs-platforms-2026.md`](./top-docs-platforms-2026.md) · [`top-color-tools-2026.md`](./top-color-tools-2026.md)

Sources: Figma Variables / Dev Mode docs 2025–2026; Tokens Studio; Style Dictionary; Penpot; zeroheight; Knapsack; Specify; Supernova; design-token pipeline writeups; DTCG format notes.

---

## Design ops stack layers

| Layer | Job | Examples |
|-------|-----|----------|
| **Design canvas** | UI design, prototypes, collab | Figma, Penpot |
| **Variables / styles** | Local design tokens in tool | Figma Variables, styles |
| **Token bridge** | Sync design ↔ code tokens | Tokens Studio, Specify, Supernova |
| **Transform** | Multi-platform export | Style Dictionary, Theo (legacy) |
| **Runtime SSOT** | What apps actually load | `@uds/tokens` / `@uds/css` |
| **Component docs** | Usage, anatomy, a11y | Storybook, zeroheight, Knapsack |
| **Handoff** | Inspect, CSS/React snippets | Figma Dev Mode |
| **Governance** | Approvals, versioning, libraries | Figma libraries + branch/release discipline |

**Rule:** Pick **one** token pipeline. Dual “Figma truth” and “code truth” without a sync plan = hidden debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Code tokens remain ship authority** | Users load CSS, not `.fig` files |
| **Figma mirrors semantics** | Designers see `--primary`, not random fills |
| **One component library per product** | No parallel “Marketing kit” fighting UDS |
| **Variables > orphan styles** | Modes for light/dark/theme packs |
| **Dev Mode inspect ≠ copy-paste debt** | Prefer facade components over raw generated CSS |
| **Docs link design + code** | Storybook and/or zeroheight, not Slack folklore |
| **No second UI kit from plugins** | Plugin components that bypass `@uds/react` |

---

## Top tools

| # | Tool | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[Figma](https://www.figma.com)** | Design platform | Product UI design default 2026 | ⭐ **Default canvas** |
| **2** | **[Tokens Studio](https://tokens.studio)** (Figma plugin) | Token sync | DTCG-ish tokens, multi-brand, Git sync | ⭐ **Default Figma↔token bridge** |
| **3** | **Figma Variables** | Native variables/modes | Light/dark, spacing, radius modes | ⭐ **Native modes foundation** |
| **4** | **[Style Dictionary](https://amzn.github.io/style-dictionary/)** | Token build transform | Multi-output (CSS, iOS, Android…) | ⭐ When multi-platform export needed |
| **5** | **[Penpot](https://penpot.app)** | Open-source design | OSS / self-host design ops | Alt when Figma not allowed |
| **6** | **[zeroheight](https://zeroheight.com)** | Design system docs | Living guidelines tied to Figma | ⭐ Design-facing docs |
| **7** | **[Knapsack](https://www.knapsack.cloud)** | DS platform | Enterprise design+code system hub | Enterprise governance |
| **8** | **[Specify](https://specifyapp.com)** | Token & asset pipeline | Automated extract/distribute design data | Automation-heavy orgs |
| **9** | **[Supernova](https://www.supernova.io)** | DS platform | Docs + code gen + token pipelines | Strong all-in-one (watch lock-in) |
| **10** | **Figma Dev Mode** | Handoff / inspect | Engineering inspect, Code Connect | ⭐ Daily handoff; not SSOT |

**Honorable:** Figma Code Connect, Figma libraries + branching, Style Dictionary v4, Tokens Studio multi-file, Adobe XD (legacy — don’t start), Sketch + Abstract (legacy path), Zeplin (handoff legacy), Modulz/legacy, UXPin Merge, Backlight, Diez (historical), DTCG editors, Storybook Connect integrations.

---

## Comparison matrix

| Tool | Role strength | Token depth | Code gen | Cost feel | Debt / lock-in |
|------|---------------|-------------|----------|-----------|----------------|
| **Figma** | Canvas + collab | Variables good | Via plugins/Connect | Seat-based | Med (industry default) |
| **Tokens Studio** | Bridge | **Excellent** | Export/Git | Freemium | Low–Med |
| **Figma Variables** | Modes | Good native | Limited alone | Incl. Figma | Low |
| **Style Dictionary** | Transform | Format-agnostic | **Excellent** | Free OSS | Low |
| **Penpot** | Canvas OSS | Growing | Community | Free/self-host | Low $; ecosystem smaller |
| **zeroheight** | Docs | Via Figma | Light | Mid SaaS | Med |
| **Knapsack** | Platform | Strong | Strong | Enterprise | Med–High |
| **Specify** | Pipeline | Strong | Strong | Mid–Enterprise | Med |
| **Supernova** | Platform | Strong | Strong | Mid–Enterprise | Med–High |
| **Dev Mode** | Inspect | Shows vars | Snippets | Seat | Low if used as inspect only |

---

## Deep dives

### 1. Figma ⭐ default design surface

| | |
|--|--|
| **Pros** | Industry standard; libraries; multiplayer; variables; Dev Mode; plugin ecosystem |
| **Cons** | Cost; performance on huge libraries; easy to invent off-system components |
| **UDS** | One **UDS** team library: foundations, components mapped to facade, semantic color styles/vars |
| **Governance** | Branch → review → publish library; no silent main-file hacks |

---

### 2. Tokens Studio ⭐ Figma↔token bridge

| | |
|--|--|
| **What** | Plugin for defining tokens, themes, export, often Git-synced |
| **Pros** | Aligns with design-token mental model; multi-brand themes; exports CSS/JSON |
| **Cons** | Workflow discipline required; can drift if code side edits without sync policy |
| **UDS 0.1 stance** | Runtime remains **hand CSS** OKLCH — use Tokens Studio to **mirror / propose**, then land in `@uds/tokens` |
| **Later** | Dual-write DTCG JSON + CSS if product needs multi-platform |

---

### 3. Figma Variables ⭐ native modes

| | |
|--|--|
| **Pros** | First-class light/dark/brand modes; binds to fills, strokes, spacing, radius |
| **Cons** | Not a full multi-platform pipeline alone; aliasing discipline needed |
| **UDS mapping** | `radius/sm|md|lg` → 2/6/8; color modes → semantic roles; **status** collection locked |
| **Rule** | Alias component vars → semantic → primitive (same three-layer idea as code) |

---

### 4. Style Dictionary ⭐ transform engine

| | |
|--|--|
| **Pros** | Battle-tested multi-output; fits CI; pairs with DTCG JSON |
| **Cons** | Build config overhead; overkill if CSS-only web monorepo |
| **Choose when** | Web + iOS + Android from one token source |
| **UDS 0.1** | Optional; hand CSS is honest SSOT until multi-platform demand |

---

### 5. Penpot

| | |
|--|--|
| **Pros** | Open source; self-host; CSS-friendly mental model |
| **Cons** | Smaller ecosystem than Figma; hiring/process gravity still Figma-heavy |
| **Choose when** | Procurement/OSS mandate, or full self-host design ops |
| **UDS** | Still export/mirror to `@uds/tokens`; don’t fork visual language |

---

### 6. zeroheight ⭐ design system documentation

| | |
|--|--|
| **Pros** | Beautiful DS sites; Figma embeds; rules + usage for designers/PMs |
| **Cons** | Another SaaS; can diverge from Storybook if dual-owned poorly |
| **Choose when** | Org needs **design-facing** guidelines beyond Storybook |
| **UDS split** | Storybook = code components; zeroheight = principles, brand, Figma usage (or VitePress docs in-repo — see docs platforms research) |

---

### 7. Knapsack

| | |
|--|--|
| **Pros** | Enterprise hub: design, code, docs, governance |
| **Cons** | Cost/complexity; may duplicate monorepo + Storybook |
| **Choose when** | Multi-brand enterprise with dedicated DS team |
| **Debt** | Med–High platform lock — justify with org scale |

---

### 8. Specify

| | |
|--|--|
| **Pros** | Automated collection/distribution of design data (tokens, assets) |
| **Cons** | Pipeline product to learn; overkill for small teams |
| **Choose when** | Many consumers, strict automation, asset+token packaging |
| **UDS** | Output must land in `@uds/*` packages, not random repos |

---

### 9. Supernova

| | |
|--|--|
| **Pros** | Docs + tokens + code generation in one platform |
| **Cons** | Generated code can fight owned facade model |
| **Choose when** | Team wants platform docs+pipeline and accepts vendor center of gravity |
| **UDS caution** | **Facade only** — generate into design-token artifacts, not a second React kit |

---

### 10. Figma Dev Mode ⭐ handoff inspect

| | |
|--|--|
| **Pros** | Inspect spacing, vars, compare changes; Code Connect links to real components |
| **Cons** | Copy-paste CSS/React from inspect recreates dual systems |
| **UDS rule** | Engineers implement with **`@uds/react` / `.uds-*` / tokens**, not raw inspect dumps |
| **Code Connect** | Map Figma components → `@uds/react` exports (high leverage) |

---

## Reference pipelines (pick one)

### A. Lean UDS (⭐ default 0.1–0.x)

```text
Figma Variables (modes) + UDS library components
  → optional Tokens Studio export for review
  → human PR updates packages/tokens (OKLCH CSS SSOT)
  → @uds/css + @uds/tailwind + @uds/react
  → Storybook + AGENTS.md / docs/design/*
```

**Debt:** Low. Sync is process-driven.

### B. Automated token dual-write

```text
Tokens Studio or Specify (source of design intent)
  → CI Style Dictionary
  → CSS + optional iOS/Android
  → Figma Variables updated from same JSON
  → Storybook + zeroheight
```

**Debt:** Med (pipeline ownership). Use when multi-platform or multi-brand velocity demands it.

### C. Enterprise DS platform

```text
Figma + Knapsack or Supernova as hub
  → governed release of tokens + docs
  → still publish @uds/* as runtime packages
```

**Debt:** Med–High. Only with dedicated DS ops role.

---

## Figma library structure (UDS-aligned)

| Library page / collection | Contents |
|---------------------------|----------|
| **Foundations / tokens** | Color semantics, radius 2/6/8, type roles, space, motion tiers |
| **Themes** | Brand packs via variable modes — not forked components |
| **Components** | Map 1:1 to `@uds/react` / `.uds-*` names where possible |
| **Patterns** | Forms, empty/error/loading, status (icon+label+color) |
| **Anti-examples** | Banned patterns (gradients-as-chrome, soft-SaaS radius, etc.) |
| **_Archive** | Deprecated — never delete silently without changelog |

---

## Decision tree

```text
Need a design tool for product UI?
  → Figma (default)
  → Penpot only if OSS/self-host is a hard constraint

How do tokens move to code?
  → UDS 0.1: hand CSS SSOT; Figma Variables mirror; PR discipline
  → Multi-brand/multi-platform: Tokens Studio ± Style Dictionary
  → Heavy automation org: Specify or Supernova — still ship @uds packages

Design-facing documentation?
  → zeroheight or in-repo docs (VitePress/Docusaurus)
  → Don’t let docs invent components that don’t exist in code

Engineering handoff?
  → Dev Mode + Code Connect to @uds/react
  → Never paste inspect CSS into feature folders as system

Enterprise multi-product governance?
  → Knapsack/Supernova only with dedicated owners
  → Else Figma library governance + monorepo is enough

Tempted by plugin UI kit beside UDS?
  → No — dual system debt
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Figma + Variables + Tokens Studio (mirror); hand CSS @uds/tokens SSOT; Dev Mode/Code Connect to @uds/react |
| **Domain** | DX / Stack |
| **Why** | Industry design surface without surrendering runtime authority or inventing a second kit |
| **Rejected** | Supernova-generated React kit as product UI — fights facade ownership |
| **Debt risk** | Low–Med — mitigate with one sync policy written in AGENTS.md |
| **Source** | docs/research/top-design-ops-figma-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One UDS Figma library | Shadow “team files” with freestyle components |
| Mirror semantic tokens in Variables | Hardcoded hex frames as “final” |
| Map components to `@uds/react` | Ship plugin kits into production |
| Use Dev Mode to **inspect** | Copy-paste inspect CSS as architecture |
| Document modes (light/dark/brand) | Separate incompatible dark file |
| Version library publishes | Silent breaking changes on default styles |
| Keep status tokens fixed | Brand-tint danger/success in Figma only |
| Align radius 2/6/8 | Soft SaaS 6/12/16 as default system |

---

## Roles & RACI (lightweight)

| Artifact | Design | Eng | DS owner |
|----------|--------|-----|----------|
| Visual exploration | R | C | A |
| Token values (ship) | C | R | A |
| Facade components | C | R | A |
| Figma library publish | R | C | A |
| Storybook / code docs | C | R | A |
| zeroheight brand docs | R | C | A |

R = responsible, A = accountable, C = consulted.

---

## References

- Figma Variables, Libraries, Dev Mode, Code Connect documentation  
- Tokens Studio documentation  
- Style Dictionary (Amazon)  
- Penpot docs  
- zeroheight · Knapsack · Specify · Supernova product docs  
- DTCG Design Tokens Format Module notes  
- UDS: `DESIGN.md`, `docs/design/token-rules.md`, `how-it-works.md`  

**Last research pass:** 2026-07-17
