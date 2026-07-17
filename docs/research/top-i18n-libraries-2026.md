# Top 10 i18n libraries (2026 research)

**Purpose:** Choose internationalization for apps on UDS — strings, plurals, dates, routing, RTL.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UDS content rules:** keys in message files; plain language; layout flex for long locales (+30–40%); no placeholder-as-label.  
**Companions:** [`agents/decisions/content.md`](../../agents/decisions/content.md) · ecosystem list · NDOS used **next-intl**.

Sources: Phrase / Tolgee / SimpleLocalize / DEV / PkgPulse i18n comparisons 2026; ICU & localization best-practice guides.

---

## i18n vs l10n (quick)

| Term | Meaning |
|------|---------|
| **i18n** | Architecture: no hardcoded UI strings; locale-aware format; RTL-ready layout |
| **l10n** | Per-locale translations + cultural content |
| **TMS** | Translation management (Crowdin, Lokalise, Phrase, Tolgee cloud) — not a UI kit |

---

## Hard rules (any library)

| Rule | Why |
|------|-----|
| **No string concatenation** | Word order differs by language |
| **Plurals via ICU / library rules** | Not `count === 1 ? …` English-only |
| **`Intl` for dates/numbers/currency** | Locale formatting is not DIY |
| **Logical CSS** (`margin-inline`, `start/end`) | RTL without dual stylesheets |
| **One i18n stack** | Don’t run next-intl + i18next + FormatJS |
| **Keys + context for translators** | Screenshots / descriptions in TMS |
| **`lang` + `dir` on document** | A11y + browser defaults |

---

## Top 10

| # | Library / tool | Scope | Best for | UDS / product stance |
|---|----------------|-------|----------|----------------------|
| **1** | **[next-intl](https://next-intl.dev)** | Next.js App Router | Next products, RSC, simple DX | ⭐ **Default if Next** |
| **2** | **[react-i18next](https://react.i18next.com)** (+ i18next) | React / RN / any | Largest ecosystem, plugins, multi-platform | ⭐ **Default if Vite/SPA/RN** |
| **3** | **[LinguiJS](https://lingui.js.org)** | React / multi | Compile-time extract, small bundle, ICU | ⭐ Type-safety / lean |
| **4** | **[FormatJS / react-intl](https://formatjs.io)** | React | Strict **ICU MessageFormat**, enterprise formatters | ⭐ ICU-first orgs |
| **5** | **[Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs)** (inlang) | Web / Svelte/React | Tree-shaken messages, typed messages | Modern lean alt |
| **6** | **[typesafe-i18n](https://github.com/ivanhofer/typesafe-i18n)** | TS apps | Full key autocompletion, tiny runtime | TS-heavy SPAs |
| **7** | **[next-i18next](https://github.com/i18next/next-i18next)** | Next **Pages** Router | Legacy Next Pages SSR | Legacy only |
| **8** | **Tolgee** (SDK + platform) | React + TMS | In-context editing, mid teams | When translators need live UI |
| **9** | **Crowdin / Lokalise / Phrase** | TMS platforms | Enterprise translation workflow | Pair with #1–4; not replace |
| **10** | **Browser `Intl` + ICU data** | Standards layer | Dates, numbers, lists, relative time | **Always use** under any library |

**Honorable:** Rosetta (tiny), Intlayer, next-translate (legacy Pages), AI/browser-only tools (verify quality; not a substitute for real locales).

---

## Comparison matrix

| Library | Next App Router | Vite SPA | React Native | Message style | Bundle feel | Type-safe keys |
|---------|-----------------|----------|--------------|---------------|-------------|----------------|
| **next-intl** | **Best** | No | No | JSON keys | Very small | Strong |
| **react-i18next** | Yes (setup) | **Best** | **Yes** | i18n keys (+ ICU opt) | Medium | Good |
| **Lingui** | Yes | Yes | Yes | Macros / ICU | Small | Strong (extract) |
| **react-intl** | Yes | Yes | Yes | **ICU** | Medium | Good |
| **Paraglide** | Yes | Yes | Limited | Compiled | Tree-shaken | Full |
| **typesafe-i18n** | Possible | Yes | Possible | Generated | Tiny | Full |
| **next-i18next** | Pages era | No | No | i18next | Small | Good |
| **Tolgee SDK** | Yes | Yes | Partial | Various | + platform | Varies |
| **TMS only** | N/A | N/A | N/A | Files/API | N/A | Via codegen |
| **`Intl`** | Always | Always | Always | N/A | Built-in | N/A |

---

## Deep dives

### 1. next-intl ⭐ (Next.js)

| | |
|--|--|
| **Pros** | Built for App Router + RSC; tiny; routing helpers; great DX; NDOS/UDS-path familiar |
| **Cons** | Next-only; not RN |
| **Debt** | **Low** on Next |
| **Choose when** | Stack B (Next + UDS) |
| **Avoid when** | Vite-only or multi-framework monorepo sharing one i18n core |

---

### 2. react-i18next ⭐ (most universal)

| | |
|--|--|
| **Pros** | Most popular; namespaces; lazy load; detection; RN; plugins for everything |
| **Cons** | Default format ≠ pure ICU (ICU available); more moving parts |
| **Debt** | Low–Med (plugin sprawl if undisciplined) |
| **Choose when** | Vite SPA, multi-platform, existing i18next knowledge |
| **Avoid when** | You want Next-only simplicity → next-intl |

---

### 3. LinguiJS ⭐ (lean + extract)

| | |
|--|--|
| **Pros** | `<Trans>` macros; compile extract; small runtime; ICU; multi-framework |
| **Cons** | Build/CLI setup; smaller community than i18next |
| **Debt** | Low |
| **Choose when** | Want catalogs from source + small bundles |

---

### 4. FormatJS / react-intl ⭐ (ICU standard)

| | |
|--|--|
| **Pros** | ICU MessageFormat; excellent number/date/relative APIs; enterprise interoperability |
| **Cons** | Verbose; docs can feel heavy |
| **Debt** | Low for multi-locale enterprise |
| **Choose when** | Strict ICU / shared messages with non-JS platforms |

---

### 5. Paraglide JS

| | |
|--|--|
| **Pros** | Compile-time messages; tree-shaking unused strings; typed |
| **Cons** | Newer mental model; ecosystem smaller |
| **Choose when** | Performance + type safety priority |

---

### 6. typesafe-i18n

| | |
|--|--|
| **Pros** | Autocomplete every key; tiny runtime |
| **Cons** | Codegen workflow discipline |
| **Choose when** | TS SPA that hates magic strings |

---

### 7. next-i18next

| | |
|--|--|
| **Pros** | Mature for **Pages Router** |
| **Cons** | Wrong default for new App Router apps |
| **Choose when** | Maintaining legacy Next Pages |
| **New apps** | Prefer **next-intl** |

---

### 8. Tolgee

| | |
|--|--|
| **Pros** | In-context translation; SDK + optional cloud |
| **Cons** | Platform coupling if over-relied |
| **Choose when** | Product + translator collaboration without heavy TMS |

---

### 9. Enterprise TMS (Crowdin / Lokalise / Phrase)

| | |
|--|--|
| **Pros** | Workflows, QA, roles, screenshots, vendor translators |
| **Cons** | Cost; still need a **runtime** library (#1–4) |
| **Choose when** | Many locales, professional l10n team |
| **Pair with** | next-intl or i18next JSON export/import |

---

### 10. ECMAScript `Intl` (+ CLDR via engines)

| | |
|--|--|
| **Pros** | Built-in; correct locale formats |
| **Cons** | Not a string catalog |
| **Always** | Use under any library for dates/numbers/lists |

```ts
new Intl.NumberFormat(locale, { style: "currency", currency: "MYR" }).format(n);
new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(d);
```

---

## Message format: i18next vs ICU

| Approach | Pros | Cons |
|----------|------|------|
| **i18next default keys** | Simple `t('key', { count })` | Less portable to non-JS |
| **ICU MessageFormat** | Standard plurals/select; translator tools love it | Steeper message syntax |
| **MF2 (emerging)** | Cleaner complex selectors | Ecosystem still migrating (2026) |

**UDS tip:** Prefer **ICU-capable** path if you expect many locales or non-English-first markets (e.g. MS + complex plurals).

---

## Design system / UI impact

| Concern | Practice |
|---------|----------|
| **Layout** | Flex; no fixed label widths; allow 30–40% growth |
| **RTL** | `dir` on `html`; logical properties in components |
| **Icons** | Mirror directional icons (chevrons) in RTL |
| **Charts** | Locale-aware tick formatters via `Intl` |
| **Copy** | Complete sentences in one key; never glue fragments |
| **Empty/error** | Translate; keep “what + why + next” structure |

---

## Decision tree

```text
Next.js App Router only?
  → next-intl

Vite / multi-platform / React Native?
  → react-i18next

Need strict ICU + enterprise formatters?
  → react-intl (FormatJS)  OR  Lingui

Want compile-time / smallest shipped strings?
  → Lingui  OR  Paraglide  OR  typesafe-i18n

Legacy Next Pages?
  → next-i18next (don’t start new apps here)

Translators need in-UI edit?
  → Tolgee or TMS + your runtime lib

Dates/numbers?
  → Always Intl (regardless of catalog lib)
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | next-intl (Next App Router product) |
| **Domain** | Stack / Content |
| **Why** | RSC-friendly, small, matches UDS Stack B and NDOS pattern |
| **Rejected** | react-i18next — better for Vite/RN; extra weight on Next-only |
| **Debt risk** | Low |
| **Source** | docs/research/top-i18n-libraries-2026.md |
```

---

## Recommended stacks with UDS

| App stack | i18n pick |
|-----------|-----------|
| **Next + UDS** | **next-intl** + `messages/en.json` + `ms.json` (etc.) |
| **Vite + UDS** | **react-i18next** or **Lingui** |
| **Need RN later** | **react-i18next** from day one |
| **Many locales + translators** | Runtime above + **Crowdin/Lokalise/Phrase** |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Message files from day one if multi-locale likely | Hardcoded English “we’ll extract later” |
| ICU/plurals for counts | `count + " items"` |
| `lang` / `dir` on document | Ignore RTL until Arabic ships |
| One library | next-intl + i18next dual |
| Pseudo-localization in QA | Only test English |

---

## References

- Phrase — Best React i18n libraries  
- Tolgee — React i18n comparison 2026  
- SimpleLocalize / DEV — Next & React i18n 2026 tables  
- PkgPulse — next-intl vs react-i18next vs Lingui  
- ICU MessageFormat / localization best-practice guides 2025–2026  

**Last research pass:** 2026-07-17
