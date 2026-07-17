# Transactional email — Resend + React Email

**Purpose:** Send **transactional** mail (auth, receipts, invites) with **Resend** + **React Email**, mapping **brand token values** carefully under email CSS limits — without treating Gmail like a browser or mounting `@uds/react` inside messages.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-email-html-2026.md`](../research/top-email-html-2026.md) · [`top-email-notifications-2026.md`](../research/top-email-notifications-2026.md) · [`top-email-deliverability-2026.md`](../research/top-email-deliverability-2026.md) · [`top-auth-libraries-2026.md`](../research/top-auth-libraries-2026.md) · [`top-secrets-config-2026.md`](../research/top-secrets-config-2026.md) · [`top-theming-multi-brand-2026.md`](../research/top-theming-multi-brand-2026.md)  
**Entry:** Email is a **separate renderer** from web UDS ([`top-email-html-2026.md`](../research/top-email-html-2026.md)).

---

## Goal

| Goal | Non-goal |
|------|----------|
| One transactional stack: React Email → HTML → Resend | Dual MJML + React Email without a plan |
| Brand **values** aligned to UDS (hex fallbacks) | Shipping Tailwind v4 / OKLCH / Radix in the mail client |
| Auth + product events reliable | Promo newsletters in the same stream as password reset |
| Plain-text multipart + tested clients | “Looks fine in Chrome” only |

---

## When to use

| Situation | Approach |
|-----------|----------|
| TS/React monorepo transactional mail | **React Email** ⭐ + **Resend** ⭐ |
| AWS-native cost at scale | SES + same React Email compile ([notifications research](../research/top-email-notifications-2026.md)) |
| Marketing campaigns / ESP calendar | Separate product stream/domain — not this recipe’s default |
| Auth magic links / resets | This guide + [`auth-ui-uds.md`](./auth-ui-uds.md) |

**Do not use:** embedding product SPA components in email; essential info only in images; mixing unsubscribe-heavy marketing into transactional IP reputation without split streams.

---

## Prerequisites

- Verified domain in Resend (SPF, DKIM; DMARC planned).
- `RESEND_API_KEY` **server-only**.
- From-address on verified domain (e.g. `noreply@yourdomain.com`).
- Node/TS app route or worker that can call Resend (never from the browser with the secret).
- Brand inputs: primary hex, logo URL (absolute HTTPS), product name, support URL.
- Optional: Litmus / Email on Acid before major template launch ([research](../research/top-email-html-2026.md)).

---

## Architecture sketch

```text
UDS web app (tokens, @uds/react)     Email package (React Email)
        │                                      │
        │  export brand map (hex, fonts)       │
        └──────────────►  packages/email  ◄────┘
                               │
                               │ render(Template) → html + text
                               ▼
                         Resend API (server)
                               │
                               ▼
                         Inbox (Gmail, Apple, Outlook…)
```

```text
Event (signup, invoice, invite)
  → domain service / tRPC / queue
  → render template with props
  → resend.emails.send({ from, to, subject, html, text })
  → log message id; handle bounces via webhook later
```

**Rule:** Token **values** can align; **components** do not. No Dialog, no client JS kit in email.

---

## Brand tokens under email limits

| Web UDS | Email practice |
|---------|----------------|
| OKLCH semantic CSS variables | **Precompute hex** (and optional dark `@media` pair) at build/export time |
| `--font-sans` | System stack first: `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` |
| `--radius-md` (6px) | Modest `border-radius` on buttons; Outlook may square them — OK |
| Status color alone | **Text + symbol** in body (“Warning: …”) — color not sole cue |
| Motion / dark class `.dark` | Prefer light-first; optional `prefers-color-scheme` carefully |
| Tailwind utility soup | Only if compiled/inlined by email pipeline (Maizzle etc.) — **one** compiler |

Export a small **email theme** object (not live CSS variables from the app runtime):

```ts
// packages/email/theme.ts — illustrative values; replace from design SSOT export
export const emailTheme = {
  brand: "#2563EB",       // map from --brand / --primary snapshot
  brandForeground: "#FFFFFF",
  canvas: "#F8FAFC",
  card: "#FFFFFF",
  foreground: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  danger: "#DC2626",
  success: "#16A34A",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  radiusPx: 6, // aligns to UDS radius-md authority-modern
  maxWidth: 560,
} as const;
```

Re-export when brand packs change ([`top-theming-multi-brand-2026.md`](../research/top-theming-multi-brand-2026.md)) — don’t freestyle per campaign.

---

## Step-by-step

### 1. Package layout

```text
packages/email/
  package.json          # react, @react-email/components, resend (or app-only resend)
  theme.ts
  components/
    Layout.tsx          # shell: logo, footer, max width
    PrimaryButton.tsx   # table-safe CTA
  templates/
    MagicLink.tsx
    PasswordReset.tsx
    Invite.tsx
    Receipt.tsx
  render.ts             # render → { html, text }
```

Keep email package **free of** `@uds/react` peer requirements.

### 2. Layout shell (React Email)

Use `@react-email/components` primitives (`Html`, `Head`, `Body`, `Container`, `Section`, `Text`, `Button`, `Hr`, `Img`, `Preview`).

```tsx
// Layout sketch — not a real UDS export
// <Html><Head/><Preview>{preview}</Preview>
//   <Body style={{ background: emailTheme.canvas, fontFamily: emailTheme.fontFamily }}>
//     <Container style={{ maxWidth, background: card, borderRadius, border }}>
//       <Img src={logoUrl} alt={productName} width={120} />
//       {children}
//       <Text style={{ color: muted, fontSize: 12 }}>
//         {productName} · <a href={supportUrl}>Support</a>
//         · You’re receiving this because of an account action.
//       </Text>
//     </Container>
//   </Body>
// </Html>
```

### 3. Transactional templates (minimum set)

| Template | Props | Notes |
|----------|-------|-------|
| **MagicLink** | `url`, `expiresMinutes` | Plain CTA; spoof-resistant copy |
| **PasswordReset** | `url`, `expiresMinutes` | Same; no marketing footer spam |
| **EmailVerify** | `url` | |
| **Invite** | `inviterName`, `orgName`, `url` | |
| **Receipt / invoice ready** | `amount`, `url` | Link to app billing ([billing guide](./billing-stripe-shell.md)) |
| **Security alert** | `summary`, `when`, `supportUrl` | Extra-clear; no mystery gradients |

Auth/security emails: **plain & clear** — anti-phish patterns ([email HTML research](../research/top-email-html-2026.md)).

### 4. Primary CTA pattern

- One primary button (brand background + contrast foreground).
- Always include **raw URL** as text fallback under the button (clients break buttons; users verify domain).
- Absolute HTTPS links only.

### 5. Render helper

```ts
// render.ts sketch
// import { render } from "@react-email/render";
// export async function renderMagicLink(props) {
//   const element = <MagicLink {...props} />;
//   const html = await render(element);
//   const text = await render(element, { plainText: true });
//   return { html, text };
// }
```

Always send **multipart** html + text.

### 6. Send via Resend (server only)

```ts
// server action / worker — sketch
// import { Resend } from "resend";
// const resend = new Resend(process.env.RESEND_API_KEY);
// await resend.emails.send({
//   from: "Product <noreply@yourdomain.com>",
//   to,
//   subject: "Reset your password",
//   html,
//   text,
// });
```

- Call from Better Auth email hooks, tRPC mutations, or a job queue ([`top-caching-queues-2026.md`](../research/top-caching-queues-2026.md)) — not from React client with the API key.
- Idempotency: avoid double-send on retries (store last message id / use provider idempotency if available).

### 7. Wire auth

Connect provider “send email” callback → render template → Resend ([`auth-ui-uds.md`](./auth-ui-uds.md)).  
Product UI after “email sent” uses UDS success empty state (“Check your inbox”) — not Resend’s dashboard UI.

### 8. Deliverability basics

| Item | Action |
|------|--------|
| Domain auth | SPF + DKIM; DMARC policy path |
| Streams | Transactional vs marketing separation as volume grows |
| Bounce/complaint | Webhooks → suppress bad addresses |
| From name | Stable product name; no spoofy “Security Team Google” |
| Link domain | Prefer your domain redirects |

Details: [`top-email-deliverability-2026.md`](../research/top-email-deliverability-2026.md).

### 9. Preview & QA

- React Email dev preview for layout.
- Send to yourself on Gmail, Apple Mail, Outlook web/desktop before launch.
- Check dark mode, image blocking (alt text), and plain-text part.

---

## UDS UI states (in-app, not in mailbox)

Email is async. The **app** still needs states:

| User action | Loading | Success | Error |
|-------------|---------|---------|-------|
| Request magic link / reset | Button pending | “Check your email” card + resend cooldown | Alert: rate limit / invalid email |
| Invite teammate | Pending | Toast/inline success | Alert + retry |
| Resend verification | Cooldown timer | Confirmation | Failure Alert |

Mailbox itself: no interactive UDS components — static HTML only.

**Status in email body:** write “Success:” / “Action required:” in text; do not rely on green/red alone.

---

## Security notes

| Rule | Why |
|------|-----|
| `RESEND_API_KEY` server-only | Full send abuse if leaked |
| Short-lived auth tokens in links | Stolen inbox / forwarded mail |
| HTTPS links + predictable paths with unguessable tokens | Open redirects / token leak via Referer — be careful |
| No secrets in email body | Forwarding / logging |
| Generic copy where required | Account enumeration |
| Don’t put session cookies in email | N/A but never “click to auto-login forever” without expiry |
| Separate marketing consent | Legal + deliverability |
| Template injection | Escape user-provided names in HTML |

---

## Verify

- [ ] Domain verified; test send arrives (not spam for internal tests).
- [ ] Every template has **html + text**.
- [ ] CTA + raw URL both present; logo has **alt**.
- [ ] Brand hex matches exported SSOT (not random campaign purple).
- [ ] Auth emails readable with images blocked.
- [ ] App UI: success/error after “send email” actions.
- [ ] Key not in client bundle / Storybook public env.
- [ ] Unsubscribe only on marketing — not required on pure transactional, but footer still identifies product.

```bash
# example local checks (adapt to your package scripts)
pnpm --filter @your/email build
# optional: node scripts/send-test-email.mjs  (server env loaded)
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`auth-ui-uds.md`](./auth-ui-uds.md) | Magic link / reset UX |
| [`billing-stripe-shell.md`](./billing-stripe-shell.md) | Receipt / invoice emails |
| [`trpc-query-uds.md`](./trpc-query-uds.md) | Server mutations that trigger send |
| [`compose-fullstack-local.md`](./compose-fullstack-local.md) | Local app env for keys |

---

## Decision block template

```text
Decision: Transactional email = Resend + React Email
Theme: hex export from UDS brand (not live CSS vars in clients)
Rejected: dual MJML + RE; vendor drag-drop as SSOT for auth mail
```
