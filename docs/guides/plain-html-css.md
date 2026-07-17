# Plain HTML + CSS

Reference: [`apps/playground-html`](../../apps/playground-html).

## Monorepo (no bundler)

Use relative imports so a static HTTP server resolves CSS:

```css
/* playground.css */
@import "../../packages/tokens/src/tokens.css";
@import "../../packages/css/src/foundation/index.css";
@import "../../packages/css/src/motion/index.css";
@import "../../packages/css/src/components/index.css";
@import "../../packages/css/src/themes/default.css";
```

```html
<link rel="stylesheet" href="./playground.css" />
```

Serve the folder (browsers block some nested `@import` from `file://`):

```bash
npx serve apps/playground-html -p 4173
```

## Published package (bundler or PostCSS)

```html
<!-- After your build emits a single CSS file that includes: -->
@import "@uds/css";
```

## Minimal page

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>UDS plain HTML</title>
    <link rel="stylesheet" href="./app.css" />
  </head>
  <body>
    <main class="uds-page">
      <h1 class="uds-type-display">Hello</h1>
      <button type="button" class="uds-btn uds-btn--primary">Continue</button>
      <div class="uds-alert uds-alert--info" style="margin-top: 1rem">
        <div class="uds-alert__content">
          <p class="uds-alert__title">Info</p>
          <p class="uds-alert__description">Status uses label + color (add an icon in production).</p>
        </div>
      </div>
    </main>
    <script>
      // optional dark toggle
      // document.documentElement.classList.add("dark");
    </script>
  </body>
</html>
```

## Overlays without React

Use native `<dialog>` + token surfaces for MVP; full Dialog/Sheet behavior is React-only in 0.1.
