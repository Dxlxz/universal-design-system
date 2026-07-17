# CORS, cookies, and CSRF

**Purpose:** Configure **CORS**, **httpOnly cookies**, and **CSRF defenses** correctly for browser SPAs and same-site apps — without “allow `*` + credentials” debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · [`top-backend-http-frameworks-2026.md`](../../research/top-backend-http-frameworks-2026.md) · [`top-cookie-consent-privacy-2026.md`](../../research/top-cookie-consent-privacy-2026.md) · [`top-dns-cdn-waf-2026.md`](../../research/top-dns-cdn-waf-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`auth-server-sessions.md`](./auth-server-sessions.md) · [`api-keys.md`](./api-keys.md) · UI auth: [`auth-ui-uds.md`](../../guides/auth-ui-uds.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Explicit origin allowlist | `Access-Control-Allow-Origin: *` with credentials |
| Session cookies that browsers treat safely | Tokens in `localStorage` as the default session |
| CSRF covered for cookie sessions | Ignoring CSRF because “we use JSON” |
| Clear split: browser session vs API keys | One auth mode for everything |

---

## Pick your browser model

| Model | Session transport | CORS | CSRF risk |
|-------|-------------------|------|-----------|
| **A. Same site** (Next BFF / same origin) | Cookie | Often N/A (same origin) | Still care on state-changing forms if cookie auth |
| **B. SPA on `app.example.com`, API on `api.example.com`** | Cookie `SameSite=None; Secure` **or** bearer | **Required** + credentials | **High** for cookies |
| **C. SPA + Bearer in memory** | `Authorization` header | CORS without credentials often OK | Low CSRF (no auto cookie) — XSS still fatal |
| **D. Partners / CLI** | API keys / OAuth tokens | Narrow or none | N/A browser CSRF |

**Default product web:** prefer **same-site** or **B with disciplined cookies + CSRF**. Prefer **not** long-lived tokens in `localStorage`.

---

## Hard rules

1. **Never** `Allow-Origin: *` **with** `Allow-Credentials: true` (invalid / broken).
2. **Reflect only allowlisted origins** — not the raw `Origin` header unchecked.
3. Cookie sessions: **`HttpOnly` + `Secure` (prod) + explicit `SameSite`**.
4. Cookie sessions cross-site: implement **CSRF** (double-submit or synchronizer token) or use **SameSite=Lax** same-site only.
5. API keys: **header**, not cookies — [`api-keys.md`](./api-keys.md).

---

## Step-by-step

### 1. Origin allowlist

```ts
// lib/cors-origins.ts
import { z } from "zod";

const originsSchema = z.string().transform((s) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean),
);

export function loadAllowedOrigins(envValue: string | undefined, nodeEnv: string): string[] {
  if (!envValue) {
    if (nodeEnv === "production") throw new Error("CORS_ORIGINS required in production");
    return ["http://localhost:5173", "http://localhost:3000"];
  }
  return originsSchema.parse(envValue);
}

export function resolveOrigin(requestOrigin: string | undefined, allowed: string[]): string | null {
  if (!requestOrigin) return null;
  return allowed.includes(requestOrigin) ? requestOrigin : null;
}
```

```bash
# .env.example
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
# prod: CORS_ORIGINS=https://app.example.com
```

### 2. Hono CORS

```ts
import { cors } from "hono/cors";
import { loadAllowedOrigins } from "./lib/cors-origins.js";

const allowed = loadAllowedOrigins(process.env.CORS_ORIGINS, process.env.NODE_ENV ?? "development");

app.use(
  "*",
  cors({
    origin: (origin) => (allowed.includes(origin) ? origin : ""),
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Request-Id", "X-CSRF-Token"],
    exposeHeaders: ["X-Request-Id", "Retry-After"],
    credentials: true, // only if you use cookies cross-origin
    maxAge: 600,
  }),
);
```

If you use **bearer-only** and no cookies, set `credentials: false` and you may omit cookie-related headers.

### 3. Fastify CORS

```ts
import cors from "@fastify/cors";

await app.register(cors, {
  origin: (origin, cb) => {
    if (!origin || allowed.includes(origin)) cb(null, true);
    else cb(new Error("Not allowed by CORS"), false);
  },
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id", "X-CSRF-Token"],
});
```

### 4. Session cookie attributes

```ts
// Set-Cookie sketch (framework cookie helpers wrap this)
const sessionCookie = {
  name: "session",
  value: rawSessionId, // or signed sealed value
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const, // "none" if true cross-site SPA + Secure
  path: "/",
  // domain: ".example.com", // only if you know you need subdomain sharing
  maxAge: 60 * 60 * 24 * 14, // align with server session TTL
};
```

| Attribute | Guidance |
|-----------|----------|
| `HttpOnly` | Always for session ids |
| `Secure` | Always in production (HTTPS) |
| `SameSite=Lax` | ⭐ Default same-site / most first-party apps |
| `SameSite=None` | Cross-site SPA cookie; **requires Secure** + CSRF strategy |
| `Domain` | Omit unless subdomain SSO is intentional |

Sessions: [`auth-server-sessions.md`](./auth-server-sessions.md).

### 5. CSRF strategies (cookie auth)

#### Option A — SameSite=Lax + same-site only (simplest)

If UI and API share a parent site strategy where cross-site POSTs don’t send cookies in the dangerous cases you care about, **Lax** reduces risk. Still validate `Origin`/`Referer` on mutations for defense in depth.

#### Option B — Double-submit CSRF token ⭐ common SPA pattern

1. Server issues readable `csrf` cookie (**not** HttpOnly) or returns token in bootstrap payload.
2. Client sends `X-CSRF-Token` header on mutations.
3. Server checks header === cookie/session-stored token.

```ts
// middleware sketch
import { createMiddleware } from "hono/factory";
import { Errors } from "../lib/errors.js";

const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);

export const csrf = createMiddleware(async (c, next) => {
  if (SAFE.has(c.req.method)) return next();

  // Cookie session present?
  const session = c.get("session");
  if (!session) return next(); // unauthenticated mutations handled by authz

  const header = c.req.header("x-csrf-token");
  const expected = session.csrfToken;
  if (!header || !expected || header !== expected) {
    throw Errors.forbidden("CSRF token mismatch");
  }
  await next();
});
```

#### Option C — Synchronizer token in server session only

Store CSRF secret only server-side; client gets token via `GET /v1/auth/csrf` (JSON). Compare header to session.

### 6. Origin check on mutations (defense in depth)

```ts
export function assertOrigin(requestOrigin: string | undefined, allowed: string[]) {
  if (!requestOrigin || !allowed.includes(requestOrigin)) {
    throw Errors.forbidden("Invalid origin");
  }
}
```

Use on cookie-authenticated state changes when cross-site is in play.

### 7. Client fetch sketch (SPA)

```ts
// credentials required for cookies
await fetch(`${API}/v1/projects`, {
  method: "POST",
  credentials: "include",
  headers: {
    "content-type": "application/json",
    "x-csrf-token": csrfToken,
  },
  body: JSON.stringify(payload),
});
```

### 8. When to skip CSRF

| Auth | CSRF needed? |
|------|----------------|
| httpOnly session cookie (browser) | **Yes** (or strict same-site design) |
| `Authorization: Bearer` from memory/app | **No** classic CSRF (XSS still critical) |
| API key header (server-to-server) | **No** |
| Mobile native secure storage bearer | **No** browser CSRF |

---

## Preflight checklist (CORS)

Browsers send `OPTIONS` first when cross-origin + non-simple requests.

- [ ] API answers OPTIONS with 204/200 and correct ACAO/ACAH
- [ ] Actual request includes `credentials: 'include'` only if cookies used
- [ ] Custom headers listed in `allowHeaders`
- [ ] No wildcard origin with credentials

---

## Verify checklist

- [ ] Production `CORS_ORIGINS` is explicit HTTPS app origins
- [ ] Disallowed origin cannot read responses (browser enforces; server still doesn’t reflect junk)
- [ ] Session cookie: HttpOnly + Secure (prod) + SameSite set intentionally
- [ ] Cookie auth mutations require CSRF **or** documented same-site-only model
- [ ] API key routes do not depend on CORS from random browsers
- [ ] Logout clears session cookie (`Max-Age=0`)
- [ ] Staging origin allowlist separate from prod

---

## Security notes

| Topic | Practice |
|-------|----------|
| **XSS** | HttpOnly cookies don’t stop XSS from *using* the session via the browser; CSP + sanitization still required — [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) |
| **Subdomains** | `Domain=.example.com` expands blast radius of XSS on any subdomain |
| **Third-party cookies** | Browser partitions break brittle cross-site cookie designs — prefer same-site BFF when possible |
| **Privacy** | Non-essential cookies may need consent UX — [`top-cookie-consent-privacy-2026.md`](../../research/top-cookie-consent-privacy-2026.md) |
| **Logging** | Never log full `Cookie` headers |

---

## Related

- Sessions: [`auth-server-sessions.md`](./auth-server-sessions.md)
- API keys: [`api-keys.md`](./api-keys.md)
- Errors: [`error-handling-api.md`](./error-handling-api.md)
