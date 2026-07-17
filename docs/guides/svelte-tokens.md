# Svelte + UDS tokens / CSS (v1)

There is **no `@uds/svelte` package in v1**. Use tokens + `@uds/css` + `.uds-*` classes.

## Install

```bash
pnpm add @uds/css
```

## App entry

```ts
// src/main.ts
import App from "./App.svelte";
import "@uds/css";

const app = new App({ target: document.getElementById("app")! });
export default app;
```

## Component example

```svelte
<script lang="ts">
  let name = $state("");
</script>

<div class="uds-page">
  <h1 class="uds-type-title">Profile</h1>
  <label class="uds-type-label" for="name">Name</label>
  <input id="name" class="uds-input" bind:value={name} />
  <button type="button" class="uds-btn uds-btn--primary">Save</button>
</div>
```

## Dark mode

```ts
document.documentElement.classList.toggle("dark", isDark);
```

## Component styles

```svelte
<style>
  .shell {
    background: var(--background);
    color: var(--foreground);
  }
  .panel {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 1.5rem;
  }
</style>
```

Svelte adapter package is **post-1.0**.
