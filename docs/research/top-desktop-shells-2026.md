# Top desktop shells (2026 research)

**Purpose:** Ship a **desktop-shaped** product around UDS web UI — Tauri, Electron, or installable PWA — without rewriting the design system or forking a second app.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Shell chrome (titlebar, menus, tray) should not invent a second visual language. Prefer **UDS web UI in a thin shell**. Status of update/offline = icon + label + color.  
**Default:** **Stay web** until desktop is a written requirement. Then **Tauri 2** ⭐ for new native shells; **Electron** when Node/Chromium ecosystem force-multiplies; **PWA install** when “desktop” only means home-screen + window chrome.  
**Companions:** [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) · [`top-mobile-2026.md`](./top-mobile-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md)

Sources: Tauri 2 docs, Electron security guidelines, PWA install / Window Controls Overlay, OS distribution realities (macOS notarization, Windows SmartScreen) 2025–2026.

---

## Decide first: do you need a desktop shell?

| You need… | Desktop shell? |
|-----------|----------------|
| Responsive SaaS in browser | **No** ⭐ |
| Home-screen / app-like window only | **PWA** often enough |
| Deep filesystem, global shortcuts, tray | **Yes** — Tauri/Electron |
| Offline field tool with OS integration | **Yes** + offline strategy |
| App Store / Microsoft Store discovery | **Maybe** — packaging path |
| Hide the browser URL bar for demos | **PWA or shell** — not a product strategy alone |
| Background agents always running | **Yes** — careful with UX/OS policies |
| BLE / serial / USB | **Shell or native** — not pure PWA |

**Rule of thumb:** If the product works fully in a modern browser and users live in Chrome/Edge, **don’t ship Electron “for professionalism.”** Shells add updater, signing, CVE surface, and support matrix debt.

---

## Shell options overview

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **Browser-only web** | No shell | Default SaaS | ⭐ **Default** |
| **2** | **[PWA](https://web.dev/progressive-web-apps/)** install | Browser installable | Light desktop feel, low ops | ⭐ When install > native APIs |
| **3** | **[Tauri 2](https://v2.tauri.app)** | Rust core + system webview | Small binary, secure-by-default lean native | ⭐ **Default new desktop shell** |
| **4** | **[Electron](https://www.electronjs.org)** | Chromium + Node | Max web API parity, mature ecosystem | When Chromium/Node required |
| **5** | **Electron Forge / builder** | Packaging | Distributing Electron apps | Pair with Electron |
| **6** | **Tauri plugins / sidecar** | Native capability | FS, shell, updater, deep links | Prefer official plugins |
| **7** | **Neutralino / Wails** | Lightweight shells | Niche lean apps | Evaluate; less common default |
| **8** | **.NET MAUI / native** | Non-web UI | Truly native UI | ❌ Outside UDS web path |
| **9** | **Capacitor desktop experiments** | Webview wrapper | Code-share with mobile | Prefer dedicated desktop stack |
| **10** | **Menubar/tray utilities** | Specialized | Tiny tools | Tauri strong fit |

**Honorable:** NW.js (legacy), Flutter desktop (non-UDS UI), Qt WebEngine, auto-updater services (Sparkle, Squirrel, Tauri updater), code signing notaries, MSIX packaging.

---

## Comparison matrix

| Option | Binary size | Web engine | Node in app | Security default | Ops (sign/update) | UDS fit |
|--------|-------------|------------|-------------|------------------|-------------------|---------|
| **Browser only** | N/A | User’s | No | Browser model | **Lowest** | **Best** |
| **PWA** | N/A | User’s | No | Browser model | Low | **Excellent** |
| **Tauri 2** | **Small** | OS webview | No (Rust cmds) | **Strong IPC allowlist** | Med | ⭐ Load UDS web |
| **Electron** | **Large** | Bundled Chromium | **Yes** | Easy to footgun | Med–High | Load UDS web; harden |
| **Wails/Neutralino** | Small–med | OS webview | No | Varies | Med | Possible |
| **Native non-web** | Varies | N/A | N/A | Native | High for dual UI | ❌ Dual design system |

---

## Hard rules

| Rule | Why |
|------|-----|
| **One product UI = UDS web** | No parallel native widget kit for features |
| **Shell is a host, not a redesign** | Tokens/components stay `@uds/*` |
| **Least privilege IPC** | Allowlist commands; never expose raw shell by default |
| **No `nodeIntegration` easy path in Electron** | Historic XSS → RCE class bugs |
| **Updater authenticity** | Signed updates only |
| **Secrets not in renderer** | Tokens in OS secure storage / Rust side |
| **Deep links validated** | Open-URL is attack surface |
| **Offline honesty** | Same UDS rules as PWA |
| **Don’t dual-ship three shells** | Pick one desktop path |
| **Match motion/radius tokens** | Custom titlebars still UDS density |
| **Test OS webview matrix (Tauri)** | WebView2 / WKWebView differences |

---

## Deep dives

### 1. Browser-only ⭐ default

| | |
|--|--|
| **Pros** | Zero install friction; security updates via browser; UDS pure |
| **Cons** | No tray/global shortcut/filesystem richness |
| **Choose when** | Normal SaaS, admin, docs, marketing |

---

### 2. PWA install ⭐ light desktop

| | |
|--|--|
| **What** | Manifest + service worker optional; install to desktop/dock |
| **Pros** | Same codebase; low dual-maintenance; Window Controls Overlay possible |
| **Cons** | Limited OS APIs; iOS/desktop capability gaps; store discovery weak |
| **Debt** | **Low–Med** if SW added carefully |
| **Choose when** | Users want app icon + standalone window, not native FS agents |
| **UDS** | `theme_color` / background from semantic tokens; icons per platform sizes |
| **Detail** | See [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) — **no PWA by default** for offline SW debt |

**When PWA is enough:** internal tools, simple clients, “installable web.”  
**When PWA is not enough:** auto-start agents, privileged FS, multi-window native menus complexity, strict always-on background.

---

### 3. Tauri 2 ⭐ default new native shell

| | |
|--|--|
| **What** | App shell with **OS webview** + **Rust** backend; capability-based permissions; plugins for FS, dialog, http, updater, etc. |
| **Pros** | Small artifacts; strong security model vs classic Electron; mobile multi-platform story improving in v2 ecosystem; IPC allowlists |
| **Cons** | Webview inconsistencies across OS; Rust skill for deep native; plugin ecosystem smaller than Electron node_modules universe |
| **Debt** | **Med** (signing, webview QA) — **better size/security trade** for many apps |
| **Choose when** | New desktop wrapper around existing UDS web app |
| **Avoid when** | You depend on full Chromium APIs or heavy Node-native addons in-process |

**UDS web in Tauri pattern:**

```text
packages/app (Vite/Next export or static/SPA)
  → loaded in Tauri webview (dev URL / prod dist)
  → invoke('command') only for privileged ops
  → UI remains @uds/react + @uds/css
```

| Concern | Practice |
|---------|----------|
| **IPC** | Explicit commands; validate args in Rust |
| **HTTP** | Prefer app server APIs; careful with rust `http` plugin scope |
| **Updater** | Official updater + signing keys in CI secrets |
| **CSP** | Tight webview CSP; no loose `null` origins in prod without review |
| **DevTools** | Disabled or gated in production builds |

---

### 4. Electron — when Chromium + Node is the point

| | |
|--|--|
| **What** | Bundle Chromium + Node; main process + renderer(s) |
| **Pros** | Predictable rendering engine; enormous ecosystem; mature packaging/auto-update patterns; multi-window apps well documented |
| **Cons** | Large downloads; memory; **security footguns** if defaults loosened; update cadence ownership |
| **Debt** | **Med–High** ops + hardening |
| **Choose when** | Need Chromium parity, Node native modules, or existing Electron investment |
| **Avoid when** | Greenfield thin wrapper — prefer Tauri 2 |

**Electron security baseline (non-negotiable):**

| Rule | Detail |
|------|--------|
| **`contextIsolation: true`** | Always |
| **`nodeIntegration: false`** | Always for web content |
| **preload allowlist** | `contextBridge.exposeInMainWorld` minimal API |
| **sandbox** | Prefer on |
| **navigate** | Deny unexpected `window.open` / navigation to untrusted |
| **CSP** | Strict on loaded UDS app |
| **Remote module** | Gone — keep it gone |
| **Shell.openExternal** | Allowlist schemes/hosts |

**UDS:** Load your app URL or `loadFile` dist; style any custom titlebar with UDS tokens; don’t embed a second UI kit for native menus if web chrome suffices.

---

### 5. Packaging, signing, distribution

| OS | Reality |
|----|---------|
| **macOS** | Notarization, hardened runtime, stapling — plan Apple Developer account |
| **Windows** | Code signing cert; SmartScreen reputation warm-up; MSIX optional |
| **Linux** | AppImage / deb / rpm / Flatpak variance — pick target users |

| Concern | Practice |
|---------|----------|
| **Auto-update** | Signed artifacts; staged rollout; UDS “Update available” dialog |
| **Telemetry** | Opt-in; not silent in enterprise builds without policy |
| **Crash reports** | Separate from product analytics consent |
| **Enterprise** | MSI/MSIX, silent install, disable updater if IT-managed |

---

### 6. Custom titlebar & desktop UX

| Element | Guidance |
|---------|----------|
| **Traffic lights / caption buttons** | Respect OS; drag regions documented |
| **Density** | Match UDS app shell; don’t invent 12px random paddings |
| **Menus** | Prefer in-app UDS menus for cross-platform consistency; native menu when OS expected (macOS app menu) |
| **Tray** | Minimal actions; no critical-only-in-tray workflows without docs |
| **Notifications** | OS notifications + in-app UDS center — don’t double-spam |
| **Multi-window** | Design deep links back to main; token theme per window |

---

## UDS web-in-shell checklist

| Item | Practice |
|------|----------|
| **CSS** | `@uds/css` + Tailwind bridge as in browser |
| **Fonts** | Bundle or system; respect `--font-sans` |
| **No Inter-as-brand** | Same UDS font rules |
| **Deep link → route** | Router handles `myapp://` |
| **Auth** | Prefer system browser OAuth / loopback; secure token storage |
| **File open** | Pass path via IPC; validate |
| **Print / PDF** | Reuse web print paths where possible |
| **Feature detect** | `window.__TAURI__` / Electron preload flags — progressive enhancement |
| **Single codebase** | Feature flags for shell-only commands behind clean ports |

```text
isDesktop = detectShell()
if (isDesktop) invoke saveFile()
else browser download blob
```

---

## Decision tree

```text
Must it run as normal SaaS in browser?
  → YES primary: ship web ⭐
       Also need icon/standalone only?
         → PWA install ⭐ (SW only if offline required)

Need OS integration (FS, tray, global shortcut, privileged)?
  → YES:
       New greenfield shell, size/security matter?
         → Tauri 2 ⭐
       Need bundled Chromium / Node native / existing Electron?
         → Electron (hardened) ⭐
  → NO: stay web/PWA

Mobile also?
  → See top-mobile-2026.md — don’t assume Tauri mobile replaces careful mobile plan
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Tauri 2 shell hosting existing Vite + @uds/react app; IPC for FS export only |
| **Domain** | Tech stack / distribution |
| **Why** | Offline field export + tray required; want small binary and allowlisted IPC |
| **Rejected** | Electron — unnecessary Chromium bundle; PWA — insufficient FS/tray |
| **Debt risk** | Med (signing + webview matrix) |
| **Source** | docs/research/top-desktop-shells-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Electron + Tauri dual clients | Double release engineering |
| Native SwiftUI screens + UDS web for same features | Dual design systems |
| `nodeIntegration: true` | RCE class risk |
| Unsigned auto-updater | Supply-chain disaster |
| PWA claimed “works offline” without sync design | Trust debt |
| Custom purple gradient titlebar | Banned chrome |
| Shipping shell only to hide URL bar | Vanity debt |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Default to browser | Shell for prestige |
| Tauri 2 for new thin native | Electron by muscle memory |
| Allowlist IPC | Expose raw shell/exec to renderer |
| Sign + notarize | “Internal only” unsigned forever |
| UDS for all product UI | Rebuild forms in native widgets |
| Feature-detect shell APIs | Fork entire app per platform |
| Honest update/offline UI | Silent fail on update |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) | Installable web path |
| [`top-mobile-2026.md`](./top-mobile-2026.md) | Capacitor/Expo vs desktop |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Hardening, CSP, secrets |
| [`top-cicd-2026.md`](./top-cicd-2026.md) | Sign/notarize pipelines |
| [`top-hosting-2026.md`](./top-hosting-2026.md) | Web app still hosted |
| [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) | Webview performance |

---

## References

- https://v2.tauri.app — Tauri 2  
- https://www.electronjs.org/docs/latest/tutorial/security — Electron security  
- https://web.dev/progressive-web-apps/ — PWA  
- MDN / web.dev Window Controls Overlay  
- Apple notarization · Windows code signing · Microsoft SmartScreen notes  

**Last research pass:** 2026-07-17
