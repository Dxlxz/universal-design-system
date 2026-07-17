# Screen recipes (AI)

## Settings form

```
PageShell
  Heading h1 "Settings"
  Text muted description
  Card
    form stack gap-4
      Label + Input (name)
      Label + Input (email) aria-invalid on error
      Label + Select (timezone)
      Alert if server error
      Button primary Save + Button outline Cancel
  EmptyState if no org loaded
  Skeleton while loading
```

Tokens: `bg-background` page, fields `bg-card`, primary CTA only once per view.

## Dashboard glance

```
Heading + Text
  grid of Cards (KPI) using highlight tokens sparingly
  Card table region: Skeleton → Data → EmptyState
  Badge status with icon+label
```

No three-icon marketing cards. No purple gradients.

## Confirm dialog

```
Dialog
  title, description
  Button outline Cancel + Button destructive Confirm
```

Motion: overlay 300ms; reduced-motion respected by Radix/CSS.
