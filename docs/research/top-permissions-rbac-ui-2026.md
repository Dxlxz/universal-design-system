# Top permissions, RBAC & authorization UI (2026 research)

**Purpose:** Design **authorization models and permission-aware UI** for UDS apps — RBAC vs ABAC, gated nav, disabled vs hidden actions, “request access” empty states, permission hooks — without treating the client as a security boundary.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Permissions control *capability*, not *brand chrome*. Gated screens still use `@uds/react` / `.uds-*`. Unauthorized, empty, loading, and error are **first-class states** (icon + label + color — never emoji-only or color alone). **Server is truth.** UI gates are UX only.  
**Default:** **RBAC (roles + permissions)** for most products; add **ABAC/resource rules** when ownership, tenant, or attribute policy is real. **One permission model + one evaluation path** — never dual “admin flags” and “roles” as twin SSOT.

Sources: NIST RBAC/ABAC notes, Casbin / OSO / Cedar patterns, multi-tenant SaaS authz cookbooks, OWASP access-control cheat sheet, Auth0/WorkOS FGA product guides, frontend permission-hook patterns 2025–2026.

---

## Core problems (don’t mix them)

| Problem | Examples | Prefer |
|---------|----------|--------|
| **Who can do what** | Admin vs member vs viewer | Roles → permissions catalog |
| **Who owns this row** | “Only author can delete” | Resource rules / ABAC on top of RBAC |
| **Which tenant** | Org A must not see Org B | Tenant scope on every query + role |
| **Nav clutter** | 40 items user can’t use | Permission-aware nav filter |
| **Discoverability** | User doesn’t know feature exists | Disabled + tooltip *or* “request access” empty |
| **Security theater** | Hide button, API still open | Server enforcement always |
| **Client-only checks** | `if (role === 'admin')` in React only | Policy evaluated server-side; client mirrors |

**Hard rule:** **Authorization is enforced on the server (API, RLS, edge).** Client permission hooks only shape UX. Hiding a nav link is not security.

---

## RBAC vs ABAC vs hybrids

| Model | Definition | Best for | Cost |
|-------|------------|----------|------|
| **RBAC** | User → Role(s) → Permissions | SaaS dashboards, admin/member/viewer | ⭐ **Default** — simple, greppable |
| **ABAC** | Attributes (user, resource, env) → policy | Fine-grained, context-heavy | Higher design + eval cost |
| **ReBAC / relationship** | Graph of relations (“owner of”, “member of”) | Docs, folders, sharing | Graph/FGA ops |
| **RBAC + resource rules** | Roles for actions; ownership for instance | Most B2B products | ⭐ **Pragmatic default hybrid** |
| **ACL only** | Per-object allow lists | Tiny apps | ❌ Scales poorly alone |

| Signal | Lean **RBAC** | Lean **ABAC / ReBAC** |
|--------|---------------|------------------------|
| Roles fit on a napkin | Yes | No — “if manager of region AND …” |
| Permissions are product features | Yes (`billing:write`) | Still yes — attributes add *when* |
| Sharing / collab on objects | Light | Heavy (Google Docs–like) |
| Multi-tenant membership | Roles *within* tenant | + tenant attributes always |
| Compliance audit of “why denied” | Role catalog logs | Policy decision logs |

**UDS stance:** Start **RBAC + tenant scope**. Add resource-level checks when product requires ownership. Don’t invent a second design system for “admin UI.”

---

## Hard rules

| Rule | Why |
|------|-----|
| **Server is source of truth** | Client checks are spoofable |
| **Deny by default** | Unknown permission → no access |
| **Permissions are stable strings** | `project:delete` not ad-hoc booleans everywhere |
| **Roles group permissions** | Don’t assign 40 raw perms per user in product UI |
| **Tenant isolation is not optional** | Multi-tenant: scope every read/write |
| **UI gate ≠ authz** | Hide/disable for UX; API must still 403 |
| **One evaluation API shape** | `can(user, action, resource?)` — not 12 helper styles |
| **Loading / error / empty for gated UI** | Bootstrap perms before painting privileged chrome |
| **Status = icon + label + color** | Unauthorized screens use UDS danger/neutral patterns |
| **No dual permission systems** | Don’t mix “isAdmin flag” + roles + feature flags as three truths |
| **Audit sensitive denies** | Especially admin and billing |

---

## Top patterns & tools (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **RBAC + permission catalog** | Model | Most SaaS products | ⭐ **Default model** |
| **2** | **`can()` / permission hooks** | Client UX API | Gated buttons, nav, routes | ⭐ Mirror server policy shape |
| **3** | **Server middleware / guards** | Enforcement | API routes, loaders, tRPC middleware | ⭐ **Required** |
| **4** | **Postgres RLS / tenant filters** | Data plane | Multi-tenant row isolation | ⭐ When DB is multi-tenant |
| **5** | **Casbin** | Policy engine | Enforcer + adapters; RBAC/ABAC models | ⭐ When policy lives as code/files |
| **6** | **OSO / Polar** | Policy-as-code | Expressive rules, resource auth | Strong when policies grow complex |
| **7** | **Cedar / AWS Verified Permissions** | Policy language | AWS-native, auditable policies | Enterprise / AWS |
| **8** | **OpenFGA / Zanzibar-style** | Relationship graph | Fine-grained sharing at scale | When ReBAC is the product |
| **9** | **Auth provider org roles** | Hosted | Clerk/WorkOS org roles as *input* | Use as claims; map to *your* perms |
| **10** | **Custom domain roles table** | Homegrown | Small/medium products | ⭐ Fine early — keep catalog explicit |

**Honorable:** Permit.io, Cerbos, SpiceDB, Casdoor, Keycloak Authorization Services, Supabase RLS policies, Better Auth org plugins (map roles → your perms), feature flags for *rollout* (not authz — see `top-feature-flags-2026.md`).

**Not this doc:** Full IdP / IAM product bake-off (Okta, Azure AD) — see [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md). Here: **app authorization + UI**.

---

## Comparison matrix — engines & approaches

| Approach | Expressiveness | Ops | Multi-tenant | UI coupling | Debt risk |
|----------|----------------|-----|--------------|-------------|-----------|
| **Custom RBAC tables** | Med | Low | You implement | Low (API shape) | **Low** if catalog stays clean |
| **Casbin** | High (model file) | Med | Adapters | None | Low–Med |
| **OSO / Polar** | High | Med | Yes patterns | None | Low–Med |
| **Cedar / AVP** | High | AWS ops | Yes | None | Med lock-in |
| **OpenFGA / Zanzibar** | Very high (graph) | Higher | Strong | None | Med if overkill |
| **Provider org roles only** | Low–Med | Low | Provider-scoped | Tempting to bind UI to vendor | **Med** if vendor = SSOT forever |
| **Client-only role strings** | Low | “Easy” | Broken | High | **High** — not security |

---

## Role model (product-shaped)

### Canonical shapes

| Shape | Roles (example) | Notes |
|-------|-----------------|-------|
| **B2B SaaS org** | `owner` · `admin` · `member` · `billing` · `viewer` | Roles **per tenant/org** |
| **Internal admin** | `superadmin` · `support` · `ops` · `readonly` | Separate from customer roles |
| **Project-scoped** | Org role + project `lead` / `contributor` | Two layers; don’t flatten early |
| **Marketplace** | `buyer` · `seller` · `platform_admin` | Different product surfaces |

### Permission catalog (examples)

| Permission | Meaning | Typical roles |
|------------|---------|---------------|
| `org:read` | View org settings | member+ |
| `org:write` | Edit org settings | admin, owner |
| `members:invite` | Invite users | admin, owner |
| `billing:read` | See invoices | billing, owner |
| `billing:write` | Change plan / payment | billing, owner |
| `project:create` | Create project | member+ |
| `project:delete` | Delete project | admin / owner / project lead |
| `audit:read` | Security log | admin, owner |

**Naming:** `resource:action` or `namespace.action` — pick one convention and freeze it. Permissions are product API; renaming is a migration.

### Multi-tenant rules

| Rule | Practice |
|------|----------|
| **Membership** | User has roles *inside* tenant(s), not a global “admin” for all orgs |
| **Active tenant** | Session/context carries `tenantId`; never accept tenant only from client body without check |
| **Cross-tenant** | Platform operators use a separate superadmin path with audit |
| **Invites** | Pending invite is not membership; UI shows “pending” status (icon + label) |
| **Data queries** | `WHERE tenant_id = ?` or RLS — every list/detail |

---

## Deep dives

### 1. Server-side enforcement ⭐ non-negotiable

| | |
|--|--|
| **What** | Every mutating and sensitive read path checks policy before side effects |
| **Where** | tRPC middleware, route handlers, loaders, server actions, RLS |
| **Response** | `401` unauthenticated · `403` authenticated but forbidden · never 200 with empty “secret” |
| **Debt** | **Lowest** when centralized |
| **Anti-pattern** | “We hide the button so it’s fine” |

```text
Request → authenticate session → resolve tenant → load roles/perms
        → can(action, resource)? → handler : 403 + audit
```

**UDS:** Map 403 pages/toasts to status **danger** or **neutral** with clear next step (switch org, request access, contact admin) — not a blank shell.

---

### 2. Permission hooks & client API ⭐ UX mirror

| | |
|--|--|
| **What** | `usePermission()` / `can('project:delete')` / `<Can permission="…">` |
| **Pros** | Consistent gates; testable; nav and buttons share logic |
| **Cons** | Stale client cache if roles change mid-session |
| **Debt** | Low if **same permission strings** as server |
| **Pair with** | Session bootstrap payload or TanStack Query for `me.permissions` |
| **Refresh** | Revalidate on focus / after role change / org switch |

```tsx
// Shape only — product implements against server truth
const canDelete = useCan("project:delete", { projectId });
// Button: disabled={!canDelete} or hidden per matrix below
```

**Never** compute “isAdmin” from a hardcoded email list in the client.

---

### 3. Casbin ⭐ policy engine when models grow

| | |
|--|--|
| **What** | Access control library: model (RBAC/ABAC/…) + policy + enforcer |
| **Pros** | Explicit model; multi-language; adapters for storage |
| **Cons** | Model design skill; not a full IdP |
| **Choose when** | Policies outgrow ad-hoc `if` chains; want file/DB policies |
| **Avoid when** | Three roles and ten permissions total — a table is enough |
| **UDS** | Engine is backend; UI still consumes boolean/`can` results |

---

### 4. OSO / Polar ⭐ expressive application authz

| | |
|--|--|
| **What** | Policy-as-code for application authorization (resource-oriented) |
| **Pros** | Readable policies; good for “user can edit if owner or org admin” |
| **Cons** | Another runtime/skill; keep product policies versioned |
| **Choose when** | Resource rules dominate and you want them out of spaghetti services |
| **UDS** | No UI kit impact — only empty/403 states |

---

### 5. OpenFGA / Zanzibar-style ⭐ relationship-heavy products

| | |
|--|--|
| **What** | Store relationships; check `user:U relation object:O` |
| **Pros** | Scales sharing/collab models; proven pattern |
| **Cons** | Operational + conceptual cost; overkill for simple SaaS RBAC |
| **Choose when** | Folders, shares, inherited permissions are core product |
| **Avoid when** | Org admin/member/viewer is the whole story |

---

### 6. Auth provider roles (Clerk / WorkOS / Better Auth orgs)

| | |
|--|--|
| **What** | Hosted or library org/member roles as **claims input** |
| **Pros** | Fast B2B membership UX |
| **Cons** | Vendor role names ≠ product permission catalog |
| **Rule** | Map provider role → **your** permission set server-side |
| **Debt** | **Med** if components call `user.publicMetadata.role` ad-hoc |

---

## Gated navigation

| Pattern | When | Notes |
|---------|------|-------|
| **Filter nav by permission** | Item needs capability to use | ⭐ Default for primary nav |
| **Show locked item** | Upsell / request access | Secondary; use lock icon + label, not emoji-only |
| **Separate admin app/shell** | High-risk ops tools | Still same design system tokens |
| **Search/command palette filter** | Power users | Filter actions by `can()` too |

**Hard rule:** Deep links to gated routes must hit the **same** server/layout guard as nav. Filtering the sidebar alone is insufficient (see [`top-routing-2026.md`](./top-routing-2026.md)).

| Nav state | UI |
|-----------|-----|
| Allowed | Normal item; active = semantic primary |
| Loading perms | Skeleton nav or conservative safe set |
| Denied (hidden) | Omitted from list |
| Denied (discoverable) | Disabled + “Requires admin” or link to request |

---

## Disabled vs hidden actions

| Choose **hide** when | Choose **disable** when |
|----------------------|-------------------------|
| User should not know / no upgrade path | Discoverability matters |
| Clutters dense toolbars | User expects the action to exist |
| Security-sensitive ops surfaces | Explains *why* (tooltip / helper) |
| Role will never gain access | Soft upgrade / request access flow |

| Never | Why |
|-------|-----|
| Disable only, API open | Trivial bypass |
| Hide only, no 403 page on deep link | Confused empty or data leak flash |
| Tooltip with color alone | Status needs icon + label + color |
| Grey out everything forever | Frustration — provide path (request, upgrade, switch role) |

**Destructive actions:** Prefer hide for users who never get `*:delete`; disable + confirm dialog for users who have it.

---

## “Request access” & unauthorized empty states

| State | Pattern |
|-------|---------|
| **No permission on page** | Full empty/unauthorized: heading, short explanation, primary CTA (request / contact admin / switch org) |
| **No permission on widget** | Card empty with neutral status; don’t show fake data |
| **Request access** | Form or one-click request → toast success; list pending status in settings |
| **Pending request** | Status **info** or **pending→info** alias: icon + “Pending approval” |
| **Denied request** | Status **danger** or neutral + next steps |
| **Wrong tenant** | Explicit “You’re in Org A; this belongs to Org B” — not generic 404 if product allows |

**UDS empty anatomy:**

```text
[icon] Title
Short description (what’s missing / why)
Primary action · Secondary (docs / contact)
Optional: status chip (neutral | info | warning)
```

Never: silent blank main; spinner forever; emoji 🚫 as the only signal.

---

## Permission bootstrap & loading

| Phase | UI |
|-------|-----|
| **Session known, perms loading** | Shell skeleton; don’t flash admin then yank |
| **Perms ready** | Paint gated nav/actions |
| **Perms failed** | Error state + retry; fail closed for privileged |
| **Org switch** | Re-bootstrap; clear prior tenant cache |

**Fail closed** for billing, delete, member admin. **Fail soft** for cosmetic badges only if product accepts it (rare).

---

## Decision tree

```text
Is this security-sensitive or multi-tenant data?
  → YES: enforce on server (API + tenant scope / RLS) first
       Client can() is optional UX only

Roles fit admin/member/viewer (+ billing)?
  → YES: RBAC + permission catalog ⭐
  → Need ownership / share / graph?
       → RBAC + resource rules, or OpenFGA if sharing is core

Policy becoming long if/else chains?
  → Casbin / OSO / Cedar — still one can() to UI

Where does UI gate live?
  → Route/layout guard for pages
  → can() for buttons/menus
  → Filter nav + command palette

User lacks access but should discover feature?
  → Disable + explanation or “Request access” empty
  → Else hide

Already have feature flags?
  → Flags = rollout / experiments
  → Permissions = who may use — do not merge SSOT
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | RBAC permission catalog + server middleware + useCan() mirror |
| **Domain** | Authz / permissions UI |
| **Why** | Deny-by-default; tenant-scoped roles; one string catalog; UI never sole gate |
| **Rejected** | Client-only `role === 'admin'`; dual isAdmin flag + roles |
| **Debt risk** | Low |
| **Source** | docs/research/top-permissions-rbac-ui-2026.md |
```

---

## UDS UI notes

| Concern | Practice |
|---------|----------|
| **Tokens** | Surfaces `bg-background` / `card`; status semantic tokens only |
| **Unauthorized** | Dedicated empty or redirect + toast; status danger/neutral with **icon + label** |
| **Loading** | Skeleton for gated regions; no privilege flash |
| **Error** | Fetch perms failed → retry; don’t open privileged UI |
| **Empty (allowed but no data)** | Distinct from unauthorized (“No projects yet” vs “No access”) |
| **Forms** | Elevated card fills; disabled fields explain why |
| **A11y** | Disabled controls need name + reason (tooltip/`aria-describedby`); don’t rely on color |
| **Motion** | No decorative lock animations that ignore reduced-motion |
| **No dual systems** | One facade (`@uds/react`); no second “admin theme kit” |
| **Toasts** | One toast system for “Access requested” feedback |

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Hide button only as “security” | API still callable |
| `isAdmin` boolean + separate permission table | Twin SSOT |
| Global superuser role for all tenants | Cross-tenant blast radius |
| Permissions as free-text in UI config | Typos = auth holes |
| Feature flag == authorization | Different lifecycle & threat model |
| Different design system for admin | Dual chrome debt |
| Emoji-only access denied | Fails a11y and status rules |
| 403 page with no next action | Dead end UX |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Enforce on server every time | Trust the client role claim alone |
| Stable permission strings | Scatter magic role checks |
| Tenant-scope queries | “Filter in the UI” for isolation |
| Distinct unauthorized vs empty | Same blank table for both |
| Request-access / contact paths | Silent denial |
| Revalidate perms on org switch | Stale admin chrome after switch |
| Log admin denials/grants | Invisible privilege changes |
| Pair with route guards | Nav-only filtering |

---

## Accessibility

| Concern | Practice |
|---------|----------|
| Disabled why | Accessible name + description; not color-only grey |
| Unauthorized page | Landmark main; heading hierarchy; focus on heading or primary CTA |
| Live updates | If access granted mid-session, announce carefully — don’t spam |
| Icons | Decorative icons `aria-hidden`; text label carries meaning |
| Keyboard | Gated menus skip hidden items; disabled items not in tab order *or* focusable with explanation (pick one pattern and document) |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | Authentication & session; this doc = authorization after identity |
| [`top-routing-2026.md`](./top-routing-2026.md) | Layout/middleware protected routes |
| [`top-feature-flags-2026.md`](./top-feature-flags-2026.md) | Rollout ≠ authz; don’t dual-purpose |
| [`top-command-palette-overlays-2026.md`](./top-command-palette-overlays-2026.md) | Filter palette actions by `can()` |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Broader app security posture |
| [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) | RLS / tenant columns |

---

## References

- OWASP Access Control Cheat Sheet  
- NIST RBAC / ABAC overview materials  
- https://casbin.org — Casbin models & enforcers  
- OSO / Polar documentation — application-level authorization  
- OpenFGA / Zanzibar papers & docs — relationship-based access  
- AWS Cedar / Verified Permissions guides  
- Multi-tenant SaaS authorization patterns (tenant + role + resource) 2025–2026  
- Auth provider org-roles docs (map claims → product permissions)

**Last research pass:** 2026-07-17
