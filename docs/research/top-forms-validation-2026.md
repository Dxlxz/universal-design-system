# Top forms & validation (2026 research)

**Purpose:** Pick **form state + schema validation** for UDS apps — performant client forms, progressive enhancement, server actions — without dual form libraries or unlabeled error soup.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Forms are **Field patterns**, not raw inputs. Every control needs label, error linked via `aria-describedby`, elevated **card** surface fills (not transparent wash), empty/loading/error for async submits. Use `@uds/react` inputs — never a second form kit’s look.  
**Default:** **React Hook Form + Zod** resolver for non-trivial forms. **Conform** when Remix/Next progressive enhancement is first-class. Schema: **Zod ⭐**.

Sources: React Hook Form docs, TanStack Form, Conform + Standard Schema, Next.js `useActionState` / Server Actions guides, Zod / Valibot / ArkType comparisons, WCAG form error patterns 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Field state & re-renders** | 40-field settings form | Uncontrolled-first (RHF) or fine-grained store |
| **Schema / types** | API + form shared rules | One schema lib (Zod ⭐) |
| **Server-first submit** | Remix/Next progressive POST | Conform / native form + action |
| **Cross-field rules** | “End ≥ start” | Schema `.refine` / form-level validator |
| **Async validation** | Username availability | Debounced field validate + status region |
| **A11y errors** | Screen reader announces | `aria-invalid` + `aria-describedby` + focus management |
| **Wizard multi-step** | Onboarding | Per-step schema + URL step (see routing) |

**Hard rule:** **One form library** and **one schema library** per app. Formik + RHF, or Yup + Zod dual, is hidden debt.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Labels always** | Placeholder is not a label |
| **Errors linked** | `aria-describedby` → error id; `aria-invalid` |
| **Status = icon + label + color** | Never color-only validation |
| **Semantic tokens** | Borders/focus via UDS — no ad-hoc red hex |
| **Schema at boundaries** | Same Zod (or Standard Schema) on client + server when possible |
| **No dual form libs** | RHF *or* TanStack Form *or* Conform — not two |
| **No dual schemas** | Zod *or* Valibot — not Yup leftovers + Zod |
| **Server trust** | Client validation is UX; server always re-validates |
| **Card surface fills** | Inputs on elevated surface, not invisible wash on canvas |
| **Submit UX** | Disable double-submit; pending state; error summary for long forms |

---

## Top form libraries (2026)

| # | Name | Model | Best for | UDS / product stance |
|---|------|-------|----------|----------------------|
| **1** | **[React Hook Form](https://react-hook-form.com)** | Uncontrolled-first + register/control | Most product forms | ⭐ **Default** |
| **2** | **[TanStack Form](https://tanstack.com/form)** | Headless, TS-first | Complex typed/array forms | Rising; team-standard only |
| **3** | **[Conform](https://conform.guide)** | Progressive enhancement | Remix/Next forms + actions | ⭐ Server-first apps |
| **4** | **Server Actions + `useActionState`** | React 19 / Next | Simple→medium server mutations | ⭐ Lightweight server forms |
| **5** | **Native `<form>` + fetch** | Platform | Tiny contact forms | OK if few fields |
| **6** | **Formik** | Controlled legacy | Existing codebases only | ❌ **No new code** |
| **7** | **Final Form / React Final Form** | Subscription legacy | Legacy maintenance | ❌ Greenfield no |
| **8** | **House-owned headless** | Custom | Design-system demos only | Avoid product sprawl |
| **9** | **SurveyJS / form builders** | Schema-driven UI | Dynamic survey products | Only if product *is* forms |
| **10** | **Vendor form widgets** | Hosted | Auth/checkout vendors | Prefer headless + UDS chrome |

**Honorable:** `react-zorm`, Felte (Svelte), Superforms (SvelteKit), Angular Reactive Forms (out of UDS React default).

---

## Top validation / schema libraries (2026)

| # | Name | Style | Best for | Stance |
|---|------|-------|----------|--------|
| **1** | **[Zod](https://zod.dev)** | Schema + TS inference | Forms, APIs, shared contracts | ⭐ **Default** |
| **2** | **[Valibot](https://valibot.dev)** | Modular, tree-shake first | Bundle-sensitive clients | Strong alternative |
| **3** | **[ArkType](https://arktype.io)** | Type-syntax runtime | TS-syntax lovers | Evaluate team fit |
| **4** | **Yup** | Schema legacy | Formik-era code | ❌ Legacy only |
| **5** | **Superstruct** | Simple structs | Light validation | Niche |
| **6** | **Standard Schema** | Spec / interop | Multi-lib tooling (Conform, etc.) | ⭐ Interop layer |
| **7** | **Typia / TypeBox** | Compile-time / JSON Schema | High-perf or JSON Schema world | Specialized |
| **8** | **AJV** | JSON Schema | OpenAPI-driven | API-first stacks |
| **9** | **class-validator** | Decorator (Nest) | NestJS backends | Server Nest only |
| **10** | **io-ts / runtypes** | FP codecs | Legacy FP codebases | Avoid greenfield |

---

## Comparison matrix — form libs

| Lib | Perf (large forms) | TS DX | Bundle | Progressive | Server Actions fit | Debt |
|-----|--------------------|-------|--------|-------------|--------------------|------|
| **RHF** | **Excellent** | Good (+Zod) | Small | Via native form | Good | **Low** |
| **TanStack Form** | Excellent | **Excellent** | Small–Med | Possible | Good | Low if chosen as standard |
| **Conform** | Good | Good | Small | **Best** | **Excellent** | **Low** on Remix/Next |
| **useActionState** | N/A (simple) | OK | 0 | Strong | **Native** | Low for simple forms |
| **Native form** | Excellent | DIY | 0 | Native | DIY | Med when forms grow |
| **Formik** | Weaker (re-renders) | OK | Med | DIY | Awkward | **High** for new work |

---

## Comparison matrix — schemas

| Lib | TS inference | Bundle discipline | Ecosystem (RHF etc.) | Standard Schema | Debt |
|-----|--------------|-------------------|----------------------|-----------------|------|
| **Zod** | **Excellent** | Watch client abuse | **Best** | Yes (recent) | **Low** |
| **Valibot** | Excellent | **Best** modular | Growing | Yes | **Low** |
| **ArkType** | Excellent | Good | Smaller | Check version | Low–Med adoption |
| **Yup** | Weaker | OK | Formik-era | Limited | **Med–High** |
| **Superstruct** | OK | Good | Smaller | Check | Med |
| **AJV / JSON Schema** | Separate types | Depends | API world | N/A | Med dual-types risk |

---

## Deep dives — forms

### 1. React Hook Form ⭐ default

| | |
|--|--|
| **What** | Performant React forms; `register` / `control` / `handleSubmit`; uncontrolled-first |
| **Pros** | Minimal re-renders; huge ecosystem; `@hookform/resolvers` for Zod; Controller for UDS inputs |
| **Cons** | Dynamic field arrays need care; “form as whole” mental model for some teams |
| **Debt** | **Low** |
| **Choose when** | Almost all non-trivial client forms in UDS apps |
| **Pair with** | Zod ⭐ via `zodResolver` |
| **UDS** | Wrap Input/Select/Checkbox with `Controller` or `register` + Field primitive |

```text
useForm({ resolver: zodResolver(schema), defaultValues })
  → Field (label + control + error)
  → handleSubmit → mutation / server action
```

---

### 2. TanStack Form — rising typed alternative

| | |
|--|--|
| **What** | Headless form framework; first-class TS; array/deep nested focus |
| **Pros** | Excellent types; framework adapters; consistent with TanStack mental model |
| **Cons** | Less “default blog answer” than RHF; API surface to learn |
| **Debt** | Low **if** it is the team standard — high if dual with RHF |
| **Choose when** | Complex multi-step/array forms and team already all-in TanStack |
| **Avoid when** | Adding it beside RHF “for one screen” |

---

### 3. Conform ⭐ progressive / Remix–Next

| | |
|--|--|
| **What** | Form validation aligned with progressive enhancement; works with Standard Schema |
| **Pros** | Server-first errors; works without JS; fits loaders/actions |
| **Cons** | Different model than pure client RHF apps |
| **Debt** | **Low** on Remix/Next action-centric apps |
| **Choose when** | Progressive enhancement is a product requirement |
| **UDS** | Still style with UDS Field; map server field errors to `aria-describedby` |

---

### 4. Server Actions + `useActionState`

| | |
|--|--|
| **What** | React 19 / Next server mutations; state from action result |
| **Pros** | No extra form lib for simple cases; colocated server logic |
| **Cons** | Complex client UX (multi-step, rich field state) outgrows it quickly |
| **Debt** | Low for simple; **Med** if forced for huge wizards |
| **Choose when** | Settings toggles, simple create forms, delete confirmations |
| **Upgrade path** | Grow into RHF + action or Conform when fields multiply |

---

### 5. Formik — legacy

| | |
|--|--|
| **Pros** | Historical tutorials; some brownfield |
| **Cons** | Re-render cost; maintenance perception; superseded DX |
| **Debt** | **High** for greenfield |
| **Rule** | ❌ No new Formik. Migrate opportunistic to RHF |

---

## Deep dives — validation

### Zod ⭐ default schema

| | |
|--|--|
| **Pros** | Runtime parse + static types; refinements; transforms; ecosystem everywhere |
| **Cons** | Full schema import cost if you ship everything to the client |
| **Practice** | Share `packages/schemas`; tree-shake-friendly splits for client vs server |
| **Pair** | RHF resolvers, tRPC, OpenAPI codegen bridges |

### Valibot — bundle-conscious

| | |
|--|--|
| **Pros** | Per-action imports; small footprints |
| **Cons** | Slightly smaller ecosystem than Zod in 2026 forms discourse |
| **Choose when** | Bundle budget is critical and team accepts Valibot |

### ArkType — type-syntax runtime

| | |
|--|--|
| **Pros** | Write types that run |
| **Cons** | Smaller form-resolver mindshare |
| **Choose when** | Team preference after spike — not by default |

### Yup / Superstruct — legacy / niche

| | |
|--|--|
| **Yup** | Maintain only with Formik-era code; don’t introduce next to Zod |
| **Superstruct** | Fine for small structs; not UDS default |

### Standard Schema

Interop spec so Conform, resolvers, and tools accept Zod/Valibot/etc. Prefer libraries that speak Standard Schema when building shared tooling.

---

## Accessibility — Field patterns (UDS)

| Requirement | Implementation |
|-------------|----------------|
| **Visible label** | `<Label htmlFor>` / wrapping label — always |
| **Required** | `aria-required` + visual indicator (not color alone) |
| **Error text** | Stable `id` on error; control `aria-describedby={hint error}` |
| **Invalid** | `aria-invalid={true}` when error present |
| **Hint / description** | Separate id; include in describedby when shown |
| **Error summary** | Long forms: summary at top with links to fields |
| **Focus on fail** | Focus first invalid field on submit |
| **Live regions** | Use politely for async field errors; avoid noisy `assertive` |
| **Keyboard** | All controls operable; custom selects must match native roving rules |
| **Disabled submit** | Prefer allow click + show errors over silent disabled with no reason |

**Status tokens:** validation danger/warning use `--status-*` — never brand-purple errors.

**Empty / skeleton / error (async forms):**

| State | UI |
|-------|-----|
| **Loading defaults** | Skeleton fields or disabled form + spinner label |
| **Submit pending** | Button pending; prevent double POST |
| **Server error** | Form-level Alert (icon+label+color) + optional field map |
| **Empty optional sections** | Explicit “None added” + add action |

---

## UDS integration notes

| Concern | Guidance |
|---------|----------|
| **Components** | `@uds/react` Input, Textarea, Select, Checkbox, Radio, Button, Field |
| **Tokens** | `border-input`, `ring` focus, `destructive` / status for errors |
| **Radius** | `--radius-sm/md` only — no ad-hoc pill inputs |
| **No dual systems** | Don’t import shadcn/MUI Form bare next to UDS Field |
| **Dates / numbers** | Locale-aware; see date-time research for pickers |
| **File uploads** | Progress + error + type size rules in schema |

---

## Decision tree

```text
Trivial 1–3 fields, server mutation, Next/Remix?
  → Server Action + useActionState (or Conform)
  → Schema: Zod on server (and client if needed)

Non-trivial product form (client React)?
  → React Hook Form ⭐ + Zod resolver ⭐

Progressive enhancement required (works without JS)?
  → Conform + Standard Schema (Zod/Valibot)

Complex typed arrays / mega-wizard and team is TanStack-native?
  → TanStack Form (alone — not beside RHF)

Brownfield Formik/Yup?
  → Freeze; migrate to RHF + Zod by surface area

Bundle-critical mobile web?
  → Consider Valibot instead of Zod; keep RHF

Schema choice default?
  → Zod ⭐ unless Valibot/ArkType is an explicit team standard
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | React Hook Form + Zod (`zodResolver`) |
| **Domain** | Tech stack / forms |
| **Why** | Perf default; shared schema; UDS Field via Controller; low debt |
| **Rejected** | Formik + Yup — legacy re-renders and dual-era stack |
| **Debt risk** | Low |
| **Source** | docs/research/top-forms-validation-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| RHF + Formik | Dual form state |
| Zod + Yup same app | Dual schemas |
| Client-only validation | Security hole |
| Placeholder-only fields | A11y fail |
| Color-only errors | WCAG fail |
| Unlinked error text | SR users miss errors |
| Transparent inputs on canvas | UDS form-fill rule break |
| SurveyJS for a login form | Overkill debt |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One form lib + one schema lib | Mix RHF and TanStack Form |
| Share schemas with server | Trust client only |
| Label + describedby errors | “Red border” only |
| Pending + error + success states | Silent failed submit |
| `defaultValues` stable | Reset loops fighting user input |
| Refine cross-field in schema | Scattered `if` in submit only |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-ecosystem-libraries-2026.md`](./top-ecosystem-libraries-2026.md) | RHF + Zod are Stack A defaults |
| [`top-routing-2026.md`](./top-routing-2026.md) | Actions/loaders, wizard steps in URL |
| [`top-state-management-2026.md`](./top-state-management-2026.md) | Form state ≠ global Zustand |
| [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) | axe forms, SR testing |

---

## References

- https://react-hook-form.com — RHF  
- https://zod.dev — Zod  
- https://tanstack.com/form — TanStack Form  
- https://conform.guide — Conform  
- https://valibot.dev · https://arktype.io  
- https://standardschema.dev — Standard Schema  
- React 19 `useActionState` / Next.js Server Actions docs  
- WCAG 2.2 form error identification & labels  

**Last research pass:** 2026-07-17
