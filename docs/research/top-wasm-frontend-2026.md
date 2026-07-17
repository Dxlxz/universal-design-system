# Top WebAssembly on the frontend (2026 research)

**Purpose:** Know when **WASM** helps browser apps (codecs, parsers, crypto, heavy compute) and when it is **hidden debt** — especially as a default for UI.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Default:** **Do not build UI in WASM.** Product UI stays React + `@uds/react` + CSS tokens. Use WASM for **bounded compute islands** with a thin JS bridge.  
**Companions:** [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) · [`top-media-tools-2026.md`](./top-media-tools-2026.md) · [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) · [`top-3d-canvas-2026.md`](./top-3d-canvas-2026.md) · [`top-pdf-print-2026.md`](./top-pdf-print-2026.md) · [`browser-support-baseline-2026.md`](./browser-support-baseline-2026.md)

Sources: MDN WebAssembly guides; wasm-bindgen / wasm-pack docs; wasm-tools; WASI component model notes; FFmpeg.wasm / parsers in production case studies; “don’t rewrite React in WASM” engineering posts 2025–2026.

---

## Decide first: do you need WASM?

| Problem | WASM? |
|---------|-------|
| Buttons, forms, tables, design system | **No ⭐** — React/CSS |
| Most API JSON CRUD | **No** — JS/TS fine |
| CPU-heavy parse (CAD, GIS, huge CSV, binary protocols) | **Maybe ⭐** |
| Image/video encode-decode in-browser | **Often yes** (codec libs) |
| Shared logic with Rust/C++ native codebase | **Yes** if port cost < dual impl |
| “Faster UI framework” rewrite | **No** — wrong layer |
| Hide source / obfuscation | **Weak reason** — not real security |
| SEO marketing page | **No** |

**Rule:** WASM is a **compile target for hot paths**, not an application architecture for SaaS chrome.

```text
Is the bottleneck DOM/React render?
  → Profile React; virtualize; memo — not WASM

Is the bottleneck pure CPU on binary/large data?
  → Consider WASM island

Is the library already best-in-class in JS?
  → Prefer JS until proven otherwise
```

---

## What WASM is good at (frontend)

| Use case | Examples | Why WASM |
|----------|----------|----------|
| **Codecs** | Image encode, AV processing, FFmpeg ports | Native algos already in C/Rust |
| **Parsers** | Protobuf, WASM-based SQLite, tree-sitter, CAD | Heavy CPU; reuse native code |
| **Crypto / hashing** (careful) | Specific algos | Sometimes faster; Web Crypto often enough |
| **Physics / sim** | Games, tools | Numeric loops |
| **GIS topology** | Turf alternatives, GEOS ports | Complex geometry |
| **Offline offline-ish tools** | Local first compute | No server roundtrip |
| **PDF low-level** | Parse/render engines | Existing C++ codebases |

| Use case | Prefer instead |
|----------|----------------|
| App routing, forms | React |
| Styling / tokens | `@uds/css` / Tailwind |
| Server data | TanStack Query |
| Light string validation | Zod in JS |
| Most encryption in browser | **Web Crypto API** |
| Layout | CSS |

---

## Hard rules

| Rule | Why |
|------|-----|
| **WASM ≠ default UI** | DOM integration and a11y live in JS |
| **Island architecture** | Small module, clear API, lazy load |
| **Measure before rewrite** | Intuition lies; profile first |
| **Bundle size counts** | `.wasm` + glue can dwarf a JS function |
| **Lazy load** | Don’t block first paint on codec |
| **One toolchain** | Don’t dual wasm-pack + unknown generators without reason |
| **Fallback story** | Unsupported or fail → server path or JS polyfill |
| **Main thread courtesy** | Heavy work off main thread (Worker + WASM) |
| **Memory limits** | Large linear memory can OOM mobile |
| **No second design system in canvas-only UI** unless product is canvas | UDS still owns surrounding chrome |
| **Security** | WASM is sandboxed but **not** a secret vault; validate inputs |
| **A11y** | If output is canvas/pixels, provide DOM/textual alternatives |

---

## Top tools & building blocks

| # | Name | Role | Best for | Stance |
|---|------|------|----------|--------|
| **1** | **JS/TS (no WASM)** | Default compute | Most app logic | ⭐ **Default** |
| **2** | **[wasm-pack](https://rustwasm.github.io/wasm-pack/)** | Build Rust → npm | Rust libraries to frontend | ⭐ **Default Rust path** |
| **3** | **[wasm-bindgen](https://rustwasm.github.io/wasm-bindgen/)** | JS↔Rust glue | Typed exports, DOM optional | ⭐ Core of Rust WASM |
| **4** | **Web Workers + WASM** | Off main thread | Parse/encode without jank | ⭐ Production pattern |
| **5** | **Emscripten** | C/C++ → WASM | Existing C/C++ codebases | ⭐ When source is C/C++ |
| **6** | **Existing WASM libs** | Don’t rewrite | sqlite-wasm, parsers, codecs | ⭐ Prefer proven packages |
| **7** | **vite-plugin-wasm** / bundler WASM support | Loaders | Vite/Next asset pipeline | ⭐ App integration |
| **8** | **WASI / Component Model** | Portable non-DOM | Tooling evolution | Watch; not UI default |
| **9** | **AssemblyScript** | TS-like → WASM | Teams avoiding Rust | Niche |
| **10** | **Full UI in WASM** (Yew, Leptos, etc. as product UI) | SPA alternative | Greenfield WASM religion | **Reject for UDS SaaS** |

**Honorable:** wasmtime (server), wit-bindgen, jco, Binaryen/wasm-opt, wasm-feature-detect, SQLite WASM (wa-sqlite / official), FFmpeg.wasm (size warning!), Photon/libvips ports, tree-sitter WASM, Playwright tests for worker paths, `SharedArrayBuffer` + cross-origin isolation (COOP/COEP) when needed.

---

## Comparison matrix

| Approach | Authoring | UI fit | Bundle risk | Interop | When |
|----------|-----------|--------|-------------|---------|------|
| **Pure JS/TS ⭐** | Best DX | **Best** | Low–Med | Native | Default |
| **Rust + wasm-pack** | Strong types | Via JS bridge | Med–High | Excellent | New hot path |
| **Emscripten C/C++** | Port existing | Via glue | High | Mature | Legacy native |
| **AssemblyScript** | Familiar syntax | Bridge | Med | OK | Experiment |
| **Prebuilt `.wasm` npm** | Consume | Bridge | Known | Package-defined | ⭐ Often best ROI |
| **Yew/Leptos full app** | Rust UI | Replaces React | High product cost | Different ecosystem | **Not UDS path** |

---

## Deep dives

### 1. JS/TS default ⭐

| | |
|--|--|
| **What** | Keep logic in TypeScript with the rest of the UDS app |
| **Pros** | One toolchain; best a11y/DOM; smallest ops |
| **Cons** | Not ideal for multi-MB binary transforms |
| **Choose when** | 99% of SaaS features |
| **Perf first steps** | Workers, WASM-free algorithms, server offload |

---

### 2. wasm-pack ⭐ Rust → web package

| | |
|--|--|
| **What** | Builds crate to npm-friendly package (`web`, `bundler`, `nodejs` targets) |
| **Pros** | Standard Rust WASM workflow; integrates with wasm-bindgen |
| **Cons** | Build chain in CI; rustc target management |
| **Debt** | Med (toolchain) |
| **Choose when** | You own Rust code for the algorithm |
| **Output** | Prefer **bundler** target with Vite; document `vite-plugin-wasm` / `?url` patterns |

---

### 3. wasm-bindgen ⭐ glue

| | |
|--|--|
| **What** | Exports Rust fns/types to JS; can touch DOM (usually **don’t** for UI) |
| **Pros** | Ergonomic boundary; typescript_custom_section options |
| **Cons** | Glue size; API design still matters |
| **Rule** | Export **plain data in/out** (bytes, numbers, strings) — not a shadow DOM framework |

```text
JS/TS UI (React, UDS)
   │  ArrayBuffer / Uint8Array / JSON-ish
   ▼
Rust WASM module (pure compute)
   │  result bytes / struct
   ▼
JS maps to UI state
```

---

### 4. Workers + WASM ⭐ jank control

| | |
|--|--|
| **What** | Load WASM inside `Worker` / `Worklet` (where applicable) |
| **Pros** | Main thread free for input/a11y |
| **Cons** | Structured clone costs; init latency |
| **Pattern** | Show UDS **loading** state while module inits; cancel on navigate |
| **Error** | Worker fail → `danger` status + fallback |

---

### 5. Emscripten (C/C++)

| | |
|--|--|
| **What** | Compile C/C++ to WASM + JS glue |
| **Pros** | Reuse battle-tested native libs |
| **Cons** | Large glue; memory model care; build complexity |
| **Choose when** | Upstream is C/C++ and rewrite is absurd |
| **Size** | Run `wasm-opt`; tree-shake unused exports if possible |

---

### 6. Prefer existing WASM packages ⭐ ROI

| Domain | Look for |
|--------|----------|
| SQL local | SQLite WASM builds |
| Media | Maintained encoder/decoder packages |
| Parse | Official WASM builds of native parsers |
| Docs | PDF engines already wrapped |

**Rule:** Consuming a maintained package beats writing your first Rust WASM crate for the same problem.

---

### 7. Bundler integration

| Tool | Notes |
|------|-------|
| **Vite** | Official/community WASM plugins; `?init` patterns |
| **Next** | Webpack/Turbopack WASM support varies — test; dynamic import only |
| **SSR** | Don’t run browser WASM on server without `typeof window` / dynamic import guards |
| **Caching** | Long-cache hashed `.wasm` assets on CDN |

---

### 8. WASI / component model

| | |
|--|--|
| **What** | Evolving portable interfaces beyond ad-hoc imports |
| **Frontend today** | Still mostly **bundler + JS imports** for UI apps |
| **Stance** | Track for tooling; don’t block product on bleeding edge |

---

### 9. AssemblyScript

| | |
|--|--|
| **Pros** | TS-like for teams without Rust |
| **Cons** | Smaller ecosystem than Rust/C for serious libs |
| **Stance** | Optional; Rust preferred if investing long-term |

---

### 10. Full WASM UI frameworks — reject for UDS

| | |
|--|--|
| **Examples** | Yew, Leptos, Dioxus web, etc. as **primary** product UI |
| **Why reject** | Diverges from `@uds/react`, Storybook, a11y ecosystem, hiring, kit |
| **When OK** | Separate experimental lab; not consumer-facing UDS app shell |
| **Canvas games** | Different product class — still wrap chrome in normal web UI when needed |

---

## Codec & parse patterns (recommended)

### Codec

```text
User selects file
  → validate type/size in JS
  → dynamic import('codec-wasm')
  → worker.encode(buffer)
  → progress via UDS progress/loading
  → result download or upload
```

| Watch | Detail |
|-------|--------|
| **License** | GPL codecs in commercial apps |
| **Size** | FFmpeg-class WASM can be multi‑MB |
| **Memory** | Mobile Safari limits |
| **Server fallback** | Large jobs → server (see media research) |

### Parse

| Do | Don’t |
|----|-------|
| Stream / chunk large inputs | Load 500MB into memory casually |
| Schema-validate after parse | Trust binary blindly |
| Cap nesting / limits | Parser bombs |
| Show partial progress | Freeze UI |

---

## Performance checklist

| Step | Action |
|------|--------|
| 1 | Profile JS — confirm CPU bound |
| 2 | Try Worker + optimized JS |
| 3 | Consider server-side compute |
| 4 | Evaluate existing WASM lib |
| 5 | Custom Rust/C only if still justified |
| 6 | Measure **init time + run time + size** on mid mobile |
| 7 | `wasm-opt` / release builds |
| 8 | Lazy route-level import |

**Win condition:** User-visible latency or battery improves enough to pay for complexity.

---

## Security & reliability

| Topic | Guidance |
|-------|----------|
| **Sandbox** | WASM can’t touch DOM unless you export APIs — keep bridge thin |
| **Supply chain** | Pin versions of wasm packages; audit native origins |
| **Panics** | Catch/bridge errors to JS; never silent abort |
| **DoS** | Time/memory budgets on user-supplied inputs |
| **Secrets** | Don’t put API keys in WASM thinking they’re hidden |
| **CSP** | `wasm-unsafe-eval` sometimes required — understand CSP impact |

---

## UDS / product UI implications

| Concern | Practice |
|---------|----------|
| **Chrome** | React + `@uds/react` always |
| **Progress** | Loading / percent for long encode |
| **Errors** | Icon + label + color; recovery |
| **Empty** | File drop zones with constraints |
| **A11y** | File input labels; keyboard; don’t rely on canvas-only result |
| **Motion** | Progress bars honor reduced motion |
| **Tokens** | No WASM-rendered purple gradient marketing inside app shell |

---

## Anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|--------------|--------------|------------|
| Rewrite app UI in Rust WASM | Ecosystem split | React + UDS |
| WASM for stringy CRUD | Complexity zero gain | TS |
| Sync WASM on main thread for huge jobs | Jank | Worker |
| Eager load multi‑MB codec on landing | Ruins LCP | Dynamic import |
| Skip profiling | Wrong optimization | Measure |
| Dual mystery toolchains | CI hell | One pack path |
| Canvas-only critical data | A11y fail | DOM text alternative |
| “WASM = secure obfuscation” | False safety | Real authz server-side |
| Ignore mobile memory | Tabs crash | Caps + server fallback |
| SSR-executing browser WASM | Build/runtime errors | Client-only import |

---

## Decision tree

```text
UI component / form / table?
  → React + @uds/react — stop

CPU-heavy browser feature?
  → Profile
  → Can server do it cheaper?
       → Yes: server path
  → Existing maintained WASM/JS lib?
       → Prefer package
  → Own Rust/C algorithm?
       → wasm-pack / Emscripten
       → Worker + lazy load
       → UDS loading/error around island

Full SPA in WASM framework?
  → Reject for UDS products
```

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | No WASM for UI; JS/TS default; WASM only as lazy Worker islands for codecs/parsers via wasm-pack or maintained packages |
| **Domain** | Stack / perf |
| **Why** | UDS and a11y stay in React; WASM pays only on proven CPU bottlenecks |
| **Rejected** | Yew/Leptos product UI; main-thread huge codecs; eager multi-MB loads |
| **Debt risk** | Med when custom Rust — contain behind stable JS API |
| **Source** | docs/research/top-wasm-frontend-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Profile first | Rewrite on hype |
| Island + Worker | WASM as app framework |
| Lazy load `.wasm` | Block first paint |
| Thin data bridge | DOM UI in Rust |
| Maintained packages | NIH codec |
| Server fallback | Mobile OOM dead-end |
| UDS states around jobs | Silent freeze |
| `wasm-opt` release builds | Debug WASM in prod |

---

## Snapshot defaults

| Context | Default |
|---------|---------|
| UDS product UI | **React — no WASM** |
| Heavy browser compute | **Worker + WASM island** |
| Rust path | **wasm-bindgen + wasm-pack** |
| C/C++ legacy | **Emscripten** |
| First choice lib | **Existing npm WASM** |
| Full WASM SPA | **Reject** |
| Crypto basics | **Web Crypto** before custom WASM |
| Integration | Dynamic import + loading/error UI |

---

*Last research pass: 2026-07-17*
