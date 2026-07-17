# Top marketplace & plugins (2026 research)

**Purpose:** Decide **whether** to build a plugin/marketplace architecture, and if so how to define **API surface**, **sandboxing**, permissions, and a **design-system contract** so extensions don’t become a second UI kit or security hole.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Default:** **No in-product plugin marketplace** for typical UDS SaaS. Prefer integrations (webhooks, OAuth apps, embeds) until third-party extensibility is a proven business need.  
**Companions:** [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) · [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-micro-frontends-2026.md`](./top-micro-frontends-2026.md) · [`top-web-components-2026.md`](./top-web-components-2026.md) · [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) · `docs/design/design-system.md`

Sources: VS Code / Obsidian / Figma plugin models; Shopify app extensions; Stripe Apps; browser extension isolation lessons; Module Federation caution; WASM sandbox research; design system “slots not forks” patterns 2025–2026.

---

## Decide first: do you need plugins?

| Need | Prefer |
|------|--------|
| Customer-specific business rules | Config, flags, workflow builder — **not** arbitrary code |
| Connect Slack/Jira/CRM | **OAuth apps + webhooks** ⭐ |
| Embed your product elsewhere | SDK / iframe / WC — outbound |
| Partners build UI inside **your** app | Plugin platform (expensive) |
| Power users automate | API + scripts / Zapier-class — often enough |
| “Marketplace for growth” vanity | **Reject** until supply + demand proven |

**Rule:** A marketplace is a **multi-sided product** (developer DX, review, billing, security, support). Treat it like a new product line, not a sprint.

```text
Integration (you call them / they call you)
  → Webhooks, public API, OAuth
  → Lowest debt

Extension (they run inside your surface)
  → Plugin runtime + permissions + UI contract
  → High debt

Marketplace (discover, install, pay, review)
  → Extension + catalog + trust & safety
  → Highest debt
```

---

## Extension models (pick one primary)

| Model | How code runs | UI | Isolation | Debt |
|-------|---------------|----|-----------|------|
| **No plugins ⭐ default** | — | — | — | **Lowest** |
| **Server-side webhooks / apps** | Partner servers | Their UI or yours via API | Network | Low–Med |
| **iFrame embed** | Partner origin | Sandboxed frame | Browser | Med |
| **Declarative extensions** | JSON/YAML UI blocks | Host renders with **UDS** | Strong | Med |
| **JS plugin (same origin)** | `eval` / dynamic import | Direct DOM | **Weak** | High |
| **Sandboxed iframe + postMessage** | Partner bundle in frame | Composed | Good | Med–High |
| **Web Worker / WASM sandbox** | Limited APIs | Host draws | Strong | High |
| **Module Federation MFE** | Runtime remote | Shared React | Easy to leak | **High** — see MFE research |
| **Desktop-class** (VS Code-like) | Separate host APIs | Host UI API | Depends | Highest product cost |

**UDS default path if forced to extend UI:** **Declarative slots** rendered by host with `@uds/react` **or** **sandboxed iframe** with design tokens passed in — not “load arbitrary React into our bundle.”

---

## Hard rules

| Rule | Why |
|------|-----|
| **No plugins by default** | Platform tax is permanent |
| **Least privilege permissions** | Plugins request scopes; users grant |
| **Host owns chrome** | Plugins don’t restyle app shell with purple gradients |
| **UDS is the visual SSOT** | Extensions use tokens / allowed components — not a second kit |
| **Stable versioned API** | Breaking plugin API = partner revolt |
| **Review + kill switch** | Malicious/broken extension emergency revoke |
| **Data egress explicit** | Scopes for PII/export |
| **No shared mutable global store** | Plugin isolation |
| **Status semantics fixed** | Plugins can’t rebrand `danger` as brand pink |
| **Facade still holds** | Host never imports raw Radix from plugin code paths |
| **Billing/security before catalog glam** | Trust first |
| **Document deprecation** | Semver for extension API |

---

## Top building blocks

| # | Name | Role | Best for | Stance |
|---|------|------|----------|--------|
| **1** | **Public API + webhooks + OAuth apps** | Integration | Most “extensibility” needs | ⭐ **Default** |
| **2** | **Declarative UI extensions** | Safe UI plug-ins | Forms, banners, admin widgets host-rendered | ⭐ When UI extension required |
| **3** | **Sandboxed iframe + postMessage RPC** | Untrusted UI | Partner-built full pages/widgets | ⭐ When partners need freeform UI |
| **4** | **Permission / scope manifest** | Authz | Install-time grants | ⭐ Always with code extensions |
| **5** | **Extension API versioning** | Stability | `extensions/v1` contracts | ⭐ Required |
| **6** | **Plugin design tokens package** | Visual | `@uds/tokens` / CSS vars in iframes | ⭐ DS for plugins |
| **7** | **Allowlisted component / slot API** | UI safety | Buttons, tables host-controlled | ⭐ Prefer over free DOM |
| **8** | **Review + signing + revoke** | Trust | Marketplace integrity | ⭐ If marketplace |
| **9** | **WASM / Worker sandbox** | Compute | CPU plugins without DOM | Niche compute |
| **10** | **Module Federation** | Runtime remotes | Internal only, trusted MFEs | ⚠️ Avoid for third parties |

**Honorable:** Shopify UI extensions model, Stripe Apps, VS Code proposed API stability lessons, Cap’n Proto/JSON-RPC bridges, Shadow DOM (limited trust), Feature policies / Permissions-Policy on iframes, CSP `frame-src`, signed bundle hashes, partner sandbox tenants.

---

## Comparison matrix

| Approach | Partner freedom | Security | Visual consistency | Host control | Cost to build |
|----------|-----------------|----------|--------------------|--------------|---------------|
| **API/webhooks only** | High (outside) | High | N/A | API only | **Lowest** |
| **Declarative** | Low–Med | **High** | **Best** | **Best** | Med |
| **iframe sandbox** | High UI | Good | Good if tokens | Good | Med–High |
| **Same-bundle JS** | High | **Poor** | Easy to break | Weak | False “cheap” |
| **MFE federation** | High | Poor for 3P | Easy drift | Weak | High |
| **WASM compute** | Compute only | Strong | N/A | Strong | High |

---

## Architecture sketch (if you build it)

```text
┌─────────────────────────────────────────────┐
│  Host app (UDS chrome, auth, RBAC, routing) │
│  ┌─────────────┐  ┌──────────────────────┐  │
│  │ Slot registry│  │ Extension runtime    │  │
│  │ (declarative)│  │ iframe / worker mgr  │  │
│  └──────┬──────┘  └──────────┬───────────┘  │
│         │  render            │  RPC         │
│         ▼                    ▼              │
│  @uds/react components   postMessage bridge │
└─────────────────────────────────────────────┘
         │                         │
         │                         ▼
         │              Partner bundle (sandboxed)
         ▼
  Extension marketplace service
  (manifest, scopes, review, install state)
```

---

## API surface design

### Principles

| Principle | Practice |
|-----------|----------|
| **Small core** | Few stable methods > kitchen sink |
| **Capability-based** | `storage`, `http`, `entities.read`, `entities.write` |
| **Async RPC** | Timeouts; no shared memory assumptions |
| **Typed contracts** | Zod/OpenAPI for host↔plugin messages |
| **Idempotent actions** | Safe retries |
| **Observability** | Plugin id on logs/traces |
| **Rate limits** | Per install |

### Manifest (conceptual)

```json
{
  "id": "partner.export-tools",
  "name": "Export Tools",
  "apiVersion": "1",
  "permissions": ["entities.read", "network:https://api.partner.example"],
  "slots": [{ "type": "settings.panel", "entry": "settings.json" }],
  "ui": { "iframe": "https://cdn.partner.example/app.html" }
}
```

### Never expose casually

- Raw DB handles  
- Other tenants’ data  
- Secret env of host  
- Ability to inject global CSS into host  
- Arbitrary `eval` in host realm  
- Bypass of RBAC — plugin acts **as user** with granted scopes only  

---

## Sandboxing

| Threat | Mitigation |
|--------|------------|
| XSS into host | iframe sandbox + strict CSP; no same-origin plugin JS |
| Data exfil | Permissioned network; user-visible grants |
| Crypto miner | CPU limits / kill; review |
| UI spoofing (phishing chrome) | Host draws window chrome; plugin only content area |
| Supply chain | Signed packages; review; SBOM optional |
| Broken plugin takes down app | Error boundaries; iframe isolation; kill switch |

**iframe sandbox flags (illustrative):** `sandbox="allow-scripts allow-forms"` — add `allow-same-origin` only with extreme care; prefer explicit `postMessage` origins.

**Permissions-Policy / CSP:** limit camera, geolocation, etc. unless requested.

---

## Design system for plugins ⭐

Plugins that look like a different product destroy trust. UDS is the SSOT.

### Tiered visual contract

| Tier | What partner gets | When |
|------|-------------------|------|
| **0 – Headless data** | API only | Default integrations |
| **1 – Tokens** | `@uds/tokens` / CSS variables in iframe theme bridge | Custom UI allowed |
| **2 – Allowed components** | Host renders JSON → Button, Input, Table | ⭐ Best consistency |
| **3 – Full iframe UI** | Partner builds UI; must use token theme | Freeform partners |
| **4 – Forbidden** | Ship MUI/Ant/Chakra inside host shell | **Ban in review** |

### Rules for plugin UI

| Rule | Detail |
|------|--------|
| **Semantic tokens only** | `bg-background`, `--primary` — no hardcoded brand of host restyled as plugin fashion for status |
| **Radius** | 2 / 6 / 8 — no `rounded-2xl` kits |
| **Status** | `danger \| warning \| success \| neutral \| info` + icon + label |
| **Typography** | Host font tokens (`--font-sans`) |
| **Motion** | Honor `prefers-reduced-motion`; overlay tiers |
| **Density** | Match host comfortable/compact if exposed |
| **Theming** | Host sends light/dark + brand pack CSS vars into iframe |
| **Empty/loading/error** | Required in extension UX guidelines |
| **No emoji as status** | Same as host product |

### Host-owned chrome

- App shell, nav, auth, billing, global toasts  
- Plugin may trigger toast **via API** with allowed intents  
- Destructive actions: host confirm Dialog pattern  

### Documentation pack for partners

1. Token theme bridge  
2. Slot catalog (where extensions can appear)  
3. Component allowlist / declarative schema  
4. A11y requirements (focus, labels, contrast)  
5. Screenshot review criteria (anti-slop)  

---

## Marketplace product concerns

| Concern | Notes |
|---------|-------|
| **Discovery** | Categories, search, trust badges |
| **Install UX** | Scope explanation — not dark patterns |
| **Updates** | Semver; forced security patches |
| **Billing** | Revenue share only if finance ready |
| **Support** | Who gets the ticket — host or partner? |
| **GDPR/DPA** | Subprocessors list when plugins process data |
| **Removal** | Uninstall cleans webhooks & tokens |
| **Metrics** | Install health, error rates, revoke |

**Install flow UX (UDS):** clear permission list, empty state if plugin needs setup, error if host version incompatible.

---

## When each approach wins

| Scenario | Pick |
|----------|------|
| CRM sync, Slack notify | Webhooks + OAuth ⭐ |
| Custom field on one enterprise | Config / professional services |
| Partner vertical solution with UI | Declarative or iframe |
| IDE-like product (plugins are the product) | Full platform investment |
| Internal tools only | Trusted packages monorepo — not marketplace |
| Untrusted third parties in-page | iframe + scopes — never raw import |

---

## Anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|--------------|--------------|------------|
| Marketplace before API | No partner foundation | Ship public API first |
| `eval` partner scripts in host | XSS as a service | iframe / declarative |
| Module Federation for third parties | Shared React = shared breach | Sandbox |
| Plugin ships second design system | Visual chaos | Tokens + allowlist |
| Unlimited `network` permission | Exfil | Allowlist domains |
| No kill switch | Incident lasts forever | Central revoke |
| Unversioned plugin API | Silent breakages | `apiVersion` + deprecation |
| Plugins bypass RBAC | Auth hole | Act-as-user + scopes |
| Purple gradient “featured plugin” hero as host chrome | Anti-slop | UDS marketing patterns if any |
| MFE research ignored | Repeat known debt | Read micro-frontends doc; reject 3P MFE |

---

## Decision tree

```text
Need third-party connectivity?
  → Public API + webhooks + OAuth
  → Stop if that meets need

Need UI inside our app?
  → Can host render declarative schema with UDS?
       → Yes: declarative extensions ⭐
       → No: sandboxed iframe + token theme bridge

Need untrusted compute only?
  → Worker/WASM with host-mediated I/O

Need marketplace catalog?
  → Only after ≥N real partners + review process + revoke
  → Budget trust & safety as product work

Internal multi-team UI composition?
  → Monorepo packages / @uds/* — not marketplace
  → MFE only per micro-frontends research (usually no)
```

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | No marketplace by default; OAuth/webhooks for integrations; if in-app UI needed, declarative UDS-rendered slots or sandboxed iframe with token bridge + scoped permissions |
| **Domain** | Architecture / product |
| **Why** | Lowest security and design-system debt; partners still integrate; host keeps visual SSOT |
| **Rejected** | Same-origin plugin eval; 3P Module Federation; dual UI kits in shell |
| **Debt risk** | High only if marketplace pursued early — defer |
| **Source** | docs/research/top-marketplace-plugins-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| API + webhooks first | Marketplace vanity |
| Version extension API | Break partners silently |
| Scopes + user grant UX | Hidden full access |
| Host-rendered UDS slots | Partner MUI inside shell |
| iframe sandbox for freeform | Direct DOM from partner |
| Kill switch + review | Infinite trust after install |
| Token theme bridge | Hardcoded host hex in plugins |
| Document slots & a11y | “Build whatever” |

---

## Snapshot defaults

| Context | Default |
|---------|---------|
| Typical UDS SaaS | **No plugins / no marketplace** |
| Extensibility | **OAuth apps + webhooks + public API** |
| In-app UI extension | **Declarative → UDS host render** |
| Freeform partner UI | **Sandboxed iframe** + tokens |
| Permissions | **Manifest scopes** |
| Visual SSOT | **`@uds/tokens` / `@uds/react` allowlist** |
| MFE for third parties | **Reject** |

---

*Last research pass: 2026-07-17*
