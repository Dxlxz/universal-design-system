# Brownfield — existing app → UDS

You pulled **this whole UDS folder**. Use it as the SSOT while you migrate the product.

## Strangler sequence

```text
0  Inventory old kit (MUI/Chakra/Ant/raw Radix)
1  Add @uds/css — tokens on the page
2  CSS import order + dark class
3  New screens = UDS only
4  Touched screens → migrate to facade
5  ESLint ban old kit → delete deps
```

## Rules

| Rule | Why |
|------|-----|
| No new old-kit UI | Stops dual growth |
| TW **v4** for `@uds/react` | Or CSS-only until upgrade |
| Local `components/ui` re-exports `@uds/react` | One import path |
| Server: adopt error codes when you touch APIs | [`../backend/guides/api-design-playbook.md`](../backend/guides/api-design-playbook.md) |

## Agents

Point every agent at **this repo’s** [`../../AGENTS.md`](../../AGENTS.md) so they stop reinstalling MUI.

## Done when

- Primary surfaces on UDS  
- Old kit removed or dated for removal  
- No dual kit in new PRs  

See also: [`../guides/migrate-to-uds.md`](../guides/migrate-to-uds.md) · full strangler + modules playbook: [`../guides/consistency-phases-modules-playbook.md`](../guides/consistency-phases-modules-playbook.md) · naming/version during migrate: [`../guides/naming-standardization-versioning-playbook.md`](../guides/naming-standardization-versioning-playbook.md).
