---
inclusion: fileMatch
fileMatchPattern: ['packages/react/**/*.{tsx,ts}', 'apps/**/*.{tsx,ts}']
---

# @uds/react

- Feature code imports `@uds/react` only — never raw `@radix-ui/*`.
- Tailwind v4 is required for the React facade.
- `variant="primary"` (not `default`).
- Form fields: `bg-card` + `border-input`.
- Overlay components use Tailwind semantic tokens only (no `.uds-dialog` in 0.1).
