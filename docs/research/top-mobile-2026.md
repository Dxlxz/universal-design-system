# Top mobile approaches (2026 research)

**Purpose:** Choose how to ship UDS-adjacent product UI on phones — native enough when needed, web when enough.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Scope:** React Native, Expo, Capacitor, Flutter, PWA, Tauri mobile notes, NativeScript, Ionic.  
**UI note:** Mobile shells still consume **semantic tokens** and UDS rules where web/React applies; do not invent a second radius/status language per platform.

Sources: Expo/RN 2026 stack guides, Flutter vs RN comparisons, Capacitor/Ionic docs, PWA capability matrices, Tauri mobile alpha/beta notes, NativeScript positioning.

---

## When is a PWA enough? (decide first)

| You need… | PWA usually enough? |
|-----------|---------------------|
| Content, dashboards, forms, auth, light offline | **Yes** |
| Install icon + push (platform-dependent) | **Often** (iOS still limited vs Android) |
| App Store discovery / IAP | **No** — store wrapper or native |
| Background geolocation, BLE, NFC, HealthKit | **No** |
| Heavy offline-first with complex sync | **Maybe** — evaluate carefully |
| Camera + file uploads | **Often yes** via web APIs |
| 60fps custom gestures / game-like UI | **Usually no** |
| Team is web-only, one codebase, fast iterate | **Yes — start here** |

**Rule of thumb:** If the product is already a good responsive Next/web app and you don’t need deep device APIs or store presence, **ship PWA first**. Promote to RN/Flutter/Capacitor when a concrete capability gap appears.

---

## Top approaches (2026)

| # | Name | Paradigm | Language UI | Best for | Stance |
|---|------|----------|-------------|----------|--------|
| **1** | **[React Native](https://reactnative.dev)** | Native widgets via RN | React | Cross-platform product apps sharing TS logic | ⭐ Native cross-platform |
| **2** | **[Expo](https://expo.dev)** | RN platform & toolchain | React | Default RN DX, OTA, modules | ⭐ **Default RN path** |
| **3** | **[Capacitor](https://capacitorjs.com)** | WebView + native bridge | Web (React/Vue/etc.) | Wrap existing web/UDS app | ⭐ Web-first store build |
| **4** | **[Flutter](https://flutter.dev)** | Compiled UI toolkit | Dart | Polished multi-platform UI, one rendering model | Strong non-React shops |
| **5** | **PWA** | Browser app + manifest | Web | Installable web, no store required | ⭐ **Default when enough** |
| **6** | **Tauri mobile** (notes) | Lightweight shell + web/Rust | Web + Rust backend | Experimental / emerging mobile | ⚠️ Watch — not default prod yet |
| **7** | **[NativeScript](https://nativescript.org)** | Native views + JS/TS | Angular/Vue/Svelte/React | Direct native API access from JS | Niche / specialist |
| **8** | **[Ionic](https://ionicframework.com)** | UI kit + usually Capacitor | Web components | Rapid hybrid UI kit history | Hybrid kit (pair with Capacitor) |
| **9** | **Pure native** (Swift/Kotlin) | Platform UI | Swift / Kotlin | Platform-max quality, single OS first | When one OS dominates |
| **10** | **.NET MAUI** | Cross-platform native | C# | Microsoft-centric enterprises | Enterprise .NET only |

**Honorable:** Kotlin Multiplatform (logic share), Compose Multiplatform, Cordova (legacy — prefer Capacitor), React Native Windows/macOS, Expo Router, Browser APIs for “almost native.”

---

## Comparison matrix

| Approach | Code share with Next web | Store ready | Device APIs | UI fidelity | Perf ceiling | Team fit | Ops/debt |
|----------|--------------------------|-------------|-------------|-------------|--------------|----------|----------|
| **PWA** | **Best** (same app) | No (web) | Web API limited | Web | Good for app-like web | Web | **Lowest** |
| **Expo / RN** | Logic/TS high; UI rebuild | Yes | Excellent | Native widgets | High | React | Med |
| **Capacitor** | **UI reuse** high | Yes | Good plugins | WebView | Good–Med | Web | Low–Med |
| **Flutter** | Low (Dart) | Yes | Excellent | Custom consistent | High | Dart | Med |
| **Ionic+Cap** | High | Yes | Good | Ionic look unless themed | Good–Med | Web | Med (kit dual risk) |
| **NativeScript** | Logic medium | Yes | **Very direct** | Native | High | JS + native | Med–High |
| **Tauri mobile** | High web UI | Maturing | Maturing | WebView-ish | TBD | Rust+web | **High uncertainty** |
| **Pure native** | Low | Yes | **Best** | Best platform | Best | Native | Two apps debt |
| **MAUI** | Low | Yes | Good | Native-ish | Good | .NET | Med |

---

## Deep dives

### 1–2. React Native + Expo ⭐ default native cross-platform

| | |
|--|--|
| **Expo** | Toolchain, prebuild, EAS Build/Submit, OTA updates, expo-router, vast modules |
| **RN bare** | Needed for exotic native forks; most teams stay on Expo |
| **Pros** | React skills transfer; huge ecosystem; true native components |
| **Cons** | Not “reuse all DOM components”; new UI surface to design; native debug skill |
| **UDS** | Rebuild screens with RN primitives styled from **shared tokens** (export OKLCH → theme); don’t import `@uds/react` DOM components into RN |
| **Choose when** | Product is mobile-primary or needs store + device APIs |
| **Avoid when** | Web app is 95% of value and PWA covers install |

**Token strategy:** Keep `@uds/tokens` as SSOT; generate RN theme (StyleSheet / Uniwind / Tamagui-style only if disciplined). **One radius scale, one status vocabulary.**

---

### 3. Capacitor ⭐ wrap the web app

| | |
|--|--|
| **Pros** | Ship existing UDS React/Vue UI to stores; plugins for camera, push, etc. |
| **Cons** | WebView performance & feel; iOS quirks; still maintain native projects lightly |
| **Choose when** | Strong web app + need store presence without rewriting UI |
| **Pair with** | Same `@uds/css` / `@uds/react` web stack inside the WebView |
| **Debt** | Low–Med — plugin versions + store review |

---

### 4. Flutter

| | |
|--|--|
| **Pros** | Excellent rendering consistency, performance, multi-platform (mobile/desktop/web) |
| **Cons** | Dart; separate component world from React UDS; web is not the same as Next SEO story |
| **Choose when** | Team is Dart/Flutter-first or greenfield mobile with less web reuse |
| **UDS** | Port **tokens and rules**, not React components |

---

### 5. PWA ⭐ default when enough

| | |
|--|--|
| **Pros** | One deploy; URL distribution; instant updates; UDS full fidelity |
| **Cons** | iOS push/install limitations; weaker store discovery; background limits |
| **Must have** | Manifest, service worker strategy, responsive layout, offline shell if claimed |
| **Choose when** | B2B tools, content, internal apps, MVP mobile access |
| **Promote out when** | Store requirement, IAP, or hard device APIs land |

---

### 6. Tauri mobile (notes)

| | |
|--|--|
| **What** | Tauri’s mobile direction: small shell, Rust core, web frontend |
| **2026 stance** | **Promising, not the default production recommendation** for most product teams |
| **Pros** | Tiny footprint story; shared web UI; Rust security story |
| **Cons** | Ecosystem maturity vs Capacitor/Expo; hiring/docs; plugin breadth |
| **Choose when** | Already Tauri desktop + mobile is experimental extension; team owns Rust |
| **Debt risk** | **High** until your target OS versions and plugins are proven in prod |

---

### 7. NativeScript

| | |
|--|--|
| **Pros** | Direct native API access; real native views; JS/TS |
| **Cons** | Smaller ecosystem than RN; more native expertise |
| **Choose when** | Need deep native APIs with JS and RN model doesn’t fit |

---

### 8. Ionic

| | |
|--|--|
| **Pros** | Large component kit history; works with Capacitor |
| **Cons** | Second visual system vs UDS — **dual kit debt** |
| **Rule** | Prefer **Capacitor + UDS web components** over Ionic look-and-feel unless product commits to Ionic Design |
| **Choose when** | Existing Ionic codebase |

---

### 9–10. Pure native & MAUI

| Pick | When |
|------|------|
| **Swift/Kotlin** | Single-platform excellence, platform-specific UX, regulated device features |
| **MAUI** | Org standardized on .NET |

---

## Architecture patterns with UDS

| Pattern | Share | Don’t share |
|---------|-------|-------------|
| **PWA / Capacitor** | `@uds/react`, `@uds/css`, tokens, app screens | — |
| **Expo/RN** | Tokens, Zod schemas, tRPC/API clients, domain logic | DOM components, CSS kit classes |
| **Flutter** | Design rules, token values, API contracts | React code |
| **All** | Status taxonomy (danger/warning/success/neutral/info), motion tiers, a11y intent | Random per-platform brand radii |

```text
Recommended monorepo slices:
  packages/tokens        → web CSS + RN theme export
  packages/api-client    → shared
  apps/web               → Next + UDS
  apps/mobile            → Expo (if needed)
```

---

## Decision tree

```text
Is responsive web + installability enough (no hard device/store must)?
  → PWA (enhance Next/web with manifest + SW)

Need App Store/Play but UI can stay web?
  → Capacitor + existing UDS web app

Mobile-first product, React team, native widgets?
  → Expo (React Native)

Team is Flutter/Dart or wants one UI toolkit non-React?
  → Flutter

Deep native APIs, small team comfortable closer to metal?
  → NativeScript or pure native modules

Already Ionic?
  → Capacitor path; plan UDS theming carefully (avoid dual kits)

Tauri desktop shop wants mobile too?
  → Prototype Tauri mobile; production default still Capacitor/Expo until proven

Unsure?
  → PWA first. Promote on capability gap, not FOMO.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | PWA now; Expo if store + push requirements land |
| **Domain** | Stack |
| **Why** | Same UDS web UI, lowest debt; no device API gap yet |
| **Rejected** | Flutter rewrite — discards React/UDS UI investment |
| **Debt risk** | Low |
| **Source** | docs/research/top-mobile-2026.md |
```

---

## Hard rules (no hidden debt)

| Rule | Detail |
|------|--------|
| **One design language** | Same tokens/status/radius rules across web & mobile |
| **No dual UI kits** | Ionic + UDS + RN Paper + random kits = debt |
| **Capability-driven upgrade** | Don’t start RN “just because” |
| **Shared domain, adapted UI** | RN is not `div` reuse |
| **Offline honesty** | If you claim offline, design empty/error/sync states |
| **Store compliance** | Privacy nutrition labels, permissions copy, IAP rules |
| **A11y** | Dynamic type, screen readers, touch targets ≥ 44×44 CSS px equivalent |
| **Motion** | Honor reduced motion on mobile OS settings |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Start PWA when requirements allow | Build Expo+Flutter+Capacitor “options” in parallel |
| Expo for new RN | Hand-eject bare RN without reason |
| Capacitor to reuse UDS web | Rewrite all screens for a thin store shell need |
| Export tokens to RN theme | Hardcode hex in mobile screens |
| Plan push/permissions UX | Demand notification permission on first launch |
| Test on real iOS **and** Android | Chrome responsive mode only |

---

## Platform gotchas (2026 still)

| Topic | Note |
|-------|------|
| **iOS PWA** | Better than old days; still not Android-equivalent for push/background |
| **Safe areas** | Notch/home indicator — tokenized spacing |
| **Auth** | Prefer system browsers / ASWebAuthenticationSession patterns for OAuth |
| **Performance** | Lists virtualize; images sized; avoid huge JS bridges work on RN |
| **Updates** | Expo OTA vs store gate; web/PWA instant |

---

## Recommended with UDS stacks

| Product shape | Mobile pick |
|---------------|-------------|
| **SaaS dashboard, web-first** | **PWA** |
| **Web app + must be in stores** | **Capacitor** + `@uds/react` |
| **Consumer mobile product** | **Expo** + shared tokens/API |
| **Startup greenfield mobile-only** | Expo **or** Flutter (team skill) |
| **Enterprise .NET** | MAUI |
| **Highest iOS polish single app** | SwiftUI (tokens as design sync) |

---

## References

- Expo and React Native documentation  
- Capacitor / Ionic docs (Capacitor-first hybrid)  
- Flutter architectural overview  
- MDN / web.dev PWA capability guides  
- Tauri mobile project status notes 2025–2026  
- NativeScript docs  
- Cross-platform comparison roundups 2026  

**Last research pass:** 2026-07-17
