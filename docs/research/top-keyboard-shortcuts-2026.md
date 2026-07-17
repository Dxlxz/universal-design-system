# Top keyboard shortcuts & hotkeys (2026 research)

**Purpose:** Add **keyboard shortcuts** that speed power users without fighting **accessibility**, browser/OS chrome, screen readers, or the **command palette**.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Default:** Shortcuts are **progressive enhancement** for dense tools (design ops, admin, IDE-like SaaS). Most CRUD SaaS needs **focusable UI + one palette**, not a 40-key chord sheet.  
**Companions:** [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md) · [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) · [`top-onboarding-tours-2026.md`](./top-onboarding-tours-2026.md) · `docs/design/wcag-checklist.md` · `agents/COMPONENT-INVENTORY.md`

Sources: WAI-ARIA APG keyboard patterns; GitHub/Linear/Figma shortcut UX; cmdk palette pairing; tinykeys / hotkeys-js / react-hotkeys-hook comparisons; WCAG 2.1/2.2 character-key shortcut guidance (2.1.4); browser reserved keys notes 2025–2026.

---

## Decide first: do you need custom hotkeys?

| Product shape | Shortcut strategy |
|---------------|-------------------|
| Marketing site, simple forms | **None** beyond native (Tab, Enter, Space) |
| Standard SaaS CRUD | ⭐ **Command palette** (`⌘K` / `Ctrl+K`) + visible buttons |
| Dense admin / support console | Palette + **few** global shortcuts (search, nav, create) |
| Editor / design / IDE-like | ⭐ Full shortcut system + cheat sheet + rebinding (later) |
| Touch-first mobile | Don’t depend on hotkeys; large targets first |

**Rule:** If the action isn’t discoverable from the UI, a shortcut is a **hidden feature** — pair with palette entries and a cheat sheet.

---

## Layers of keyboard UX

| Layer | Job | Owner |
|-------|-----|-------|
| **Native platform** | Tab order, Enter submit, Space activate, Esc dismiss | Browser + `@uds/react` primitives |
| **Widget patterns** | Arrow keys in menus, listboxes, grids, tabs | Radix / APG via facade |
| **Command palette** | Discoverable actions + fuzzy search | cmdk (+ Dialog) |
| **Global hotkeys** | App-level chords when focus isn’t in a text field | One hotkey library / registry |
| **Local / scope hotkeys** | Context: grid focus, editor, modal-only maps | Scoped registrations |
| **Cheat sheet UI** | `?` or “Keyboard shortcuts” dialog | Product surface with UDS Dialog |
| **User rebinding** | Power-user customization | Optional advanced; needs storage + conflict UI |

**Rule:** Fix **widget** keyboard (APG) before inventing global chords. Broken focus traps + custom `Ctrl+S` is still inaccessible.

---

## Hard rules

| Rule | Why |
|------|-----|
| **No single-character shortcuts without escape hatch** | WCAG **2.1.4** — character keys trap SR / speech users |
| **Don’t override browser/OS essentials** | `Ctrl+T/W/N/L`, `Cmd+Q`, etc. — user agent wins |
| **Ignore when typing** | Hotkeys off in `input`, `textarea`, `select`, `contenteditable` (unless editor mode) |
| **One registry** | Two hotkey libs = double-fire and conflict mystery |
| **Palette is the discovery layer** | Every important action searchable |
| **Document chords** | Cheat sheet + palette hint (`⌘S`) |
| **Match platform modifiers** | `⌘` macOS / `Ctrl` Windows-Linux in labels |
| **Focus visible always** | Shortcuts don’t replace visible focus rings |
| **Modal scope** | When Dialog open, don’t let global nav chords leak (or define deliberate exceptions) |
| **No emoji-only shortcut tips** | Text labels; tokens for kbd chrome |
| **Honor reduced complexity on mobile** | Hide shortcut hints when no keyboard |
| **Facade overlays** | Dialog/Menu keyboard from `@uds/react`, not custom div hacks |

---

## Top tools & building blocks

| # | Name | Role | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **Native + APG via `@uds/react`** | Widget keys | Tabs, menus, dialogs, selects | ⭐ **Foundation — always** |
| **2** | **[cmdk](https://cmdk.paco.me)** command palette | Discoverable actions | Jump nav, run command | ⭐ **Default power-user surface** |
| **3** | **Central shortcut registry** | App map | List, conflict detect, cheat sheet data | ⭐ **Required if >3 global chords** |
| **4** | **[tinykeys](https://github.com/jamiebuilds/tinykeys)** | Lightweight bindings | Small global map, tiny API | ⭐ **Default lib** for simple apps |
| **5** | **[react-hotkeys-hook](https://github.com/JohannesKlauss/react-hotkeys-hook)** | React hooks | Component-scoped bindings | ⭐ When hooks ergonomics win |
| **6** | **[hotkeys-js](https://github.com/jaywcjlove/hotkeys)** | Mature binder | Filter scopes, many keys | Solid; avoid dual with tinykeys |
| **7** | **Cheat sheet Dialog** | Discoverability | `?` overlay, settings link | ⭐ Required for dense apps |
| **8** | **`<kbd>` design tokens** | Visual language | Hints in menus/palette | ⭐ Style with UDS surfaces |
| **9** | **Mousetrap** (legacy) | Classic binder | Old codebases | Maintain only |
| **10** | **User-custom bindings** | Advanced | Pros rebind conflicts | Opt-in late; not v1 default |

**Honorable:** React Aria useKeyboard, Keyux, keysender (Electron), CodeMirror/Monaco keymaps (editors own their world), Figma-like “hold to see shortcuts”, OS-level accessibility sticky keys (document, don’t reimplement).

---

## Comparison matrix — libraries

| Library | Bundle feel | React DX | Scopes | Conflict tooling | Maintenance narrative | Debt if dual |
|---------|-------------|----------|--------|------------------|----------------------|--------------|
| **tinykeys** | **Tiny** | Manual effect | DIY | DIY registry | Clean modern | High if + hotkeys-js |
| **react-hotkeys-hook** | Small | **Best hooks** | Enable flags | DIY | Active enough | Dual registries |
| **hotkeys-js** | Small | Wrapper needed | **Built-in filter** | DIY | Mature | Dual fire |
| **Mousetrap** | Small | Legacy | DIY | DIY | Older | Don’t add to new apps |
| **Hand-rolled `keydown`** | Zero deps | Full control | DIY | Easy to mess up | You own forever | Only for 1–2 keys |

---

## WCAG 2.1.4 — character key shortcuts (non-negotiable)

Single-key shortcuts (`S`, `/`, `?`, `G` then `I` sequences without modifiers) are dangerous for speech input and some AT.

| Requirement | Product meaning |
|-------------|-----------------|
| **Turn off** | User can disable shortcuts |
| **Remap** | User can change keys |
| **Modifier** | Shortcut only works with Ctrl/Alt/⌘ etc. |

**UDS default for SaaS:** Prefer **modifier chords** (`⌘K`, `Ctrl+/`) and palette. If you ship single keys (Gmail-style), ship **disable in settings** at minimum.

| Pattern | Example | Risk |
|---------|---------|------|
| Modifier chord | `Ctrl+K` open palette | Low |
| Sequence with modifier | `Ctrl+Shift+P` | Low |
| Single key | `N` new issue | **High** without disable |
| Sequence bare keys | `G` then `I` | High without disable/remap |

---

## Conflicts: browser, AT, components

### Reserved / dangerous territory

| Keys | Issue |
|------|-------|
| `Ctrl/Cmd + T/W/N/R/L/P/S` (varies) | Browser tabs, reload, print, save — often should **not** steal; if `⌘S` saves doc, document that browser save is overridden in-app |
| `Ctrl/Cmd + +/-/0` | Zoom — **never** override |
| `F1`–`F12` | Browser/OS; avoid unless app is desktop-wrapped |
| `Tab` / `Shift+Tab` | Focus only — never repurpose |
| `Space` / `Enter` | Activate focused control |
| `Esc` | Dismiss top layer; don’t bind global “home” on Esc |
| `Arrow` keys | Own only inside composite widgets with focus |
| Screen reader keys (e.g. `H`, `B`, `F` in browse mode) | Single letters often eaten by SR — another reason for modifiers |

### Focus & “when typing”

```text
keydown
  → if target is editable (input/textarea/select/contenteditable)
      → only allow explicit editor keymap or Esc
  → else if modal stack has local map
      → local first
  → else global registry
```

### Overlay stacking

| Open layer | Shortcut policy |
|------------|-----------------|
| Dropdown / menu | Arrows/typeahead local; don’t fire global “go to settings” |
| Dialog | Trap focus; Esc closes; optional dialog-local save |
| Command palette | Own typeahead; global chords paused or only Esc/`⌘K` toggle |
| Toast | No focus steal; no shortcuts |

---

## Command palette pairing ⭐

Palette and hotkeys are **one system**, two entry points.

| Concern | Rule |
|---------|------|
| **Registration** | Same action id: `project.create` → palette item + optional chord |
| **Hints** | Show `⌘N` in palette row and menu item |
| **Search** | Name, aliases, keywords (“new”, “create”, “add”) |
| **Permissions** | Hide or disable actions user can’t run (RBAC) |
| **Empty** | “No commands” UDS empty state |
| **Loading** | Async commands: skeleton or spinner in list |
| **Error** | Failed run → Sonner/UDS error with icon+label |

```text
Action registry (SSOT)
  ├── Command palette items
  ├── Menu items (optional chord label)
  ├── Global hotkeys
  └── Cheat sheet sections
```

**Don’t:** Hardcode hotkeys in three components and a separate palette list that drifts.

---

## Cheat sheet UI

| Element | Guidance |
|---------|----------|
| **Trigger** | `?` (if safe) **and** Settings → “Keyboard shortcuts” **and** palette command |
| **Surface** | `@uds/react` **Dialog** (modal), not a random fixed div |
| **Structure** | Grouped: Navigation, Editing, Selection… |
| **Keys** | Platform-aware labels; use `<kbd>` with token styles |
| **Search** | Filter when list is long |
| **Mobile** | Link may open “Keyboard not available” info — don’t show chords on pure touch |
| **A11y** | Focus trap, Esc close, labeled dialog, scrollable body |

**Kbd styling (UDS):** `bg-card` / muted surface, `border`, `radius-sm` (2px), mono or small sans — **not** Inter+purple glossy OS skins as brand.

---

## Suggested default chord set (SaaS tool)

Start **small**. Expand only with registry discipline.

| Action | Chord (display) | Notes |
|--------|-----------------|-------|
| Command palette | `⌘K` / `Ctrl+K` | ⭐ Always if palette exists |
| Shortcut help | `⌘/` or `?` with modifiers/disable policy | Document WCAG path |
| Search (in-app) | `⌘F` only if **in-app** search ≠ browser find — often use palette or `/` with care |
| New primary entity | `⌘N` / `Ctrl+N` | Conflicts browser window — often **palette only** or app-specific |
| Save | `⌘S` / `Ctrl+S` | Editors; `preventDefault` deliberately |
| Close layer | `Esc` | Stack discipline |
| Go to settings | Palette only | Avoid rare chords users forget |

**Linear/GitHub-style density** is earned: sequence keys + help mode — only if product is daily-driver for pros **and** settings can disable.

---

## Deep dives

### 1. Native + `@uds/react` ⭐ foundation

| | |
|--|--|
| **What** | Correct Tab order, menu arrows, dialog Esc/focus, select typeahead |
| **Pros** | Free a11y wins; no custom key code soup |
| **Cons** | Doesn’t give global “create issue” chords |
| **Debt** | **Lowest** |
| **Rule** | Never replace Radix keyboard with `div onKeyDown` faux widgets |

---

### 2. cmdk palette ⭐ discovery default

| | |
|--|--|
| **What** | Fuzzy command list in a dialog |
| **Pros** | Discoverable; reduces need for many chords; keyboard-first |
| **Cons** | Needs good action metadata and empty states |
| **Pair** | Hotkey opens palette; items show their chords |
| **UDS** | Tokens for surface; status icons for destructive commands |

See [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md).

---

### 3. Central registry ⭐ when chords multiply

| | |
|--|--|
| **What** | Typed map: `id`, `label`, `chord`, `run`, `scope`, `when` |
| **Pros** | Cheat sheet generation; conflict detection; RBAC hooks |
| **Cons** | Small framework cost |
| **Debt** | Low if kept simple |
| **Minimum fields** | `id`, `title`, `keys[]`, `handler`, `enableOnInputs?: boolean` |

```ts
// Conceptual shape — not a mandated package
type Shortcut = {
  id: string;
  title: string;
  keys: string; // "Meta+K" / "Control+K"
  group: string;
  run: () => void;
  when?: () => boolean;
  enableOnInputs?: boolean;
};
```

---

### 4. tinykeys ⭐ simple binder

| | |
|--|--|
| **What** | Minimal key sequence listener |
| **Pros** | Tiny, understandable, good for <15 shortcuts |
| **Cons** | You build scope/input guards |
| **Choose when** | Greenfield React/Vite/Next with small map |
| **Avoid** | + hotkeys-js dual listeners |

---

### 5. react-hotkeys-hook ⭐ React ergonomics

| | |
|--|--|
| **What** | `useHotkeys` with enable/disable options |
| **Pros** | Component lifecycle; `enableOnFormTags` controls |
| **Cons** | Easy to scatter bindings without a registry |
| **Rule** | Hooks call into **registry handlers**, don’t duplicate business logic |

---

### 6. hotkeys-js

| | |
|--|--|
| **What** | Mature filter/scope API |
| **Pros** | Scopes for “editor” vs “app”; broad key support |
| **Cons** | Global mutable style; React needs careful cleanup |
| **Choose when** | Scopes are first-class pain point |

---

### 7. Cheat sheet Dialog ⭐ dense apps

| | |
|--|--|
| **What** | Generated from registry |
| **Pros** | Single SSOT; always accurate |
| **Cons** | None if generated; high debt if hand-maintained markdown in-app |
| **UDS** | Dialog + Heading + Text + kbd tokens; no emoji section headers as status |

---

### 8. `<kbd>` visual system

| | |
|--|--|
| **Do** | Semantic HTML `<kbd>`; token colors; sm radius |
| **Don’t** | Screenshots of Mac keys as only help |
| **Platform** | Detect Mac vs others for `⌘` vs `Ctrl` labels (display only) |

---

### 9. Mousetrap (legacy)

| | |
|--|--|
| **Stance** | Maintain if already deep; don’t add to new UDS apps |

---

### 10. User rebinding (late)

| | |
|--|--|
| **What** | Settings UI to change chords; persist per user |
| **Pros** | Resolves conflicts with OS/extensions; power users |
| **Cons** | Conflict UI, migration, support cost |
| **Default** | **Off** for v1 — fixed chords + disable-all toggle satisfies many 2.1.4 cases if single keys exist |

---

## Testing shortcuts

| Layer | How |
|-------|-----|
| Unit | Registry conflict detector (duplicate chords) |
| Component | Testing Library `user.keyboard` on widgets |
| E2E | Playwright keyboard on critical chords only |
| A11y | Manual: SR browse mode + character keys; focus order |
| Cheat sheet | Storybook story for Dialog |

**Flake note:** OS-level shortcuts may steal keys in real browsers — assert what the app can control; document platform limits.

---

## Anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|--------------|--------------|------------|
| 40 undocumented chords | Elite-only product | Palette + cheat sheet + fewer keys |
| Single-letter keys, no disable | WCAG 2.1.4 fail | Modifiers or settings disable |
| Steal browser zoom | Accessibility disaster | Never |
| Hotkeys fire in text fields | Corrupted input | Guard editables |
| Second hotkey library | Double handlers | One binder + registry |
| Custom modal without focus trap | Keyboard users stuck | `@uds/react` Dialog |
| Tooltip-only discovery | Mobile & SR miss | Palette + help dialog |
| Different chords per OS without labels | User confusion | Platform-aware display |
| `keydown` preventDefault everywhere | Breaks a11y/OS | Prevent only for claimed chords |
| Tour that teaches 20 shortcuts day one | Cognitive load | Progressive: palette first |

---

## Decision tree

```text
Need more than Tab/Enter/Esc?
  → Ensure @uds/react widgets are correct first

Power-user jump/run commands?
  → cmdk palette + ⌘K/Ctrl+K
  → Register all actions in one place

More than ~3 global chords?
  → Add tinykeys or react-hotkeys-hook
  → Central registry feeds cheat sheet

Gmail-style single keys?
  → Only for dense daily-driver tools
  → Must offer disable (and prefer remap later)
  → Document 2.1.4

Editor product?
  → Editor owns keymap (TipTap/Monaco/CodeMirror)
  → App globals yield when editor focused

Marketing / simple CRUD?
  → No custom hotkey library
```

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | APG via @uds/react; cmdk palette as primary power UX; tinykeys + registry for a small global set; cheat sheet Dialog; no single-letter keys without disable |
| **Domain** | UX / a11y |
| **Why** | Discoverable, WCAG-safer, one SSOT for actions, minimal binder debt |
| **Rejected** | Dual hotkey libs; 40 hidden chords; overriding zoom; Mousetrap greenfield |
| **Debt risk** | Low if registry owns palette+chords+sheet |
| **Source** | docs/research/top-keyboard-shortcuts-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Palette + few chords | Shortcuts as only way to act |
| Modifier-based keys | Bare letters without disable |
| Ignore hotkeys in inputs | Save-on-`S` while typing notes |
| Platform-aware labels | Always show `Cmd` on Windows |
| One registry | Copy-paste handlers |
| UDS Dialog cheat sheet | `window.alert` list of keys |
| Test with keyboard E2E smoke | Assume mouse QA covers it |
| Esc closes top UI | Esc jumps to home globally |

---

## Snapshot defaults

| Context | Default |
|---------|---------|
| Simple SaaS | **No** custom hotkeys; solid focus UI |
| Tooling SaaS | **cmdk** + `Ctrl/⌘K` |
| Dense app | Registry + **tinykeys** or **react-hotkeys-hook** + cheat sheet |
| Widgets | **`@uds/react` / APG only** |
| WCAG character keys | Prefer modifiers; else **disable in settings** |

---

*Last research pass: 2026-07-17*
