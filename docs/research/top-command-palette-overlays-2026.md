# Top command palette & overlays (2026 research)

**Purpose:** Choose **⌘K palettes**, **dialogs/popovers/menus**, **toasts**, **drawers**, and **scroll/focus** primitives without dual overlay systems or focus traps fighting each other.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS note:** Dialog / Popover / Dropdown / Sheet ship from **`@uds/react`** (Radix-backed). One toast system. Command palette is an **optional product feature**, not a second design system.  
**Companions:** [`top-ui-libraries-2026.md`](./top-ui-libraries-2026.md) · [`top-animation-2026.md`](./top-animation-2026.md) · [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) · `agents/COMPONENT-INVENTORY.md`

Sources: cmdk / kbar comparisons; Radix Dialog/Popover/Dropdown/Toast primitives; Floating UI positioning; Sonner; vaul; react-remove-scroll; focus-trap research; modal vs non-modal UX patterns 2025–2026.

---

## Overlay taxonomy (use the right layer)

| Layer | Modal? | Traps focus? | Typical use | UDS surface |
|-------|--------|--------------|-------------|-------------|
| **Tooltip** | No | No | Brief label on hover/focus | `@uds/react` Tooltip |
| **Dropdown menu** | Non-modal* | Focus in menu while open | Actions on a control | DropdownMenu |
| **Popover** | Usually non-modal | Focus may move in | Lightweight forms, pickers | Popover |
| **Select** | Non-modal listbox | Combobox/listbox pattern | Choose value | Select |
| **Dialog / Modal** | **Yes** | **Yes** | Confirm, blocking form, critical | Dialog |
| **Sheet / Drawer** | Usually yes | Yes | Mobile nav, side detail | Sheet |
| **Toast / Snackbar** | No | No | Transient feedback | One app toaster (e.g. Sonner) |
| **Command palette** | Often modal | Yes | Global jump / actions | Product feature (cmdk) |

\*Menus are not full-page modals but still manage focus and dismiss.

**Rule:** Don’t implement a Dialog with a absolutely-positioned `div` and `useEffect` focus hacks when `@uds/react` already wraps Radix.

---

## Hard rules

| Rule | Why |
|------|-----|
| **One overlay primitive owner** | Dual Radix + Headless UI + custom portals = z-index & focus wars |
| **Facade only** | Product imports `@uds/react`, not raw `@radix-ui/*` in features |
| **One toast system** | Two toasters = stacked chaos and inconsistent tokens |
| **Modal only when blocking** | Prefer popover/sheet for non-blocking tasks |
| **Focus restore** | Close returns focus to trigger |
| **Escape & outside click policy** | Explicit; destructive dialogs may disable outside dismiss |
| **Scroll lock only when modal** | Don’t lock body for tooltips/toasts |
| **z-index from tokens/layers** | No `z-[99999]` arms race |
| **Motion tiers** | Popover ≤200ms · overlay ≤300ms · honor reduced-motion |
| **Palette is optional** | Don’t force ⌘K into every CRUD admin |

---

## Top 10 building blocks

| # | Name | Role | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **Radix primitives** (via `@uds/react`) | Overlay foundation | Dialog, Popover, Menu, Select, Tooltip | ⭐ **Default** — already in facade |
| **2** | **[Floating UI](https://floating-ui.com)** | Positioning engine | Anchored layers, collision, flip | Under Radix; don’t dual-wire raw unless needed |
| **3** | **[cmdk](https://cmdk.paco.me)** | Command palette | ⌘K lists, fuzzy filter, groups | ⭐ **Default palette** when product wants it |
| **4** | **[Sonner](https://sonner.emilkowal.ski)** | Toasts | Promise toasts, stack, rich colors via tokens | ⭐ **Default toast** |
| **5** | **[vaul](https://vaul.emilkowal.ski)** | Drawer | Mobile sheet, drag-to-dismiss | ⭐ When Sheet needs mobile drawer physics |
| **6** | **[kbar](https://kbar.vercel.app)** | Command palette | Older/full-featured palette apps | Prefer cmdk for new; maintain kbar if present |
| **7** | **react-remove-scroll** / **RemoveScroll** | Body scroll lock | Modal open without background scroll | Used inside good modal stacks |
| **8** | **Focus scope / focus-trap-react** | Focus containment | Custom modals only | Prefer Radix Dialog focus scope |
| **9** | **Portal + presence** | Mount layer | Exit animation + a11y tree | Align with UDS Dialog/Sheet presence |
| **10** | **ARIA APG patterns** | Spec | Dialog, Menu, Combobox behavior | Source of truth when inventing |

**Honorable:** Radix Toast (if not Sonner), react-hot-toast (legacy dual risk), Headless UI Dialog (don’t dual with Radix), Ariakit, React Aria Dialog, cmdk-inside-Dialog recipes, NProgress/top-loader (not overlays — don’t misuse as toast).

---

## Comparison matrix — palettes

| Tool | Bundle feel | Filter UX | Composition | a11y baseline | UDS fit |
|------|-------------|-----------|-------------|---------------|---------|
| **cmdk** | Light | Fast, composable | Unstyled — you style | Good listbox patterns | ⭐ Style with tokens |
| **kbar** | Heavier | Full app actions | More opinionated | Good | OK legacy / heavy apps |
| **Custom combobox** | DIY | DIY | Full control | Easy to get wrong | Only with APG discipline |

---

## Comparison matrix — overlays & feedback

| Tool | Modal | Position | Toast? | Drawer? | Debt if dual |
|------|-------|----------|--------|---------|--------------|
| **@uds/react (Radix)** | Dialog | Popover/Menu | No (pair Sonner) | Sheet | **Baseline — don’t dual** |
| **Floating UI raw** | No | **Best engine** | No | No | Rebuilding Radix poorly |
| **Sonner** | No | Viewport | **Yes** | No | Second toast lib |
| **vaul** | Drawer | Edge | No | **Yes** | Parallel Sheet systems |
| **react-remove-scroll** | Support | N/A | No | Support | Manual lock without focus trap |
| **focus-trap-react** | Support | N/A | No | Support | Trap without scroll/portal policy |

---

## Modal vs non-modal (UX)

| Choose **modal Dialog** when | Choose **non-modal** (popover/sheet/page) when |
|------------------------------|--------------------------------------------------|
| User must decide before continuing | Task is optional / parallel |
| Destructive confirm | Quick edit next to trigger |
| Legal / safety gate | Filters, date pickers, menus |
| Focus must not leak to app chrome | User may still need page context |

| Anti-pattern | Why it hurts |
|--------------|--------------|
| Modal for every form field | Fatigue, lost context |
| Non-modal for “delete account” | Accidental background actions |
| Toast for **blocking** errors on submit | Missed; use inline + optional toast |
| Nested modals by default | Orientation loss — prefer step or replace |

---

## Deep dives

### 1. Radix via `@uds/react` ⭐ overlay default

| | |
|--|--|
| **What** | Dialog, Popover, DropdownMenu, Select, Tooltip, Sheet (as shipped) |
| **Pros** | Focus scope, dismiss, portal, keyboard; UDS tokens/CVA already mapped |
| **Cons** | Facade surface grows with product needs — extend kit, don’t fork raw Radix in apps |
| **Debt** | **Lowest** for UDS apps |
| **Rule** | `no-restricted-imports` on `@radix-ui/*` in feature code (`@uds/eslint-config`) |

```tsx
// Product code
import { Dialog, DialogContent, DialogTrigger } from "@uds/react";
// Not: import * as Dialog from "@radix-ui/react-dialog"
```

**Motion:** open/close ≤300ms overlay tier; respect reduced-motion in kit CSS.

---

### 2. Floating UI (positioning)

| | |
|--|--|
| **What** | Middleware for flip, shift, size, arrow — powers modern anchored UI |
| **Pros** | Correct collision on scroll/resize; framework adapters |
| **Cons** | Raw usage without a11y behavior is incomplete |
| **UDS** | Trust Radix/UDS components; only drop to Floating UI for custom anchored surfaces not yet in the kit |

---

### 3. cmdk ⭐ command palette

| | |
|--|--|
| **What** | Accessible command menu primitive (`Command.Dialog`, items, groups, filtering) |
| **Pros** | Unstyled; composable; common with Radix Dialog wrapper; great DX |
| **Cons** | You own empty/loading/error and permissions filtering |
| **Debt** | Low |
| **Choose when** | Power users, nav jump, admin actions, docs search shell |
| **UDS styling** | `bg-card`, `border`, `text-foreground`, status tokens for item kinds — no Inter+purple default chrome |

```text
⌘K / Ctrl+K → open
Type to filter → arrow keys → Enter run
Esc close → focus restore to prior control
Empty: “No results” (required)
Loading: skeleton or spinner with label
Danger actions: confirm dialog after select, not silent
```

**Security:** Don’t register actions the user can’t perform; filter by RBAC before render.

---

### 4. kbar

| | |
|--|--|
| **What** | Action-graph command bar popular in Next/Vercel-era apps |
| **Pros** | Sections, shortcuts, history patterns |
| **Cons** | Heavier; overlapping niche with cmdk |
| **UDS** | Maintain if already deep; **new palettes → cmdk** |

---

### 5. Sonner ⭐ toasts

| | |
|--|--|
| **What** | Minimal toast with promise helper, stacking, rich colors |
| **Pros** | Excellent DX; easy token theming; doesn’t steal focus |
| **Cons** | Easy to over-toast |
| **Debt** | Low if **one** `<Toaster />` |
| **UDS** | Map success/error/warning to status colors; **icon + text**; never emoji-only |

| Toast for | Not for |
|-----------|---------|
| Saved, queued, background job result | Form field validation (use inline) |
| Undo soft-delete (with action) | Multi-step wizard state |
| Copy-to-clipboard confirm | Critical legal consent |

**Duration:** short for success; longer or sticky for errors with action.

---

### 6. vaul ⭐ mobile drawer

| | |
|--|--|
| **What** | Drawer with drag gestures; Radix-friendly lineage |
| **Pros** | Native-feeling mobile sheets |
| **Cons** | Another package if desktop Sheet already covers need |
| **UDS** | Prefer `@uds/react` Sheet first; use vaul when drag-dismiss physics are product-critical |
| **A11y** | Still need focus trap, labels, reduced-motion |

---

### 7. react-remove-scroll

| | |
|--|--|
| **What** | Disables body scroll without layout jump pitfalls |
| **Pros** | Battle-tested with modal stacks |
| **Cons** | Wrong if applied to non-modal popovers |
| **UDS** | Rely on Dialog/Sheet implementation; don’t double-lock |

---

### 8. Focus trap / focus scope

| | |
|--|--|
| **Need** | Tab cycles within modal; Shift+Tab; restore on close |
| **Prefer** | Radix `FocusScope` inside UDS Dialog |
| **Avoid** | Hand-rolled `tabIndex` juggling + `document.activeElement` leaks |
| **Nested** | Prefer replacing content over nested traps when possible |

---

### 9. Portals & stacking

| | |
|--|--|
| **Portal target** | Consistent host (`document.body` or app overlay root) |
| **Stacking** | Dialog > popover-in-dialog careful nesting; toasts above content, not above critical system alerts unless designed |
| **z-index** | Design-token layers (e.g. dropdown < modal < toast) — document in kit |

---

### 10. ARIA APG as authority

| Pattern | Notes |
|---------|--------|
| **Dialog** | `role="dialog"`, label, modal semantics |
| **Menu** | arrow key nav, typeahead optional |
| **Combobox** (palette) | active descendant or focus movement — match cmdk defaults |
| **Status** | toasts as `status` / polite live regions — don’t over-assertive |

---

## Command palette recipe (UDS)

```text
1. cmdk inside UDS/Radix Dialog (modal) OR non-modal only if product insists
2. Tokens: surface = card; borders semantic; no second radius scale
3. Groups: Navigation · Actions · Settings · Help
4. Each item: icon (optional slot) + label + optional shortcut hint
5. Empty + loading states required
6. Dangerous action → UDS Dialog confirm (0ms status, not toast alone)
7. Register shortcuts in one registry (avoid duplicate ⌘K handlers)
```

---

## Decision tree

```text
Need positioned UI on a trigger?
  → Menu actions → DropdownMenu (@uds/react)
  → Small form / picker → Popover
  → Blocking task / confirm → Dialog
  → Side / mobile panel → Sheet (+ vaul only if drag physics required)

Need global feedback?
  → Sonner only (token-styled)
  → Already have another toaster? → consolidate, don’t add Sonner beside it

Need ⌘K?
  → Yes, power-user product → cmdk + UDS Dialog chrome
  → No → don’t ship empty palette debt

Custom overlay not in kit?
  → Extend @uds/react with Radix primitive
  → Not: third UI kit Dialog from MUI/Ant
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | @uds/react overlays (Radix); cmdk for ⌘K; Sonner for toasts (token-styled) |
| **Domain** | Tech stack / UI |
| **Why** | Single focus/portal owner; palette optional and unstyled; one toast channel |
| **Rejected** | Raw Radix in features; kbar for greenfield; dual toasters; modal-for-everything |
| **Debt risk** | Low |
| **Source** | docs/research/top-command-palette-overlays-2026.md |
```

---

## Do / Don’t (anti-patterns)

| Do | Don’t |
|----|-------|
| `@uds/react` Dialog/Popover/Menu | Raw `@radix-ui/*` in screens |
| One `<Toaster />` | Sonner + hot-toast + Radix Toast |
| Focus restore to trigger | Close modal and lose context |
| Inline errors for forms | Toast-only validation |
| Token z-index layers | `z-9999` per feature |
| cmdk empty state | Blank list on no match |
| Confirm destructive palette actions | Immediate delete on Enter |
| Reduced-motion on overlay enter | 600ms “premium” fades |

---

## Accessibility checklist

| Check | Detail |
|-------|--------|
| **Label** | Every dialog has `aria-labelledby` / title |
| **Focus** | Initial focus sensible (primary field or dialog container) |
| **Trap** | Tab stays inside modal while open |
| **Escape** | Closes unless dirty-state confirm intervenes |
| **Scroll** | Background not scrollable when modal |
| **Toast** | Polite; not only color; action buttons keyboardable |
| **Palette** | Keyboard-only complete path; visible focus on items |
| **Contrast** | Overlay scrim + surface meet contrast for text |

---

## UDS defaults (summary)

| Need | ⭐ Default |
|------|-----------|
| Dialog / Popover / Dropdown / Tooltip / Sheet | **`@uds/react` (Radix)** |
| Positioning engine | **Floating UI** (via Radix) |
| Command palette | **cmdk** (optional product feature) |
| Toasts | **Sonner** styled with semantic tokens |
| Mobile drag drawer | **Sheet** first; **vaul** if physics required |
| Scroll lock / focus | **Built into UDS modal stack** — don’t DIY dual |

---

## References

- Radix Primitives — Dialog, Popover, Dropdown Menu, Select, Tooltip  
- Floating UI — positioning middleware  
- cmdk — Command component API  
- kbar — actions and shortcuts model  
- Sonner — toast API and theming  
- vaul — drawer behavior  
- WAI-ARIA Authoring Practices — dialog, menu, combobox  
- react-remove-scroll / focus scope discussions in modal libraries  
- UDS: facade rule, motion tiers, `@uds/eslint-config` raw Radix ban  

**Last research pass:** 2026-07-17
