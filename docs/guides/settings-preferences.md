# Settings and preferences pages

| Field | Value |
|-------|-------|
| **Purpose** | Build clear, safe pages where people manage personal, workspace, and product preferences without creating a second settings UI kit. |
| **Primary readers** | Product engineers, designers, and reviewers building settings, preferences, and administration workflows in a UDS consumer product. |
| **Scope** | Settings information architecture, section composition, save behavior, client states, accessibility, and server boundary rules. This guide does not define authentication-provider screens, billing flows, authorization policy, or new UDS components. |
| **Status** | Current for UDS 0.1. |
| **Canonical owner** | `docs/guides/settings-preferences.md` |
| **Related decisions / contracts** | [`agents/decisions/ux.md`](../../agents/decisions/ux.md#primary-pattern-for-a-task) · [`forms-rhf-zod.md`](./forms-rhf-zod.md) · [`async-states-empty-error.md`](./async-states-empty-error.md) · [`auth-ui-uds.md`](./auth-ui-uds.md) · [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md) · [`docs/governance/component-roadmap-0.2.md`](../governance/component-roadmap-0.2.md) |

A **settings page** lets a person manage product configuration. A **preference** is a user-selectable option, such as a notification channel or time zone. A **save boundary** is the smallest group of related settings that the product validates and saves together. **Progressive disclosure** shows the common choice first and places rare or advanced choices behind an explicit, understandable action.

## Default: one full page with sectioned, explicit saves

Use a normal settings page with a clear title, grouped sections, visible labels, and one explicit save action for each independent save boundary. Keep the page inside the canonical [`responsive product shell`](./responsive-product-shell.md). Use headings and optional in-page links for orientation; do not depend on tabs, icon-only controls, or a second navigation system.

### Decision
| Field | Value |
|-------|--------|
| **Pick** | Single full settings page with progressive-disclosure sections and explicit section saves |
| **Domain** | UX |
| **Why** | It keeps configuration shareable, scannable, and keyboard-operable while limiting validation and failure to the changed section. |
| **Rejected** | Tabs — planned facade; adds navigation-state debt |
| **Debt risk** | Low |
| **Source table** | `agents/decisions/ux.md` § Primary pattern for a task |

This guide composes current UDS primitives. It does not promote `Tabs`, `Breadcrumbs`, `Avatar`, `IconButton`, or `PasswordField`, which remain planned in the [component roadmap](../governance/component-roadmap-0.2.md).

## Choose the page shape

Group settings by the user goal and ownership boundary, not by database columns or an internal service name.

| Product condition | Required pattern |
|-------------------|------------------|
| Up to four related groups, such as profile, appearance, notifications, and locale | One vertical settings page with heading-led sections. |
| More groups, role-specific administration, or settings with different owners | Use separate full routes under the product’s Settings destination. Each route still uses heading-led sections and the same shell. |
| Workspace membership, invitations, role changes, or no-access recovery | Use the dedicated [`workspace-access-roles.md`](./workspace-access-roles.md) route. It composes settings UI but links to the server RBAC contract rather than defining authorization policy. |
| A long or legally significant configuration task | Use the documented wizard exception only when the task needs a fixed sequence; see [`agents/decisions/ux.md`](../../agents/decisions/ux.md#primary-pattern-for-a-task). |
| A small, local preference that affects only one screen | Keep it close to that screen when people can understand its scope. Do not create a global Settings destination for a single local control. |
| Security, password, session, or multifactor-authentication change | Use the product’s auth flow and [`auth-ui-uds.md`](./auth-ui-uds.md). Do not hand-roll a password reveal control or account-security protocol. |
| Subscription, invoices, payment method, or seat purchase | Use [`billing-stripe-shell.md`](./billing-stripe-shell.md). Do not blend financial actions into ordinary preferences. |

When a one-page settings screen has four or more sections, add an optional in-page `nav` with normal anchor links to section headings. It improves orientation without creating a second tab system. Keep it in DOM reading order and stack it above content on narrow screens.

## Information architecture and save boundaries

A settings page **must** make scope and consequences clear before a person changes data.

| Setting type | Location and ownership | Save behavior |
|--------------|------------------------|---------------|
| Personal preference | Personal settings section; for example, locale or notification frequency | Person can save their section directly. |
| Workspace preference | Workspace settings route; name the workspace in the page context | Server checks membership and role on every read and mutation. |
| Team-wide or consequential policy | Separate section or route with an explicit scope statement | Show the affected audience and use a confirmation for irreversible or broad-impact changes. |
| Security or identity | Auth/security route | Follow the auth provider and server security contract; never treat it as a cosmetic preference. |

Use one `<form>` for each independent save boundary. A notification preference and a profile name can save independently, so they should not force each other to wait, validate, or fail. Use one form only when fields must update atomically to preserve a clear product rule.

The default is **explicit Save**. A product may auto-save one low-risk, reversible control only when it reports saving, success, and failure near that control; retains the selected value on failure; and gives a safe retry. Do not auto-save privacy, permission, security, financial, or multi-field changes.

## Page structure

Build the page in the `main` region supplied by the product shell.

```text
main
└─ page header
   ├─ h1: Settings
   └─ short scope description: whose settings these are
└─ optional in-page navigation
└─ settings sections
   └─ section[aria-labelledby]
      └─ Card
         ├─ CardHeader: section heading + concise consequence
         ├─ CardContent: one labelled form
         └─ CardFooter: Save action and local status
```

Use one `Card` for a related setting group, not one card around every switch. A section title must state the user goal, such as “Email notifications” or “Workspace access,” rather than an implementation label such as “Notification configuration.”

### Copyable React + Tailwind v4 frame

This frame uses only stable `@uds/react` exports. Put field implementation, Zod schema, and error wiring in the existing [`forms-rhf-zod.md`](./forms-rhf-zod.md) pattern rather than inventing a second form helper.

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
  Separator,
  Text,
} from "@uds/react";

export function SettingsPage() {
  return (
    <div className="flex max-w-[var(--page-max)] flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Heading level="h1">Settings</Heading>
        <Text tone="muted">
          Manage preferences for your personal account and workspace.
        </Text>
      </header>

      <nav aria-label="Settings sections" className="flex flex-wrap gap-2">
        <a className="rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href="#profile">
          Profile
        </a>
        <a className="rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href="#notifications">
          Notifications
        </a>
      </nav>

      <Separator />

      <section id="profile" aria-labelledby="profile-title">
        <Card>
          <CardHeader>
            <CardTitle id="profile-title">Profile</CardTitle>
            <CardDescription>
              Update the name people see in shared product work.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form id="profile-form">
              {/* Label + Input + helper/error composition from forms-rhf-zod.md. */}
            </form>
          </CardContent>
          <CardFooter className="flex items-center justify-end gap-2">
            <Button type="submit" variant="primary" form="profile-form">
              Save profile
            </Button>
          </CardFooter>
        </Card>
      </section>

      <section id="notifications" aria-labelledby="notifications-title">
        <Card>
          <CardHeader>
            <CardTitle id="notifications-title">Email notifications</CardTitle>
            <CardDescription>
              Choose which product activity should send you email.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form id="notifications-form">
              {/* Use Label + Switch/Checkbox/RadioGroup with a Controller as needed. */}
            </form>
          </CardContent>
          <CardFooter className="flex items-center justify-end gap-2">
            <Button type="submit" variant="primary" form="notifications-form">
              Save notification preferences
            </Button>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}
```

An anchor link is navigation, not an action. Keep it as an accessible link or framework router link; use `Button` only for actions such as save, retry, or confirm. All colours, surfaces, spacing, and radii must use semantic UDS tokens and components.

## Use the stable facade only

| Need | Use now | Do not introduce |
|------|---------|------------------|
| Section structure | `Card`, `CardHeader`, `CardContent`, `CardFooter`, `Heading`, `Text`, `Separator` | A product-local generic settings kit or a new UDS `SettingsPage` component |
| Text input | `Label` + `Input` or `Textarea` | Placeholder-only labels or raw styled inputs |
| Choice and toggle | `Select`, `Checkbox`, `Switch`, or `RadioGroup` with a visible label | A custom click-only control |
| Save and destructive confirmation | `Button`; `Dialog` for an irreversible action | Auto-save with no status or a modal for ordinary editing |
| Loading, empty, failure, and status | `Skeleton`, `EmptyState`, `Alert`, and status icons | Blank panels, full-page spinners, or colour-only meaning |
| Page orientation | Heading-led sections and normal links | `Tabs`, `Breadcrumbs`, or a new rail component |
| Password update | A labelled `Input type="password"` in the auth flow | A custom show/hide control presented as `PasswordField` |
| Dense actions | A labelled `Button`, or `DropdownMenu` when one clear trigger has multiple actions | An imitation `IconButton` without an accessible name |

A product may later adopt a planned component only after it becomes stable in [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md). Do not bypass its accessibility contract with an app-local imitation.

## Form, data, and server contract

Client form validation improves feedback; it is not authorization or a security boundary.

1. Define one Zod schema for each save boundary. Share semantic constraints with the client form where practical, and always validate the request again on the server.
2. The server must authenticate and authorize every sensitive settings read and mutation. For workspace settings, bind the workspace scope to the authenticated membership; do not trust a workspace identifier supplied by the browser.
3. Return data and the stable JSON error envelope. Do not return HTML, CSS classes, token names, component identifiers, or server-selected UI controls.
4. Map known server field errors to their fields. Show an `Alert` for a section-level failure, preserve entered values, and give a retry or other next action.
5. Use an honest conflict response when another change makes the submitted version unsafe to apply. Explain the conflict and offer reload or review; do not silently overwrite another person’s setting.

A product may expose a first-party procedure or a REST endpoint. The contract style follows the product’s backend decision; the page pattern does not choose a second API style.

```text
Read settings → data only
Save one setting section → server validation + server authorization
Success → updated data and an inline success notice or one global toast
Validation or permission failure → stable error code + safe message; client shows field or section recovery
Concurrent conflict → honest conflict response; client keeps the entered values and offers reload/review
```

For the canonical server rules, follow [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md#4-validation), [`#10-tenancy`](../backend/decisions/backend.md#10-tenancy), and [`#11-errors-api--client`](../backend/decisions/backend.md#11-errors-api--client). The client reflects permissions; the server enforces them.

## Loading, saving, and failure states

Do not hide the whole settings shell while one section fetches or saves. Keep the route heading and unaffected sections available whenever safe.

| State | Required UI | User recovery |
|-------|-------------|---------------|
| Initial settings load | Section-shaped `Skeleton` in a named busy region | Wait without losing page context |
| One section cannot load | Local `Alert` with what happened and retry | Continue using unaffected sections where safe |
| No applicable setting | `EmptyState` with an honest explanation and one next action, if any | Understand why no action is available |
| Valid save pending | The section’s `Button isPending` with an accurate pending label | Avoid double submit while keeping field values visible |
| Server validation error | Field error linked to its control | Correct the affected field |
| Section save failure | `Alert` with what, known reason, and next action | Retry without re-entering values |
| Save success | Inline success state near the saved section or one global toast | Continue working; do not announce the same success twice |

Follow [`async-states-empty-error.md`](./async-states-empty-error.md) for live-region behavior and recovery wording. A danger status must include an icon, label, and colour; a bare “Something went wrong” is not acceptable.

## Accessibility and destructive changes

- Use one `h1` for the page and a heading for every settings section. Associate each section with `aria-labelledby`.
- Every field needs a visible `Label`; helper text and error text must connect to the focusable control with `aria-describedby`. Follow the complete form recipe in [`forms-rhf-zod.md`](./forms-rhf-zod.md).
- Use native navigation links for in-page jumps. The DOM order must match the visual order, including on mobile reflow.
- Keep focus visible on links, inputs, toggles, save buttons, and dialog controls. Do not use a tab panel or custom roving-tabindex implementation while `Tabs` is planned.
- Use `Dialog` only for an irreversible, broad-impact, or legally significant settings change. It must identify the consequence, offer a clear cancel action, close with `Esc`, and restore focus to the trigger.
- Show status with text and icon as well as colour. Honor `prefers-reduced-motion`; validation feedback must be immediate.
- Normal settings content must reflow at 320 CSS pixels / 400% zoom. Do not force horizontal scrolling for ordinary forms.

## Implementation sequence

1. Name the setting scope: personal, workspace, or consequential policy.
2. Write the user goal for each section and decide its save boundary.
3. Place the route in the responsive product shell; use the product’s main navigation for major settings routes.
4. Build the section header, form fields, and explicit save control with stable UDS primitives.
5. Connect Zod client validation and server re-validation; map stable server errors to field or section recovery.
6. Add section loading, no-data, error, pending, success, and conflict behavior before visual polish.
7. Add `Dialog` confirmation only where consequence warrants it; do not modalize normal settings work.
8. Verify keyboard, focus, zoom/reflow, reduced motion, authorization, and retry paths.

## Review gate

Before merging a settings or preferences change:

- [ ] The page states whose settings it changes and groups controls by user goal.
- [ ] Every independent save boundary has its own form, explicit save action, pending state, and failure recovery; any auto-save meets this guide’s narrow exception.
- [ ] User, workspace, security, and billing settings are not mixed without a clear ownership and authorization boundary.
- [ ] Fields use stable UDS controls, visible labels, linked helper/error text, and semantic card surfaces.
- [ ] The page uses heading-led sections and normal links; it does not impersonate planned `Tabs`, `Breadcrumbs`, `Avatar`, `IconButton`, or `PasswordField` components.
- [ ] Loading, no-data, server failure, field validation, pending, success, and concurrent-conflict paths have user-visible handling.
- [ ] The server re-validates input, authorizes sensitive reads and mutations, binds workspace scope to membership, and returns JSON data/errors rather than UI chrome.
- [ ] Destructive or broad-impact settings show an accessible confirmation; ordinary edits remain on the page.
- [ ] The page is keyboard-operable, focus-visible, reduced-motion-safe, and usable at 320 CSS pixels / 400% zoom.
- [ ] The change passes [`a11y-verify.md`](./a11y-verify.md), [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md), and the relevant server contract tests.

## Validation

For this documentation change, run:

```bash
git diff --check
corepack pnpm run test:tokens
```

For a consuming product, exercise each section’s first load, server validation, denied access, save failure, retry, success, conflict, keyboard, reduced-motion, and 400% zoom paths. The token test does not prove a settings workflow is correct; client and server behavior must both be verified.

## Related guidance

- [`responsive-product-shell.md`](./responsive-product-shell.md) — product route, page landmarks, responsive navigation, and reflow
- [`forms-rhf-zod.md`](./forms-rhf-zod.md) — form fields, Zod, submit pending, and field error wiring
- [`async-states-empty-error.md`](./async-states-empty-error.md) — loading, empty, error, live-region, and recovery patterns
- [`auth-ui-uds.md`](./auth-ui-uds.md) — authentication, password, session, and security flows
- [`billing-stripe-shell.md`](./billing-stripe-shell.md) — billing, invoices, and subscription actions
- [`a11y-verify.md`](./a11y-verify.md) — manual accessibility verification
- [`docs/backend/decisions/backend.md`](../backend/decisions/backend.md) — server validation, authorization, tenancy, and JSON error contracts
- [`docs/governance/component-roadmap-0.2.md`](../governance/component-roadmap-0.2.md) — planned component boundary
