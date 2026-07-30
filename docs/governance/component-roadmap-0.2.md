# Component roadmap 0.2

**Motto:** *Simple. Optimal. No hidden debt.*  
**Inventory SSOT:** [`agents/COMPONENT-INVENTORY.md`](../../agents/COMPONENT-INVENTORY.md)  
**Compose first** — only promote when 2+ uses + stable a11y API — [`../design/reusability.md`](../design/reusability.md)

---

## 0.1 (shipped — stable)

See inventory: core form/chrome, overlays, typography, EmptyState, Skeleton, status icons, CSS kit subset.

Storybook: expand coverage ongoing under `apps/storybook`.

---

## 0.2 candidates (planned)

| Component | Why | A11y bar | Status |
|-----------|-----|----------|--------|
| **Avatar** | User chrome | alt / fallback initials | planned |
| **Tabs** | Settings / multi-panel | keyboard roving tabindex / ARIA tabs | planned |
| **Breadcrumbs** | Wayfinding | nav landmark + links | planned |
| **IconButton** | Dense toolbars | accessible name required | planned |
| **PasswordField** | Auth forms | show/hide labeled; autocomplete | planned |

Do **not** add components for tourism. Prefer composition of existing primitives.

**Settings until 0.2:** Use [`settings-preferences.md`](../guides/settings-preferences.md) for heading-led settings sections, normal links, and stable form controls. Do not add a product-local tab, breadcrumb, avatar, icon-button, or password-field imitation to bypass this roadmap.

---

## Acceptance for any new stable component

- [ ] Inventory row → experimental → stable  
- [ ] Storybook story  
- [ ] Do/Don’t or notes in docs if non-obvious  
- [ ] Keyboard + focus + name  
- [ ] Token-only styling  
- [ ] Changeset on publish path  
- [ ] Export from `@uds/react` index  

## Related

- [`../guides/add-react-component.md`](../guides/add-react-component.md)  
- [`versioning.md`](./versioning.md)
