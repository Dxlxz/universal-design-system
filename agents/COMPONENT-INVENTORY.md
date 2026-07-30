# Component inventory (SSOT)

Status: `planned` | `experimental` | `stable` | `deprecated`

## CSS kit (`.uds-*`) — `@uds/css`

| Component | Class | Status | PR |
|-----------|-------|--------|-----|
| Button | `.uds-btn` | **stable** | PR-04 |
| Input | `.uds-input` | **stable** | PR-04 |
| Textarea | `.uds-textarea` | **stable** | PR-04 |
| Card | `.uds-card` | **stable** | PR-04 |
| Badge | `.uds-badge` | **stable** | PR-04 |
| Alert | `.uds-alert` | **stable** | PR-04 |

## React 0.1 — `@uds/react`

| Component | Status | PR |
|-----------|--------|-----|
| Button | **stable** | PR-07 |
| Input | **stable** | PR-07 |
| Textarea | **stable** | PR-07 |
| Card (+ parts) | **stable** | PR-07 |
| Label | **stable** | PR-07 |
| ThemeProvider | **stable** | PR-07 |
| Dialog | **stable** | PR-08 |
| Sheet | **stable** | PR-08 |
| Popover | **stable** | PR-08 |
| Select | **stable** | PR-08 |
| Checkbox | **stable** | PR-08 |
| Switch | **stable** | PR-08 |
| RadioGroup | **stable** | PR-08 |
| Tooltip | **stable** | PR-08 |
| DropdownMenu | **stable** | PR-08 |
| Separator | **stable** | PR-08 |
| Heading | **stable** | PR-09 |
| Text | **stable** | PR-09 |
| Badge | **stable** | PR-09 |
| Alert | **stable** | PR-09 |
| Skeleton | **stable** | PR-09 |
| EmptyState | **stable** | PR-09 |
| Status icons | **stable** | PR-09 |

## React 0.2 (optional next)

| Component | Status | PR |
|-----------|--------|-----|
| Avatar | planned | PR-19 |
| Tabs | planned | PR-19 |
| Breadcrumbs | planned | PR-19 |
| IconButton | planned | PR-19 |
| PasswordField | planned | PR-19 |

## Apps & tooling

| Package | Status |
|---------|--------|
| `@uds/tokens` | stable |
| `@uds/css` | stable |
| `@uds/tailwind` | stable |
| `@uds/react` | stable |
| `@uds/eslint-config` | stable |
| `@uds/cli` | experimental (`init`, `check`) |
| playground-html | stable |
| playground-vite | stable |
| playground-next | stable |
| storybook | stable — stories for core + overlays + EmptyState/Skeleton/form pattern |

## Storybook coverage note

Prefer `pnpm dev:storybook`. Missing a stable export story = gap — add under `apps/storybook/src/stories/` before calling examples “complete.”

## Storybook proof — React 0.1 stable surface

Each shipped React component is represented by a dedicated story or a named composition below; `ThemeProvider` is exercised by the global Storybook decorator. This is visual proof, while package tests own semantic and regression checks.

| Story | Stable facade surface exercised |
|-------|--------------------------------|
| `Button`, `Card`, `Input`, `Textarea`, `Select`, `Checkbox`, `Switch` | Button; Card and parts; Input; Textarea; Select; Checkbox; Switch |
| `FormControls` | Label; RadioGroup and item; Separator; composed form behavior |
| `Dialog`, `OverlayExtras` | Dialog; Sheet; Popover; Tooltip; DropdownMenu |
| `Heading` | Heading; Text |
| `Alert`, `Badge` | Alert; Badge; all five opt-in status icons |
| `Skeleton`, `EmptyState` | Skeleton; EmptyState |
| `.storybook/preview.tsx` | ThemeProvider |
