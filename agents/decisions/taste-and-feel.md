# Taste & feel — decision maker

**Motto:** *Simple. Optimal. No hidden debt.*  
Pick **one** product personality. Do not mix purple-gradient startup with instrument chrome.

---

## Personas (visual personality)

| Persona | Feel / taste | Pros | Cons | Hidden debt | **Choose when** | Avoid when |
|---------|--------------|------|------|-------------|-----------------|------------|
| **Authority-modern** ⭐ **DEFAULT** | Precise, calm, trustworthy; borders; tight radius 2/6/8 | Matches UDS; scales for B2B/gov; anti-slop | Less “friendly consumer” | Low | Dashboards, compliance, ops, tools | Pure consumer social / kids |
| **Soft SaaS** | Friendly, airy; larger radius 6/12/16 | Familiar marketing SaaS | Easy to slide into AI slop | Med (persona CSS only — OK) | Marketing sites, light productivity | Safety status UIs as primary |
| **Dense data** | High info density; compact tables | Power users faster | Overwhelms novices | Med if no density toggle | Admin, finance, logs | Consumer onboarding |
| **Editorial / marketing** | Large type, asymmetric hero, media | Brand expression | Bad for app chrome | High if leaked into app shell | Landing, docs marketing | App settings / forms |
| **Playful** | Soft shapes, big motion, emoji | Delight | Unprofessional; a11y risks | High | Games, consumer social | Enterprise, safety |

⭐ = UDS default. Soft SaaS = import persona CSS only, never rewrite tokens ad hoc.

---

## Density

| Option | Feel | Pros | Cons | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Comfortable** | Airy padding | Easy touch, readable | Fewer rows on screen | Low | Consumer, first-run, marketing |
| **Default (UDS)** ⭐ | 40px controls, 40–48px rows | Balance | — | Low | Most products |
| **Compact** | Tighter rows/gaps | Power-user throughput | Touch harder | Med without touch targets | Desktop admin only |

---

## Elevation philosophy

| Option | Feel | Pros | Cons | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Borders first** ⭐ | Flat, instrument-like | Clean; themeable; less mud | Less “depth drama” | Low | UDS default, B2B |
| **Shadow-forward** | Soft floating cards | Consumer polish | Muddy dark mode; slop risk | Med | Soft SaaS persona only |
| **Glass / blur** | Frosted nav | Trendy | Perf + contrast debt | High | Avoid in product chrome |

---

## Brand accent intensity

| Option | Feel | Pros | Cons | Debt | Choose when |
|--------|------|------|------|------|-------------|
| **Restrained primary** ⭐ | One accent; neutral chrome | Timeless; trust | Less “loud brand” | Low | Always for app chrome |
| **Gradient brand** | Hype, startup | Eye-catching | Slop signature; a11y | High | Marketing hero only if brand insists |
| **Multi-accent chrome** | Colorful nav | Distinct sections | Chaos; status confusion | High | Never for status/safety |

---

## Decision rule

```text
IF product is B2B / ops / compliance / tools → Authority-modern
ELSE IF pure marketing landing → Editorial + optional Soft SaaS radius
ELSE IF user locked Soft SaaS → persona import only
ELSE → Authority-modern
```

Always emit the **Decision** block from `00-decision-protocol.md`.

**Where to get inspiration (curated):** [`docs/research/top-design-inspiration-2026.md`](../../docs/research/top-design-inspiration-2026.md)
