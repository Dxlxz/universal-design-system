# Top browser extensions (2026 research)

**Purpose:** Build **browser extensions** that touch UDS products or ship UDS-branded tooling under **Manifest V3** — without fighting CSP, leaking tokens, or pasting a full design-system bundle into every tab.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Extension **popup / side panel / options** can use a **trimmed UDS CSS** path. **Content scripts** get **limited UDS CSS** — isolate, minimize, avoid breaking host pages. Status = icon + label + color.  
**Default:** **Reject extensions by default.** Prefer web app features. When required: **MV3** ⭐, minimal permissions, **shadow DOM** isolation for injected UI, `@uds/css` tokens carefully.  
**Companions:** [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) · [`top-desktop-shells-2026.md`](./top-desktop-shells-2026.md)

Sources: Chrome MV3 migration docs, Firefox MV3 status, MDN extension guides, content script isolation patterns, extension CSP constraints 2025–2026.

---

## Decide first: do you need an extension?

| You need… | Ship extension? |
|-----------|-----------------|
| Product works fully on your origin | **No** ⭐ |
| Read/modify other websites’ DOM | **Yes** — extension |
| Toolbar quick action on any tab | **Yes** — action popup / side panel |
| Bypass browser security for convenience | **No** — redesign |
| “Install our app” | Prefer **PWA / desktop shell** |
| Automate third-party SaaS UI | **Maybe** — fragile; legal/ToS check |
| Capture browser-wide screenshots / network | **Yes** — privileged APIs |

**Rule of thumb:** Extensions are a **second client** with store review, permission UX, and host-page breakage risk. Don’t ship one to avoid building a settings page in the main app.

---

## MV3 world (2026 baseline)

| Topic | Guidance |
|-------|----------|
| **Manifest Version** | **MV3** only for greenfield Chrome/Edge; Firefox aligned increasingly to MV3 |
| **Background** | Service worker (`background.service_worker`) — **not** persistent pages |
| **Network intercept** | `declarativeNetRequest` preferred over blocking webRequest |
| **Remote code** | **No** remote hosted JS execution — package what you run |
| **Host permissions** | Optional when possible; request at runtime with justification |
| **CSP** | Extension pages locked down; no easy `eval` / remote script |
| **Action** | Toolbar button → popup HTML or side panel |

**Debt alert:** Copy-pasting MV2 tutorials (persistent background pages, arbitrary remote scripts) is hidden debt and store rejection.

---

## Hard rules

| Rule | Why |
|------|-----|
| **MV3 only greenfield** | Store + platform direction |
| **Minimal permissions** | Review, user trust, enterprise policy |
| **No secrets in extension package** | Unpackable by users |
| **No tokens in `storage.local` plain if avoidable** | XSS/extension bug impact; prefer short-lived |
| **Isolate content UI** | Shadow DOM + minimal CSS |
| **Don’t inject full Tailwind build into host** | Breaks pages; perf; conflicts |
| **Message schema typed** | `runtime.sendMessage` validation |
| **Host match narrow** | Avoid `<all_urls>` unless product is browser-wide |
| **CSP respect** | Work with extension CSP, not against |
| **a11y in popup/side panel** | Full UDS rules apply to *your* pages |
| **Host page a11y** | Don’t trap focus or spam ARIA on foreign DOM |
| **i18n** | `_locales` for store-facing strings |

---

## Architecture surfaces

| Surface | Runs as | UDS CSS allowance | Notes |
|---------|---------|-------------------|-------|
| **Popup** | Extension page | **Full-ish** `@uds/css` + small React tree | Short session UI |
| **Side panel** | Extension page | **Full-ish** UDS | Longer workflows |
| **Options / dashboard** | Extension page | **Full** UDS | Settings, account link |
| **DevTools page** | Extension page | UDS OK | Performance careful |
| **Content script UI** | Injected into host | **Limited** — isolated CSS only | Shadow DOM ⭐ |
| **Background SW** | Worker | No UI | Alarms, messages, auth refresh |
| **Sandbox page** | Rare | Constrained | Careful use |

---

## Top building blocks (2026)

| # | Name | Role | Stance |
|---|------|------|--------|
| **1** | **MV3 + official browser APIs** | Platform | ⭐ Default |
| **2** | **TypeScript + Vite/Rspack extension tooling** | Build | ⭐ Typed bundle |
| **3** | **WXT / Plasmo / CRXJS-class kits** | Framework | ⭐ When scaffolding speed matters |
| **4** | **React / Preact in extension pages** | UI | ⭐ Popup/options with `@uds/react` if weight OK |
| **5** | **Preact / vanilla for content UI** | Tiny inject | ⭐ Prefer smaller than full app |
| **6** | **Shadow DOM mount** | Isolation | ⭐ Content script UI |
| **7** | **`chrome.storage` / `browser.storage`** | State | Small prefs; not primary DB |
| **8** | **`declarativeNetRequest`** | Request modify | ⭐ Over heavy webRequest |
| **9** | **Native messaging** | OS bridge | Only when required |
| **10** | **Firefox `browser.*` namespace + polyfill** | Cross-browser | ⭐ webextension-polyfill |

**Honorable:** Extension Store policies (Chrome Web Store, Add-ons Mozilla), enterprise force-install (Chrome policies), Safari Web Extensions porting, content script `world: "MAIN"` vs isolated (dangerous — avoid MAIN unless expert), Offscreen documents (Chrome) for special APIs.

---

## Comparison: extension frameworks

| Toolkit | DX | Control | Debt |
|---------|----|---------|------|
| **Hand-rolled Vite multi-entry** | Med | **Highest** | Low–Med |
| **WXT** | High | High | Low–Med |
| **Plasmo** | High | Framework opinions | Med |
| **CRXJS Vite plugin** | High | Vite-native | Low–Med |
| **Generator boilerplates** | Fast start | Stale risk | Med if abandoned |

**Rule:** One toolkit. Don’t stack Plasmo + WXT.

---

## UDS CSS in extensions (critical)

### Extension pages (popup, options, side panel)

| Practice | Detail |
|----------|--------|
| **OK** | Import `@uds/css` foundation + components you need |
| **OK** | `@uds/react` if bundle size acceptable for popup |
| **Prefer** | Tree-shake; avoid shipping entire Storybook kit |
| **Tokens** | Semantic only; dark mode via extension theme or `prefers-color-scheme` |
| **Radius / motion** | UDS rules still apply |
| **Fonts** | Bundle subset or system UI fonts for popup speed |

### Content scripts — **limited UDS CSS**

| Practice | Detail |
|----------|--------|
| **Shadow DOM** | Mount widget root inside `shadowRoot` |
| **CSS** | Inject **minimal** tokenized stylesheet into shadow (not host `document.head` dump) |
| **Do not** | Global resets (`* { box-sizing }` on host), Tailwind preflight on host |
| **Do not** | Load full `@uds/css` kit into every frame |
| **Reset locally** | `:host { all: initial; }` or careful closed/open shadow strategy |
| **z-index** | Controlled max layers; don’t fight host forever — document known clashes |
| **Theming** | Pass only needed CSS variables into shadow |
| **Host breakage** | Treat regressions as P0 |

```text
content script
  → create host element
  → attachShadow
  → inject mini uds-content.css (variables + widget only)
  → render Preact/React root inside shadow
```

**Honest limit:** Pixel-perfect full UDS density inside hostile host CSS is **not** free. Prefer **side panel** for rich UDS UI; content script for lightweight selection/toolbar.

---

## Permissions matrix (ask only what you need)

| Permission | When justified |
|------------|----------------|
| `storage` | Prefs |
| `activeTab` | User-invoked tab access ⭐ prefer over broad host |
| `scripting` | Inject on action click |
| `sidePanel` | Side panel UX |
| `tabs` | Cross-tab product features — justify |
| `host_permissions` | Specific origins you integrate with |
| `<all_urls>` | Browser-wide product only — high review scrutiny |
| `webRequest` / DNR | Privacy/security tools |
| `identity` | OAuth helper flows |
| `alarms` | Periodic sync in SW |
| `notifications` | OS notifications |
| `clipboardRead/Write` | Explicit product need + UX |

**Runtime permission prompts** beat install-time kitchen sink.

---

## Security

| Threat | Mitigation |
|--------|------------|
| **XSS in popup** | Treat messages as untrusted; no `innerHTML` of host HTML |
| **Hostile page → extension** | Isolated world default; validate messages; don’t eval page strings |
| **Token theft** | Short-lived tokens; prefer session; clear on logout |
| **Supply chain** | Lockfiles; minimal deps in extension package |
| **Overbroad hosts** | Phishing clones of your app — match exact origins |
| **Man-in-the-middle update** | Store updates only; no self-update from random CDN JS |
| **Clickjacking host** | Don’t rely on invisible overlays for auth |
| **Logging PII** | Content scripts see sensitive DOM — minimize exfil |

**Never** ship API master keys in the extension zip.

---

## Messaging patterns

```text
Content script  --message-->  Service worker  --message-->  Popup/Side panel
                     |
                     v
                 Your API (https)
```

| Rule | Detail |
|------|--------|
| **Typed messages** | Discriminated unions; version field |
| **Auth refresh** | In SW, not racing every content script |
| **Fanout** | SW is coordinator |
| **Long work** | Alarms / chunk; SW can sleep — persist state |

---

## Cross-browser

| Browser | Notes |
|---------|-------|
| **Chrome / Edge** | MV3 primary; side panel supported |
| **Firefox** | `browser.*`; MV3 trajectory — test storage/background differences |
| **Safari** | Xcode wrapper; entitlement differences; plan separately |
| **Polyfill** | `webextension-polyfill` for `browser` namespace consistency |

**Rule:** CI smoke on Chrome + Firefox minimum if you claim both.

---

## Performance

| Concern | Practice |
|---------|----------|
| **Content script inject cost** | Match only needed frames; `document_idle` |
| **Bundle size** | Popup < sensible hundreds of KB gzipped goal |
| **Memory** | Don’t keep large DOM clones |
| **Main world** | Avoid unless unavoidable |
| **Multiple frames** | `all_frames` only if required |

---

## Decision tree

```text
Can the feature live in the web app origin?
  → YES: build in UDS web ⭐ — stop

Need toolbar / other-origin DOM / browser APIs?
  → YES: MV3 extension
       Rich multi-step UI?
         → Side panel / options with @uds/css + @uds/react ⭐
       Inline host widget?
         → Content script + Shadow DOM + mini CSS ⭐
       Scaffolding?
         → WXT or Vite multi-entry — one only

Need OS filesystem agents?
  → Prefer desktop shell (Tauri) over extension
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | MV3 extension: side panel with trimmed @uds/react; content script Shadow DOM highlighter with mini token CSS only |
| **Domain** | Tech stack / distribution |
| **Why** | Must annotate third-party pages; rich UX stays in side panel to avoid host CSS wars |
| **Rejected** | Full @uds/css inject into host head; MV2 background page |
| **Debt risk** | Med (store review + host isolation) |
| **Source** | docs/research/top-browser-extensions-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Full design system CSS in content script global | Breaks sites |
| `<all_urls>` + broad storage of credentials | Security & review risk |
| Remote JS load for “easy update” | MV3 forbidden / policy death |
| Extension only to avoid implementing web feature | Dual client debt |
| `world: "MAIN"` by default | Page script conflict & security |
| Unstyled alert() UX for errors | Product quality fail |
| One extension repo per browser without shared core | Fork debt |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| MV3 + minimal permissions | MV2 copy-paste |
| Shadow DOM + mini CSS on host | Global Tailwind preflight on host |
| Full UDS in popup/side panel | Ignore a11y in popup |
| Typed messages + SW coordinator | Each script calls API with long-lived secrets |
| Optional host permissions | Kitchen-sink install prompt |
| Store-compliant updates | Eval remote code |
| Test on real host pages | Only `example.com` |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | CSP, secrets, XSS |
| [`top-desktop-shells-2026.md`](./top-desktop-shells-2026.md) | When shell > extension |
| [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) | Installable web alternative |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | OAuth / tokens |
| [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) | Multi-entry builds |
| [`top-theming-multi-brand-2026.md`](./top-theming-multi-brand-2026.md) | Token theming in popup |

---

## References

- Chrome Extensions MV3 migration & API reference  
- MDN Browser Extensions  
- Firefox Extension Workshop  
- webextension-polyfill  
- WXT / Plasmo / CRXJS documentation  
- Shadow DOM isolation patterns for content scripts  
- Chrome Web Store / AMO policy overviews  

**Last research pass:** 2026-07-17
