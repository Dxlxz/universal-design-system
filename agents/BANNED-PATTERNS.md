# UDS banned patterns (anti-slop + architecture + full-stack)

Agents and humans must not introduce these. PR reviewers reject them.

**Motto:** *Simple. Optimal. No hidden debt.*

| Doc | Role |
|-----|------|
| Gallery (Bad vs Good) | [`docs/design/anti-slop-gallery.md`](../docs/design/anti-slop-gallery.md) |
| Hard rules | [`agents/RULES.md`](./RULES.md) |
| Decision protocol | [`agents/decisions/00-decision-protocol.md`](./decisions/00-decision-protocol.md) |
| Backend reject list | [`docs/backend/decisions/CHEATSHEET.md`](../docs/backend/decisions/CHEATSHEET.md) |
| Research (AI slop) | [`docs/research/ai-slop-anti-patterns-2026.md`](../docs/research/ai-slop-anti-patterns-2026.md) |
| Research (full-stack) | [`docs/research/full-stack-design-system-2026.md`](../docs/research/full-stack-design-system-2026.md) |
| Research index | [`docs/research/README.md`](../docs/research/README.md) |

---

## Visual / AI slop (2026 tells)

| Banned | Use instead |
|--------|-------------|
| Inter or Roboto as the **only** brand face | `--font-sans` token (interim multi-face stack; brand fonts later) |
| Generic, unbranded **chrome** gradients (for example default violet/pink CTA or nav gradients) | Semantic `--primary` / brand scale; intentional brand or persona art must be documented and meet contrast requirements |
| **Default-kit palette as identity** (`bg-indigo-600`, `text-indigo-500`, etc. without a brand decision) | Product brand via `--primary` / `--brand-*`; never let starter utilities define identity |
| Decorative glow orbs / mesh blobs behind every hero or card (“AI premium” atmosphere) | Intentional product hierarchy and named token surfaces; isolate justified brand art to its route |
| **Hero + 3 feature cards** as the whole marketing/product page (generic lucide trio) | Real product hierarchy, concrete copy, one clear primary action |
| **Badge spam** — status/“New”/“Pro” chips on every row, card, and heading | Sparse badges: status only where decision-critical; one marketing badge max in a cluster |
| **Cardocalypse** — every section a nested card; card-in-card-in-card | Canvas + sparse elevated panels; nest only when hierarchy needs a second surface |
| Vague SaaS copy (“Unlock potential”, “Seamless experience”, “Powerful insights”) | Specific outcomes, numbers, and next actions ([`agents/decisions/content.md`](./decisions/content.md)) |
| `rounded-2xl` / `rounded-[13px]` / ad-hoc radii in feature code | Semantic `--radius-*` tokens from the base configuration or selected persona + deliberate nesting |
| Heavy `shadow-lg` / `shadow-xl` on every card | Named elevation tokens appropriate to the selected base/persona |
| Glassmorphism nav (`backdrop-blur-md` sticky as default chrome) | A documented, accessible surface treatment; do not make translucent chrome an unreviewed default |
| Emoji as status (🔴 🟢 ✅) | StatusBadge / icon + label + color |
| Color-only status | Icon + label + semantic status token |
| `animate-pulse` on whole pricing/feature cards as decoration | Skeleton only for loading content |
| Decorative infinite motion on static marketing blocks | Still design; motion only for feedback / real loading |

---

## Architecture / dual systems

| Banned | Use instead |
|--------|-------------|
| Raw `@radix-ui/*` in feature screens **replacing a UDS component**, or styled by vendor defaults rather than UDS tokens | `@uds/react` (or app `components/ui` facade) |
| MUI / Ant Design / Chakra / HeroUI as primary kit | UDS facade |
| **Second UI kit** beside UDS for the same primitives (dual kit) | One facade |
| Hardcoded `#hex` / `oklch(...)` in product components | Semantic CSS variables / Tailwind theme tokens |
| Restyling `--status-*` for brand fashion | Theme packs only touch `--brand-*` / `--brand-h` |
| Second token system or forked ramps in the app | `@uds/tokens` / `@uds/css` only |
| CSS-in-JS as the design-system primary | `@uds/css` variables (+ Tailwind for React adapter) |
| Using `@uds/react` **without** Tailwind v4 | `@uds/css` + `.uds-*` only |
| Inventing map/aviation/domain chrome in core packages | Product app or `extensions/` |
| API returning HTML/CSS/component maps as chrome | Stable JSON; UI owns presentation via UDS |

---

## UX completeness (missing states = reject)

Every list / table / async surface must include:

| State | Required |
|-------|----------|
| **Empty** | What happened + one next action |
| **Loading** | Skeleton preferred over spinner-only |
| **Error** | What failed + remediation (not “Something went wrong” alone) |

Never ship **happy path only**. Partial failure (some rows ok) still needs an error/empty treatment for the failed slice.

---

## Motion

| Banned | Use instead |
|--------|-------------|
| Animating safety / validation / blocking verdicts | Instant (**0ms**) |
| Scroll-jacking, staggered fade on every table row | Tiered motion only |
| Ignoring `prefers-reduced-motion` | `MotionConfig reducedMotion="user"` / CSS media |
| Chrome transitions >150ms; popover >200ms; overlay >300ms | Stick to motion tiers: 0 / ≤150 / 200 / 300 |

---

## Copy

| Banned | Use instead |
|--------|-------------|
| “Something went wrong” with no detail | What failed + why + one next action |
| Vague SaaS filler (“Revolutionize your workflow”) | Concrete benefit or task language |
| Buttons that say only “OK” / “Submit” without context | Outcome verbs: “Save changes”, “Delete project”, “Send invite” |
| Error copy that blames the user without a path forward | Blame-free + remediation link/action |
| Placeholder lorem as shippable product copy | Real strings or documented draft with owner |

---

## Full-stack / API slop

Backend and full-stack agents must not invent dual platforms or leak design into the wire. Align with [`docs/backend/decisions/CHEATSHEET.md`](../docs/backend/decisions/CHEATSHEET.md) and research [`full-stack-design-system-2026.md`](../docs/research/full-stack-design-system-2026.md).

| Banned | Use instead |
|--------|-------------|
| **JSON not UI** inverted — API returns HTML snippets, CSS class maps, or component trees as chrome | Stable JSON DTOs; client renders with UDS |
| **Unstable errors** — free-text only, changing shapes, stack traces / ORM errors to clients | Stable `{ error: { code, message, details?, requestId } }` + honest HTTP status |
| **UI-only authz** — hide button = security | Server enforces authz; UI hide/disable is UX only |
| Trusting `orgId` / role from body without membership check | Server session + membership; never client-claimed tenancy |
| **Dual ORM** (Drizzle + Prisma) for the same product DB | **One** ORM |
| **Dual job systems** for the same work (BullMQ + Inngest + ad-hoc) | **One** job platform per workload class |
| **Secrets client-side** — API keys, DB URLs, private tokens in browser bundle / `NEXT_PUBLIC_*` for secrets | Server-only env; public keys only when truly public |
| Unbounded list queries / no pagination | Cursor pagination default; hard limits |
| Webhooks without signature verify | HMAC (or provider) verify + idempotent handlers |
| Fire-and-forget money/email only in the request thread | Queue / durable job with retries |
| Microservices “for scale” with one team and no measured need | Modular monolith first |
| Apollo + tRPC dual clients without an explicit plan | One internal API style |

---

## Agent slop

| Banned | Use instead |
|--------|-------------|
| **Option spam** — five equal-weight libraries with no pick | Open the decision table → pick ⭐ Default → emit **Decision** block |
| **No Decision block** when choosing among valid options | Protocol format in [`00-decision-protocol.md`](./decisions/00-decision-protocol.md) |
| **Invent components** not in inventory / facade | Use `@uds/react` / `.uds-*`; extend inventory via PR, don’t freestyle kits |
| **Ignore cheatsheet** / invent stack against tables | [`agents/decisions/CHEATSHEET.md`](./decisions/CHEATSHEET.md) + backend cheatsheet |
| Dump long “it depends” essays instead of a pick | Decide; note assumption; ask only when protocol says so |
| Undeclared persona styling or generic template chrome “because AI likes it” | Neutral base or a documented product persona, implemented through UDS tokens |
| Scaffold second design system in a consumer app | Pull UDS; one facade |
| Mark done without empty/loading/error or a11y smoke | Screen build order in [`AGENTS.md`](../AGENTS.md) |
| **Local generic Button / Empty / Modal** when facade has it | `@uds/react` / `.uds-*` — reuse, don’t rebuild |
| **Copy-paste kit folders** across apps as “reuse” | `workspace:*` or npm `@uds/*` |
| **Platform abstraction for one consumer** | Ship local domain; promote at 2+ uses |
| **snake_case + camelCase dual JSON** for same API | One wire dialect; map DB at boundary |
| **Public token/class/prop rename** without Changeset | Semver honesty — deprecate + changelog |
| **Second status synonym** (`error` vs `danger`, tomato, etc.) | Fixed vocab only |
| **God `utils.ts` / random file names** with spaces or version folders | Feature modules + kebab paths |
| **Docs only in Notion / chat** while git drifts | Git is SSOT for agents |

---

## Quick reject matrix

| Smell | Category |
|-------|----------|
| Indigo / purple chrome, glow orbs, hero+3 cards | Visual / AI slop |
| Badge spam, cardocalypse, vague copy | Visual / Copy |
| Dual kit, dual tokens, uncustomised raw Radix in features | Architecture |
| Happy-path-only async UI | UX |
| Animated blocking / ignore reduced motion | Motion |
| “Something went wrong” alone | Copy / UX |
| HTML-in-JSON, dual ORM/jobs, client secrets | Full-stack |
| Option laundry list, no Decision block | Agent |
| Dual naming dialects / silent public rename | Naming · versioning |
| Undocumented second standard for same job | Standardization |

---

## Related

- Gallery: [`docs/design/anti-slop-gallery.md`](../docs/design/anti-slop-gallery.md)  
- UI PR checklist: [`agents/PR-CHECKLIST-UI.md`](./PR-CHECKLIST-UI.md)  
- Conflict order: [`agents/CONFLICT-ORDER.md`](./CONFLICT-ORDER.md)  
- Component inventory: [`agents/COMPONENT-INVENTORY.md`](./COMPONENT-INVENTORY.md)  
- Stack playbook: [`docs/research/agent-stack-pick-playbook.md`](../docs/research/agent-stack-pick-playbook.md)  
- Naming · version · docs: [`docs/guides/naming-standardization-versioning-playbook.md`](../docs/guides/naming-standardization-versioning-playbook.md) · research [`docs/research/top-naming-standardization-versioning-docs-2026.md`](../docs/research/top-naming-standardization-versioning-docs-2026.md)  
- Consistency (pressed): [`docs/design/consistency.md`](../docs/design/consistency.md)  
- Reusability (pressed): [`docs/design/reusability.md`](../docs/design/reusability.md)  
- Laws card: [`LAWS-CHEATCARD.md`](./LAWS-CHEATCARD.md) · research: [`docs/research/top-frontend-laws-rules-books-2026.md`](../docs/research/top-frontend-laws-rules-books-2026.md)  



