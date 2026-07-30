# `@uds/tokens`

OKLCH design-token CSS variables — **SSOT** for Universal Design System.

**Motto:** *Simple. Optimal. No hidden debt.*

## Install

```bash
pnpm add @uds/tokens
# usually via @uds/css which re-exports / imports tokens
```

Monorepo: `"@uds/tokens": "workspace:*"`

## Usage

Prefer **`@uds/css`** which pulls tokens. Direct import when you only need variables:

```css
@import "@uds/tokens/src/tokens.css"; /* path may vary by package exports */
```

Check `package.json` `exports` for the published entry.

## Layers

| Layer | Use in product UI? |
|-------|--------------------|
| Primitive | No (theme authors) |
| Semantic | **Yes** |
| Component | Yes when defined |

## Rules

- No raw hex in features — semantic tokens only  
- Status vocab fixed: danger / warning / success / neutral / info  
- Semantic radius contract: current v1 base **2 / 6 / 8**; product features use tokens from the base or a documented persona
- Renames are **semver breaks** — [`docs/governance/versioning.md`](../../docs/governance/versioning.md)

## Docs

- [`docs/design/token-rules.md`](../../docs/design/token-rules.md)  
- [`docs/design/token-change-impact.md`](../../docs/design/token-change-impact.md)  
- Peer matrix: [`docs/research/uds-peer-compatibility-2026.md`](../../docs/research/uds-peer-compatibility-2026.md)
