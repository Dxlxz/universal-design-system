# Top 3D & canvas tooling (2026 research)

**Purpose:** Choose when (and whether) to put WebGL/WebGPU/Canvas in a UDS product — configurators, data viz, light games, creative tools — without turning the design system into a 3D engine.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Default for product SaaS:** **Avoid 3D** unless the product **needs** it (product configurator, globe/map 3D, spatial viz, creative canvas). Charts, maps, and media usually solve the job with less cost — see companions.  
**UDS stance:** **Do not put 3D engines in design system core** (`@uds/*`). Keep engines in app/feature packages; wrap with UDS chrome (controls, loading, empty, error, reduced-motion).  
**Companions:** [`top-chart-libraries-2026.md`](./top-chart-libraries-2026.md) · [`top-maps-geo-2026.md`](./top-maps-geo-2026.md) · [`top-media-tools-2026.md`](./top-media-tools-2026.md) · [`top-animation-2026.md`](./top-animation-2026.md) · [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) · [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md)

Sources: Three.js / R3F / Drei docs; Babylon.js positioning; PlayCanvas; PixiJS; WebGPU migration notes 2025–2026; canvas a11y patterns; regl / raw WebGL guidance.

---

## Decide first: do you need 3D or canvas?

| Product need | Prefer |
|--------------|--------|
| KPI line/bar/pie | **Charts** (Recharts/ECharts) — not Three.js |
| 2D map, markers, routes | **MapLibre** etc. — [`top-maps-geo-2026.md`](./top-maps-geo-2026.md) |
| Illustrative motion / micro-interactions | CSS / Motion — [`top-animation-2026.md`](./top-animation-2026.md) |
| Product spin / material configurator | **3D** (Three/R3F or Babylon) |
| Scientific / volumetric / CAD-ish | **3D** (often Babylon or specialized) |
| Hundreds of 2D sprites / light game | **PixiJS** or Canvas 2D |
| Signature pad / simple drawing | **Canvas 2D** |
| “Looks premium” hero blob | **Don’t** — banned slop pattern territory |
| Full game engine | Dedicated game stack (out of UDS product UI scope) |

**Rule of thumb:** If a screenshot of the feature could be a static image or a 2D chart without losing the job-to-be-done, **do not ship a WebGL runtime**.

---

## Hard rules

| Rule | Why |
|------|-----|
| **3D is a product subsystem** | Bundle, GPU, a11y, QA — not a Button variant |
| **Not in `@uds` core** | Tokens/components stay 2D; apps own engines |
| **One renderer family per app** | Don’t ship Three + Babylon + Pixi “just in case” |
| **Lazy-load always** | Dynamic `import()` — keep 3D off critical path |
| **Loading / empty / error required** | GPU fail, context lost, model 404 are normal |
| **Reduced motion** | Pause orbit fluff; prefer static poster when `prefers-reduced-motion` |
| **A11y escape hatch** | Text alternative, data table, or 2D fallback for critical info |
| **Resize & DPR discipline** | `ResizeObserver`; cap DPR on low-end |
| **Dispose everything** | Geometries, materials, textures, renderers on unmount |
| **No emoji-only status** on WebGL errors | Icon + label + `danger`/`warning` |
| **Touch + keyboard** | Orbit controls aren’t free a11y; provide UI buttons |
| **Security** | Treat model URLs like any user content; CORS; don’t eval random loaders |

---

## Top engines & approaches

| # | Name | Paradigm | Best for | UDS stance |
|---|------|----------|----------|------------|
| **1** | **No 3D / 2D product UI** | HTML + CSS + charts | Most SaaS | ⭐ **Default** |
| **2** | **[Three.js](https://threejs.org)** | WebGL/WebGPU scene graph | General 3D web | ⭐ Default engine when 3D needed |
| **3** | **[React Three Fiber](https://docs.pmnd.rs/react-three-fiber)** (R3F) | React renderer for Three | React apps composing 3D | ⭐ Default React integration |
| **4** | **[Drei](https://github.com/pmndrs/drei)** | R3F helpers | Controls, env, staging, loaders | ⭐ Pair with R3F |
| **5** | **[Babylon.js](https://www.babylonjs.com)** | Full engine | Tools, complex scenes, GUI, native story | ⭐ Heavy / tool-grade 3D |
| **6** | **[PlayCanvas](https://playcanvas.com)** | Engine + editor | Team visual editing, games/experiences | When editor workflow wins |
| **7** | **Raw WebGL / WebGPU** | Low-level GPU | Custom pipelines, research | Specialists only |
| **8** | **Canvas 2D** | Immediate 2D API | Drawing, stamps, light plots | ⭐ Simple 2D bitmap needs |
| **9** | **[PixiJS](https://pixijs.com)** | 2D WebGL renderer | Sprites, multi-object 2D perf | ⭐ Rich 2D interactive |
| **10** | **[regl](https://github.com/regl-project/regl)** | Functional WebGL | Focused custom shaders | Niche / viz specialists |

**Honorable:** Theatre.js / custom animation graphs with R3F; monogame-like ports; **MapLibre 3D terrain/globe** (stay in maps stack when “globe” is cartography); **deck.gl** (data viz layers on map/GL); **A-Frame** (WebXR declarative — XR-specific); **Model-viewer** (`<model-viewer>`) for simple product GLB embed; **Spline / Rive** for designed motion (often overkill/wrong layer — prefer media/animation docs); **CSS 3D transforms** for trivial cards (not real 3D scenes).

---

## Comparison matrix

| Option | React DX | Bundle weight | Perf ceiling | Editor | Learning | Debt if misused |
|--------|----------|---------------|--------------|--------|----------|-----------------|
| **No 3D** | N/A | **None** | N/A | N/A | — | **None** |
| **Three.js** | Manual / R3F | Med–High | High | No (code) | Med | High if everywhere |
| **R3F + Drei** | **Excellent** | Med–High | High | No | Med | Med — abstractions leak |
| **Babylon** | Bindings exist | High | **Very high** | Playground/tools | Med–High | Med |
| **PlayCanvas** | Entity model | Engine-sized | High | **Yes** | Med | Med lock to workflow |
| **Raw WebGL/GPU** | DIY | You choose | Highest possible | No | **Very high** | **Very high** |
| **Canvas 2D** | Easy | **Low** | Low–Med | No | Low | Low |
| **PixiJS** | Good | Med | High 2D | No | Med | Med if used as “fake 3D” |
| **regl** | DIY React glue | Lean | High for scoped effects | No | High | Med |
| **model-viewer** | Component | Med | OK for viewer | No | Low | Low for simple embeds |

---

## Deep dives

### 1. No 3D ⭐ default SaaS

| | |
|--|--|
| **What** | Solve with layout, charts, maps, video, static imagery |
| **Pros** | A11y, SSR, perf, QA, hiring — all simpler |
| **Cons** | Can’t do real-time material lighting / free camera product spin |
| **Choose when** | 95% of B2B dashboards and forms |
| **UDS** | Full `@uds/react` fidelity; no GPU context lost errors |

---

### 2. Three.js ⭐ default engine when 3D is justified

| | |
|--|--|
| **What** | De-facto web 3D library: scenes, cameras, materials, loaders (GLTF) |
| **Pros** | Huge ecosystem; examples; WebGPURenderer maturing; talent pool |
| **Cons** | Footgun-rich memory management; easy to jank main thread |
| **Debt** | Med — isolate in feature module |
| **Choose when** | Product 3D is required and team knows or will learn Three |
| **Avoid when** | Decorative only |

**Asset pipeline:** Prefer **GLB/GLTF** optimized (Draco/meshopt); compress textures; don’t ship raw 200MB CAD.

---

### 3. React Three Fiber ⭐ React integration

| | |
|--|--|
| **What** | React reconciler targeting Three.js objects |
| **Pros** | Declarative scenes; hooks; pairs with app state; suspense loading patterns |
| **Cons** | Still need Three concepts; over-render can thrash if state model is wrong |
| **Pattern** | Route-level `lazy()` of entire canvas page; keep React state outside per-frame work |
| **Rule** | **Don’t** put high-frequency mutations through React state every frame — use refs / frame loops |
| **SSR** | Dynamic import with `ssr: false` (or client-only boundary); provide poster/fallback HTML |

---

### 4. Drei ⭐ R3F toolbox

| | |
|--|--|
| **What** | Batteries: `OrbitControls`, `Environment`, `useGLTF`, `ContactShadows`, helpers |
| **Pros** | Faster staging; community defaults |
| **Cons** | Import discipline — tree-shake; some helpers are heavy |
| **Choose when** | R3F product scenes without reinventing controls |
| **UDS** | Prefer **HTML/UDS buttons** for critical actions (reset camera, explode view) over discoverability-only 3D gizmo |

---

### 5. Babylon.js ⭐ tool-grade / complex

| | |
|--|--|
| **What** | Full-featured engine: scene graph, physics, GUI, loaders, strong inspector |
| **Pros** | Batteries for complex apps; solid performance story; TypeScript |
| **Cons** | Heavier mental model & payload; less “React-first” than R3F |
| **Choose when** | Digital twins, complex configurators, multi-scene tools, teams already on Babylon |
| **Avoid when** | One product spin widget (Three/R3F or model-viewer enough) |

---

### 6. PlayCanvas

| | |
|--|--|
| **What** | Engine + browser editor collaboration model |
| **Pros** | Designers iterate scenes visually; good runtime |
| **Cons** | Workflow lock-in; less idiomatic “pure React feature folder” |
| **Choose when** | Content-heavy 3D experiences with non-dev editors |

---

### 7. Raw WebGL / WebGPU

| | |
|--|--|
| **What** | Direct GPU API; WebGPU is the modern compute/graphics path |
| **Pros** | Maximum control; novel effects; engine authorship |
| **Cons** | Years of complexity; browser matrix; you own everything |
| **Choose when** | Building a specialized renderer or research viz |
| **Avoid when** | Shipping a SaaS feature next quarter |
| **2026 note** | Prefer engine WebGPU backends (Three/Babylon) before raw unless you are the engine team |

---

### 8. Canvas 2D ⭐ simple bitmap / draw

| | |
|--|--|
| **What** | `canvas.getContext('2d')` — paths, images, text, hit testing DIY |
| **Pros** | Tiny concept load; enough for signatures, stamps, simple games |
| **Cons** | Perf dies with naive redraw of huge scenes; a11y is manual |
| **Choose when** | 2D drawing tools, thumbnails compositing, lightweight plots |
| **Prefer Pixi** when many sprites / filters need GPU |

---

### 9. PixiJS ⭐ rich 2D

| | |
|--|--|
| **What** | Fast 2D WebGL (with fallbacks) for sprites, text, interaction |
| **Pros** | Great for 2D creative tools, light games, particle-ish UI effects |
| **Cons** | Not a 3D scene graph; still GPU + dispose discipline |
| **Choose when** | Interactive 2D stage, not CAD |
| **Avoid** | Using Pixi to fake charts that Recharts should own |

---

### 10. regl

| | |
|--|--|
| **What** | Functional wrapper over WebGL for declarative draw commands |
| **Pros** | Cleaner than raw GL for custom shaders; small |
| **Cons** | Ecosystem smaller; React integration is DIY |
| **Choose when** | Focused custom visualization with shader ownership |

---

## `<model-viewer>` & “simple embed” path

| | |
|--|--|
| **What** | Google’s `<model-viewer>` for GLB/GLTF product display |
| **Pros** | Quick AR-ish/product spin without full R3F app architecture |
| **Cons** | Customization limits; still Web Component + asset weight |
| **Choose when** | Marketing/PDP 3D thumbnail, not a full configurator |
| **UDS** | Wrap in card chrome; poster image for LCP; loading skeleton |

---

## Performance rules (any GPU UI)

| Rule | Detail |
|------|--------|
| **Lazy route** | Never on landing critical path unless product is the 3D |
| **Poster / LCP** | Static image first; enhance to canvas |
| **DPR cap** | e.g. `Math.min(devicePixelRatio, 2)` or 1.5 on mobile |
| **Draw only when visible** | `IntersectionObserver` pause offscreen |
| **Context lost** | Handle `webglcontextlost` / restore; show UDS error + reload |
| **Texture sizes** | Power-of-two where needed; don’t 4K every material on mobile |
| **Poly count** | Budget models; LOD if camera distance varies |
| **Main thread** | Parse/load in workers when possible; don’t block INP |
| **Bundle** | Analyze Three/Babylon cost — [`top-frontend-perf-2026.md`](./top-frontend-perf-2026.md) |
| **Battery** | Pause continuous render when idle (render-on-demand) |

---

## Accessibility & inclusive design

| Requirement | Implementation |
|-------------|----------------|
| **Critical info not canvas-only** | Expose price, dimensions, selected SKU as DOM text |
| **Keyboard** | Buttons: zoom in/out, reset camera, next annotation |
| **Screen readers** | `aria-label` on canvas container; live region for selection changes |
| **Focus** | Canvas often one tab stop — don’t trap focus without escape |
| **Color** | Status and selection use icon + label in side panel, not emissive color alone |
| **Reduced motion** | Disable auto-rotate; respect OS setting |
| **Contrast** | HTML overlays use UDS semantic tokens; watch text on busy frames |
| **Fallback** | Image sequence / 2D gallery if WebGL unavailable |
| **XR** | Extra consent, motion sickness, and input modes — product-owned |

Canvas and WebGL are **inherently weaker** for a11y than DOM. Budget engineering for the parallel DOM UI — that is not optional polish.

---

## UDS chrome around a canvas (pattern)

```text
┌─────────────────────────────────────────────┐
│ Header (Heading) · status chip · help       │
├───────────────────────────┬─────────────────┤
│                           │ Options form    │
│   Canvas / R3F Canvas     │ (UDS inputs)    │
│   (lazy, client-only)     │ Summary text    │
│                           │ Primary CTA     │
├───────────────────────────┴─────────────────┤
│ Toolbar: reset · zoom · toggle labels       │
│ Loading skeleton | Error banner | Empty     │
└─────────────────────────────────────────────┘
```

| Concern | UDS approach |
|---------|----------------|
| **Loading** | Skeleton / progress with reserved aspect-ratio box (no CLS) |
| **Empty** | “No model selected” + select action |
| **Error** | Context lost / load fail — `danger` + retry |
| **Controls** | `@uds/react` buttons; tooltips; ≥44px touch targets on mobile |
| **Tokens** | Panel surfaces `bg-card`; don’t theme 3D lights as brand purple gradients for “premium” |
| **Motion** | Auto-rotate is chrome decoration — kill under reduced motion |
| **Radius** | HTML chrome uses UDS radius scale; canvas is rectangular stage |

**Do not** invent `.uds-canvas-3d` as a second product language inside the core package until (if ever) there is a real shared primitive — and even then, keep engines external.

---

## Architecture with monorepo

```text
packages/tokens, css, react   → 2D SSOT only
apps/web/features/configurator
  ├── ModelStage.tsx      (lazy R3F)
  ├── ModelStageFallback.tsx
  ├── useModelAssets.ts
  └── controls (UDS forms)
```

| Share | Don’t share |
|-------|-------------|
| Tokens for HTML chrome | Three materials as design tokens in core |
| Zod types for configuration SKU | Raw WebGL in `@uds/react` |
| Analytics events | Dual engines |

---

## Decision tree

```text
Can charts, maps, video, or static images do the job?
  → Yes: do that. No 3D.

Simple product GLB spin on PDP?
  → <model-viewer> or small Three viewer; poster image; lazy

React app, interactive configurator / scene composition?
  → R3F + Drei + Three; lazy route; DOM options panel

Complex tool, digital twin, heavy engine features?
  → Babylon.js

Designer-driven multi-scene with editor?
  → PlayCanvas (or evaluate pipeline)

Lots of 2D sprites / stage interactions?
  → PixiJS

Signature / simple draw / stamp?
  → Canvas 2D

Custom shader science-viz, small surface?
  → regl or engine shader hooks

Need WebGPU compute novel pipeline and have experts?
  → Engine WebGPU path first; raw only if required

Tempted to add 3D hero for “wow”?
  → Reject. Anti-slop. Use media + layout.
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | No 3D — Recharts + product photography |
| **Domain** | Stack |
| **Why** | SaaS analytics; 3D adds GPU/a11y/bundle debt without job-to-be-done |
| **Rejected** | R3F dashboard ornaments — slop + INP risk |
| **Debt risk** | Low |
| **Source** | docs/research/top-3d-canvas-2026.md |
```

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | R3F + Drei + Three in feature module; UDS form chrome |
| **Domain** | Stack |
| **Why** | SKU configurator requires real-time materials; React team |
| **Rejected** | Babylon — heavier than needed; PlayCanvas — no editor team |
| **Debt risk** | Med — lazy + dispose + a11y panel owned |
| **Source** | docs/research/top-3d-canvas-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Justify 3D with a user job | WebGL wallpaper on every marketing page |
| Lazy-load + poster | Block LCP on 20MB GLB |
| One engine family | Three + Babylon dual |
| DOM labels for selection/price | Color-only emissive status |
| Pause when offscreen / reduced motion | Infinite auto-rotate always |
| Dispose GPU resources | Leak textures across route changes |
| Keep engines out of `@uds` core | Export `UdsScene` that bundles Three in facade |
| Test low-end mobile | Desktop-only chrome profiling |

---

## Recommended with UDS

| Product shape | Pick |
|---------------|------|
| **Default SaaS** | **No 3D** |
| **PDP model preview** | **model-viewer** or minimal Three; UDS card |
| **React configurator** | **R3F + Drei + Three** feature package |
| **Industrial / twin / complex** | **Babylon.js** |
| **2D creative stage** | **PixiJS** |
| **Signature / annotate image** | **Canvas 2D** |
| **Globe as cartography** | Maps stack first ([`top-maps-geo-2026.md`](./top-maps-geo-2026.md)) |

---

## References

- Three.js manual & WebGPURenderer notes  
- pmndrs: React Three Fiber, Drei  
- Babylon.js docs  
- PlayCanvas developer docs  
- PixiJS guides  
- MDN Canvas 2D / WebGL / WebGPU  
- `<model-viewer>` documentation  
- web.dev performance guidance for heavy JS / GPU  
- WAI patterns for non-DOM graphics (text alternatives)  

**Last research pass:** 2026-07-17
