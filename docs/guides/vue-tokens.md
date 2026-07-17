# Vue + UDS tokens / CSS (v1)

There is **no `@uds/vue` package in v1**. Use tokens + `@uds/css` + `.uds-*` classes.

## Install

```bash
pnpm add @uds/css
```

## Vite entry

```ts
// main.ts
import { createApp } from "vue";
import App from "./App.vue";
import "@uds/css";

createApp(App).mount("#app");
```

## SFC example

```vue
<script setup lang="ts">
import { ref } from "vue";
const email = ref("");
</script>

<template>
  <div class="uds-page">
    <h1 class="uds-type-title">Account</h1>
    <label class="uds-type-label" for="email">Email</label>
    <input id="email" v-model="email" class="uds-input" type="email" />
    <button type="button" class="uds-btn uds-btn--primary">Save</button>
  </div>
</template>
```

## Dark mode

```ts
document.documentElement.classList.toggle("dark", dark);
// or bind class on <html> via a small composable
```

## Brand

```html
<html data-brand="emerald">
```

```css
@import "@uds/css/themes/brands/emerald.css";
```

## Scoped styles

Use semantic variables inside `<style scoped>`:

```vue
<style scoped>
.panel {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}
</style>
```

Vue adapter package is **post-1.0**.
