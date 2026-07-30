# Consumer application profiles and governed COTS boundaries

**Use this guide when:** selecting the UDS treatment for a product surface that is custom-built, specialized, supplied by a vendor, or a combination.
**Motto:** *Simple. Optimal. No hidden debt.*
**Last updated:** 2026-07-30

**Core rule:** Choose a profile **per user-facing surface**, then use the compatible UDS package path. An application can therefore be hybrid without shipping two competing design systems.

---

## 1. Do not conflate these decisions

| Decision | Question it answers | Canonical source |
|----------|---------------------|------------------|
| **Application profile** | Who owns the workflow, interaction model, and UI chrome for this surface? | This guide |
| **Consumption / distribution mode** | Does the product use UDS as reference, packages, or demos? | [consume-overview.md](./consume-overview.md) |
| **Technical consumer matrix** | Which UDS runtime is compatible with React/Tailwind, CSS-only, or another stack? | [frontend-decisions.md](../design/frontend-decisions.md) |
| **Reuse decision** | Is a missing piece generic enough to compose, promote, or keep domain-local? | [reusability.md](../design/reusability.md) |

`Hybrid` in this guide means a product with more than one **application profile**. It does not change the package-distribution hybrid described in [`DESIGN.md`](../../DESIGN.md): npm packages remain the default, while vendor copying is a controlled secondary distribution path.

A vendor **API** alone is not a COTS UI profile. It is a normal server integration: keep the UDS client and render its JSON result yourself. This guide's COTS/vendor profile applies when users operate vendor-owned browser UI, such as a hosted module, embedded widget, SDK-rendered view, or support surface.

---

## 2. Choose the profile per surface

| Profile | Use when | UDS owns | Keep outside UDS core | Never do |
|---------|----------|----------|-----------------------|----------|
| **Custom ⭐** | The product team owns the task flow and presentation. | The complete UI: semantic tokens, facade or `.uds-*`, async trio, errors, and app shell. | Product business modules and server adapters. | Introduce a second component kit for one feature. |
| **Specialized** | The task needs a domain interaction model that is not a stable generic primitive: maps, engineering canvases, scheduling boards, rich editors, or regulated operational workflows. | App shell, navigation, standard controls, forms, overlays, feedback, status, and the surrounding accessibility contract. | Domain-local interaction grammar and rendering; promote only after two real consumers prove a stable API. | Force a domain tool into fake generic components, or move domain chrome into `@uds/*` prematurely. |
| **COTS / vendor UI** | A vendor owns a material part of the user-operable UI and its release cycle. | UDS entry/exit surfaces, app shell, user guidance, owned workflows, server-side authorization, and normal data/error presentation. | The vendor widget or hosted flow, behind an explicit integration boundary and exception record. | Wrap, fork, or cosmetically retoken the vendor system until it masquerades as UDS. |
| **Hybrid** | Different surfaces in one product genuinely have different owners—for example, a UDS dashboard plus a specialized map plus a vendor checkout. | Every surface UDS can actually own; one common shell, status vocabulary, server contracts, and governance model. | Each justified specialized or vendor boundary, independently recorded and reviewed. | Call every visible mismatch “hybrid” and leave it unowned. |

### Fast classifier

```text
Can our team change the DOM, interaction behavior, and release schedule?
  → Yes: Custom, unless a domain-specific interaction model proves Specialized.
  → No: Is the user operating vendor-owned UI?
      → Yes: COTS/vendor UI.
      → No: Treat it as a server/API integration; render the experience with UDS.

Does the product contain more than one answer?
  → Hybrid application profile; record each non-custom boundary.
```

The profile does **not** relax UDS hard rules for product-owned surfaces. Use the technical matrix after this classification: React + Tailwind v4 uses `@uds/react`; CSS-only or non-React surfaces use `@uds/css` and `.uds-*` only.

---

## 3. Specialized surfaces: local where task-fit requires it

Specialized UI is not a license to rebuild generic chrome. Apply the reuse ladder: use the facade, compose it, promote a stable generic capability, then keep irreducibly domain-specific UI local.

| Keep UDS-owned | May remain domain-local |
|----------------|-------------------------|
| Shell, navigation, headings, filters, forms, dialogs, confirmation, empty/loading/error, labels, status, and accessible support paths | Spatial/canvas rendering, map layers, timeline geometry, a domain keyboard grammar, operational overlays, or other interaction semantics that are inseparable from the domain task |

A specialized surface still needs a documented keyboard, focus, reduced-motion, error, and recovery path. For a genuinely two-dimensional task such as a map or data table, document why two-dimensional interaction is essential and provide an equivalent non-drag or non-pointer route where the task permits it. The surrounding page and all product-owned controls remain subject to the UDS accessibility floor.

---

## 4. COTS/vendor UI: one governed boundary, not a second kit

### Ownership model

```text
UDS shell and owned workflow
  → app server: validate · authorize · enforce tenancy/entitlements
  → versioned vendor adapter or signed handoff
  → vendor-owned UI or vendor API
  → normalized result/event/error
  → UDS success, empty, loading, and actionable error presentation
```

| Boundary | Owner | Required rule |
|----------|-------|---------------|
| App shell, route, navigation, entry/exit copy, owned data views, recovery, and support path | Product / UDS | Use semantic tokens, one facade, canonical status, and the async trio. |
| Authorization, tenancy, entitlements, secrets, vendor credential exchange, and audit-relevant decisions | Product server | Enforce on the backend; the vendor UI and client-side hiding are never the security boundary. |
| Vendor module internals and vendor release compatibility | Vendor, with a named product integration owner | Pin or record the used product/module/version and supported configuration. |
| Wire contract | Product server adapter | Exchange normalized JSON, stable error codes, and explicit capability data—never HTML, CSS, `className`, token maps, or component props. |
| Browser presentation | Explicitly assigned | There must be no unowned seam between a UDS screen and vendor UI. |

### Boundary rules

1. **Isolate rather than imitate.** A vendor widget stays visibly and technically vendor-owned. Do not publish it as an `@uds/react` component, copy its design system into UDS, or add a generic wrapper whose only purpose is to hide dual-kit debt.
2. **Use a server-owned integration seam.** The app server validates input, enforces tenancy and entitlements, brokers secrets or delegated access when required, normalizes vendor responses, and maps safe failures to the product's stable error contract. The client renders those results with UDS.
3. **Choose a supported handoff.** Redirect, hosted flow, vendor SDK, or embed may be appropriate when the vendor supports it. An iframe is not a default architecture and does not remove accessibility, security, or ownership obligations.
4. **Contain configuration.** Keep vendor setup in a vendor-specific integration module, with its supported version and configuration documented. Do not spread vendor imports, CSS overrides, or API dialects through product features.
5. **Use vendor theming only through its documented API.** It may align a brand surface, but it does not make the vendor UI part of the UDS facade. Never inject global overrides, scrape vendor DOM, or alter the fixed UDS status vocabulary to conceal a mismatch.
6. **Keep recovery in the shell.** If vendor UI fails to load, is blocked, or is unavailable, the UDS-owned surface explains what happened and offers a next action, support route, or approved alternative.

### Explicitly forbidden

| Do not | Why |
|--------|-----|
| Import a vendor UI library beside `@uds/react` for product-owned features | Creates an ungoverned dual design system. |
| Pass UDS token names, Tailwind classes, or component props through an API to choose vendor chrome | Breaks JSON-not-UI and couples two kits. |
| Re-export a vendor widget as an owned facade primitive | Misstates ownership and turns vendor upgrades into UDS breaking changes. |
| Use DOM patching, unsupported CSS selectors, or visual overlays to “make it UDS” | Fragile, inaccessible, and untestable across vendor releases. |
| Treat an accessibility statement or VPAT/ACR as a certification or as proof of the integrated flow | Evidence must match the product version/configuration and be validated in context. |
| Leave a vendor exception without an owner, evidence, and review date | Silent dual-kit debt. |

---

## 5. Theming, status, and accessibility

### Theming and status

| Allowed | Not allowed |
|---------|-------------|
| Use UDS semantic tokens and brand packs in UDS-owned UI. | Import vendor primitive palettes into product feature UI. |
| Configure a vendor's supported brand/theme interface only within its documented scope. | Restyle vendor DOM with global CSS, unsupported hooks, or injected stylesheets. |
| Preserve the vendor's documented status semantics inside the isolated module and explain any limitation at the boundary. | Change UDS `danger | warning | success | neutral | info` meanings for vendor fashion. |
| Keep a visible text label, icon, and color for status in product-owned UI. | Use color alone, emoji, or a vendor-only indicator as the product's status signal. |

### Accessibility evidence and verification

UDS targets **WCAG 2.2 AA** for product-owned web UI. A COTS boundary does not reduce that target: an embedded or hosted vendor step is part of the user journey and can obstruct the whole process.

For each COTS/vendor surface, retain evidence for the **actual vendor product, version, deployment configuration, and feature scope**:

- Current accessibility documentation, such as an ACR completed from the relevant VPAT edition, plus the source URL and date obtained.
- The standards and conformance scope claimed, tested environments, known gaps, and any vendor remediation commitment.
- Product-side verification of critical journeys: keyboard-only operation and escape, focus order and visible focus, labels/name/role/state, non-color status cues, zoom/reflow, error recovery, and assistive-technology checks where relevant to the risk.
- A user-accessible fallback or support route for any known blocking gap; never rely on a private support process as the only recovery.
- Re-review before launch, on a material vendor upgrade/configuration change, and at the recorded review date.

An ACR/VPAT is useful procurement evidence, not a pass certificate. The product team still tests the integrated flow. This follows the distinction in [ITI's VPAT guidance](https://www.itic.org/policy/accessibility/vpat) between the reporting template and certification, the [GSA Section 508 acquisition guidance](https://www.section508.gov/buy/) to request vendor evidence and validate claims, and [WCAG 2.2](https://www.w3.org/TR/WCAG22/) requirements that apply to complete processes and that prevent non-conforming technology from interfering with the rest of a page.

This is engineering governance, not legal advice or a compliance certification. Follow applicable procurement, legal, security, and accessibility-review requirements for the product's jurisdiction and contract.

---

## 6. Required COTS/vendor exception record

A COTS/vendor surface is a **governed exception** to UDS ownership, not an exemption from product quality. Create a Decision block before it enters a user flow, then attach the following record to the product ADR, repository decision log, or procurement record.

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Isolate `<vendor product/module and version>` behind a governed COTS boundary |
| **Domain** | DX |
| **Why** | `<business capability cannot be provided by the owned UDS surface within the product constraint>` |
| **Rejected** | Rebuild or retoken vendor UI — dual-kit and upgrade debt |
| **Debt risk** | Med — named owner, evidence, and review date mitigate vendor lock-in |
| **Source table** | `agents/decisions/dx.md` § Code ownership model |
```

| Record field | Must state |
|--------------|------------|
| **Scope** | Product route/feature, vendor product/module, version, deployment region/environment, and user groups. |
| **Justification** | The specific business force and why an owned UDS flow or server/API integration is insufficient. |
| **Ownership** | Product owner, technical integration owner, vendor support contact, and accessibility reviewer. |
| **Boundary** | What UDS owns, what the vendor owns, handoff method, data exchanged, error mapping, and support/recovery route. |
| **Security and data** | Server-side authorization/tenancy controls, secret handling, data classification, audit/logging expectations, and deletion/export obligations when applicable. |
| **Theming** | Exact supported vendor configuration allowed; explicitly state that UDS status tokens and facade APIs do not cross the boundary. |
| **Accessibility evidence** | ACR/VPAT or equivalent evidence, exact version/configuration, test date, critical-flow results, known gaps, and fallback. |
| **Lifecycle** | Renewal/upgrade trigger, next review date, exit or replacement path, and an owner for removal if the boundary expires. |

The record requires human ownership. Escalate legal/compliance, security exceptions, a new visual persona, or a breaking public contract according to [`docs/team/agent-vs-human.md`](../team/agent-vs-human.md); an agent must not silently approve those exceptions.

---

## 7. Implementation and release checklist

1. **Inventory surfaces** and assign Custom, Specialized, or COTS/vendor. Mark the application Hybrid only if more than one profile remains after that inventory.
2. **Choose the compatible UDS runtime** using the technical consumer matrix; do not force `@uds/react` onto non-Tailwind or non-React surfaces.
3. **Draw the ownership seam**: UDS shell → server enforcement/adapter → vendor handoff or domain surface. Keep JSON contracts and stable error codes at the seam.
4. **Apply the reuse ladder** to specialized UI. Keep generic controls and feedback in UDS; leave only truly domain-specific interactions local.
5. **Create the exception record** for every vendor UI and collect version-specific accessibility evidence before rollout.
6. **Test the whole user process**, including vendor entry, return, failure, keyboard/focus, error recovery, and tenant/entitlement denial. A happy-path screenshot is insufficient.
7. **Review on change**: vendor upgrade, configuration change, new customer-visible feature, accessibility issue, or contract renewal reopens the record.

For UDS repository changes, run `pnpm run verify`; for a consuming product, run its targeted integration, accessibility, and contract tests in addition to its normal CI.

---

## 8. Non-goals

This policy does **not** create a vendor adapter package, a COTS component facade, a second runtime, a generic iframe wrapper, or a vendor fork. It does not claim that every specialized workflow should become a core UDS primitive, and it does not waive accessibility, authorization, tenancy, or procurement obligations.

---

## Evidence and related UDS policy

- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) — testable, technology-neutral accessibility criteria; complete-process and non-interference requirements inform boundary verification.
- [Section508.gov: Buy Accessible Products and Services](https://www.section508.gov/buy/) — procurement lifecycle guidance for vendor accessibility evidence, validation, and re-testing after changes.
- [ITI VPAT guidance](https://www.itic.org/policy/accessibility/vpat) — VPAT/ACR terminology, editions, reporting scope, and the absence of a VPAT certification.
- [UDS reusability principle](../design/reusability.md) — compose → system PR → domain-local; promote stable generic work only after real reuse.
- [UDS system architecture](../architecture/README.md) — JSON-not-UI and server truth across all integrations.

Content derived from external sources was rephrased for compliance with licensing restrictions.