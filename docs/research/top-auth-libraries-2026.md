# Top 10 auth libraries & services (2026 research)

**Purpose:** Pick authentication/authorization for apps using UDS UI — without dual UI kits or surprise MAU bills.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Auth **screens** still use `@uds/react` / `.uds-*`. Prefer headless auth + your chrome over vendor widget skins that fight the design system.  
**NDOS context:** product-specific IdP (e.g. MyDigitalID) + first-party sessions is valid when compliance demands it.

Sources: LogRocket Next auth 2026, MakerKit / Supastarter / BuildMVPFast comparisons, Auth.js → Better Auth transition, provider pricing discussions.

---

## Two product shapes

| Shape | You get | Trade-off |
|-------|---------|-----------|
| **Self-hosted library** | Users in **your** DB; code in repo; ops on you | You secure sessions, email, abuse |
| **Hosted IdP / BaaS** | Speed, dashboards, compliance packages | Vendor lock, MAU pricing, data residency |

**2026 signal:** Auth.js (NextAuth) maintenance is tied to **Better Auth**; new greenfield self-host projects are steered toward **Better Auth**. Lucia is legacy — don’t start there.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Auth ≠ UI kit** | Don’t adopt Clerk/Auth0 **look** as your product chrome |
| **One session source of truth** | No dual cookies from two providers |
| **Authorization separate** | RBAC/permissions in your domain (UDS only styles the gates) |
| **MFA / passkeys plan** | Don’t bolt on after breach |
| **Email delivery is part of auth** | Magic links fail without Resend/SES/etc. |
| **SSR/cookie model** | Next App Router needs documented session strategy |
| **Secrets never in client** | Client only public keys / publishable keys |

---

## Top 10

| # | Name | Type | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[Better Auth](https://www.better-auth.com)** | Self-hosted TS library | New Next/TS apps; own users; orgs/plugins | ⭐ **Default self-host 2026** |
| **2** | **[Clerk](https://clerk.com)** | Hosted | Ship auth UI/UX in hours; B2C/B2B orgs | ⭐ Speed; watch cost + UI skin |
| **3** | **[Supabase Auth](https://supabase.com/docs/guides/auth)** | BaaS auth + Postgres | Already on Supabase; RLS | ⭐ If Supabase stack |
| **4** | **[Auth.js / NextAuth v5](https://authjs.dev)** | Self-host (legacy path) | Existing NextAuth codebases | Migrate / maintain only |
| **5** | **[Auth0](https://auth0.com)** (Okta CIC) | Enterprise IdP | Protocol depth, enterprise SSO, compliance | Enterprise B2B |
| **6** | **[WorkOS](https://workos.com)** | B2B enterprise layer | SSO/SAML/Directory for B2B SaaS | B2B enterprise features |
| **7** | **[Firebase Auth](https://firebase.google.com/docs/auth)** | Hosted Google | Mobile + Google ecosystem | Mobile/Firebase apps |
| **8** | **[AWS Cognito](https://aws.amazon.com/cognito/)** | AWS managed | AWS-native infra | AWS shops |
| **9** | **[SuperTokens](https://supertokens.com)** | Open-source + cloud | Session recipes, self-host option | Self-host alternative |
| **10** | **[Keycloak](https://www.keycloak.org)** / **Passport** (niche) | IdP / Node middleware | On-prem IdP; custom Node APIs | Heavy ops / legacy Node |

**Honorable:** Lucia (deprecated — don’t start), Stytch, Firebase+Amplify variants, custom OIDC against national IdPs (MyDigitalID, etc.).

---

## Comparison matrix

| Solution | Data ownership | Setup speed | Cost at scale | Passkeys/MFA | Orgs/RBAC | Drop-in UI | Debt risk |
|----------|----------------|-------------|---------------|--------------|-----------|------------|-----------|
| **Better Auth** | **Yours** | Med | DB only | Strong (plugins) | Plugins | Build with UDS | **Low** long-term |
| **Clerk** | Vendor | **Fastest** | MAU $ | Strong | Strong | Vendor components | **Med–High** lock-in |
| **Supabase Auth** | Yours (or hosted SB) | Fast if on SB | Generous free | Good | Via RLS/roles | Headless-ish | Low if SB already |
| **Auth.js v5** | Yours | Med | DB only | Weaker baseline | DIY | DIY | Med (era of BA) |
| **Auth0** | Vendor | Med | Enterprise $ | Strong | Strong | Lockable | Med lock-in |
| **WorkOS** | Hybrid | Med | Enterprise $ | Via stack | **SSO focus** | Partial | Med |
| **Firebase Auth** | Google | Fast | Can spike | Good | Weak B2B | Firebase UI | Google lock-in |
| **Cognito** | AWS | Slow DX | Complex pricing | Custom | DIY | DIY | High complexity |
| **SuperTokens** | Yours / cloud | Med | Free self-host | Recipes | Recipes | Some UI | Low–Med |
| **Keycloak** | Yours | Slow ops | Infra | Strong | Strong | Admin console | **High** ops |

---

## Deep dives

### 1. Better Auth ⭐ self-host default (2026)

| | |
|--|--|
| **What** | TypeScript-first auth **in your app**; users in your DB (Drizzle/Prisma/…) |
| **Pros** | Ownership; plugins (2FA, orgs, passkeys); no MAU tax; Auth.js lineage consolidation |
| **Cons** | You operate email, rate limits, security patches, migrations |
| **Debt** | **Low** if team can own infra |
| **Choose when** | Compliance, multi-tenant SaaS, cost at scale, TypeScript monorepo |
| **UI** | Build sign-in with `@uds/react` — don’t need vendor widgets |

---

### 2. Clerk ⭐ speed / productized auth

| | |
|--|--|
| **What** | Hosted user management + polished React components |
| **Pros** | Fastest ship; orgs, invites, session UX; passkeys |
| **Cons** | Pricing past free MAU; data residency; **component look ≠ UDS** |
| **Debt** | **Med–High** (vendor + UI dual-system if you use their full chrome) |
| **Choose when** | MVP/B2C under free tier; auth is not your differentiator |
| **UDS tip** | Prefer headless Clerk APIs + **your** Button/Input shells |

---

### 3. Supabase Auth ⭐ if Supabase

| | |
|--|--|
| **Pros** | Integrated with Postgres RLS; free tier friendly; open-source core |
| **Cons** | Coupled to Supabase product choices |
| **Debt** | Low **if already on Supabase** |
| **Choose when** | Supabase is your backend |
| **Avoid when** | You rejected Supabase for data layer |

---

### 4. Auth.js / NextAuth v5 — legacy path

| | |
|--|--|
| **Pros** | Huge community knowledge; many OAuth providers |
| **Cons** | v4→v5 pain history; project now under Better Auth umbrella for future |
| **Debt** | Med for **new** apps |
| **Choose when** | Existing production NextAuth — plan migration |
| **New projects** | Prefer **Better Auth** per 2026 guidance |

---

### 5. Auth0 (Okta Customer Identity)

| | |
|--|--|
| **Pros** | Enterprise protocols, rules/actions, compliance storytelling |
| **Cons** | Cost; complexity; overkill for simple apps |
| **Choose when** | Enterprise procurement, complex IdP federation |

---

### 6. WorkOS

| | |
|--|--|
| **Pros** | SAML/SSO, Directory Sync — B2B checklist |
| **Cons** | Not full consumer auth UX alone (often paired) |
| **Choose when** | B2B customers demand enterprise SSO now |

---

### 7. Firebase Auth

| | |
|--|--|
| **Pros** | Mobile SDKs; Google ecosystem; familiar |
| **Cons** | B2B/org features weaker; Google lock-in |
| **Choose when** | Flutter/RN + Firebase backend |

---

### 8. AWS Cognito

| | |
|--|--|
| **Pros** | AWS IAM adjacency; scales in AWS accounts |
| **Cons** | DX friction; pricing/config complexity |
| **Choose when** | Org standard is AWS-only |

---

### 9. SuperTokens

| | |
|--|--|
| **Pros** | Open-source recipes (session, passwordless); self-host or cloud |
| **Cons** | Smaller mindshare than BA/Clerk in 2026 Next discourse |
| **Choose when** | Want recipe-based self-host without BA |

---

### 10. Keycloak (and Passport niche)

| | |
|--|--|
| **Keycloak** | Full IdP for on-prem / regulated; **high ops** |
| **Passport.js** | Express strategy middleware — not a full modern Next auth product |
| **Choose when** | Enterprise IdP mandate or legacy Node API |

---

## Auth UI + UDS

| Approach | Debt | Recommendation |
|----------|------|----------------|
| Vendor `<SignIn />` full page | High visual dual-system | Avoid for product brand |
| Vendor headless + UDS forms | Low | ⭐ Clerk/Auth0 headless patterns |
| Fully custom forms + Better Auth/Supabase | Low | ⭐ Best brand control |
| Copy random auth template (Inter/purple) | High | Anti-slop fail |

**Screens still need:** empty/error for failed login, loading, accessible labels, no emoji status.

---

## Decision tree

```text
Already on Supabase?
  → Supabase Auth

Need ship polished auth this week + accept MAU pricing?
  → Clerk (headless UI + UDS chrome)

Own users in Postgres, TS monorepo, multi-tenant SaaS?
  → Better Auth

Enterprise SSO/SAML required now?
  → WorkOS and/or Auth0 (+ your session)

AWS-only enterprise?
  → Cognito

Firebase/mobile Google stack?
  → Firebase Auth

Existing NextAuth production?
  → Maintain Auth.js short-term → plan Better Auth migration

National IdP (MyDigitalID, etc.)?
  → Custom OIDC/SAML against IdP + first-party session (Better Auth custom provider or bespoke)
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Better Auth (self-host) + UDS auth screens |
| **Domain** | Stack |
| **Why** | Own user data, no MAU cliff, 2026 default for new TS/Next SaaS |
| **Rejected** | Clerk full widgets — vendor UI fights UDS; MAU cost at scale |
| **Debt risk** | Low–Med (ops: email, rate limit, backups) |
| **Source** | docs/research/top-auth-libraries-2026.md |
```

---

## Recommended with UDS stacks

| Stack | Auth pick |
|-------|-----------|
| **Next + own DB (default serious SaaS)** | **Better Auth** + UDS login/register |
| **Next + speed MVP** | **Clerk** headless + UDS |
| **Supabase backend** | **Supabase Auth** |
| **Vite SPA + API** | Better Auth on API **or** Supabase/Clerk depending on backend |
| **Regulated / national IdP** | Custom OIDC + hard session rules |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| One auth system of record | Clerk session + homemade JWT dual |
| Style auth with UDS | Ship vendor purple/Inter auth as product brand |
| Plan MFA/passkeys | Password-only forever for sensitive apps |
| Rate-limit login & reset | Open reset endpoints |
| Document cookie/SameSite for SSR | Copy random middleware without threat model |

---

## Security checklist (minimum)

- [ ] HTTPS only cookies; `HttpOnly` session  
- [ ] CSRF strategy for cookie sessions  
- [ ] Password hashing via battle-tested lib (not DIY)  
- [ ] Account enumeration-safe errors  
- [ ] Email verification for sensitive actions  
- [ ] Session revocation on password change  
- [ ] Audit log for admin auth events (B2B)  

---

## References

- LogRocket — best auth library Next.js 2026  
- MakerKit — Better Auth vs Clerk vs NextAuth vs Supabase  
- Auth.js site — project now part of Better Auth  
- Supastarter / BuildMVPFast / community Next.js 2026 auth threads  
- Provider docs: Clerk, Supabase, Auth0, WorkOS, Cognito, Firebase, SuperTokens, Keycloak  

**Last research pass:** 2026-07-17
