# UI — decision maker

**Domain:** Visual interface — color, type, space, chrome, components.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**SSOT values:** `docs/design/design-system.md` + `@uds/tokens`.

---

## Color system

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Semantic tokens (UDS)** ⭐ | Themeable; one rename updates app | Learning names | Professional | Low | Always |
| Raw hex in components | Fast paste | Drift; dark mode breaks | Amateur | High | Never |
| Full Material dynamic color | Personalization | Heavy; brand drift | Android-native | High | Android-first only |
| Dual token systems | — | Sync hell | Confused | High | Never |

**Rule:** Product UI uses `--primary`, `--card`, `--status-*` only — not `--blue-700` in features.

---

## Status presentation

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Icon + label + color** ⭐ | A11y; clear | Slightly more space | Trustworthy | Low | Always for status |
| Color only | Compact | Fails a11y / CVD | Lazy | High | Never |
| Emoji status | Fast to type | Unprofessional; i18n | Toy | High | Never in product |

Canonical names: `danger | warning | success | neutral | info` (aliases OK).

---

## Radius

| Option | Values | Feel | Debt | Choose when |
|--------|--------|------|------|-------------|
| **Neutral foundation** ⭐ | Current base 2 / 6 / 8 via semantic tokens | Personality-neutral starter | Low | Identity is unspecified or product is scaffolding |
| Authority-modern | 2 / 6 / 8 | Precise | Low when explicitly selected | Operational/data-dense brief |
| Soft SaaS | 6 / 12 / 16 | Friendly | Low if persona file | Soft persona explicitly selected |
| Pill everything | full | Consumer chips | Med | Avatars/pills only |
| Ad-hoc `rounded-[13px]` | random | Inconsistent | High | Never |

**Concentric:** `inner ≈ outer − gap`.

---

## Typography

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Role components** (`Heading`/`Text` / `.uds-type-*`) ⭐ | One place to retune | Slight API | Editorial control | Low | App UI |
| Utility soup (`text-2xl font-semibold`) | Flexible | Drift | Messy | Med | One-off marketing only |
| **Geist / IBM Plex** (shipped webfont) | Product-native / enterprise | Bundle | Precise / trustworthy | Low | Post–0.1 brand lock |
| Inter-only as brand | Common | Slop fingerprint | Generic AI | Med | Avoid as sole identity |
| System interim stack ⭐ (0.1) | No font license debt | Less brand | Neutral | Low | Default until brand fonts ship |

**Research:** [`docs/research/top-fonts-2026.md`](../../docs/research/top-fonts-2026.md)

---

## Surfaces (form fields & cards)

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Canvas + elevated card fill** ⭐ | Fields read solid | Need two tokens | Crisp | Low | Always (UDS) |
| Field = canvas fill | Fewer tokens | “Invisible” inputs | Washed | High | Never |
| Pure white everything | Simple light | Dark mode hard | Flat paper | Med | Marketing only |

---

## Component source

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **`@uds/react` facade** ⭐ | Owned; a11y; swap kit | Need UDS | Coherent | Low | React + TW apps |
| **`.uds-*` CSS kit** ⭐ | Stack-agnostic | Fewer complex widgets | Honest HTML | Low | Vue/Svelte/HTML |
| MUI / Ant / Chakra as kit | Huge catalog | Theme war; bundle | Foreign brand | High | Never with UDS |
| Raw Radix in screens | Flexible | No visual system | Unstyled chaos | High | Only where UDS has no component and composition cannot reach it — and only styled by UDS tokens/classes; never to replace a UDS component |
| Copy random registry blocks | Speed | Unversioned debt | Slop collage | High | Avoid |

---

## Icons

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **`icon?: ReactNode` slots** ⭐ | No forced icon lib | Caller supplies | Flexible | Low | 0.1 UDS core |
| **Lucide** (product default) ⭐ | Consistent, shadcn-native, tree-shake | Fewer weights than Phosphor | Clean line | Low | React + TW apps |
| **Phosphor** | 6 weights, huge set | Need weight rules | Flexible | Low | Selected=fill patterns |
| **Heroicons / Tabler** | TW / admin coverage | Smaller or different optical style | Tool-like | Low | Tailwind / dashboards |
| React Icons multi-pack | Many sets | **Style chaos** | Incoherent | High | Avoid without allowlist |
| Emoji as icons | Zero deps | Tone/a11y | Casual | High | Never for status |

**Research:** [`docs/research/top-icon-libraries-2026.md`](../../docs/research/top-icon-libraries-2026.md)

---

## Layout chrome

| Option | Pros | Cons | Feel | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Solid header + border-b** ⭐ | Clear; perf | Less trendy | Tool-like | Low | App shells |
| Glass sticky blur | Modern look | Contrast/perf | Fashion | High | Avoid default |
| Map-full-bleed + floating tools | Domain fit | Complex | Instrument | Med | Map products only |

**Implementation:** For the canonical responsive header/sidebar composition, use [`responsive-product-shell.md`](../../docs/guides/responsive-product-shell.md). It applies this solid-header default without creating an `AppShell` component or a second UI kit.

---

## UI decision tree

```text
Need a control?
  → React+TW? @uds/react
  → else .uds-* or tokens

Need status?
  → Badge/Alert with icon+label+status token

Need radius?
  → 2/6/8 unless Soft SaaS persona imported

Need color?
  → semantic token only
```
