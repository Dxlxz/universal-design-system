# UDS tips & tricks

Scannable power-user list for humans and agents shipping with the **Full-Stack Universal Design System**.

**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

### Full-stack + anti-slop (start here)

| Pointer | Why |
|---------|-----|
| **Full-stack UDS** | Packages = FE runtime; product work also uses **[`../backend/README.md`](../backend/README.md)** (backend layer) + **[`../team/README.md`](../team/README.md)** — no `@uds/server` |
| **FE + backend decisions** | [`../../agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md) **and** [`../backend/decisions/CHEATSHEET.md`](../backend/decisions/CHEATSHEET.md) |
| **Reject AI slop** | [`../design/anti-slop-gallery.md`](../design/anti-slop-gallery.md) · [`../research/ai-slop-anti-patterns-2026.md`](../research/ai-slop-anti-patterns-2026.md) · [`../../agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) — purple chrome, dual kits, missing empty/error/loading, “Something went wrong” without next action |
| **Full-stack definition** | [`../research/full-stack-design-system-2026.md`](../research/full-stack-design-system-2026.md) |
| **JSON not UI** | API envelopes stay data; UDS owns presentation states |

| Need more depth | Open |
|-----------------|------|
| How-to recipes | [`README.md`](./README.md) (guides index) |
| What/why picks | [`../research/README.md`](../research/README.md) |
| One-screen defaults | [`../../agents/decisions/CHEATSHEET.md`](../../agents/decisions/CHEATSHEET.md) |
| Hard bans | [`../../agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md) |
| Install broke | [`troubleshooting.md`](./troubleshooting.md) |
| Backend layer (API/data/jobs) | [`../backend/README.md`](../backend/README.md) · [`../backend/tips-and-tricks.md`](../backend/tips-and-tricks.md) |
| Agent pick flow | [`../research/agent-stack-pick-playbook.md`](../research/agent-stack-pick-playbook.md) |
| Naming · files · normalize · SemVer · docs | [`naming-standardization-versioning-playbook.md`](./naming-standardization-versioning-playbook.md) · research [`../research/top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md) · [`../governance/versioning.md`](../governance/versioning.md) |
| Consistency · phases · modules | [`consistency-phases-modules-playbook.md`](./consistency-phases-modules-playbook.md) |
| Docs style (AI + human) | [`../research/top-documentation-styles-2026.md`](../research/top-documentation-styles-2026.md) |
| Laws card (Fitts/Hick/Jakob/Nielsen/WCAG) | [`../../agents/LAWS-CHEATCARD.md`](../../agents/LAWS-CHEATCARD.md) · research [`../research/top-frontend-laws-rules-books-2026.md`](../research/top-frontend-laws-rules-books-2026.md) |
| Golden path | [`golden-path-fullstack.md`](./golden-path-fullstack.md) |
| Glossary / FAQ | [`../glossary.md`](../glossary.md) · [`../faq.md`](../faq.md) |
| Full-stack PR | [`../../agents/PR-CHECKLIST-FULLSTACK.md`](../../agents/PR-CHECKLIST-FULLSTACK.md) |
| Error codes | [`../backend/guides/error-code-registry.md`](../backend/guides/error-code-registry.md) |

---

## Agent workflow

| Tip | Why |
|-----|-----|
| **Cheatsheet → one `top-*` → Decision block → guide** | Stops option-spam; decisions stay accountable |
| **Research = what/why · Guides = how** | Don’t re-research while wiring CSS |
| **Playgrounds prove truth** | `dev:vite` / `dev:next` / `dev:storybook` beat guessing peers |
| **`pnpm run verify` before “done”** | Tokens + lint + types + tests + build |
| **Emit a Decision block** when stack/UI choice appears | Protocol: `agents/decisions/00-decision-protocol.md` |
| **Ask the user only when the protocol says so** | Defaults exist for almost everything |
| **Name by layer dialect** | camel TS · Pascal components · kebab CSS · snake DB · camel JSON |
| **Normalize at the boundary** | Zod/map once — don’t reshape in five layers |
| **Public rename = version event** | Changeset + deprecation; see governance versioning |

### Decision block (paste)

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | |
| **Domain** | UI \| UX \| HCI \| A11y \| DX \| Stack \| Taste \| Content |
| **Why** | |
| **Rejected** | — |
| **Debt risk** | Low \| Med \| High |
| **Source table** | `agents/decisions/….md` § |
```

---

## Install & CSS (most common pain)

| Tip | Why |
|-----|-----|
| **Import order fixed** | Wrong order → missing tokens / wrong utilities |
| **`@uds/react` requires Tailwind v4 only** | TW3 peer fail is intentional — see peers doc |
| **One React copy** | Dual React = broken hooks; check `pnpm why react` |
| **Content globs / `@source` must include `@uds/react`** | Empty styles = purged utilities |
| **Prefer monorepo `workspace:*` until publish CI** | [`consume-npm.md`](./consume-npm.md) is secondary today |
| **Node ≥20, pnpm 9** | Match root `engines` / `packageManager` |
| **`@uds/css` re-exports tokens** | Usually no direct `@uds/tokens` install in apps |

### Canonical CSS order (React + TW4)

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
/* optional: brand pack, soft-saas — see theming-brands.md */
```

Full SSOT: [`../design/frontend-decisions.md`](../design/frontend-decisions.md) · wire-up: [`vite-react-uds.md`](./vite-react-uds.md) · [`nextjs-uds.md`](./nextjs-uds.md).

### Quick peer matrix

| Package | Needs |
|---------|--------|
| `@uds/react` | `react>=18`, `react-dom>=18`, `tailwindcss@^4` |
| `@uds/tailwind` | `tailwindcss@^4` |
| `@uds/css` | Works alone for non-React / no-TW |

Detail: [`../research/uds-peer-compatibility-2026.md`](../research/uds-peer-compatibility-2026.md).

---

## Look & feel (anti-slop)

| Tip | Why |
|-----|-----|
| **Radius only 2 / 6 / 8** | No `rounded-2xl` / magic px |
| **Borders > big shadows** on cards | Authority-modern, not glass SaaS slop |
| **Status = icon + label + color** | Never emoji-only or color-only |
| **Brand themable; status fixed** | Don’t recolor `--status-*` for fashion |
| **Semantic tokens only in UI** | No raw hex / `oklch(...)` in components |
| **One primary button per view** | Hierarchy stays readable |
| **System / Geist / Plex — not Inter-only brand** | Avoid AI default face |
| **No purple/pink chrome gradients** | Flat `--primary` / brand scale |
| **Solid header chrome** | Avoid glassmorphism nav as default |

Visual gallery: [`../design/anti-slop-gallery.md`](../design/anti-slop-gallery.md).

---

## UX completeness

| Tip | Why |
|-----|-----|
| **Every async surface: skeleton + empty + error** | Happy-path-only = reject |
| **Error copy: what + why + next action** | “Something went wrong” is banned |
| **Skeleton for content chrome; spinner for short actions** | Matches empty/loading research |
| **Validation / blocking UI = 0ms motion** | Safety must feel instant |
| **Respect `prefers-reduced-motion`** | Motion tiers only |
| **Empty state = one clear CTA** | Don’t dump five competing actions |
| **Filtered-empty ≠ zero-data empty** | Different copy and reset affordance |

Recipes: [`async-states-empty-error.md`](./async-states-empty-error.md) · research: [`../research/top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md).

---

## React facade

| Tip | Why |
|-----|-----|
| **Import `@uds/react`, never raw Radix in features** | Facade owns primitives |
| **No second kit (MUI / Ant / Chakra / HeroUI)** | Dual design systems = debt |
| **Forms: RHF + Zod + `isInvalid` / `aria-describedby`** | [`forms-rhf-zod.md`](./forms-rhf-zod.md) |
| **Server state = TanStack Query; chrome = Zustand if needed** | Don’t Redux the server cache |
| **`ThemeProvider` + `.dark` on `<html>`** | Matches `apps/playground-next` |
| **Icons as slots (`icon?: ReactNode`)** | Product owns Lucide (one set) |
| **Local `components/ui/*` re-exports OK** | Still wrap `@uds/react`, not Radix |

Author a component: [`add-react-component.md`](./add-react-component.md).

---

## Theming

| Tip | Why |
|-----|-----|
| **Class strategy: `.dark` on `<html>`** | SSR-friendly with next-themes *as applicator only* |
| **Brand packs = import + optional `data-brand`** | Don’t hardcode brand hex in components |
| **Persona is a documented import/selection** | Neutral foundation is the default when identity is unspecified; base values are currently 2/6/8 |
| **Status colors stay fixed across brands** | Trust / a11y |

Full: [`theming-brands.md`](./theming-brands.md).

---

## Product / stack defaults

| Tip | Why |
|-----|-----|
| **Vite for tools/dashboards; Next when SEO/RSC** | Meta-framework default |
| **tRPC + Zod internal; REST (+ OpenAPI) public** | Typed monorepo path |
| **Postgres + one ORM (Drizzle *or* Prisma)** | Dual ORM = debt |
| **SSE first; websockets when multi-user needs it** | Simpler realtime |
| **Stripe / Resend / Sentry defaults** | Don’t invent vendors |
| **PWA / MFE / 3D / Apollo / LangChain** | Opt-in only — reject by default |
| **RBAC: server enforces; UI only reflects** | Hide ≠ secure |
| **One toast system (e.g. Sonner)** | Dual toast libs = chaos |

Recipes: [`auth-ui-uds.md`](./auth-ui-uds.md) · [`trpc-query-uds.md`](./trpc-query-uds.md) · [`billing-stripe-shell.md`](./billing-stripe-shell.md).

---

## Tables, forms, overlays

| Tip | Why |
|-----|-----|
| **TanStack Table + UDS chrome** | Headless logic, design-system look |
| **Virtualize long lists** | Don’t paint 10k DOM rows |
| **Dialog / Popover / Select from `@uds/react`** | Focus trap + a11y baked in |
| **CmdK for ⌘K; don’t invent a second modal stack** | [`../research/top-command-palette-overlays-2026.md`](../research/top-command-palette-overlays-2026.md) |
| **Label every field; never placeholder-as-label** | A11y fail |

Guides: [`data-tables.md`](./data-tables.md) · [`forms-rhf-zod.md`](./forms-rhf-zod.md) · [`a11y-verify.md`](./a11y-verify.md).

---

## Authoring `@uds/*` (monorepo)

| Tip | Why |
|-----|-----|
| **Compose before new components** | Inventory + governance first |
| **CVA + tokens; no hardcoded look** | [`add-react-component.md`](./add-react-component.md) |
| **Changesets on package surface changes** | Semver SSOT |
| **Token change rolls: tokens → css → TW → react → apps** | [`../design/token-change-impact.md`](../design/token-change-impact.md) |
| **Story + empty/error states with the component** | DS quality bar |
| **Update `agents/COMPONENT-INVENTORY.md`** | Agents need a living map |
| **Facade owns Radix versions** | Apps don’t pin `@radix-ui/*` |

Release: [`release-publish.md`](./release-publish.md).

---

## A11y (fast checks)

| Tip | Why |
|-----|-----|
| **Keyboard entire critical path** | Mouse-only = reject |
| **Visible focus ring (tokenized)** | Don’t `outline-none` without replacement |
| **Contrast on text + UI chrome** | WCAG 2.2 AA |
| **axe in Storybook / Playwright** | Catches the easy 40% |
| **Don’t trap focus in non-modals** | Dialogs yes; panels careful |
| **Tours last resort** | Empty-first onboarding is better |

Walkthrough: [`a11y-verify.md`](./a11y-verify.md) · checklist: [`../design/wcag-checklist.md`](../design/wcag-checklist.md).

---

## Debug order (UI “looks wrong”)

Work top → bottom; stop at first fix:

1. **CSS import order** (`tailwindcss` → `@uds/css` → `@uds/tailwind`)  
2. **TW content / `@source` includes facade + app**  
3. **Single React version** (`pnpm why react`)  
4. **Tailwind major is 4**  
5. **Theme class** (`.dark` / brand pack imported)  
6. **Semantic token name typo**  
7. **Open matching playground and diff**  

Full map: [`troubleshooting.md`](./troubleshooting.md).

### Power commands

```bash
# monorepo gate
pnpm run verify

# playgrounds (from root)
pnpm run dev:vite       # :5173
pnpm run dev:next       # :3001
pnpm run dev:html       # :4173
pnpm run dev:storybook  # :6006

# peer archaeology
pnpm why react
pnpm why tailwindcss
```

---

## Copy & content

| Tip | Why |
|-----|-----|
| **What + why + next action** | Especially errors and empties |
| **One sentence CTAs** | “Save” / “Retry” / “Invite teammate” |
| **No lorem in product PR screenshots** | Reviewers can’t judge hierarchy |
| **i18n: never concatenate sentences** | Use full strings + `Intl` for dates/numbers |

---

## Performance (practical)

| Tip | Why |
|-----|-----|
| **Don’t animate layout thrash** | CLS + jank |
| **Lazy heavy routes / charts** | Keep shell snappy |
| **Virtualize dense lists** | Tables/docs |
| **Images: next/image or equivalent + sizes** | LCP |
| **Third-party scripts are a tax** | Analytics last, after privacy decision |

Research: [`../research/top-frontend-perf-2026.md`](../research/top-frontend-perf-2026.md).

---

## “Usually don’t” (hidden debt)

| Smell | Prefer |
|-------|--------|
| Micro-frontends for one team | Monorepo packages |
| Apollo + tRPC dual clients | One API style |
| Service worker on a simple SaaS dashboard | Online-first + good errors |
| Modal product tour on every login | Empty-first + checklist |
| UI-only permission checks | Server enforces |
| LangChain by default | AI SDK + simple RAG |
| Second global state lib for server data | TanStack Query |
| Vendor-styled auth/chat widgets as primary chrome | Headless + UDS |

---

## Screen build order (AI recipe)

```text
1. Wireframe / layout intent (structure first)
2. Tokens & surfaces (canvas, card, primary, status)
3. Facade / .uds-* (not raw HTML chrome)
4. Typography roles
5. Empty + loading + error (required)
6. Focus, keyboard, reduced-motion
7. Self-check BANNED-PATTERNS + PR checklist
```

Skills: `uds-ui-screen` · `uds-bootstrap` · `uds-decide` · `uds-design-ssot`.

---

## Related

| Doc | Role |
|-----|------|
| [`playgrounds.md`](./playgrounds.md) | Ports and what each app proves |
| [`greenfield-app.md`](./greenfield-app.md) | New product path |
| [`upgrade-uds.md`](./upgrade-uds.md) | Bump peers safely |
| [`migrate-to-uds.md`](./migrate-to-uds.md) | Leave MUI/Chakra/etc. |
| [`../research/frontend-version-matrix-2026.md`](../research/frontend-version-matrix-2026.md) | Living version pins |
| [`../../agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md) | PR self-check |

**Last updated:** 2026-07-17
