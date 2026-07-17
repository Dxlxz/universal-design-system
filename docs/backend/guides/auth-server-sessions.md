# Auth: server sessions

**Purpose:** Implement **first-party server sessions** (session row + httpOnly cookie) for TypeScript APIs — or adopt **Better Auth** without dual session stores.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md) · [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`cors-cookies-csrf.md`](./cors-cookies-csrf.md) · [`rbac-server.md`](./rbac-server.md) · [`api-keys.md`](./api-keys.md) · UI: [`auth-ui-uds.md`](../../guides/auth-ui-uds.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| One session SSOT in **your DB** (or Redis) | JWT-in-localStorage as default web session |
| httpOnly cookie transport | Dual Clerk cookie + home-grown session |
| Rotate session on login / privilege change | Eternal sessions without expiry |
| Clear logout / revoke | “Stateless” forever without revocation story |

---

## Defaults

| Decision | Default |
|----------|---------|
| Library (greenfield self-host) | **Better Auth** ⭐ — [`top-auth-libraries-2026.md`](../../research/top-auth-libraries-2026.md) |
| DIY when | You need full control / custom IdP glue |
| Cookie | `HttpOnly` + `Secure` (prod) + `SameSite=Lax` ⭐ |
| Session id | Opaque random (32+ bytes) — store **hash** server-side |
| TTL | Sliding 14d or absolute 7–30d — product choice |

**Do not invent `@uds/auth`.** Use Better Auth, or plain Hono/Fastify + Drizzle/Prisma.

---

## Hard rules

1. **One session system** for browser users.
2. **Passwords** hashed with modern KDF (Argon2id / scrypt / bcrypt cost-appropriate).
3. **Never** log raw session tokens or passwords.
4. **Rate-limit** login + password reset — [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md).
5. **CSRF** if cookie sessions cross-site — [`cors-cookies-csrf.md`](./cors-cookies-csrf.md).
6. Authorization is separate — [`rbac-server.md`](./rbac-server.md).

---

## Architecture sketch

```text
Browser
  Cookie: session=<opaque>
       │
       ▼
API middleware
  hash(token) → sessions table → user (+ memberships)
       │
       ▼
Context: { userId, sessionId, roles… }
       │
       ▼
Route / service (authz checks)
```

---

## Step-by-step (DIY minimal)

### 1. Tables (sketch)

```ts
// Drizzle sketch
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  userAgent: text("user_agent"),
  ip: text("ip"),
});
```

### 2. Token helpers

```ts
// modules/auth/session-token.ts
import { createHash, randomBytes } from "node:crypto";

export function newSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
```

Store **hash only**; cookie holds raw token.

### 3. Password hashing

```ts
// modules/auth/password.ts — example with @node-rs/argon2 or bcrypt
import { hash, verify } from "@node-rs/argon2";

export async function hashPassword(password: string) {
  return hash(password, {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

export async function verifyPassword(passwordHash: string, password: string) {
  return verify(passwordHash, password);
}
```

### 4. Create session on login

```ts
export async function login(
  db: Db,
  input: { email: string; password: string; userAgent?: string; ip?: string },
) {
  const user = await findUserByEmail(db, input.email.toLowerCase());
  // constant-ish failure message
  if (!user || !(await verifyPassword(user.passwordHash, input.password))) {
    throw Errors.unauthorized("Invalid credentials");
  }

  const token = newSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);

  await db.insert(sessions).values({
    userId: user.id,
    tokenHash,
    expiresAt,
    userAgent: input.userAgent,
    ip: input.ip,
  });

  return { token, expiresAt, user: { id: user.id, email: user.email, name: user.name } };
}
```

### 5. Set cookie (Hono)

```ts
import { setCookie, deleteCookie, getCookie } from "hono/cookie";

// after login
setCookie(c, "session", token, {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "Lax",
  path: "/",
  expires: expiresAt,
});
```

### 6. Middleware: load session

```ts
import { createMiddleware } from "hono/factory";

export const loadSession = createMiddleware(async (c, next) => {
  const token = getCookie(c, "session");
  if (!token) {
    c.set("user", null);
    c.set("session", null);
    return next();
  }

  const row = await findSessionByTokenHash(db, hashToken(token));
  if (!row || row.revokedAt || row.expiresAt < new Date()) {
    deleteCookie(c, "session", { path: "/" });
    c.set("user", null);
    c.set("session", null);
    return next();
  }

  c.set("user", row.user);
  c.set("session", { id: row.id, csrfToken: row.csrfToken });
  await next();
});

export const requireUser = createMiddleware(async (c, next) => {
  if (!c.get("user")) throw Errors.unauthorized();
  await next();
});
```

### 7. Logout / revoke

```ts
export async function logout(db: Db, sessionId: string) {
  await db
    .update(sessions)
    .set({ revokedAt: new Date() })
    .where(eq(sessions.id, sessionId));
}

// route
deleteCookie(c, "session", { path: "/" });
```

Offer “revoke all sessions” on password change.

### 8. Password change → session rotation

```ts
await db.transaction(async (tx) => {
  await tx.update(users).set({ passwordHash: await hashPassword(newPassword) }).where(...);
  await tx.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.userId, userId));
});
// issue fresh session cookie for current browser only
```

### 9. Better Auth path (recommended greenfield)

```ts
// sketch — follow Better Auth docs for your framework adapter
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: { enabled: true },
  // session cookie settings, plugins: 2FA, orgs, ...
});

// Hono: mount auth.handler on /api/auth/*
```

Still: UI chrome is **UDS**, not vendor widgets — [`auth-ui-uds.md`](../../guides/auth-ui-uds.md).

### 10. Context for RBAC / tenant

```ts
// after session load
const memberships = await listMemberships(db, user.id);
// active tenant from cookie/header validated against memberships
c.set("authz", { userId: user.id, tenantId, role });
```

See [`rbac-server.md`](./rbac-server.md) · [`rls-postgres.md`](./rls-postgres.md).

---

## JWT vs server session

| | Server session ⭐ web | JWT access token |
|--|----------------------|------------------|
| Revoke | Immediate | Needs short TTL + denylist |
| Size | Cookie small opaque | Claims bloat risk |
| API partners | Prefer API keys / OAuth | Common for mobile/SPA bearer |
| Default browser app | **Session cookie** | Optional companion access token |

---

## Verify checklist

- [ ] Cookie flags correct in prod (`Secure`, `HttpOnly`, `SameSite`)
- [ ] Session token not stored plaintext in DB
- [ ] Login rate-limited; generic error message
- [ ] Logout revokes server row **and** clears cookie
- [ ] Password change revokes other sessions
- [ ] Expired sessions rejected
- [ ] CSRF strategy documented for your cookie model
- [ ] Only one auth session system in the browser app
- [ ] `/v1/me` returns user without secrets (`passwordHash` never)

---

## Security notes

| Topic | Practice |
|-------|----------|
| **Session fixation** | New session id at login |
| **XSS** | CSP + HttpOnly; still treat XSS as account takeover risk |
| **HTTPS** | Mandatory in prod for Secure cookies |
| **Secret** | Signing keys / Better Auth secrets from env — [`top-secrets-config-2026.md`](../../research/top-secrets-config-2026.md) |
| **MFA** | Plan passkeys/TOTP before scale — Better Auth plugins |
| **Email** | Reset links single-use, short TTL — [`top-email-notifications-2026.md`](../../research/top-email-notifications-2026.md) |

---

## Related

- API keys (non-browser): [`api-keys.md`](./api-keys.md)
- Impersonation: [`impersonation.md`](./impersonation.md)
- CORS/CSRF: [`cors-cookies-csrf.md`](./cors-cookies-csrf.md)
