# UDS visual design system (SSOT)

Visual source of truth for radius, motion, surfaces, status, type, and brand vs status. Runtime literals live in `@uds/tokens` → re-exported by `@uds/css`. When this doc and CSS disagree on a **shipped value**, update CSS to match this doc after review — or revise this doc via ADR if the product decision changed.

See also: [`frontend-decisions.md`](./frontend-decisions.md), [`how-it-works.md`](./how-it-works.md), [`personas.md`](./personas.md), [`principles.md`](./principles.md), [`token-rules.md`](./token-rules.md), [`component-rules.md`](./component-rules.md), [`wcag-checklist.md`](./wcag-checklist.md), [`nielsen-heuristics.md`](./nielsen-heuristics.md), [`agents/CONFLICT-ORDER.md`](../../agents/CONFLICT-ORDER.md), research [`docs/research/`](../research/README.md).

---

## 1. Personality (default)

**Authority-modern:** precise chrome, borders over heavy shadows, tight radius (2 / 6 / 8), calm status vocabulary, no purple marketing gradients on product chrome.

Alternate persona **soft-saas** (larger radius, softer elevation) is import-based only — see [`personas.md`](./personas.md).

---

## 2. Color layers

| Layer | Purpose | Who edits |
|-------|---------|-----------|
| **Primitive** | Scales (`--gray-*`, `--blue-*`, …) | System owners |
| **Semantic** | Purpose (`--background`, `--primary`, `--status-danger`, …) | System + theme authors |
| **Brand surface** | `--brand-100/500/700/800/1000` + `--brand-h` | Theme packs only |

**Product UI uses semantic tokens only.** Do not hardcode hex/OKLCH or raw `--gray-700` in feature components.

### Surfaces

| Token | Role |
|-------|------|
| `--background` | Page canvas (light gray wash / dark editor canvas) |
| `--card` | Elevated solid — **also form control fills** |
| `--fill-muted` | Hover / chip idle wash — **not** field fill |
| `--overlay-surface` | Menus, dialogs |
| `--header` / `--sidebar*` | App chrome |

**Form rule:** controls use `background: var(--card)` + `border: var(--border)` on the canvas — never transparent wash into the page.

### Brand vs status

| Surface | Themable? | Notes |
|---------|-----------|--------|
| `--brand-*`, `--brand-h` | **Yes** via `[data-brand]` packs | Default `--brand-h: 264` (blue family) |
| `--primary` / hover / ring / highlight | Derived from brand | Packs should not re-set unless documented |
| `--status-*` | **No** | Fixed safety vocabulary |

Brand packs **must** set all of: `--brand-100`, `--brand-500`, `--brand-700`, `--brand-800`, `--brand-1000`, `--brand-h`.

---

## 3. Status vocabulary

**Canonical:** `danger` | `warning` | `success` | `neutral` | `info`.

**Legacy aliases (CSS only):** `blocking` → danger, `clear` → success, `pending` → info.

**UI rule:** always **icon + label + color**. Never color alone. Never emoji as status.

Badge fills use `color-mix` of status/primary into `--card` (`--badge-danger-bg`, etc.).

---

## 4. Radius

Authority-modern defaults (KD-30):

| Token | Value | Use |
|-------|-------|-----|
| `--uds-radius-sm` → `--radius-sm` | **2px** (`0.125rem`) | Controls, everyday |
| `--uds-radius-item` → `--radius-item` | **2px** | Nested rows in menus |
| `--uds-radius-md` → `--radius-md` | **6px** (`0.375rem`) | Cards, menus, modals |
| `--uds-radius-lg` → `--radius-lg` | **8px** (`0.5rem`) | Large surfaces |
| `--uds-radius-full` → `--radius-full` | 9999px | Pills, avatars only |

**Concentric nesting:** `inner ≈ outer − gap`. Example: shell `6px` + `p-1` (4px) → rows `2px`.

**Banned:** `rounded-2xl`, ad-hoc `rounded-[13px]`, soft SaaS 6/12/16 as the **default** (persona only).

Tailwind bridge maps `--radius-sm` theme keys to `var(--uds-radius-sm)` — never self-assign `var(--radius-sm)`.

---

## 5. Motion

| Tier | Duration | Use |
|------|----------|-----|
| Instant | **0ms** | Safety, validation, blocking verdicts |
| Fast | **100ms** | Micro chrome |
| State | **150ms** | Hover, focus, chevron |
| Popover | **200ms** | Dropdown, tooltip, select |
| Overlay | **300ms** | Sheet, modal, drawer |

Tokens: `--duration-instant|fast|state|popover|overlay`, `--ease-standard`, `--ease-emphasis`.

**Mandatory:** honor `prefers-reduced-motion` (foundation + motion layer collapse transitions).

---

## 6. Typography

| Token | 0.1 value |
|-------|-----------|
| `--font-sans` | `"Segoe UI", "Helvetica Neue", "Noto Sans", Arial, sans-serif` |
| `--font-mono` | `ui-monospace, "Cascadia Code", "SF Mono", Menlo, Consolas, monospace` |

No `@font-face` in 0.1. Consumers override tokens to load brand fonts (e.g. `next/font`).

**Type roles (CSS kit):** `.uds-type-display`, `.uds-type-title`, `.uds-type-heading`, `.uds-type-body`, `.uds-type-body-sm`, `.uds-type-caption`, `.uds-type-label`, `.uds-type-mono`.

**Anti-slop:** do not ship Inter-only as the product identity face.

---

## 7. Elevation & focus

| Token | Role |
|-------|------|
| `--shadow-raised` | Subtle lift for interactive cards |
| `--shadow-tooltip` / `--shadow-menu` / `--shadow-modal` | Floating layers |
| `--focus-ring` | Two-layer focus (`background` + accent) |

Prefer **1px borders** for panels; shadows only on floating layers.

---

## 8. Spacing & controls

- **4px grid** via foundation `--space-*`.
- Control heights: `--control-sm` 32px · `--control-md` 40px · `--control-lg` 48px.
- Page padding: clamp-based `--page-pad-x` / `--page-pad-y`.

---

## 9. CSS component kit (v1)

BEM: `.uds-{block}`, `.uds-{block}--{modifier}`.

| Class | Variants |
|-------|----------|
| `.uds-btn` | `--primary`, `--secondary`/`--outline`, `--ghost`, `--destructive`; sizes `--sm`/`--md`/`--lg` |
| `.uds-input` / `.uds-textarea` | invalid via `aria-invalid`; fill = card |
| `.uds-card` | optional `--interactive` |
| `.uds-badge` | status + primary |
| `.uds-alert` | status set; `role=alert` for errors |

Not in v1 CSS kit: Dialog, Sheet, Select (need JS — use React facade or native `<dialog>` recipes).

---

## 10. Dark mode

Toggle with class `.dark` on a root ancestor (typically `<html>`). High contrast: `[data-contrast="high"]`.

Brand packs remain valid under dark; they re-point `--brand-*` at scale steps that already flip under `.dark`.
