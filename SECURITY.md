# Security

**Motto:** *Simple. Optimal. No hidden debt.*

## Reporting vulnerabilities

If you discover a security issue in **Universal Design System** (packages, reference apps, or docs that could cause harm):

1. **Do not** open a public GitHub issue for exploitable vulnerabilities.  
2. Prefer a private report to the maintainers (GitHub Security Advisory when the repo is on GitHub, or the contact listed in the org profile).  
3. Include: affected package/version, reproduction, impact, and whether a fix is known.

We aim to acknowledge reports within a reasonable window and coordinate disclosure.

## Baseline expectations (UDS + consumers)

| Area | Expectation |
|------|-------------|
| **Secrets** | Never commit real `.env` secrets; use Doppler/Infisical/platform secrets |
| **Client** | No long-lived secrets in browser bundles |
| **Authz** | Server enforces; UI only reflects |
| **API errors** | No stack traces / ORM internals to clients |
| **Dependencies** | Prefer maintained pins; run audits in consumer CI |
| **XSS** | Prefer React escaping; sanitize any rich HTML; CSP in products |
| **Supply chain** | Prefer CI publish over laptop publish — [`docs/guides/release-publish.md`](./docs/guides/release-publish.md) |

## Related docs

- Backend security research: `docs/backend/research/security-server-2026.md`  
- Secrets: `docs/research/top-secrets-config-2026.md`  
- Full-stack PR checklist: `agents/PR-CHECKLIST-FULLSTACK.md`

This file is process guidance — not a guarantee of fitness for a regulated workload.
