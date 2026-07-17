# Top multi-tenancy patterns (2026 research)

**Purpose:** Design **tenant isolation, org switchers, invitations, and tenant-scoped chrome** for UDS multi-tenant products — without leaking data across orgs or inventing a second admin design system.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS lock:** Tenant chrome is product UI — `@uds/react` / `.uds-*`, semantic tokens; org switcher in app shell; status = **icon + label + color**; empty/loading/error on member lists & invites; no dual DS for “admin vs tenant”; no emoji-only role badges.  
**Default:** **Shared DB + `tenant_id` (or org_id) on every row + RLS or equivalent server enforcement**; **RBAC within tenant**; **org switcher** in shell; invitations with explicit seat/role impact. Schema-per-tenant only when isolation/compliance demands it.

Sources: Multi-tenant SaaS architecture cookbooks (RLS vs schema vs database), Postgres RLS guides, WorkOS/Clerk org models, Auth0 org notes, invitation UX studies, OWASP access control, Stripe Connect-style platform tenancy analogies, B2B SaaS nav patterns 2025–2026.

**Companions:** [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) · [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) · [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) · [`top-billing-subscription-ux-2026.md`](./top-billing-subscription-ux-2026.md) · [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) · [`top-audit-logs-2026.md`](./top-audit-logs-2026.md)

---

## Core problems (don’t mix them)

| Problem | User thinks | Prefer |
|---------|-------------|--------|
| **Which org am I in?** | Wrong data risk | Always-visible tenant context |
| **Switch org** | “Where did my project go?” | Explicit switcher + route reload/scope |
| **Isolation** | Security / compliance | Server + DB enforcement, not UI hide |
| **Invite teammate** | “Did it work?” | Invite flow + pending state + email |
| **Roles in org** | “Why can’t I bill?” | RBAC within tenant |
| **Personal vs work** | Mixed contexts | Separate tenant or clear personal workspace |
| **Sub-accounts** | Agency / parent-child | Hierarchy model only if product needs it |
| **Billing owner** | Who pays | Subscription on tenant, not random user |

**Hard rule:** **Tenant scope is a security boundary.** UI filters are UX; **every query/mutation** must be tenant-scoped on the server (and ideally RLS).

---

## Hard rules

| Rule | Why |
|------|-----|
| **Tenant on every business row** | Or equivalent isolation unit |
| **Server enforces scope** | Client `orgId` is a hint, not trust |
| **One active tenant in session UX** | Ambiguous dual-context writes cause leaks |
| **Switcher is deliberate** | Changing tenant clears/reloads scoped caches |
| **RBAC is within tenant** | Global admin is a separate superuser path |
| **Invites are first-class** | Pending / expired / accepted states |
| **No dual admin chrome** | Same UDS kit for owner settings |
| **Status = icon + label + color** | Invite expired, seat full, suspended tenant |
| **URL may include tenant** | Shareable links that respect access |
| **Audit actor + tenant** | Who did what *in which org* |
| **Billing attaches to tenant** | Not free-floating user cards when B2B |
| **Deny by default** | Unknown tenant membership → no access empty |

---

## Isolation strategies (ranked for most SaaS)

| # | Strategy | Isolation strength | Ops cost | UDS / product stance |
|---|----------|-------------------|----------|----------------------|
| **1** | **Shared schema + `tenant_id` + RLS** | Strong if RLS airtight | Low–Med | ⭐ **Default** |
| **2** | **Shared schema + `tenant_id` + app-layer only** | Good if disciplined | Low | ⚠️ OK early; promote to RLS |
| **3** | **Schema per tenant** | Stronger blast-radius | High migrations | Compliance / noisy neighbors |
| **4** | **Database per tenant** | Strongest | **Very high** | Enterprise regulated niches |
| **5** | **Cell / shard by tenant cohort** | Scale isolation | High platform | Hypergrowth platforms |

| Signal | Lean **shared + RLS ⭐** | Lean **schema/DB per tenant** |
|--------|-------------------------|--------------------------------|
| Startup–growth B2B SaaS | Yes | Rarely |
| Strict data residency / contractual isolation | Maybe cells | Often |
| Per-tenant custom DB extensions | Hard | Easier |
| Migration complexity tolerance | Prefer shared | Must automate |

**Debt:** App-layer filters without tests/RLS → one missing `WHERE tenant_id = ?` is a breach-class bug.

---

## Pattern index (ranked defaults)

| # | Pattern | When | UDS stance |
|---|---------|------|------------|
| **1** | **Org switcher in app shell** | User ∈ multiple tenants | ⭐ **Default chrome** |
| **2** | **Active tenant in session + header** | All authenticated app | ⭐ Always show context |
| **3** | **Invite by email + role** | B2B teams | ⭐ **Default invite** |
| **4** | **Tenant-scoped nav** | Features differ by plan/role | ⭐ Filter + gate |
| **5** | **RLS (or equivalent) policies** | Postgres multi-tenant | ⭐ **Default data layer** |
| **6** | **URL tenant slug / id** | Shareable workspace links | ⭐ Strong for B2B |
| **7** | **Pending invitations inbox** | Manage sent invites | ⭐ With empty/error |
| **8** | **Suspend / leave org flows** | Lifecycle | Required for real products |
| **9** | **Personal workspace** | Hybrid prosumer | When product needs it |
| **10** | **Parent / child orgs** | Agencies, franchises | Only if roadmap real |

**Honorable:** Domain-captured join (`@acme.com` auto-join), SCIM provisioning, just-in-time SSO org mapping, tenant-branded login (enterprise), data export on leave, soft-delete tenant retention windows.

---

## Comparison matrix — tenancy UX chrome

| Element | Purpose | Placement | Notes |
|---------|---------|-----------|-------|
| **Org switcher ⭐** | Change active tenant | Sidebar header / top bar | Search when many orgs |
| **Tenant name + badge** | Orientation | Shell always | Truncate with tooltip |
| **Role chip** | “You’re Admin here” | Settings / switcher row | Icon + label |
| **Invite teammates** | Growth of tenant | Members settings | Seat-aware |
| **Tenant settings** | Billing, SSO, danger zone | Settings section | Permission-gated |
| **Create org** | New tenant | Switcher footer | One primary path |

**Rule:** After switch — **invalidate tenant-scoped client cache** (TanStack Query keys include `tenantId`). Do not show previous org’s list for one paint.

---

## Comparison matrix — invitation flows

| Step | UI | Status |
|------|-----|--------|
| **Create invite** | Email + role (+ seats warning) | Form validation |
| **Pending** | List: invited, role, expires | `info` / `neutral` |
| **Email CTA** | Accept link → auth → join | Secure token, single use |
| **Accepted** | Member row | Remove from pending |
| **Expired / revoked** | List state + resend | `warning` / `neutral` |
| **Seat full** | Block send or accept | `warning` + add seats CTA |
| **Wrong account** | “Signed in as X” conflict | Sign out / switch account |

| Invite anti-pattern | Why |
|---------------------|-----|
| Invite creates user with random password email only | Prefer magic link / SSO |
| Accept without showing which org | Context loss |
| No expire | Stale open doors |
| Role picker without permission to assign | Privilege escalation UX |

---

## Deep dives

### 1. Org switcher ⭐

| | |
|--|--|
| **Anatomy** | Trigger shows **current org**; menu lists orgs (name, optional role); create org; optional search |
| **A11y** | Combobox or menu pattern; keyboard; announce selection |
| **Many orgs** | Search/filter; recent orgs; avoid 200-item unfiltered dropdown |
| **Mobile** | Sheet or full-screen picker |
| **UDS** | Popover/Dropdown from facade — not a third menu library |

```text
Switch:
  select org → set active tenant (cookie/session/JWT claim)
  → navigate to tenant home or preserve path if authorized
  → reset query cache scope
  → close switcher; focus restore
```

| Do | Don’t |
|----|-------|
| Show current org always | Rely only on URL with no chrome |
| Confirm if unsaved dirty form | Silent switch mid-edit |
| Disable items user can’t access | List tenants they left |

---

### 2. Tenant-scoped navigation ⭐

| | |
|--|--|
| **What** | Nav items filtered by **membership + role + entitlements** |
| **Server** | Nav config can be client hints; **routes still authorize** |
| **Cross-tenant deep links** | If user lacks access → no-access empty (honest) or 404 policy |
| **Billing / members** | Often `admin`-only — hide or disable with reason |

**Pair:** [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md).

---

### 3. RLS vs application filters ⭐

| Layer | Responsibility |
|-------|----------------|
| **App / API** | Resolve active tenant; pass to DB session; validate membership |
| **RLS** | `USING (tenant_id = current_setting('app.tenant_id')::uuid)` style policies |
| **ORM** | Global filter helpers — **not** a substitute for RLS in high-assurance apps |
| **Tests** | Integration tests that attempt cross-tenant read/write must fail |

```text
Request:
  auth user → membership check → set tenant context
  → queries inherit scope
  → never trust client-only tenant header without membership verify
```

**Schema-per-tenant:** Use when legal isolation, per-tenant migrations, or noisy-neighbor isolation outweigh ops cost. Automate provision/migrate/teardown or drown.

---

### 4. URL design

| Pattern | Example | Pros | Cons |
|---------|---------|------|------|
| **Slug in path ⭐** | `/o/acme/projects` | Shareable, clear | Switch may change prefix |
| **Subdomain** | `acme.app.com` | Strong brand isolation | Cookie/CORS complexity |
| **Header / cookie only** | `/projects` | Clean paths | Weak share; easy to lose context |
| **Query param** | `?org=acme` | Easy | Ugly; cache bugs |

**Default:** Path slug or id **plus** shell chrome. Subdomain when enterprise vanity is sold.

---

### 5. Membership lifecycle

| Event | UX |
|-------|-----|
| **Create org** | Name → you become owner → optional invite |
| **Invite / accept** | See matrix above |
| **Role change** | Immediate permission refresh; toast |
| **Remove member** | Confirm; session loses tenant on next request |
| **Leave org** | Confirm; if last owner, block or transfer |
| **Delete org** | Danger zone; type-name confirm; async purge job |
| **Suspend tenant** | Banner for all members; billing/compliance reasons |

**Last owner problem:** Force ownership transfer before leave/delete.

---

### 6. Super-admin / platform operator

| | |
|--|--|
| **What** | Your staff acting across tenants (support) |
| **UX** | Impersonation / “view as” with **loud banner** (status warning) |
| **Audit** | Log actor = staff, tenant = target, action = impersonate |
| **Safety** | Time-boxed; 2FA; no silent god-mode in product UI |

---

### 7. Personal workspaces vs orgs

| Model | When |
|-------|------|
| **Org-only** | Pure B2B — user always in ≥1 org |
| **Personal + orgs** | Prosumer (Notion-like) |
| **User-private then upgrade to org** | Consumer → team motion |

**Rule:** Don’t make “personal” a fake tenant without the same isolation rules if it holds customer data.

---

## Mapping to UDS components & tokens

| Need | UDS approach |
|------|----------------|
| Switcher | DropdownMenu / Combobox + shell |
| Banners (suspended, impersonation) | Alert — warning/danger + icon + label |
| Members table | Table + skeleton + empty + error |
| Invite form | Card surface; RHF + Zod |
| Role badges | Status/neutral chips — not emoji |
| No-access | Empty pattern from empty-loading-error research |
| Radius / motion | Shell chrome ≤150ms; dialogs 300ms |

---

## Decision tree

```text
Multi-tenant product?
  → Yes: pick isolation model

Default isolation:
  → Shared DB + tenant_id + RLS ⭐
  → Schema/DB per tenant only for hard isolation needs

User can belong to many orgs?
  → Org switcher in shell ⭐ + active tenant always visible

URL:
  → Path slug/id ⭐ unless subdomain product requirement

Invites:
  → Email + role + expiry + pending list ⭐
  → Seat-aware if billed per seat

Nav:
  → Tenant + role + entitlement scoped ⭐
  → Server still enforces

Support staff?
  → Explicit impersonation banner + audit

Hierarchy (parent/child)?
  → Only if product sells it — else reject
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Shared schema + tenant_id + RLS; org switcher in shell; invite+role; path slug |
| **Domain** | Architecture / UX |
| **Why** | Strong isolation without ops explosion; clear user context |
| **Rejected** | Client-only filters; hidden tenant context; schema-per-tenant for MVP |
| **Debt risk** | Med (RLS completeness tests) |
| **Source** | docs/research/top-multi-tenancy-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| `WHERE tenant_id` forgotten on one endpoint | Cross-tenant leak |
| Switcher without cache invalidation | Flash of wrong org data |
| Same user JWT with no tenant claim + implicit last org | Ambiguous writes |
| Dual “admin theme” DS | Maintenance + slop |
| Invite links that never expire | Security debt |
| Color-only “owner” badge | A11y fail |
| Delete org without confirm | Catastrophic UX |
| Billing on user while data on org | Orphan paid state |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Enforce tenant on server + DB | Trust client org header alone |
| Always show active org | Hide context in avatar menu only |
| Invalidate scoped cache on switch | Mix two tenants’ React Query data |
| Invite pending/expired states | Fire-and-forget emails only |
| Last-owner transfer rules | Allow zero-owner orgs |
| Impersonation loud + audited | Silent support login |
| One UDS chrome | Second “enterprise admin” kit |

---

## Accessibility checklist

| Concern | Practice |
|---------|----------|
| **Switcher** | Keyboard menu/combobox; announce new org |
| **Banners** | status messages; not color-only |
| **Members table** | Row actions labeled; empty states meaningful |
| **Danger delete** | Confirm dialog focus trap; clear consequence copy |
| **Deep links** | Focus on main content after tenant resolve |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | Roles inside tenant |
| [`top-auth-libraries-2026.md`](./top-auth-libraries-2026.md) | Orgs, SSO, sessions |
| [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) | Postgres, RLS, Drizzle/Prisma |
| [`top-billing-subscription-ux-2026.md`](./top-billing-subscription-ux-2026.md) | Seats & sub on tenant |
| [`top-audit-logs-2026.md`](./top-audit-logs-2026.md) | Actor + tenant + action |
| [`top-empty-loading-error-2026.md`](./top-empty-loading-error-2026.md) | No-access / empty members |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Abuse & isolation testing |

---

## References

- Postgres Row Level Security documentation  
- Multi-tenant SaaS architecture patterns (shared vs siloed)  
- OWASP Access Control / Broken Object Level Authorization  
- WorkOS / Clerk / Auth0 organization models  
- NIST / common RBAC-within-tenant practice  
- [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md)  

**Last research pass:** 2026-07-17
