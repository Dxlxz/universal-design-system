# CSS-in-JS with UDS

UDS is **CSS-variable first**. CSS-in-JS libraries read those variables; they do not replace the token SSOT.

## Install

```bash
pnpm add @uds/css
```

Import once at app root so variables exist:

```ts
import "@uds/css";
```

## Emotion / styled-components

```tsx
import styled from "styled-components";

const Panel = styled.div`
  background: var(--card);
  color: var(--card-foreground);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: var(--space-4, 1rem);
`;

const PrimaryButton = styled.button`
  /* Prefer .uds-btn classes; if styling raw elements: */
  background: var(--primary);
  color: var(--primary-foreground);
  border-radius: var(--radius-sm);
  height: var(--control-md);
`;
```

## vanilla-extract / CSS Modules

Map theme contract to tokens:

```css
/* Button.module.css */
.root {
  composes: /* or duplicate contract */;
  background: var(--primary);
  color: var(--primary-foreground);
  border-radius: var(--radius-sm);
}
```

Prefer composing **`.uds-*` classes** from `@uds/css` when the kit covers the control.

## Do not

- Hardcode brand hex in JS theme objects as a second SSOT
- Install `@uds/react` without Tailwind
- Restyle `--status-*` for brand fashion

## Optional later

A JS token map export from `@uds/tokens` may land later; until then, CSS variables are the contract.
