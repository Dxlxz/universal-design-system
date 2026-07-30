# UI PR checklist

- [ ] Imports from `@uds/react` or `.uds-*` only (no raw kit)
- [ ] No hardcoded hex/OKLCH in components
- [ ] Radius from tokens (2/6/8); concentric nesting OK
- [ ] Empty + loading + error states present
- [ ] Status = icon + label + color (`danger|warning|success|neutral|info` only)
- [ ] Focus visible; keyboard usable
- [ ] `prefers-reduced-motion` not broken
- [ ] No purple/pink chrome gradients
- [ ] No Inter-only / emoji status
- [ ] Form fields use `bg-card` not canvas wash
- [ ] Dark mode spot-checked if theme toggle exists
- [ ] Naming: Pascal components · camel hooks/vars · `.uds-kebab` / token kebab
- [ ] File paths match package dialect (no spaces; no version-in-folder)
- [ ] No second status synonym (`error` vs `danger`) or dual kit imports
- [ ] **Consistency:** same tokens/status/facade as rest of product; no dual kit or second error/status dialect
- [ ] **Reuse:** preferred `@uds/*` / compose; no new local generic Button/Empty/Modal if facade has it
- [ ] Domain-only chrome stays in app; generic chrome not forked “for speed”
- [ ] **HCI:** targets usable (Fitts); one primary (Hick); status not color-only (WCAG/Nielsen)
- [ ] **Laws card 30s review** — [`LAWS-CHEATCARD.md`](./LAWS-CHEATCARD.md)
- [ ] **WCAG 2.2, when applicable:** focused control is not fully hidden by sticky chrome; character-key shortcuts are disableable/remappable/focus-scoped; same-flow data is not needlessly re-entered
- [ ] **Live updates:** one appropriate `alert`/`status` announcement per meaningful change; no live-region spam, nested regions, or auto-dismissed actionable errors
- [ ] Public `@uds/*` API change? Changeset + [`docs/governance/versioning.md`](../docs/governance/versioning.md)
- [ ] Docs/inventory/Storybook updated if public component surface changed

**Naming · version playbook:** [`docs/guides/naming-standardization-versioning-playbook.md`](../docs/guides/naming-standardization-versioning-playbook.md)  
**Reusability:** [`docs/design/reusability.md`](../docs/design/reusability.md)  
**Laws card:** [`LAWS-CHEATCARD.md`](./LAWS-CHEATCARD.md) · HCI tables: [`decisions/hci.md`](./decisions/hci.md)
