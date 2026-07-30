# Auth UI with UDS (headless providers)

**Purpose:** Wire **Better Auth / Clerk / Supabase Auth** so login, signup, and forgot-password screens use **UDS chrome only** — never a dual design system of vendor widgets + product UI.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-auth-libraries-2026.md`](../research/top-auth-libraries-2026.md) · [`top-forms-validation-2026.md`](../research/top-forms-validation-2026.md) · [`top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md) · [`top-email-notifications-2026.md`](../research/top-email-notifications-2026.md) · [`top-secrets-config-2026.md`](../research/top-secrets-config-2026.md) · [`top-rate-limiting-abuse-2026.md`](../research/top-rate-limiting-abuse-2026.md) · [`top-permissions-rbac-ui-2026.md`](../research/top-permissions-rbac-ui-2026.md)  
**Entry:** [`AGENTS.md`](../../AGENTS.md) · forms on **card** surfaces · status = **icon + label + color**

---

## Goal

| Goal | Non-goal |
|------|----------|
| One session source of truth | Embedding Clerk/Auth0 full prebuilt chrome as the product look |
| Auth **screens** = `@uds/react` / `.uds-*` | Second form kit or vendor CSS theme fighting tokens |
| Shared Zod rules client + server where possible | Client-only validation as security |
| Explicit loading / error / success on every auth form | Spinner-only “signing in…” with no recovery |

---

## When to use

| Situation | Approach |
|-----------|----------|
| Greenfield TS monorepo, own users in Postgres | **Better Auth** ⭐ + UDS forms |
| Ship auth in hours; MVP under free MAU | **Clerk** headless APIs + UDS forms (not `<SignIn />` skin as brand) |
| Already on Supabase + RLS | **Supabase Auth** headless + UDS forms |
| Enterprise SSO only later | Start headless; add WorkOS/Auth0 **protocol**, keep UDS chrome |
| Marketing site needs a quick demo login | Still UDS forms — don’t paste a vendor iframe as product |

**Do not use this guide for:** building your own crypto/session protocol from scratch, or adopting a second IdP cookie alongside the first.

---

## Prerequisites

- Consumer row chosen ([`greenfield-app.md`](./greenfield-app.md)): React + TW4 → `@uds/css` + `@uds/tailwind` + `@uds/react`; else `.uds-*` only.
- One primary DB if self-hosting sessions/users (Postgres ⭐ — [`top-databases-orms-2026.md`](../research/top-databases-orms-2026.md)).
- Transactional email path for magic links / resets (Resend ⭐ — [`email-resend-react-email.md`](./email-resend-react-email.md)).
- Env story: secrets **server-only**; publishable keys may be public ([`top-secrets-config-2026.md`](../research/top-secrets-config-2026.md)).
- Decision emitted if stack choice is non-default ([`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)).

---

## Architecture sketch

```text
┌─────────────────────────────────────────────────────────────┐
│  Browser                                                     │
│  UDS screens: Login · Signup · Forgot · Reset · MFA challenge│
│  Button / Input / Dialog / Alert  (.uds-* or @uds/react)     │
│  No vendor SignIn component as product chrome                │
└───────────────────────────┬─────────────────────────────────┘
                            │ credentials / OAuth start / magic link
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  App server (Next Route Handlers / tRPC / Hono)              │
│  Better Auth handler  |  Clerk backend  |  Supabase admin    │
│  Zod at boundary · rate limit · session cookie / JWT         │
└───────────────────────────┬─────────────────────────────────┘
                            │
          ┌─────────────────┼─────────────────┐
          ▼                 ▼                 ▼
     Your Postgres      Email (Resend)    OAuth IdP
     (users/sessions)   magic / reset     (Google, …)
```

**Hard rule:** **Auth ≠ UI kit.** Provider owns identity/session; **UDS owns pixels.**

---

## Provider pick (decisive)

| Provider | Default when | UI rule |
|----------|--------------|---------|
| **Better Auth** ⭐ | Self-host TS, own DB, cost at scale | Build all screens with UDS |
| **Clerk** ⭐ speed | MVP speed; accept MAU later | Prefer **headless** / custom flows; if using components, restyle heavily or wrap — **never** leave dual brand |
| **Supabase Auth** ⭐ stack | Already Supabase | `@supabase/ssr` + UDS forms; avoid third-party auth widgets |
| Auth.js v5 | Legacy only | Maintain / migrate toward Better Auth |

Full matrix: [`top-auth-libraries-2026.md`](../research/top-auth-libraries-2026.md).

---

## Step-by-step

### 1. Freeze dual-kit policy

- [ ] Ban raw vendor auth components in feature routes (lint comment / PR checklist).
- [ ] One session cookie / token family only.
- [ ] Product routes import facade or `.uds-*` only — not `@clerk/themes` as global brand.

### 2. Server auth surface

**Better Auth (sketch):** mount handler at `/api/auth/*`, configure DB adapter, email plugin → Resend, trusted origins.  
**Clerk:** server SDK + middleware; client uses publishable key only.  
**Supabase:** server client for cookies; never service-role key in browser.

Do not invent package APIs here — follow each provider’s current docs for the adapter you chose.

### 3. Shared schemas (Zod)

```ts
// packages/shared or app/lib/auth-schema.ts — illustrative
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const signupSchema = loginSchema
  .extend({
    name: z.string().min(1).max(80),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const forgotSchema = z.object({
  email: z.string().email(),
});
```

Re-validate on the server. Client validation is UX only.

### 4. Screen layout (UDS)

Structure every auth page the same way:

```text
Page canvas (bg-background)
  └─ Centered card (.uds-card / Card) — elevated form fill
       ├─ Heading + short supporting Text
       ├─ Status Alert (error / success) — icon + label + color
       ├─ Fields: label + Input + field error (aria-describedby)
       ├─ Primary Button (submit, pending state)
       └─ Secondary Text links (signup / forgot / magic link)
```

**Form fills** sit on **card** surface, not transparent wash on canvas ([`AGENTS.md`](../../AGENTS.md)).

### 5. Login form pattern (generic)

```tsx
// Illustrative — use @uds/react Button/Input or .uds-btn / .uds-input
function LoginForm() {
  // RHF + zodResolver(loginSchema) recommended — top-forms-validation-2026
  // onSubmit → provider sign-in API (Better Auth client / Clerk / supabase.auth)
  return (
    <form className="uds-card" /* or Card */ noValidate>
      {/* Alert role="alert" for server/auth errors */}
      {/* Input email + password with labels */}
      {/* Button type="submit" disabled={pending} */}
      {/* Link to /signup, /forgot-password */}
    </form>
  );
}
```

Same structure for **signup** and **forgot**: one primary CTA, field-level errors, form-level `Alert` for auth failures (“Invalid email or password” — avoid user enumeration where product policy requires).

### 6. OAuth buttons

- UDS `Button` `variant="outline"` (or `.uds-btn`) with optional `icon` slot.
- Start OAuth via **your** server/provider SDK redirect — not an unstyled third-party widget block.
- Show pending on the clicked provider only; disable siblings while redirecting.

### 7. Forgot / reset / magic link

| Step | UI | Backend |
|------|-----|---------|
| Request reset | email field + submit | create token / provider reset; **always** generic success copy |
| Email | React Email transactional | [`email-resend-react-email.md`](./email-resend-react-email.md) |
| Reset password | password + confirm | validate token server-side; expire clearly |
| Magic link | “Check your email” empty/success state | single-use link; expired → error + request again |

### 8. Post-auth gates

- Middleware / layout checks session; unauthenticated → `/login?next=…`.
- Authorization (roles, seats) is **domain** — style gates with UDS empty/no-access ([`top-permissions-rbac-ui-2026.md`](../research/top-permissions-rbac-ui-2026.md)). Use [`workspace-access-roles.md`](./workspace-access-roles.md) for membership, invitations, role presentation, and no-access recovery; the server remains authoritative.
- MFA challenge: Dialog or dedicated route; codes are **text + status**, not color-only.

### 9. Clerk / Supabase dual-DS trap (explicit)

| Do | Don’t |
|----|-------|
| Headless sign-in API + UDS Input/Button | Drop `<SignIn />` / Supabase prebuilt UI as permanent brand |
| Match spacing/radius to UDS (2/6/8) | Leave purple vendor gradients as “premium” |
| Hosted account portal **only** if product accepts foreign chrome | Mix vendor settings chrome + UDS app chrome without decision |

If you temporarily use a hosted component for MVP, schedule a **strangler** ticket to replace with UDS forms.

---

## UDS UI states (required)

| Surface | Loading | Empty / idle | Error | Success |
|---------|---------|--------------|-------|---------|
| Login / signup | Button pending; optional field disabled | Form ready; labels visible | Field errors + form `Alert` (icon + label + color) | Redirect or toast then navigate |
| Forgot request | Submit pending | Email field | Invalid email; rate-limit message | “If an account exists, we sent a link” |
| Reset password | Submit pending | Token valid form | Token expired/invalid + CTA request new | Redirect to login with status |
| Session bootstrap | Layout skeleton (not blank) | — | Session failed → re-login | App shell |
| OAuth | Provider button pending | Buttons idle | Provider denied / misconfig Alert | Session + redirect |

**Motion:** chrome ≤150ms; safety/validation **0ms**. Honor `prefers-reduced-motion`.  
**Banned:** emoji as success/error; color-only “red border means invalid”; missing labels (placeholder ≠ label).

---

## Security notes

| Rule | Why |
|------|-----|
| Secrets never in client | Session secret, service role, Clerk secret, Better Auth secret → server env only |
| HTTPS + secure cookies in prod | Session theft |
| CSRF / SameSite for cookie sessions | Provider docs + framework middleware |
| Rate-limit auth endpoints | Credential stuffing ([`top-rate-limiting-abuse-2026.md`](../research/top-rate-limiting-abuse-2026.md)) |
| Server re-validates Zod | Client is UX |
| Generic forgot-password responses | Reduce account enumeration (product policy) |
| MFA / passkeys planned | Don’t bolt on after breach |
| One IdP session SSOT | Dual cookies = confusing logout and security holes |
| Redirect `next` allowlist | Open redirects after login |
| Email is part of auth | Broken Resend/DNS = broken magic links |

---

## Verify

- [ ] Login / signup / forgot each have **loading + error + success** paths (manual or e2e).
- [ ] Keyboard: tab order, visible focus, Enter submits, errors linked via `aria-describedby`.
- [ ] No vendor CSS theme package required for product brand.
- [ ] No raw hex / purple gradient auth chrome; semantic tokens only.
- [ ] Form on **card** surface; radius tokens only (2/6/8).
- [ ] Password managers work (proper `autocomplete`, real `<form>` + labels).
- [ ] Reduced motion: no essential feedback only in animation.
- [ ] Secrets: `grep` / CI check that service keys are not under `NEXT_PUBLIC_` / `VITE_`.
- [ ] Self-check [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md).

```bash
# monorepo consumer — when packages exist
pnpm run verify
```

Smoke auth routes after CSS import order: [`consume-smoke-tests.md`](./consume-smoke-tests.md).

---

## Related guides

| Guide | Role |
|-------|------|
| [`email-resend-react-email.md`](./email-resend-react-email.md) | Magic link / reset mail |
| [`trpc-query-uds.md`](./trpc-query-uds.md) | Session-aware data after login |
| [`compose-fullstack-local.md`](./compose-fullstack-local.md) | Local Postgres for Better Auth |
| [`greenfield-app.md`](./greenfield-app.md) | Package consumer matrix |

---

## Decision block template

When choosing a provider, emit:

```text
Decision: Auth provider = Better Auth | Clerk | Supabase Auth
Default considered: Better Auth (self-host ⭐)
Why this: …
UI: headless + UDS forms (no vendor dual DS)
Rejected: …
```

Protocol: [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md).
