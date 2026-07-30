# Token rules

**SSOT runtime:** `@uds/tokens` → re-exported by `@uds/css`.  
**Research base:** three-tier architecture (industry default); DTCG for future interchange.

---

## Layers (mandatory)

```text
Primitive  →  Semantic  →  (optional) Component
   ↑               ↑
 theme packs    product UI
 only edit        uses these
 brand surface
```

| Layer | Example | Product screens |
|-------|---------|-----------------|
| Primitive | `--blue-700`, `--space-4` | ❌ do not use directly |
| Semantic | `--primary`, `--border`, `--status-danger` | ✅ |
| Component | `--button-height-md` (if introduced) | ✅ when needed |

---

## Naming conventions

Full code/file/API naming matrix: [`../research/top-naming-standardization-versioning-docs-2026.md`](../research/top-naming-standardization-versioning-docs-2026.md) · playbook [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md).

| Rule | Good | Bad |
|------|------|-----|
| Prefer purpose over paint | `--primary`, `--border` | `--brandBlue2` in UI |
| Scales use steps or t-shirt | `--radius-sm/md/lg` | `--radius-slightlyRound` |
| Status = fixed vocabulary | `--status-danger` | `--status-tomato` |
| Brand surface isolated | `--brand-700`, `--brand-h` | overriding `--status-*` for brand |
| No circular aliases | `--radius-sm: var(--uds-radius-sm)` | `--x: var(--x)` |
| CSS vars / classes = kebab | `--status-danger`, `.uds-button` | `--statusDanger`, `.udsButton` |

---

## Theme & mode

| Dimension | Mechanism | Overrides |
|-----------|-----------|-----------|
| Light / dark | `.dark` on `<html>` | Semantic rebinding |
| Brand | `data-brand` + brand CSS | `--brand-*` + `--brand-h` only |
| Persona (soft SaaS) | Import persona CSS | Radius/shadow — not status |
| High contrast | `[data-contrast="high"]` | Borders/text steps |

**Hard rule:** Brand packs **must** set `--brand-h`. Status tokens are **immutable** for fashion.

---

## Color & contrast rules

| Rule | Detail |
|------|--------|
| Space | OKLCH preferred for web |
| Text on surface | Check contrast when changing semantics |
| Non-text UI | ≥ 3:1 for borders/icons that convey state |
| Charts | May use purple/pink series; **not** app chrome |

---

## Spacing & radius

| Token family | Grid / scale |
|--------------|--------------|
| Space | 4px base |
| Control height | 32 / 40 / 48 (`--control-*`) |
| Touch | ≥44px where applicable |
| Radius contract | Current base **2 / 6 / 8** via semantic `--radius-*`; a product may select a documented persona scale |
| Concentric | `inner ≈ outer − gap` |

---

## Motion tokens

| Token | Value | Use |
|-------|-------|-----|
| `--duration-instant` | 0 | Safety / validation |
| `--duration-fast` / `state` | 100–150ms | Chrome |
| `--duration-popover` | 200ms | Menus |
| `--duration-overlay` | 300ms | Dialogs |
| `--ease-standard` | cubic-bezier… | Default movement |

---

## Change policy

| Change | Semver impact |
|--------|----------------|
| Add token (non-breaking) | minor |
| Rename/remove semantic | major |
| Rebind dark palette (same names) | minor (verify contrast) |
| Change status hue meaning | major + migration note |

---

## Checklist before merging token PRs

- [ ] Golden `required-vars` test updated if new required var  
- [ ] Light + dark spot-check  
- [ ] No feature code using new primitives directly  
- [ ] Brand pack still valid (`--brand-h`)  
- [ ] Decision block if personality/radius changed  
