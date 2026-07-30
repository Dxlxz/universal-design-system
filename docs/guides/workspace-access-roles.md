# Workspace access, roles, and invitations

| Field | Value |
|-------|-------|
| **Purpose** | Build a clear, safe workspace-access page for membership, invitations, role changes, and no-access recovery without treating the user interface as an authorization boundary. |
| **Primary readers** | Product engineers, designers, and reviewers building multi-person product workspaces. |
| **Scope** | Client-side membership and invitation workflows, role-management presentation, capability-reflecting UI, recovery states, and integration with the server RBAC contract. This guide does not define a role catalogue, authorization policy, authentication protocol, tenant model, audit-log retention, or new UDS components. |
| **Status** | Current for UDS 0.1. |
| **Canonical owner** | `docs/guides/workspace-access-roles.md` |
| **Related decisions / contracts** | [`docs/backend/guides/rbac-server.md`](../backend/guides/rbac-server.md) · [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md#10-tenancy) · [`settings-preferences.md`](./settings-preferences.md) · [`auth-ui-uds.md`](./auth-ui-uds.md) · [`async-states-empty-error.md`](./async-states-empty-error.md) · [`data-tables.md`](./data-tables.md) |

A **workspace** is a product-owned group of people and data. A **membership** links one person to one workspace with a role. A **role** is a server-owned named group of permissions. A **permission** is one allowed server action, such as inviting a member. A **capability** is a server-provided statement of the current person’s effective role or permissions that the client may use to present relevant controls. An **invitation** is an unaccepted, expiring offer to join a workspace.

## Default: one workspace-access route, server-owned authorization

Put workspace access in a dedicated full route under Settings, such as `Settings → Workspace access`. The route contains an invite form when the server says the current person may invite, a semantic member table, and a separate list of pending invitations. Use the server’s role and capability data only to reflect possible actions. The server must authorize every sensitive read and mutation again.

### Decision
| Field | Value |
|-------|--------|
| **Pick** | Dedicated workspace-access page with server-authorized membership actions |
| **Domain** | UX |
| **Why** | It makes consequential access changes reviewable while keeping roles, permissions, and tenant enforcement in one server-owned contract. |
| **Rejected** | Client-side role gates — security boundary is missing |
| **Debt risk** | Low |
| **Source table** | `agents/decisions/ux.md` § Primary pattern for a task; `docs/backend/guides/rbac-server.md` § Defaults |

Use the canonical [`responsive product shell`](./responsive-product-shell.md) for navigation and the [`settings-preferences.md`](./settings-preferences.md) guide for section layout and save behavior. Do not turn a normal Settings page into a permission matrix or a second application shell.

## What belongs on this route

| Need | Required presentation | Server remains responsible for |
|------|-----------------------|--------------------------------|
| View members | Semantic table with name or email, role label, and permitted actions | Returning only members in the active workspace |
| Invite a person | Labelled email form, least-privilege default role, explicit Invite action | Membership permission, role assignment policy, expiry, duplicate handling, and email dispatch |
| Change a role | Current role, allowed target role, clear save or confirm action | Whether the actor may grant that role, protect owners, and audit the change |
| Remove a member | Clear consequence and `Dialog` confirmation for the removal | Whether removal is permitted; blocking removal or demotion of the last owner |
| Review invitations | Pending-invitation list with expiry and permitted resend or revoke actions | Invitation state, rate limits, expiry, and safe retries |
| No access | Honest no-access state with switch-workspace, request-access, or back action | `401`, `403`, or safe `404` policy and all data disclosure |

Do not put billing, authentication, account recovery, or tenant-wide policy administration into this route unless the product has a documented ownership boundary. Use [`billing-stripe-shell.md`](./billing-stripe-shell.md) for billing and [`auth-ui-uds.md`](./auth-ui-uds.md) for identity and session security.

## Role and invitation rules

The role catalogue and every role assignment rule belong to the server. The client must not hardcode authority from a role string, trust a role in a request body, or let one person grant access above their own authority.

| Situation | Product UI rule | Server rule |
|-----------|-----------------|-------------|
| New invitation | Default to the least-privilege role, normally `viewer`. Use `member` only when the invited person must write as part of the initial task. | Validate that role is assignable by the current actor. Never accept an invited `owner` role. |
| Role change | Explain the new scope in plain language. Confirm a promotion to administrator or other broad-impact role. | Prevent privilege escalation, protect owners, and record an audit event. |
| Own role change | Do not make self-demotion, self-removal, or ownership transfer a casual inline action. | Enforce owner-count and transfer rules; reject the last-owner removal or demotion. |
| Duplicate invitation | Show the existing pending invitation and permitted next action. | Reuse, resend deliberately, or reject according to product policy; do not send uncontrolled duplicate mail. |
| Expired or revoked invitation | Present its terminal state; do not treat it as an active membership. | Enforce expiry and revoke state before acceptance. |
| Custom roles | Do not invent a client-side permission matrix. | Move from the default code map only when a product has a durable custom-role requirement. |

A role is not a visual status. Show its plain label; do not rely on a colour to convey authority. When showing invitation state, use the UDS status rule: icon, label, and colour.

## Page structure

Build this route in the product shell’s `main` region. Use a clear workspace name in the header so a person understands whose access they are changing.

```text
main
└─ page header
   ├─ h1: Workspace access
   └─ workspace name and concise scope statement
├─ Invite member card (only when capability permits)
├─ Members section
│  └─ semantic table: person, role, joined, permitted actions
├─ Pending invitations section
│  └─ table or empty state: email, proposed role, expiry, permitted actions
└─ no-access / load-error recovery when the route is unavailable
```

Use a semantic `<table>` for memberships and pending invitations when the product presents multiple structured columns. Use the small-data table pattern first; follow [`data-tables.md`](./data-tables.md) before adding virtualisation or advanced table behavior. Ordinary content must reflow at 320 CSS pixels / 400% zoom; only the necessary table region may scroll horizontally.

### Copyable React + Tailwind v4 frame

This frame uses current stable facade exports. It shows the page boundary and accessible table structure; use [`forms-rhf-zod.md`](./forms-rhf-zod.md) for actual form state, field errors, and server-error mapping.

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Heading,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
} from "@uds/react";

type AssignableRole = {
  id: string;
  label: string;
};

type WorkspaceAccessPageProps = {
  /** Presentation-only values returned by the workspace capability response. */
  canInvite: boolean;
  assignableRoles: readonly AssignableRole[];
  defaultInviteRoleId: string;
};

export function WorkspaceAccessPage({
  canInvite,
  assignableRoles,
  defaultInviteRoleId,
}: WorkspaceAccessPageProps) {
  return (
    <div className="flex max-w-[var(--page-max)] flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Heading level="h1">Workspace access</Heading>
        <Text tone="muted">
          Manage who can access Acme workspace and what they can do.
        </Text>
      </header>

      {canInvite ? (
        <section aria-labelledby="invite-title">
          <Card>
            <CardHeader>
              <CardTitle id="invite-title">Invite a member</CardTitle>
              <CardDescription>
                New members start with the least access needed for their work.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form id="invite-member-form">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="invite-email">Email address</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                  />
                </div>
                <div className="mt-4 flex flex-col gap-1.5">
                  <Label htmlFor="invite-role">Role</Label>
                  <Select defaultValue={defaultInviteRoleId}>
                    <SelectTrigger id="invite-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {assignableRoles.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button type="submit" variant="primary" form="invite-member-form">
                Send invitation
              </Button>
            </CardFooter>
          </Card>
        </section>
      ) : null}

      <section aria-labelledby="members-title" className="flex flex-col gap-3">
        <div>
          <Heading id="members-title" level="h2">
            Members
          </Heading>
          <Text tone="muted">People with current workspace access.</Text>
        </div>

        <div className="overflow-x-auto rounded-md border border-border bg-card">
          <table className="w-full border-collapse">
            <caption className="sr-only">Workspace members</caption>
            <thead className="bg-muted/40">
              <tr className="border-b border-border">
                <th scope="col" className="px-3 py-2 text-left text-sm">Person</th>
                <th scope="col" className="px-3 py-2 text-left text-sm">Role</th>
                <th scope="col" className="px-3 py-2 text-right text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* Render only server-returned workspace memberships. */}
              {/* Label each role control and action with the member email or name. */}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
```

The `canInvite`, `assignableRoles`, and `defaultInviteRoleId` values are presentation hints from a server-provided capability response. The server selects a least-privilege default from the returned assignable roles; generic policy normally selects `viewer`. They must not be the authorization decision. The invite endpoint and every membership action must reject an unauthorised request even when a client manually enables, replays, or constructs it.

## Stable facade boundary

| Need | Use now | Do not introduce |
|------|---------|------------------|
| Invite form | `Card`, `Label`, `Input`, `Select`, and primary `Button` | A bespoke invite-widget kit or vendor-admin chrome |
| Member and invitation records | Semantic HTML table with UDS surface and controls | An unlabelled div grid or avatar-dependent member list |
| Role change | Labelled `Select` or an explicit page action, scoped to one member | An unreviewable checkbox permission matrix |
| Remove, revoke, or ownership transfer | `Dialog` with an explicit consequence and cancel path | One-click destructive action or a confirmation that names no affected person |
| Empty, failure, and no-access | `EmptyState`, `Alert`, `Button`, and status icons | Blank table, colour-only error, or silent control disappearance |
| Person identity | Name and email text; an optional product image only if it is already available | A local `Avatar` imitation while `Avatar` is planned |
| Dense row actions | Labelled `Button` or `DropdownMenu` with one clear trigger | An unlabeled icon-only control while `IconButton` is planned |
| Page orientation | Clear heading, workspace context, normal links, and product shell navigation | `Tabs`, `Breadcrumbs`, or a second navigation rail |

`Tabs`, `Breadcrumbs`, `Avatar`, and `IconButton` are not stable facade exports in UDS 0.1. Do not create look-alike product components to bypass their accessibility and public-API review.

## Client states and recovery

Keep the page heading and unaffected sections visible whenever safe. A capability may arrive after the initial route response; avoid a misleading flash of controls the person cannot use.

| State | Required presentation | Recovery |
|-------|-----------------------|----------|
| Members loading | Table-shaped `Skeleton` in a named busy region | Wait without losing workspace context |
| Invitation form unavailable by capability | Omit the invite form or present a disabled control with a clear request-access explanation | Switch workspace, request access, or contact an owner when the product supports it |
| No pending invitations | `EmptyState` or concise empty row with “No pending invitations” | Invite a member only when the server permits it |
| Invitation or role update pending | Action-level `Button isPending`; preserve entered email and chosen role | Avoid double submit |
| Validation error | Field error associated with email or role control | Correct the field and resubmit |
| Role, revoke, or removal failure | Section `Alert` with what happened and a safe next action | Refresh capabilities or retry only when safe |
| Unauthenticated (`401`) | Re-authentication route | Sign in, then return only to an allowlisted product path |
| Forbidden (`403`) | No-access page or section with an honest next action | Switch workspace, request access, or go back |
| Concealed cross-workspace resource (`404`) | Product-safe not-found or unavailable state | Return to the members list; do not claim the resource exists |
| Concurrent update (`409`) | Explain the change and offer refresh or review | Preserve unsaved form values until the person chooses |

Follow [`async-states-empty-error.md`](./async-states-empty-error.md) for live-region, retry, and error-copy rules. A client capability is a convenience, not a security mechanism; the server error remains authoritative.

## Server contract and security boundary

This guide does not create a second server architecture. Use the same first-party contract style the product already chose. The route’s contract should support only the product actions it needs, such as listing memberships, listing invitations, inviting, changing an assignable role, revoking, and removing.

The server **must**:

1. Resolve the active workspace from authenticated membership; never trust a workspace or role sent by the browser.
2. Authenticate then authorize every sensitive read and mutation in the service or policy layer, including calls from jobs or other entrypoints.
3. Use a single role-to-permission catalogue and deny unknown permissions by default.
4. Validate invitation email and requested role on the server. Enforce least privilege, assignment limits, expiry, duplicate policy, rate limits, and owner protection there.
5. Treat invitations as controlled side effects. Record invitation state before dispatching email, make retries safe, and expose a deliberate resend action rather than sending mail on every duplicate request.
6. Return data and stable JSON errors only. Do not return HTML, CSS classes, UDS tokens, component names, or a server-defined visual permission matrix.
7. Audit privileged access changes: invitation, role promotion or demotion, revoke, removal, and ownership transfer.
8. Test `401`, `403`, cross-workspace `404` or `403` according to policy, privilege-escalation attempts, last-owner protection, and invitation expiry.

The server **may** return the current role and non-sensitive capabilities for UI presentation. It must treat those values as outputs, not proof supplied by the next request.

Use the canonical implementation rules in [`rbac-server.md`](../backend/guides/rbac-server.md), the tenancy and error decisions in [`backend.md`](../backend/decisions/backend.md#10-tenancy), and the email delivery pattern in [`email-resend-react-email.md`](./email-resend-react-email.md). The client owns presentation; the server owns authorization, tenancy, and audit truth.

## Accessibility and high-impact actions

- Use one `h1`, a clear workspace name, and headings for invite, members, and invitations sections.
- Give the member table a `caption`; use real column headers. Each role control must have a unique accessible name, such as “Role for <member email>.”
- Keep keyboard focus visible on every link, select, button, and dialog control. Do not make row actions hover-only.
- State invitation and error status with text and an icon as well as colour. A role label itself needs no colour coding.
- Use `Dialog` for remove, revoke, ownership transfer, and broad role-promotion confirmations. It must explain the consequence, support `Esc`, trap focus, restore focus to its trigger, and offer a clear cancel action.
- Keep normal form content reflowed at 320 CSS pixels / 400% zoom. A wide table may scroll locally, with its caption and actions still discoverable.
- Honor `prefers-reduced-motion`; invitation and role validation feedback must be immediate rather than animated.

## Implementation sequence

1. Confirm the workspace model, server role catalogue, assignable-role policy, and audit owner in the product’s RBAC implementation.
2. Add the Workspace access route below Settings using the responsive product shell.
3. Fetch memberships, invitations, and non-sensitive capabilities through the product’s established contract style.
4. Build invite, members, and invitation sections with stable UDS primitives and semantic tables.
5. Add server-backed save, retry, 401, 403, 404, 409, pending, empty, and failure behavior before visual polish.
6. Add `Dialog` confirmation for high-impact actions; keep routine viewing and invitation work on the page.
7. Verify server authorization tests, invitation expiry/duplicate behavior, audit evidence, keyboard operation, focus restoration, screen-reader labels, reduced motion, and 400% zoom.

## Review gate

Before merging a workspace-access change:

- [ ] The route names the workspace and separates members, invitations, and high-impact actions clearly.
- [ ] The client presents only server-returned memberships, invitations, roles, and capabilities for the active workspace.
- [ ] Every action is server-validated and server-authorized; no client role, permission, or workspace identifier is trusted as input.
- [ ] New invitations default to least privilege; `owner` cannot be invited; promotion, owner protection, and last-owner rules are enforced server-side.
- [ ] Invite, resend, revoke, role change, removal, and transfer outcomes have explicit pending, success, error, and audit behavior.
- [ ] The product has a defined 401, 403, cross-workspace 404/403, and concurrent-update recovery path that does not leak sensitive existence.
- [ ] Member and invitation records use semantic tables or an equivalent accessible list; row controls have accessible names and remain keyboard-operable.
- [ ] Destructive or broad-impact actions use accessible confirmation. Normal invite and review work stays on the page.
- [ ] The page uses only stable UDS primitives and semantic HTML; it does not imitate planned `Tabs`, `Breadcrumbs`, `Avatar`, or `IconButton` components.
- [ ] The page meets the loading, empty, error, status, focus, reduced-motion, and reflow checks in [`a11y-verify.md`](./a11y-verify.md) and the server RBAC tests in [`rbac-server.md`](../backend/guides/rbac-server.md).

## Validation

For this documentation change, run:

```bash
git diff --check
pnpm run verify
```

For a consuming product, test an unauthenticated request, an unauthorized member, a cross-workspace resource, expired and duplicate invitations, invite resend/revoke, promotion attempt, last-owner protection, removal confirmation, keyboard table controls, dialog focus restoration, reduced motion, and 400% zoom. A green client render does not prove the server authorization path is safe.

## Related guidance

- [`settings-preferences.md`](./settings-preferences.md) — settings route and section composition
- [`responsive-product-shell.md`](./responsive-product-shell.md) — shell navigation, landmarks, focus, and responsive reflow
- [`forms-rhf-zod.md`](./forms-rhf-zod.md) — invite and role form state, validation, and errors
- [`async-states-empty-error.md`](./async-states-empty-error.md) — loading, no-access, error, and retry presentation
- [`data-tables.md`](./data-tables.md) — semantic member/invitation table behavior
- [`auth-ui-uds.md`](./auth-ui-uds.md) — authentication and session recovery
- [`email-resend-react-email.md`](./email-resend-react-email.md) — invitation email delivery
- [`docs/backend/guides/rbac-server.md`](../backend/guides/rbac-server.md) — server role, permission, tenant, and audit implementation
- [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md) — server validation, tenancy, errors, and JSON-not-UI policy
