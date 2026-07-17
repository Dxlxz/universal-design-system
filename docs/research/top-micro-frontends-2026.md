# Top micro-frontend patterns (2026 research)

**Purpose:** Decide **whether micro-frontends (MFEs)** belong in a UDS product estate — and if forced into them, how to share UI without dual design systems.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** UDS owns look (**tokens**, radius **2 / 6 / 8**, empty / skeleton / error). **Default for UDS apps: REJECT micro-frontends** unless multi-team org scale truly demands independent deployable UI slices. Shared UI surface should be **`@uds/css` (+ tokens)** — not five copies of MUI/Ant/shadcn. Never dual design systems across federated remotes.

Sources: Module Federation (Webpack/Rspack) docs, single-spa, native federation / import maps, BFF patterns, iframe isolation tradeoffs, Thoughtworks / industry MFE cautionary notes 2025–2026.

**Companions:** [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) · [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) · [`top-web-components-2026.md`](./top-web-components-2026.md) · [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) · [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md)

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Multi-team independent deploys** | 10 teams ship UI weekly without monorepo coordination | MFE *maybe* — after proving monorepo fails |
| **Code ownership boundaries** | Domain packages, lint boundaries | **Monorepo packages** ⭐ |
| **Tech diversity** | React + Angular legacy | Strangler + BFF; MFE only if unavoidable |
| **Untrusted third-party UI** | Partner widgets | **iframe** ⭐ |
| **Shared look & feel** | Brand, radius, status | **`@uds/css` + tokens** ⭐ |
| **“We want Netflix architecture”** | Small product, one team | ❌ Ego-driven MFE debt |

**Hard rule:** Micro-frontends are an **organizational scaling** tool, not a default architecture. For typical UDS products (one team or few teams in one monorepo), MFE is **rejected**.

---

## Hard rules

| Rule | Why |
|------|-----|
| **REJECT MFE by default** | Runtime integration tax > monorepo package boundaries for most apps |
| **Justify with org scale** | Multiple autonomous teams + independent release trains + proven monorepo pain |
| **One design system contract** | Shared `@uds/css` / tokens — not remote-specific kits |
| **No dual UI libraries** | Federating MUI app next to Ant app next to UDS = permanent slop |
| **Version the contract** | Breaking token/CSS changes need semver discipline |
| **Own the shell** | One host owns chrome, routing top-level, auth session story |
| **Don’t share “god” runtime blindly** | Shared singleton React can save size *or* create version hell — document policy |
| **Observability per remote** | Errors must name the remote; don’t debug a blob |
| **Security** | Remotes are supply chain — integrity, CSP, authz |
| **UDS states everywhere** | Every remote still ships empty/skeleton/error with UDS patterns |

---

## Default stance for UDS

```text
UDS product / small-medium team / monorepo possible?
  → REJECT micro-frontends ⭐
  → Use pnpm workspaces + Turborepo + package boundaries
  → @uds/react in apps; @uds/css as CSS SSOT

Multi-team org with independent deploy mandates?
  → Consider MFE only after written justification
  → Shared UI = @uds/css (+ optional versioned facade policy)
  → Prefer Module Federation (Rspack/Webpack) or import maps with hard contracts

Untrusted embed?
  → iframe ⭐ — not federated JS
```

| Scale signal | Architecture |
|--------------|--------------|
| 1–2 teams, one product | **Monorepo multi-apps / packages** ⭐ |
| Several teams, still coordinated releases | Monorepo + CODEOWNERS + Nx/Turbo boundaries |
| Many teams, independent deploy required | MFE **maybe** |
| Partner / untrusted UI | iframe |
| “MFE for resume” | ❌ Reject |

---

## Top patterns & tools (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **Reject MFE → monorepo** | Org + tooling | Almost all UDS apps | ⭐ **Default** |
| **2** | **Package boundaries** | Modular monolith FE | Domain isolation without runtime federation | ⭐ **First alternative** |
| **3** | **Multi-app monorepo** | Separate apps, shared packages | Marketing + app + admin with shared `@uds/*` | ⭐ Common |
| **4** | **Module Federation** (Webpack / **Rspack**) | Runtime remotes | Independent deploys, shared deps | When MFE justified |
| **5** | **Native Federation / modern federation** | MF without classic Webpack-only story | Vite/Rspack-era federation | When MFE + modern bundlers |
| **6** | **import maps** | Browser module mapping | Lightweight composition, ESM hosts | Lean composition |
| **7** | **[single-spa](https://single-spa.js.org)** | Meta-framework for MFEs | Multi-framework coexistence | Legacy/multi-FW estates |
| **8** | **iframe isolation** | Strong sandbox | Untrusted embeds, strong style isolation | ⭐ Untrusted / strong isolation |
| **9** | **BFF per domain** | Backend-for-frontend | Data ownership with UI slices | Pair with MFE if any |
| **10** | **Web Components islands** | CE widgets | Small cross-app embeds | Scoped widgets — not full MFE replacement |

**Honorable:** Piral, Luigi, Qiankun (China ecosystem), Nx module federation generators, postMessage bridges, Edge-side includes (ESI) / HTML fragments (rare), server-driven UI (different problem).

---

## Comparison matrix

| Option | Independent deploy | Integration tax | Dual-DS risk | Type safety across boundary | Debt default |
|--------|--------------------|-----------------|--------------|------------------------------|--------------|
| **Monorepo packages** | Coupled release (can still multi-app) | **Low** | **Low** with `@uds/*` | **Best** | ⭐ Lowest |
| **Multi-app monorepo** | Per-app deploy OK | Low–Med | Low if shared UDS | Good (packages) | Low |
| **Module Federation** | **Yes** | **High** | **High** if ungoverned | Weak across remotes | High if unneeded |
| **Native / Vite federation** | Yes | High | High if ungoverned | Weak | High if unneeded |
| **import maps** | Yes (ESM) | Med–High | Med | Weak | Med–High |
| **single-spa** | Yes | High | High (multi-FW) | Weak | High |
| **iframe** | Yes | Med (UX) | Low (isolated) | N/A (messages) | Med |
| **BFF only** | Backend autonomy | Low FE | N/A | API types | Low |
| **WC islands** | Partial | Med | Low if tokenized | Med | Low if scoped |

---

## Deep dives

### 1. REJECT micro-frontends ⭐ UDS default

| | |
|--|--|
| **What** | One (or few) apps, monorepo packages, shared `@uds/*` |
| **Pros** | Single dependency graph, shared types, one design system, simpler auth/routing |
| **Cons** | Coordinated releases (usually a feature, not a bug) |
| **Debt** | **Lowest** for typical products |
| **Choose when** | Default — always start here |
| **Avoid MFE until** | Multi-team deploy independence is a written requirement with failed monorepo attempts |

**UDS monorepo fact:** This design system repo itself is **pnpm + Turborepo + `@uds/*`** — the living alternative to MFE for shared UI.

See [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md).

---

### 2. Package boundaries ⭐ first alternative

| | |
|--|--|
| **What** | `apps/web`, `apps/admin`, `packages/domain-orders`, lint/module boundaries |
| **Pros** | Ownership without runtime glue; import graph enforceable (Nx tags, ESLint) |
| **Cons** | Still one build orchestration story |
| **Debt** | **Low** |
| **Choose when** | Multiple domains, one release train or multi-app deploy from one repo |
| **UDS** | Feature packages import `@uds/react` — never raw Radix / second kit |

```text
apps/shell  →  packages/feature-*  →  @uds/react
                    ↓
              @uds/css + tokens (SSOT look)
```

---

### 3. Multi-app monorepo ⭐ without federation

| Pattern | Use |
|---------|-----|
| **Marketing site + app** | Separate deploys, shared tokens package |
| **Admin + customer app** | Shared auth package optional; shared UDS required |
| **Platform + plugins as packages** | Compile-time integration |

| | |
|--|--|
| **Pros** | Independent URLs/deploys without runtime remote loading |
| **Cons** | Not independent *within* one SPA shell |
| **Debt** | **Low** |
| **When MFE still appears** | Only if one shell must hot-load other teams’ UI at runtime |

---

### 4. Module Federation (Webpack / Rspack) — when MFE is justified

| | |
|--|--|
| **What** | Host + remotes share modules at runtime; optional shared singletons (React, etc.) |
| **Pros** | True independent deploy of UI slices; mature ecosystem |
| **Cons** | Version skew, shared dep hell, runtime failures, harder local DX |
| **Debt** | **High** without platform ownership |
| **Choose when** | Multiple teams must ship remotes on independent cadences into one shell |
| **Bundler note** | Webpack classic estates; **Rspack** for MF performance — see [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) |
| **UDS** | Remotes consume **same** `@uds/css` major; ban remote-local MUI/Ant |

**Platform team must own:**

| Contract | Content |
|----------|---------|
| **Shell** | Auth session, top nav, routing mount points |
| **Shared deps policy** | Which singletons (React version range) |
| **Design contract** | `@uds/css` version + token semver |
| **Error UI** | Host fallback; remote error boundary with UDS danger status |
| **CI** | Contract tests; visual smoke on shell+remote |

---

### 5. Native federation / modern federation

| | |
|--|--|
| **What** | Federation-style workflows targeting modern bundlers (Vite ecosystem / Native Federation projects) |
| **Pros** | Escape pure Webpack gravity |
| **Cons** | Ecosystem still sharper-edged than classic MF; team skill required |
| **Debt** | **High** if used for fashion |
| **Choose when** | MFE justified **and** stack is Vite/Rspack-first |
| **Usually avoid** | Adding federation “because the plugin exists” |

---

### 6. import maps

| | |
|--|--|
| **What** | Browser maps bare specifiers → URLs; compose ESM apps |
| **Pros** | Simpler mental model than full MF for some ESM architectures |
| **Cons** | Caching, versioning, and TypeScript story need discipline |
| **Debt** | **Med–High** without platform conventions |
| **Choose when** | ESM-native composition, controlled URL versioning |
| **UDS** | Map `@uds/css` to a **versioned CDN/path** — don’t each remote ship divergent CSS |

---

### 7. single-spa — multi-framework coexistence

| | |
|--|--|
| **What** | Meta-router mounting multiple framework apps as applications |
| **Pros** | Strangler pattern for React + Angular + Vue estates |
| **Cons** | Complexity; performance; inconsistent UX risk |
| **Debt** | **High** |
| **Choose when** | Legacy polyglot UI that must live under one URL gradually |
| **Usually avoid** | Greenfield UDS (all React) |
| **UDS** | During strangler, new apps use UDS; old apps freeze kit — don’t restyle old Ant with half-UDS |

---

### 8. iframe isolation ⭐ untrusted / strong sandbox

| | |
|--|--|
| **What** | Nested browsing context; postMessage API |
| **Pros** | CSS/JS isolation; clear security boundary |
| **Cons** | Resize, SEO, focus, deep-linking, dual scroll UX |
| **Debt** | **Med** (plumbing) vs **High** (federated untrusted JS) |
| **Choose when** | Third-party widgets, untrusted partners, strong sandbox |
| **UDS** | Inner frame can still be a full UDS mini-app |

**Vs Module Federation for untrusted code:** prefer **iframe**. Federated JS shares the page origin privileges more dangerously when remotes aren’t fully trusted.

---

### 9. BFF patterns (pair with autonomy)

| | |
|--|--|
| **What** | Backend-for-frontend per app/domain; UI may stay modular monorepo |
| **Pros** | Team autonomy on **data** without FE runtime federation |
| **Cons** | BFF sprawl if every button gets a service |
| **Debt** | Low–Med if domain-aligned |
| **Choose when** | Teams need API autonomy; UI still monorepo ⭐ common sweet spot |
| **MFE + BFF** | Only if UI deploy independence also required |

See API defaults: [`top-api-2026.md`](./top-api-2026.md).

---

### 10. Web Components as islands (not full MFE)

| | |
|--|--|
| **What** | Small CE widgets shared across hosts |
| **Pros** | Framework-agnostic embeds; token bridge |
| **Cons** | Not a substitute for full app domain MFEs |
| **Debt** | Low if scoped |
| **Choose when** | Shared chrome widget (help, consent) across apps |
| **Details** | [`top-web-components-2026.md`](./top-web-components-2026.md) |

---

## Cost of dual design systems (MFE failure mode)

| Symptom | Cost |
|---------|------|
| Remote A = MUI, Remote B = Ant, Host = UDS | Users feel Frankenstein product |
| Different radii (6/12/16 vs 2/6/8) | Visual noise; “unprofessional” |
| Status as color-only in one remote | A11y + consistency debt |
| Each remote ships Inter + purple gradients | Anti-slop violation at scale |
| Divergent empty/error patterns | Support burden; user distrust |
| Duplicate React copies | Bundle + hook bugs |

**Mitigation (if MFE is mandatory):**

| Contract | Rule |
|----------|------|
| **Look SSOT** | `@uds/css` + `@uds/tokens` only shared UI surface for chrome |
| **Components** | Prefer host-provided layout slots; remotes use UDS facade **or** pure CSS kit |
| **Ban** | New full kits (MUI/Ant/Chakra/HeroUI/Shoelace product chrome) |
| **Review** | Design/system review for new remotes before production |
| **Version** | Pin compatible `@uds/*` majors across remotes; automated check |

```text
ONLY shared UI surface (recommended):
  @uds/tokens + @uds/css  (± versioned React facade policy)

NOT shared ad hoc:
  Random component kits per team
  Copy-pasted Tailwind themes with different radii
```

---

## When MFE *is* justified (checklist)

All (or nearly all) should be true:

| # | Criterion |
|---|-----------|
| 1 | **Multiple autonomous teams** ship UI on independent schedules |
| 2 | **Monorepo package boundaries** tried and blocked by org process or release pain |
| 3 | **Platform team** owns shell, contracts, observability, and DS versioning |
| 4 | **Clear domain cuts** (not random button-level remotes) |
| 5 | **Shared design contract** (`@uds/css`) accepted org-wide |
| 6 | **Auth, routing, and error** ownership documented |
| 7 | **Security model** for remote code loading agreed |

If missing platform ownership → **do not start MFE**. You’ll buy complexity without autonomy benefits.

---

## Alternatives map (prefer these first)

| Need | Prefer |
|------|--------|
| Code ownership | Packages + CODEOWNERS |
| Independent **apps** (not one shell) | Multi-app monorepo deploys |
| Independent **APIs** | BFF / service boundaries |
| Shared brand | `@uds/css` + tokens |
| Multi-framework legacy | Strangler + single-spa only if required |
| Untrusted UI | iframe |
| Small cross-app widget | Web Component on tokens |
| Faster CI | Turborepo remote cache — not MFE |

---

## Routing, auth, and data in MFE worlds

| Concern | Practice |
|---------|----------|
| **Top-level routing** | Host owns URL scheme; remotes get basenames/mount paths |
| **No dual routers fighting** | One history authority — see [`top-routing-2026.md`](./top-routing-2026.md) |
| **Auth** | Host session; remotes consume tokens via secure contract — never each remote invent login chrome differently without UDS |
| **Server state** | Prefer per-remote Query clients carefully; shared cache is hard across remotes |
| **Deep links** | Contract tests for host→remote routes |
| **Loading** | Host shell skeleton + remote local skeleton (UDS) |

---

## Security

| Risk | Mitigation |
|------|------------|
| **Remote supply chain** | Subresource integrity / signed artifacts / private registry |
| **XSS in remote** | CSP; escape; same rules as host |
| **Shared dependency prototype pollution** | Pin versions; audit |
| **Token leakage cross-remote** | Minimal claims; don’t put secrets in remote public config |
| **Open remote URL injection** | Allowlist remote entry URLs |

---

## UDS UI notes (host + remotes)

| State | Pattern |
|-------|---------|
| **Loading** | Shell + remote skeletons on UDS surfaces |
| **Error** | Remote boundary → UDS danger (icon + label + color) + retry |
| **Empty** | Owned by domain remote — still UDS empty pattern |
| **Radius / type / motion** | Token contract only — 2/6/8, motion tiers |
| **No dual systems** | Contract-enforced kit ban |
| **Status** | Canonical `danger \| warning \| success \| neutral \| info` |

---

## Decision tree

```text
One product team (or few) in monorepo?
  → REJECT MFE ⭐
  → pnpm + Turbo + package boundaries + @uds/*

Need independent deploys of separate products (marketing vs app)?
  → Multi-app monorepo ⭐ — not runtime federation

Need team autonomy on APIs only?
  → BFF / services ⭐ — keep UI modular monorepo

Untrusted third-party UI?
  → iframe ⭐

Many teams, independent UI deploys into one shell, platform team exists,
monorepo proven insufficient, @uds/css contract accepted?
  → MFE with Module Federation (Rspack/Webpack) or native federation
  → Shared UI = @uds/css (+ agreed facade policy)
  → Ban dual design systems

Polyglot legacy under one URL?
  → single-spa strangler (only when justified)
  → New code on UDS only

Small shared widget across apps?
  → Web Component + tokens — not full MFE platform
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | REJECT micro-frontends — monorepo multi-app + @uds/* packages |
| **Domain** | Tech stack / architecture |
| **Why** | Single team product; MFE adds runtime/integration debt without deploy autonomy need |
| **Rejected** | Module Federation “for scale we don’t have” |
| **Debt risk** | Low |
| **Source** | docs/research/top-micro-frontends-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Module Federation (Rspack) with host shell; remotes on @uds/css major contract |
| **Domain** | Tech stack / architecture |
| **Why** | 6 teams, independent release trains; platform team owns shell; monorepo blocked by org |
| **Rejected** | Per-remote MUI/Ant kits — dual design systems |
| **Debt risk** | High (accepted); mitigated by DS contract + platform ownership |
| **Source** | docs/research/top-micro-frontends-2026.md |
```

---

## Explicitly non-optimal (usually avoid / only when justified)

| Combo | Why | When justified |
|-------|-----|----------------|
| MFE for single-team app | Pure complexity | **Never** |
| Federation without platform team | Unowned runtime failures | **Never** |
| Dual design systems across remotes | Permanent UX debt | **Never** |
| Remote per button/widget | Orchestration hell | Almost never — use packages/WC |
| Shared “latest” React with no range policy | Version lottery | Never — pin policy |
| Federated untrusted partner JS | Security blast radius | Prefer iframe |
| single-spa greenfield all-React | Wrong tool | Legacy polyglot only |
| Copy tokens per remote manually | Drift | Shared package/semver only |
| Ignore error boundaries per remote | Blank host crashes | Never |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Default monorepo + UDS packages | MFE by default |
| Justify MFE with org scale + platform ownership | “Netflix does it” |
| Share `@uds/css` as UI contract | Let each remote pick a kit |
| Host owns auth + top routing | Every remote reinvents login + history |
| iframe untrusted embeds | Federate untrusted code |
| Skeleton/error per remote (UDS) | Silent failure of a remote mount |
| Contract tests shell↔remote | Hope integration works in prod |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) | Default alternative to MFE |
| [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) | Webpack/Rspack MF, Vite |
| [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) | Host app framework choice |
| [`top-web-components-2026.md`](./top-web-components-2026.md) | Scoped islands vs full MFE |
| [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) | Ban dual kits |
| [`top-routing-2026.md`](./top-routing-2026.md) | One history authority |
| [`top-api-2026.md`](./top-api-2026.md) | BFF autonomy without FE federation |
| [`uds-peer-compatibility-2026.md`](./uds-peer-compatibility-2026.md) | Peer/version alignment for `@uds/*` |
| [`top-observability-2026.md`](./top-observability-2026.md) | Per-remote error tagging |

---

## References

- Module Federation docs (Webpack) · Rspack Module Federation  
- https://single-spa.js.org — multi-framework MFE meta-router  
- Native Federation / import maps documentation  
- Thoughtworks Technology Radar — historical MFE caution & “modular monorepo” preference  
- BFF pattern (Sam Newman et al.)  
- UDS monorepo practice: pnpm + Turborepo + `@uds/*`  
- iframe + `postMessage` MDN for isolation  
- [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) — MF called out as high debt  

**Last research pass:** 2026-07-17
