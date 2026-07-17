# Top onboarding & product tours (2026 research)

**Purpose:** Choose **empty-first onboarding, checklists, sample data, progressive disclosure**, and **product tours** without modal-tour spam, dual UI kits, or inaccessible spotlight overlays.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Prefer **guided empty states and checklists** built with `@uds/react` / `.uds-*` over third-party tour chrome. Tours are a **last resort**. Status = icon + label + color. Empty/loading/error are required product states — not skipped because “the tour explains it.”  
**Default:** **Empty-state guided UI + optional checklist** ⭐. Sample data when it shortens time-to-value. **Driver.js / Joyride / Shepherd only** when a spatial spotlight is truly needed — and a11y must be budgeted.

Sources: Driver.js, React Joyride, Shepherd.js docs; Appcues/Userflow/Pendo product patterns; empty-state UX research; progressive disclosure heuristics; WCAG focus/modal concerns for coach marks 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Blank product fear** | First login, zero entities | Empty state with one primary CTA |
| **Unknown next step** | Multi-setup (domain, invite, bill) | Checklist / setup guide |
| **Feature discovery** | Power feature buried | Inline hint, badge, empty secondary CTA |
| **Spatial “look here”** | Complex canvas/toolbar | Tour/coach mark (last resort) |
| **Activation metric** | Time-to-first-value | Sample data or template start |
| **Returning user noise** | Tour every release | Changelog / “What’s new” page — not forced tour |
| **a11y debt** | Spotlight traps, focus loss | Prefer non-overlay patterns |

**Hard rule:** If the UI is unclear without a tour, **fix the UI first.** Tours paper over IA debt and rot as the product changes.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Empty-first over tour-first** | Durable, indexable, a11y-friendlier |
| **Tours are last resort** | High maintenance + a11y cost |
| **One onboarding system of record** | Don’t stack Joyride + Appcues + custom modals |
| **Skip always available** | Forced multi-step modals train rage-clicks |
| **Don’t block the app forever** | Setup can nudge; critical path must remain usable when safe |
| **Progress persisted server-side** | LocalStorage-only lies across devices |
| **No dual design systems** | Tour popovers styled to UDS tokens — not Inter+purple defaults |
| **Status ≠ emoji confetti only** | Completion = icon + label + color |
| **Reduced motion** | Spotlight animations optional / off |
| **Releases ≠ mandatory tours** | Prefer badge + docs for “what’s new” |
| **Sample data is labeled** | Users must distinguish demo vs real |

---

## Top patterns & tools (2026)

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **Empty-state guided UI** | Pattern | First-run, zero-data screens | ⭐ **Default** |
| **2** | **Activation checklist** | Pattern | Multi-step setup (invite, integrate) | ⭐ **Default companion** |
| **3** | **Sample / template data** | Pattern | Faster aha moment | ⭐ When domain allows |
| **4** | **Progressive disclosure** | Pattern | Advanced features later | ⭐ Always |
| **5** | **Inline coach / callouts** | Pattern | Single-feature tip | Prefer over full tour |
| **6** | **[Driver.js](https://driverjs.com)** | Tour lib | Lightweight spotlight tours | ⭐ Best-in-class when tour required |
| **7** | **[React Joyride](https://docs.react-joyride.com)** | Tour lib | React step tours | OK React-centric legacy/common |
| **8** | **[Shepherd.js](https://shepherdjs.dev)** | Tour lib | Framework-agnostic steps | OK; style heavily |
| **9** | **Userflow / Appcues / Pendo** | Product adoption SaaS | No-code flows, resource centers | Enterprise; watch dual chrome |
| **10** | **“What’s new” / changelog** | Pattern | Release education | ⭐ Prefer vs forced tours |

**Honorable:** Intro.js (legacy feel), Hopscotch (legacy), custom Dialog series for **linear** setup (UDS Dialog — good when steps are forms not spotlights), interactive product demos (Storylane et al. for marketing — not in-app default), feature discovery badges on nav items.

---

## Comparison matrix — approaches

| Approach | a11y | Maintenance | Activation power | Debt risk | UDS fit |
|----------|------|-------------|------------------|-----------|---------|
| **Empty-state CTA** | **Best** | Low | High | **Low** | ⭐ Native |
| **Checklist** | **Best** | Low–Med | High | **Low** | ⭐ Native |
| **Sample data** | Good | Med (seed/reset) | **Very high** | Low–Med | ⭐ |
| **Inline callout** | Good | Low | Med | Low | ⭐ |
| **Driver.js tour** | Hard | Med (selectors) | Med | Med | Style to tokens |
| **Joyride / Shepherd** | Hard | Med | Med | Med | Style to tokens |
| **Adoption SaaS** | Varies | Low eng / vendor | High ops | **Med lock-in + chrome** | Skin or iframe debt |
| **Modal gauntlet** | Poor if forced | Low | Short-term | **High** UX debt | Avoid |

---

## Comparison matrix — tour libraries

| Lib | Bundle feel | React | Highlight | License feel | Notes |
|-----|-------------|-------|-----------|--------------|-------|
| **Driver.js** | Light | Any | Strong modern | Popular MIT-style | ⭐ Prefer if building tours |
| **React Joyride** | Med | **React** | Beacon/spotlight | Common | Large React ecosystem |
| **Shepherd** | Med | Adapters | Step popovers | Mature | Framework agnostic |
| **Intro.js** | Older | Any | Basic | Dual license watch | Prefer Driver for new |
| **Custom UDS Dialog steps** | App code | Yes | No spotlight | N/A | ⭐ Linear setup wizards |

---

## Deep dives

### 1. Empty-state guided UI ⭐ default

| | |
|--|--|
| **What** | When a list/board/canvas has zero entities, show purpose + primary action + secondary learn link |
| **Pros** | Always correct; no selector rot; works for screen readers; matches product IA |
| **Cons** | Requires design discipline per surface |
| **Debt** | **Lowest** |
| **Choose when** | Always — every primary collection |

**Anatomy (UDS):**

```text
[icon or simple illustration]
Title — “No projects yet”
Description — one sentence value
Primary button — “Create project”
Secondary — “Import” · “View docs”
Optional: “Use sample project”
```

| State | Distinct from |
|-------|----------------|
| **Empty (allowed)** | User can create; educate |
| **Unauthorized** | User cannot create — see permissions research |
| **Filtered empty** | “No results” + clear filters — not first-run copy |
| **Error** | Failed load — retry, not “create first item” |

**Hard rule:** Empty ≠ error ≠ no permission. Three different UIs.

---

### 2. Activation checklist ⭐ default companion

| | |
|--|--|
| **What** | Persistent “Getting started” with 3–7 tasks; progress %; dismissible when done |
| **Pros** | Multi-session; measurable activation; no spotlight a11y tax |
| **Cons** | Can nag if not dismissible; tasks must stay accurate |
| **Placement** | Home card, side panel, or command-palette entry — not blocking modal |
| **UDS** | Card surface; checkbox list; status success on complete (icon + label) |

| Task design | Rule |
|-------------|------|
| **Outcome-based** | “Invite a teammate” not “Open settings” |
| **Deep link** | Each task → exact screen |
| **Auto-complete** | Server detects completion (invite accepted) |
| **Optional vs required** | Label clearly; don’t fake required for upsells |
| **Dismiss** | “Skip for now” / “Mark setup complete” |

**Anti-pattern:** 15-item checklist that never ends; checklist that reappears after dismiss without consent.

---

### 3. Sample data & templates ⭐ time-to-value

| | |
|--|--|
| **What** | Seed demo project, example dashboard, template gallery |
| **Pros** | Users *see* value before doing chores |
| **Cons** | Cleanup, confusion with production data, multi-tenant isolation |
| **Rules** | Label **Sample** with status chip (info/neutral + icon); easy **Reset demo** / delete |
| **Avoid** | Silent sample data mixed into real metrics forever |

| Pattern | Use |
|---------|-----|
| **Template gallery** | “Start from blank / marketing / ops” |
| **One-click sample workspace** | Sandbox tenant or flagged entities |
| **Interactive demo mode** | Read-mostly; CTAs to convert to real |

---

### 4. Progressive disclosure

| Level | Show | Hide until |
|-------|------|------------|
| **Core** | Primary create, main nav | — |
| **Secondary** | Import, advanced filters | After first entity or “More” |
| **Power** | API keys, automation | Settings / explicit unlock |
| **Admin** | Billing, roles | Permission-gated |

**UDS:** Don’t grey-out half the chrome on day one without explanation. Prefer **absence** or **locked with reason** (permissions doc).

---

### 5. Inline coach marks (single tip)

| | |
|--|--|
| **What** | One local popover/beacon near a control; single dismiss |
| **Pros** | Lower cost than multi-step tour; contextual |
| **Cons** | Still focus/dismiss care |
| **Prefer when** | One new control matters; full tour does not |
| **UDS** | Popover from `@uds/react`; never permanent pulsing emoji |

---

### 6. Driver.js ⭐ when a tour is justified

| | |
|--|--|
| **What** | Lightweight driver/spotlight library; highlight element + popover steps |
| **Pros** | Modern API; relatively small; framework-agnostic |
| **Cons** | Selector brittleness; a11y still hard; layout shifts break steps |
| **Debt** | **Med** — budget maintenance when UI moves |
| **Choose when** | Complex spatial UI (editor, canvas) and empty states insufficient |
| **Avoid when** | Simple CRUD SaaS — fix empty states instead |

**UDS styling:** Popover `bg-card`, border, type tokens, radius sm/md; primary button kit; no purple gradient overlay chrome.

**Implementation discipline:**

| Practice | Why |
|----------|-----|
| Stable `data-tour` anchors | Avoid text/CSS selector rot |
| Version tours | Don’t re-force completed users |
| Persist completion | Server profile flag |
| Keyboard + Escape | Dismiss and restore focus |
| Test with keyboard + SR | Or don’t ship |

---

### 7. React Joyride / Shepherd

| Lib | Notes |
|-----|-------|
| **Joyride** | Common in React codebases; beacon patterns; keep styled to UDS |
| **Shepherd** | Strong step model; use when multi-framework |

**Stance:** Acceptable if already in repo. Greenfield → prefer **no tour** or **Driver.js** after empty/checklist. Never run Joyride *and* Driver *and* Appcues.

---

### 8. Adoption platforms (Userflow, Appcues, Pendo, Chameleon…)

| | |
|--|--|
| **Pros** | PM-owned flows; analytics; resource centers; less eng for copy iteration |
| **Cons** | Cost; performance; **visual dual-system** risk; privacy (session replay-ish) |
| **Choose when** | Enterprise adoption team exists and eng won’t maintain tours |
| **UDS rule** | Theme to brand tokens; limit to checklists/resource center if possible; don’t let vendor become second component library |

---

### 9. Modal setup wizards (linear)

| | |
|--|--|
| **What** | Multi-step Dialog for required account setup (name org → invite → plan) |
| **When** | Truly required sequential data before product works |
| **UDS** | `@uds/react` Dialog; progress indicator; Back/Next; save draft if long |
| **Not a tour** | No spotlight; full focus trap is OK because it’s a real modal task |
| **Skip** | Only if product can function without — otherwise explain block reason |

---

## When tours are justified (narrow)

| Justified | Not justified |
|-----------|---------------|
| Dense editor/canvas chrome | Standard list/detail SaaS |
| Safety-critical control locations | Marketing “delight” on every login |
| One-time spatial training | Replacing documentation |
| User **opted in** “Show me around” | Auto-start on every session |

```text
User clicks “Take a tour” → optional Driver.js flow
NOT: hard gate before first paint every deploy
```

---

## Decision tree

```text
Is the screen empty of core entities?
  → Empty-state guided UI ⭐ (create / import / sample)
  → Add checklist if multiple activation steps remain

Is setup multi-step and account-level?
  → Checklist card or linear Dialog wizard
  → Persist progress server-side

Is the problem “users don’t see a control on a dense canvas”?
  → Try inline callout / docs / cmd palette first
  → Still failing? Optional Driver.js tour with data-tour anchors

Is this a product release announcement?
  → What’s new / badge — not forced tour

Considering Appcues/Pendo?
  → Only with ops ownership + UDS theming plan
  → Never dual with in-code Joyride for same flows

a11y budget missing for spotlight?
  → Do not ship tour — ship empty/checklist only
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Empty-state CTAs + activation checklist; no auto tour |
| **Domain** | Onboarding |
| **Why** | Durable UX; best a11y; low selector debt; tours last resort |
| **Rejected** | Forced Joyride on first login; dual Appcues + custom modals |
| **Debt risk** | Low |
| **Source** | docs/research/top-onboarding-tours-2026.md |
```

---

## UDS UI notes

| Concern | Practice |
|---------|----------|
| **Empty** | Card/canvas empty pattern; primary + secondary actions |
| **Checklist** | Elevated card; progress with text % not color alone |
| **Complete** | Status **success** = icon + “Complete” label + color |
| **Sample badge** | Status **info** / neutral chip — icon + “Sample” |
| **Tour popover** | Match Dialog/Popover tokens if tour exists |
| **Loading** | Skeleton home while bootstrap profile/flags load |
| **Error** | Seed/sample failed → retry; don’t infinite spin |
| **Motion** | ≤300ms; honor reduced-motion; no confetti spam default |
| **Fonts/icons** | Product tokens + one icon set — not tour-lib defaults |
| **No dual kits** | Don’t adopt vendor’s full widget aesthetic |

---

## Accessibility (tours are hard)

| Concern | Practice |
|---------|----------|
| **Focus** | Move focus into popover; restore to trigger/anchor on close |
| **Trap** | Don’t trap focus in a “non-modal” highlight that blocks AT |
| **Keyboard** | Next/Prev/Skip; Escape aborts entire tour |
| **Screen readers** | Announce step title/content; don’t rely on outline alone |
| **Contrast** | Overlay dim must keep popover WCAG contrast |
| **Motion** | Respect `prefers-reduced-motion` — cut pulse/spotlight anim |
| **Zoom / reflow** | Anchors must work at 200% zoom; reposition on resize |
| **Prefer alternatives** | Empty + checklist need no special spotlight tech |

**Honest stance:** Shipping an accessible multi-step spotlight tour is **engineering work**, not a weekend import. If you can’t test it, **don’t ship it**.

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Auto tour every deploy | Habituation + rage |
| Tour instead of fixing IA | Permanent debt |
| Joyride + Driver + Appcues | Triple system |
| LocalStorage-only completion | Cross-device amnesia |
| Sample data unlabeled | Data trust damage |
| Empty state “Coming soon” with no CTA | Dead end |
| Confetti + emoji as only success | Status rules fail |
| Blocking tour with no Skip | Hostility |
| Selectors on translated text | i18n breaks tours |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Empty-state per primary collection | Rely on tour to explain blank tables |
| Checklist for multi-step activation | 15 endless chores |
| Label sample data | Mix demo into real billing metrics |
| Optional “Show me around” | Forced spotlight gauntlet |
| Persist completion server-side | Re-show forever |
| Style tours to UDS tokens | Ship library default purple skin |
| Budget a11y for any tour | Assume npm package = accessible |
| What’s new for releases | “Tour this new button” popups weekly |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | Unauthorized ≠ empty; request access patterns |
| [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md) | Dialogs/popovers for setup; don’t dual overlay stacks |
| [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) | Gate incomplete onboarding experiments |
| [`top-i18n-libraries-2026.md`](./top-i18n-libraries-2026.md) | Tours break on translated selectors — use data attributes |
| [`top-animation-2026.md`](./top-animation-2026.md) | Motion tiers + reduced-motion |
| [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) | “Setup complete” feedback channels |

---

## References

- https://driverjs.com — Driver.js  
- https://docs.react-joyride.com — React Joyride  
- https://shepherdjs.dev — Shepherd.js  
- Nielsen Norman Group — progressive disclosure, empty states (classic UX)  
- WCAG 2.2 — focus, modals, motion, contrast  
- Product adoption vendors (Appcues, Userflow, Pendo) — evaluate lock-in & chrome  
- Industry empty-state / activation playbooks 2025–2026  

**Last research pass:** 2026-07-17
