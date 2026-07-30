# Taste & feel — decision maker

**Motto:** *Simple. Optimal. No hidden debt.*  
Choose a primary visual posture when product identity matters. Do not mix undeclared personas or use product-feature CSS to create a second scale.

Taste makes the interface feel intentional; it does not override usability, accessibility, or UDS runtime contracts.

---

## Scope and non-negotiables

| Taste owns | Taste does **not** own |
|------------|------------------------|
| Product visual posture, density, surface/elevation character, typography emphasis, and brand-accent restraint | User task flow, information architecture, interaction behavior, accessibility requirements, status semantics, backend authorization, or literal token values |
| Selecting the UDS base configuration or one documented persona | Adding feature-local radius, shadow, color, type, or motion scales |
| Coherence across product surfaces | Replacing the UDS facade or making one screen visually exceptional without a product-level reason |

**Always preserve:** semantic tokens; one facade; fixed status vocabulary; icon + label + color for status; visible focus; keyboard operation; reduced-motion support; and the current UDS runtime contracts. See [`ui.md`](./ui.md), [`hci.md`](./hci.md), [`a11y.md`](./a11y.md), and the [visual SSOT](../../docs/design/design-system.md).

---

## Personas (visual personality)

| Persona | Feel / taste | Pros | Cons | Hidden debt | **Choose when** | Avoid when |
|---------|--------------|------|------|-------------|-----------------|------------|
| **Neutral foundation** ⭐ **DEFAULT** | Semantic tokens, one coherent scale; current base is 2/6/8 without a personality claim | Safe scaffold; preserves options; no hidden aesthetic assumption | Less distinctive until product identity is chosen | Low | Identity unspecified, prototypes, shared infrastructure | A deliberate brand or product brief already requires a persona |
| **Authority-modern** | Precise, calm, trustworthy; boundaries-led hierarchy; 2/6/8 radius | Strong for B2B, government, operations, and data tools | Can feel formal for some consumer brands | Low when explicit | Dashboards, compliance, ops, tools | Brief calls for a softer or expressive experience |
| **Soft SaaS** | Friendly, airy; larger radius 6/12/16; softer elevation | Familiar for light productivity and marketing-adjacent products | Requires restraint so hierarchy and status remain clear | Low when imported as persona CSS | Product brief calls for softer surfaces | Safety/status UI as the primary visual language |
| **Dense data** | High information density; compact tables | Faster for power users | Can overwhelm novices | Med without density controls | Admin, finance, logs | Consumer onboarding |
| **Editorial / marketing** | Large type, asymmetric hero, media | Brand expression | Leaks badly into task-focused app chrome | High if leaked into app shell | Landing, docs marketing | App settings / forms |
| **Playful** | Soft shapes and expressive motion | Delight where suitable | Easy to compromise clarity, accessibility, or trust | Med–High | Games or explicitly playful consumer products | Enterprise, safety, and high-stakes workflows |

⭐ = neutral default when identity is unspecified. Personas are product choices; import or configure them through UDS tokens, never ad-hoc component overrides.

---

## Build a concise persona brief first

Use this brief before choosing a non-neutral persona. It is an input to the Decision block, not a design-specification substitute.

| Prompt | Record | Why it matters |
|--------|--------|----------------|
| **Product and task** | Primary jobs, consequences of error, pace, and whether users are novice or expert | A high-stakes, high-throughput tool needs different visual restraint than a brand campaign. |
| **Audience and context** | Device, light/noise conditions, assistive technology needs, and expected session length | Context determines density, target comfort, contrast pressure, and reading effort. |
| **Brand intent** | 3–5 adjectives, approved marks/imagery, and prohibited associations | Identity should constrain the system; it must not become arbitrary component styling. |
| **Information shape** | Table-heavy, form-heavy, editorial, or media-led; primary versus secondary content | The hierarchy must make the important content evident without color or motion alone. |
| **Interaction character** | Calm, urgent, exploratory, or transactional; motion only where it explains a change | Motion and depth should support orientation, not manufacture “premium.” |
| **A11y and risk** | Required WCAG target, safety/compliance needs, error recoverability, and status-critical views | Status, focus, contrast, and reading order stay functional even when a persona is expressive. |

If this brief is incomplete and the identity is not explicitly locked, choose **Neutral foundation**. Ask once only when a persona would materially alter the intended product experience.

---

## Visual hierarchy levers

Use several reinforcing signals, not a single fashionable effect. At-a-glance hierarchy should survive grayscale, zoom, keyboard navigation, and reduced motion.

| Lever | Use it to communicate | Token-led implementation | Guardrail |
|-------|-----------------------|--------------------------|-----------|
| **Typography** | Importance, reading order, and scan rhythm | Type roles/components; semantic foreground tokens | Keep headings meaningful and preserve a sensible line length and line height. Do not use size alone as the only structural signal. |
| **Spacing and grouping** | Which controls, data, and messages belong together | Spacing/layout tokens and stable alignment | Keep label, field, help, and error visibly associated. Do not use random gaps to create “art direction.” |
| **Contrast and color** | Priority, affordance, and status reinforcement | Semantic foreground, surface, primary, and fixed status tokens | Color never carries meaning by itself. Verify the selected token pair meets the [WCAG 2.2 AA target](./a11y.md#target-standard). |
| **Surface and elevation** | Layering, containment, and temporary focus | Named surface, border, and elevation tokens | Elevation must clarify hierarchy; it cannot substitute for labels, focus, or status. |
| **Shape and radius** | Overall temperament and grouping | Semantic `--radius-*` tokens from the base or selected persona | One product scale only. No feature-local `rounded-*` exceptions. |
| **Motion** | A change of state or the arrival of a layer | UDS motion tiers | Safety and validation are instant; honor reduced motion. No decorative movement as the only cue. |

Accessible visual design benefits from hierarchy that reveals important information quickly, preserves visual and reading order, and groups related information. It must also avoid color-only communication and retain legible type. See [Digital.gov’s visual-design accessibility guidance](https://digital.gov/guides/accessibility-for-teams/visual-design/).

---

## Coherence rules

1. **One primary posture per product surface.** A product may use editorial expression on a deliberate marketing surface and a task-focused persona in the app, but the boundary must be explicit. Do not blend Soft SaaS, dense-data, and editorial cues inside one operational workflow.
2. **Hierarchy must agree across signals.** Primary action, title, selected state, and critical status should align through placement, labels, type, contrast, and grouping—not compete through equal weight or decoration.
3. **Visual order follows functional order.** Keep visual, DOM, focus, and reading order aligned unless an accessible equivalent is deliberately provided.
4. **Status and safety are not brand moments.** Keep the fixed UDS status semantics and use icon + label + color. A persona may influence surrounding surfaces, never the meaning of danger, warning, success, neutral, or info.
5. **Use depth sparingly.** Borders-first and named surfaces are the safe base. Shadow-forward treatments belong only to the selected persona and must preserve text, focus, and control contrast.
6. **Keep personality reversible.** Express taste through documented tokens, theme packs, imagery, and composition; never through raw feature CSS or a second component kit.

---

## Density

| Option | Feel | Pros | Cons | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Comfortable** | Airy padding | Easy touch, readable | Fewer rows on screen | Low | Consumer, first-run, marketing |
| **Default (UDS)** ⭐ | 40px controls, 40–48px rows | Balance | — | Low | Most products |
| **Compact** | Tighter rows/gaps | Power-user throughput | Touch harder | Med without touch targets | Desktop admin only |

**Density rule:** Use compact density only where users have repeat tasks, a desktop-oriented context, and an equally usable default/comfortable path where touch or reduced precision is likely. Density changes spacing and row treatment—not font legibility, focus visibility, status clarity, or target size.

---

## Elevation philosophy

| Option | Feel | Pros | Cons | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Named surface hierarchy** ⭐ | Token-led borders and/or elevation | Coherent, themeable, accessible | Requires a deliberate persona choice for strong visual character | Low | Every product |
| **Borders-first** | Flat, instrument-like hierarchy | Clean and stable | Less depth drama | Low | Authority-modern and data-dense products |
| **Shadow-forward** | Soft floating cards | Consumer polish | Can become muddy without disciplined tokens | Med | Soft-SaaS persona when hierarchy benefits |
| **Glass / blur** | Frosted nav | Distinctive in limited contexts | Perf and contrast debt | High | Avoid as default product chrome |

**Elevation rule:** Start with containment, contrast, and grouping. Add elevation only when it conveys a real layer—such as a menu, dialog, or temporarily raised object—and confirm the layer remains distinguishable in each supported theme.

---

## Brand accent intensity

| Option | Feel | Pros | Cons | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Semantic primary** ⭐ | Brand accent follows token roles | Themeable; status remains distinct | Requires brand selection for strong character | Low | All app chrome |
| **Gradient brand** | Expressive branded art | Can support a documented marketing concept | Contrast and template-fingerprint risk | Med | Intentional marketing surfaces with accessible contrast |
| **Multi-accent chrome** | Colorful navigation | Distinct sections | Can obscure hierarchy and status meaning | High | Never for status/safety |

**Accent rule:** Use brand color to establish focus and action hierarchy, not to repaint every surface. Brand color is themeable; status colors retain their semantic meaning and cannot be rebranded.

---

## Decision and review flow

```text
1. Read the product brief and complete the persona brief.
2. If identity is unspecified → choose Neutral foundation.
3. If a documented persona clearly fits the task, risk, and brand constraints → choose it.
4. If two personas fit but one has lower debt → choose the lower-debt option.
5. If the choice materially changes the intended product experience → ask once with a recommended fit.
6. Configure through the UDS base/persona source, then review an end-to-end representative screen.
```

Record the choice using the exact **Decision** block in [`00-decision-protocol.md`](./00-decision-protocol.md). Include the persona, density, and elevation posture only when they differ from the neutral base.

### Taste review gate

Before approving a product persona or representative screen:

- [ ] The chosen posture is explicit; an unspecified identity remains **Neutral foundation**.
- [ ] One coherent radius, surface, type, spacing, and motion system is present; no feature-local scale exists.
- [ ] The primary task, primary action, important information, and related groups are discernible at a glance.
- [ ] Visual, DOM, keyboard-focus, and reading order agree.
- [ ] Text remains legible at browser zoom and user text scaling; heading structure remains meaningful.
- [ ] Every selected state, error, warning, and success state has a non-color cue; status is icon + label + color.
- [ ] Semantic token combinations meet the required contrast target in the supported themes.
- [ ] Focus indicators, keyboard paths, native semantics/facade behavior, and reduced-motion behavior remain intact.
- [ ] Surfaces and shadows improve containment or layering; removing decoration does not remove essential meaning.
- [ ] Async surfaces still provide loading, empty, and actionable error states.

For interaction, target, recovery, and feedback checks, apply [`hci.md`](./hci.md). For the full WCAG decision path, apply [`a11y.md`](./a11y.md).

---

## Research basis

- [Digital.gov — Visual design](https://digital.gov/guides/accessibility-for-teams/visual-design/) supports planning accessibility early; using hierarchy, visual/reading order, and grouping to make content understandable; legible typography; adequate contrast; and avoiding color-only meaning.
- [Material Design 2 — Accessibility](https://m2.material.io/design/usability/accessibility.html) is **not maintained** and is not a UDS dependency. It is cited only for durable general principles: clear layouts, multiple hierarchy cues, meaningful grouping, semantic controls, scalable text, non-color cues, and usable touch targets.

*Content was rephrased for compliance with licensing restrictions.*

**Where to get inspiration (curated):** [`docs/research/top-design-inspiration-2026.md`](../../docs/research/top-design-inspiration-2026.md)
