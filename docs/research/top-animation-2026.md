# Top animation & motion tools (2026 research)

**Purpose:** Pick **how motion ships** in UDS-era apps — chrome transitions, marketing moments, and complex scenes — without fighting tokens or a11y.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** UDS owns **duration tiers** and reduced-motion policy. Libraries only *implement* those tiers; they must not invent a second timing system.  
**NDOS / product path:** Prefer CSS + WAAPI for kit chrome; reserve Framer / Spring / Rive for deliberate product moments.

Sources: Motion (ex-Framer Motion) 2026 docs, GSAP / Lottie / Rive comparisons, WAAPI browser support, AutoAnimate, React Spring, Theatre.js, anime.js community usage.

---

## UDS motion tiers (authority)

| Tier | Duration | Use | Animate? |
|------|----------|-----|----------|
| **Instant** | **0ms** | Safety, validation, blocking verdicts, status flips | **Never delay** |
| **Fast** | **100ms** | Micro chrome | CSS preferred |
| **State** | **≤150ms** | Hover, focus ring settle, chevron, toggle | CSS / small WAAPI |
| **Popover** | **200ms** | Dropdown, tooltip, select, menu | CSS / Motion enter-exit |
| **Overlay** | **300ms** | Sheet, modal, drawer | CSS / Motion presence |

Tokens: `--duration-instant|fast|state|popover|overlay`, `--ease-standard`, `--ease-emphasis`.

**Mandatory:** honor `prefers-reduced-motion` in CSS **and** every JS library (disable or snap to end state).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Tiers over taste** | No 600ms “premium” modal open in product chrome |
| **Safety is instant** | Never animate danger/success verdicts for drama |
| **One motion stack per surface** | Don’t mix Framer + GSAP + Spring on the same tree |
| **CSS first for kit** | `@uds/css` motion layer owns defaults |
| **Reduced motion is not optional** | Legal (EAA) + WCAG + user preference |
| **Layout thrash is debt** | Prefer transform/opacity; avoid animating height/top unless necessary |
| **Marketing ≠ product chrome** | Hero Lottie/Rive is fine; don’t ship that weight into every form |

---

## Top 10

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **CSS transitions / `@starting-style` / view transitions** | Platform | Kit chrome, hover, focus, themes | ⭐ **Default for UDS chrome** |
| **2** | **WAAPI** (Web Animations API) | Platform JS | Programmatic control, shared timelines, no dep | ⭐ Lightweight JS when CSS isn’t enough |
| **3** | **[Motion](https://motion.dev)** (ex-Framer Motion) | React (also vanilla) | Enter/exit, layout, gestures, presence | ⭐ **Default React product motion** |
| **4** | **[AutoAnimate](https://auto-animate.formkit.com)** | Tiny lib | List reorder / DOM add-remove polish | ⭐ Cheap list polish |
| **5** | **[React Spring](https://www.react-spring.dev)** | Physics React | Continuous / springy interactions | When physics feel is the product |
| **6** | **[GSAP](https://gsap.com)** (+ ScrollTrigger) | Timeline engine | Marketing, complex sequences, scroll | Marketing / editorial; not every button |
| **7** | **[Lottie](https://airbnb.design/lottie/)** (lottie-web / dotLottie) | Vector JSON | Designer-exported icons/illustrations | Illustrations; watch bundle + a11y |
| **8** | **[Rive](https://rive.app)** | State-machine runtime | Interactive brand/mascot, game-like UI | High-value interactive assets |
| **9** | **[anime.js](https://animejs.com)** | General JS | One-off web animations without React | Vanilla / multi-framework |
| **10** | **[Theatre.js](https://www.theatrejs.com)** | Visual timeline | Cinematic scenes, design-editable sequences | Film-like product moments |

**Honorable:** CSS scroll-driven animations, View Transitions API (MPA/SPA), Three.js/React Three Fiber (3D only), SVG SMIL (legacy — avoid new), Popmotion (Motion lineage), Lenis (smooth scroll — use sparingly; a11y risk).

---

## Comparison matrix

| Tool | Bundle cost | React DX | Timeline power | Designer handoff | Fit for UDS chrome | Debt if misused |
|------|-------------|----------|----------------|------------------|--------------------|-----------------|
| **CSS** | **Zero** | Native | Low | Dev owns | **Best** | None if tokens used |
| **WAAPI** | Zero | Manual | Med | Dev owns | **Best** JS path | Ad-hoc durations |
| **Motion** | Med | **Best** | Med–High | Dev | Strong if durations = tokens | Animating everything |
| **AutoAnimate** | Tiny | Drop-in | Low | N/A | Lists only | Global without reduced-motion |
| **React Spring** | Med | Good | Physics | Dev | Niche | Springs on safety UI |
| **GSAP** | Med–High | Good | **Best** | Dev / plugins | Marketing | Scroll hijack + dual systems |
| **Lottie** | Asset-heavy | OK | Timeline in AE | **After Effects** | Illustration only | Huge JSON on every page |
| **Rive** | Runtime + file | Good | State machines | **Rive editor** | Brand moments | Overusing for simple toggles |
| **anime.js** | Small–Med | Vanilla-first | Med | Dev | Fine if one stack | Random easing zoo |
| **Theatre.js** | Heavier | Scene-based | **Best cinematic** | Visual editor | Rare | Tooling for simple fades |

---

## Deep dives

### 1. CSS transitions / modern CSS ⭐ chrome default

| | |
|--|--|
| **What** | `transition`, `@keyframes`, `@starting-style`, View Transitions, scroll-driven animations |
| **Pros** | No dep; GPU-friendly; easy reduced-motion media query; matches `@uds/css` |
| **Cons** | Exit animations on unmount need care; complex sequences awkward |
| **Debt** | **Lowest** |
| **Choose when** | Buttons, focus, dialogs, menus, theme switches — i.e. design-system chrome |
| **UDS** | Map all durations to `--duration-*` and eases to `--ease-*` |

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

(Prefer foundation-layer collapses over blanket `!important` in product CSS when the kit already handles this.)

---

### 2. WAAPI ⭐ zero-dep JS control

| | |
|--|--|
| **What** | `element.animate()`, `Animation` timelines in the browser |
| **Pros** | Interruptible; no library; works outside React; can read CSS variables for duration |
| **Cons** | More boilerplate than Motion; React cleanup is manual |
| **Debt** | Low |
| **Choose when** | Small imperative effects, shared non-React surfaces, progress rings |
| **UDS tip** | `duration: getComputedStyle(...).getPropertyValue('--duration-popover')` |

---

### 3. Motion (Framer Motion) ⭐ React product default

| | |
|--|--|
| **What** | Declarative React motion (`motion.*`, `AnimatePresence`, layout, gestures) |
| **Pros** | Enter/exit done right; layout animations; strong ecosystem; Motion One / vanilla options |
| **Cons** | Easy to over-animate; bundle not free; can fight CSS kit if both own the same property |
| **Debt** | **Med** if used as “everything library” |
| **Choose when** | React apps needing presence, shared layout, drag, page transitions **within tiers** |
| **UDS mapping** | `transition={{ duration: 0.2 }}` for popover; `0.15` state; `0.3` overlay; `0` for validation |

```tsx
// Align with UDS tiers — never invent 0.5s chrome
const overlay = { duration: 0.3, ease: [0.2, 0, 0, 1] };
const popover = { duration: 0.2, ease: [0.2, 0, 0, 1] };
```

**Reduced motion:** `useReducedMotion()` → skip or set `duration: 0`.

---

### 4. AutoAnimate ⭐ list polish

| | |
|--|--|
| **Pros** | One-liner parent ref; great for todo lists, kanban, filter results |
| **Cons** | Less control; can surprise if everything auto-moves |
| **Debt** | Low if scoped |
| **Choose when** | DOM children add/remove/reorder need subtle motion |
| **Don’t** | Wrap whole app root |

---

### 5. React Spring

| | |
|--|--|
| **Pros** | Natural physics; continuous gestures; interruption-friendly |
| **Cons** | Different mental model than duration tokens; overshoot can feel unsuitable for some product personas |
| **Debt** | Med if mixed with CSS duration culture |
| **Choose when** | Product *is* the interaction (sliders, physics demos, playful brand) |
| **UDS** | Use eased duration tokens by default; choose springs only when the selected product persona and interaction justify them |

---

### 6. GSAP

| | |
|--|--|
| **Pros** | Industry timeline king; ScrollTrigger; SVG; precise sequencing |
| **Cons** | License awareness for some plugins; marketing-site gravity; can conflict with React lifecycle if naive |
| **Debt** | High if used for every UI control |
| **Choose when** | Landing pages, scrollytelling, brand films in the browser |
| **Don’t** | Replace UDS dialog transitions with GSAP timelines |

---

### 7. Lottie / dotLottie

| | |
|--|--|
| **Pros** | Designer (After Effects) → high-quality vector motion; empty/loading illustrations |
| **Cons** | Large assets; playback a11y (pause, reduced motion); “emoji status” temptation |
| **Debt** | Med (asset pipeline) |
| **Choose when** | Empty states, onboarding illustrations, branded loaders (not color-only status) |
| **UDS** | Status still needs **icon + label + color**; Lottie is optional decoration |

---

### 8. Rive

| | |
|--|--|
| **Pros** | State machines; interactive; smaller than many Lottie exports for complex cases |
| **Cons** | Editor lock-in; runtime cost; training curve |
| **Debt** | Med–High if every icon becomes Rive |
| **Choose when** | Mascot, interactive brand mark, game-like HUD that must respond to data |
| **Don’t** | Checkbox or form validation via Rive |

---

### 9. anime.js

| | |
|--|--|
| **Pros** | Friendly API; framework-agnostic; good for marketing micro-scenes |
| **Cons** | Less React-native than Motion; another timeline culture |
| **Debt** | Med if added beside Motion |
| **Choose when** | Non-React or mixed stack with one-off animations |

---

### 10. Theatre.js

| | |
|--|--|
| **Pros** | Visual studio for sequences; designers tweak timing without code deploys |
| **Cons** | Heavy for product chrome; specialized |
| **Debt** | High if used for menus/tooltips |
| **Choose when** | Cinematic product tour, launch page, in-app “director mode” scenes |

---

## Which tool for which job

| Job | Pick | Tier |
|-----|------|------|
| Button hover / focus | CSS | ≤150ms |
| Dialog open/close | CSS or Motion presence | 300ms |
| Menu / popover | CSS or Motion | 200ms |
| Form validation flash | **None (0ms)** | Instant |
| Status chip change | Instant color/icon swap | 0ms |
| List reorder | AutoAnimate or Motion layout | ≤150–200ms |
| Page / route transition | Motion or View Transitions | ≤300ms |
| Marketing hero | GSAP / Lottie / Rive | Own rules; still reduced-motion |
| Interactive mascot | Rive | State machine |
| Physics toy / scrubber | React Spring | Product-specific |
| Cinematic sequence | Theatre.js / GSAP | Editorial |

---

## Decision tree

```text
Is it safety, validation, or status verdict?
  → 0ms — no library, no delay

Is it UDS kit chrome (hover, focus, popover, overlay)?
  → CSS (+ tokens). Add Motion only for enter/exit presence in React.

Is it list add/remove/reorder only?
  → AutoAnimate (scoped) or Motion layout

Is it React product UX (shared layout, drag, route presence)?
  → Motion with UDS durations + useReducedMotion

Is it marketing / scrollytelling / complex timeline?
  → GSAP (or Theatre.js if designer-driven film)

Is it designer vector illustration loop?
  → Lottie/dotLottie (pause + reduced-motion)

Is it interactive stateful brand character?
  → Rive

Is it physics-feel continuous control?
  → React Spring

Already have Motion in the app?
  → Do NOT also add GSAP/anime for the same surface
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | CSS tokens for chrome + Motion for React enter/exit; never animate validation |
| **Domain** | Stack · UI · A11y |
| **Why** | Matches UDS 0/150/200/300 tiers; lowest debt; WCAG reduced-motion path clear |
| **Rejected** | GSAP for dialogs — timeline overkill; dual motion systems |
| **Debt risk** | Low — gate Motion to presence/layout only |
| **Source** | docs/research/top-animation-2026.md |
```

---

## Recommended with UDS stacks

| Surface | Motion pick |
|---------|-------------|
| **`@uds/css` / `.uds-*` kit** | CSS only (`@uds/css` motion layer) |
| **`@uds/react` dialogs/menus** | CSS kit + optional Motion presence if not pure CSS |
| **Product feature UI** | Motion (React) with token durations |
| **Marketing site / launch** | GSAP or Lottie/Rive — isolated package/route |
| **Empty / loading illustration** | Lottie or static SVG (prefer static if possible) |
| **HTML / Vue / no React** | CSS + WAAPI; anime.js only if needed |

---

## Reduced motion & a11y checklist

- [ ] `prefers-reduced-motion: reduce` collapses product transitions  
- [ ] JS libs check reduced motion before animating  
- [ ] No essential information only in motion (captions, not just animation)  
- [ ] Pause/stop for long Lottie/Rive loops  
- [ ] Focus not stolen mid-animation  
- [ ] Vestibular-safe: no large parallax / forced scroll hijack by default  
- [ ] Status never color-or-motion alone  

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Map library durations to UDS tiers | Invent 450ms “smooth” modals |
| Animate transform/opacity | Animate layout width/height by default |
| CSS for chrome | GSAP on every Button |
| Instant validation | Celebrate errors with bounce |
| One motion library per app surface | Framer + Spring + GSAP spaghetti |
| Honor reduced motion | Ignore OS setting for “brand feel” |
| Lazy-load Lottie/Rive | Bundle hero JSON on every authenticated route |

---

## Anti-slop (motion edition)

| Pattern | Why banned |
|---------|------------|
| Purple gradient + floaty hero orbs | Slop aesthetic |
| Bounce/overshoot on enterprise forms | Fights authority-modern |
| Skeleton shimmer that never ends | Fake progress |
| Emoji confetti as success state | Status needs icon + label + color |
| Scrolljacking entire docs site | HCI + a11y debt |

---

## References

- Motion.dev / Framer Motion migration notes  
- MDN — Web Animations API, CSS transitions, View Transitions, `prefers-reduced-motion`  
- GSAP docs — ScrollTrigger, licensing  
- Lottie / dotLottie performance guidance  
- Rive runtime docs — state machines  
- AutoAnimate (FormKit)  
- React Spring, anime.js, Theatre.js project docs  
- UDS SSOT: `docs/design/design-system.md` § Motion  

**Last research pass:** 2026-07-17
