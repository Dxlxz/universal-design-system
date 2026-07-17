# Top JS runtimes & edge compute (2026 research)

**Purpose:** Choose **where JavaScript/TypeScript executes** — local dev, CI, origin servers, edge, and serverless — without dual “works on my Bun” / “prod is Node 18” debt.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Runtimes never own look. UDS owns tokens, radius **2 / 6 / 8**, and motion tiers in the browser. Server/edge only serve HTML/JS/CSS that already encode UDS.  
**UDS fact:** Monorepo **`engines.node: ">=20"`** — prefer **Node 22 LTS** for local + CI. Apps may additionally target edge runtimes for deploy; libraries must stay portable.

Sources: Node.js LTS schedule, Bun/Deno production reports 2025–2026, Cloudflare Workers & compatibility dates, Vercel Edge / Fluid compute notes, AWS Lambda Node runtimes, WinterCG alignment discussions.

---

## Two planes

| Plane | Question | Examples |
|-------|----------|----------|
| **Local & CI runtime** | What runs `pnpm`, Vite, tests, tsup? | Node 20/22, optionally Bun for experiments |
| **Production request runtime** | What executes server code on a request? | Node servers, Lambda, Workers, Vercel Edge/Node |

Don’t assume local Bun speed means production Workers APIs exist. Match **API surface** (Node vs WinterCG) to deploy target.

---

## Hard rules

| Rule | Why |
|------|-----|
| **UDS tooling = Node `>=20`** | Engines field; modern Vite/TS ecosystem |
| **Prefer Node 22 LTS for humans + CI** | Longer horizon than older 20 mid-cycle; verify image tags |
| **One primary prod server runtime per service** | Dual Lambda + Workers for same API without reason = ops debt |
| **Edge ≠ full Node** | No random `fs` / native addons on Workers/Edge |
| **Browser is separate** | Client bundles target browsers — not “Node 22 in Chrome” |
| **Windows dev: prefer Node native or WSL2 consistently** | Mixed path/fs quirks; see containers/WSL research |
| **Don’t ship server-only code to the client** | Runtime choice doesn’t replace bundle boundaries |

---

## Top runtimes / targets

| # | Name | Kind | Best for | UDS stance |
|---|------|------|----------|------------|
| **1** | **[Node.js](https://nodejs.org) 22 LTS** | Local + server | Default toolchains, long-running Node servers | ⭐ **Prefer local/CI/prod Node** |
| **2** | **Node.js 20 LTS** | Local + server | Still supported LTS line mid-2026 | ✅ Allowed (`engines >=20`) |
| **3** | **[Bun](https://bun.sh)** | Runtime + toolkit | Fast installs/tests, Bun-first apps | Optional; not UDS monorepo PM |
| **4** | **[Deno](https://deno.com)** | Runtime | Secure defaults, Deno Deploy, TS-first | Niche teams; not UDS default |
| **5** | **[Cloudflare Workers](https://workers.cloudflare.com)** | Edge isolate | Global edge APIs, Workers + KV/D1/R2 | ⭐ Edge default candidate |
| **6** | **Vercel Edge / platform runtimes** | Edge + Node on Vercel | Next.js middleware/edge routes + Node server | ⭐ With Next on Vercel |
| **7** | **AWS Lambda (Node)** | Serverless functions | AWS-centric APIs, event triggers | When AWS is the host story |
| **8** | **Node on VMs / containers** | Long-running process | Complex servers, websockets, native deps | ⭐ Classic prod for heavy Node |
| **9** | **WinterCG-aligned runtimes** | Standard edge subset | Portable edge handlers | Design APIs to the subset when multi-edge |
| **10** | **Browser JS engines** | Client | UDS UI execution | Always — via shipped bundles |

**Honorable:** Node 24 (when Current/LTS role fits your date), Cloudflare Pages Functions, Netlify Functions/Edge, Fastly Compute, Azure Functions Node, Google Cloud Functions, Wasmer/other WASM hosts, Electron/Node for desktop (product-specific).

---

## Comparison matrix

| Runtime / target | Local DX | Prod maturity | Node API fidelity | Cold start | Global edge | Native addons | Debt if misused |
|------------------|----------|---------------|-------------------|------------|-------------|---------------|-----------------|
| **Node 22** | Excellent | **Excellent** | **Full Node** | N/A (server) / med (serverless) | Via host | Yes | Running ancient deps only |
| **Node 20** | Excellent | Excellent | Full Node | Same class | Via host | Yes | Staying after end-of-life |
| **Bun** | **Very fast** | Good / rising | High, not identical | Good | Limited vs CF | Growing | Assuming 100% Node compat |
| **Deno** | Excellent | Good | Different permission model | Good | Deno Deploy | Limited | Dual Node+Deno toolchains |
| **CF Workers** | Wrangler good | Excellent | **Subset** (+ node compat flags) | **Excellent** | **Best-in-class** | No traditional Node natives | Using Node-only libs blindly |
| **Vercel Edge** | Via Next | Excellent on Vercel | Edge subset | Excellent | Strong | No | Heavy Node libs on Edge |
| **Lambda Node** | SAM/CDK etc. | Excellent AWS | Full Node (versioned) | Med (mitigate) | Regional | Yes (layers) | Monster packages / no pooler for DB |
| **Container Node** | Docker/WSL | Excellent | Full | N/A (warm service) | DIY | Yes | Over-orchestrating too early |

---

## Local dev vs production

| Concern | Local / CI | Production |
|---------|------------|------------|
| **Install & scripts** | Node 20/22 + **pnpm 9** ⭐ | Same major when running Node servers |
| **Unit tests (Vitest)** | Node | N/A (CI Node) |
| **Next.js / Vite dev** | Node | Node or platform adapter |
| **Edge handlers** | Miniflare / `next dev` emulation | Workers / Vercel Edge |
| **UDS package build** | Node + tsup | Published artifacts (no runtime paint) |
| **DB access** | Local Docker / Neon branch | Pooler-aware serverless or container |

**Rule:** CI Node major ≥ monorepo engines and ≥ what you claim in docs. “Dev on Bun, CI on Node 18” is forbidden debt.

---

## Deep dives

### 1. Node.js 22 LTS ⭐ preferred

| | |
|--|--|
| **What** | Active LTS line for general-purpose JS (verify exact LTS status on nodejs.org for your date) |
| **Pros** | Maximum compatibility with Vite, Next, pnpm, native modules, observability agents |
| **Cons** | Heavier than isolates for global edge fan-out |
| **UDS** | ⭐ Default for monorepo development and CI images |
| **Pair with** | pnpm 9, Turborepo, Vitest, Playwright |

---

### 2. Node.js 20 LTS ✅ supported

| | |
|--|--|
| **What** | Previous/parallel LTS line still common on hosts mid-2026 |
| **Pros** | Satisfies `engines: >=20`; wide host support |
| **Cons** | Prefer 22 for new projects when images allow |
| **UDS** | Allowed; don’t drop below 20 |
| **Watch** | Host deprecation schedules (Lambda runtime versions, etc.) |

---

### 3. Bun

| | |
|--|--|
| **What** | All-in-one runtime, bundler, test runner, package manager |
| **Pros** | Speed; attractive for greenfield Bun-first products |
| **Cons** | Subtle Node incompat; dual PM risk in monorepos |
| **Debt** | Med if UDS monorepo stays pnpm and app team goes Bun-only without CI parity |
| **UDS** | Optional experiment; **not** the design-system package manager |
| **Choose when** | Single-app Bun stack with eyes open; still test on Node if you publish libs |

---

### 4. Deno

| | |
|--|--|
| **What** | Secure-by-default runtime, first-class TS, web-standard APIs |
| **Pros** | Permissions model; Deno Deploy; modern standard library story |
| **Cons** | Smaller npm-in-prod patterns historically (improved over time) |
| **UDS** | Fine for Deno-first services; UDS UI still builds with Node tooling typical |
| **Choose when** | Team standard is Deno or Deploy-centric |

---

### 5. Cloudflare Workers ⭐ edge

| | |
|--|--|
| **What** | V8 isolates at the edge; Workers + bindings (KV, D1, R2, Queues) |
| **Pros** | Low latency global, excellent cold start, integrated platform |
| **Cons** | Not full Node; CPU/time limits; compatibility flags literacy |
| **Debt** | High if you port a fat Express app unchanged |
| **UDS** | Great for edge APIs, auth middleware, A/B, geo — UI still static/SSR from framework |
| **See** | [`top-hosting-2026.md`](./top-hosting-2026.md), [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) |

---

### 6. Vercel Edge (+ Vercel Node)

| | |
|--|--|
| **What** | Platform edge execution (middleware, edge routes) alongside Node serverless/server |
| **Pros** | Tight Next.js integration; simple mental model on Vercel |
| **Cons** | Edge subset limits; know when to use Node runtime instead |
| **UDS** | ⭐ Natural with Next playground / marketing apps on Vercel |
| **Rule** | Heavy Node libraries (sharp in wrong place, native) → Node runtime, not Edge |

---

### 7. AWS Lambda (Node)

| | |
|--|--|
| **What** | Event-driven Node functions on AWS |
| **Pros** | AWS ecosystem, triggers (S3, SQS, API GW), IAM |
| **Cons** | Cold starts; package size; VPC/DB pooling care |
| **UDS** | Use for AWS-shaped backends; front UDS apps still via CDN/host of choice |
| **Pair with** | RDS/Aurora poolers or separate data layer — see DB research |

---

### 8. Long-running Node (containers / VMs)

| | |
|--|--|
| **What** | `node server.js` / PM2 / container for hours–days |
| **Pros** | Websockets, in-memory state (careful), native modules, predictable warm performance |
| **Cons** | You own scaling, patching, process health |
| **Choose when** | Realtime servers, complex native deps, enterprise VPC |
| **See** | [`top-containers-k8s-wsl-2026.md`](./top-containers-k8s-wsl-2026.md) |

---

### 9. WinterCG / portable edge APIs

| | |
|--|--|
| **What** | Effort to align edge runtime APIs (fetch, Request/Response, etc.) |
| **Pros** | Write once, run on multiple edge hosts with fewer ifdefs |
| **Cons** | Lowest common denominator vs full Node |
| **UDS** | Prefer standard `fetch` handlers for multi-edge libraries |

---

### 10. Browser runtimes (client)

| | |
|--|--|
| **What** | V8 / JSCore / SpiderMonkey executing your UI bundle |
| **Pros** | Where UDS components actually render |
| **Cons** | No Node built-ins; bundle size is UX |
| **UDS** | Target modern evergreen browsers; motion/`prefers-reduced-motion` honored client-side |

---

## Windows & WSL note

| Setup | Guidance |
|-------|----------|
| **Node on Windows (native)** | Supported for UDS monorepo; use pnpm; watch path length & line endings |
| **WSL2 + Node** | ⭐ Often smoother for Docker parity and Unix scripts |
| **Don’t mix** | Editing in Windows + running only in WSL without aligned working tree can confuse file watchers |
| **Docker** | Prefer WSL2 backend on Windows for containerized Postgres/Redis local stacks |
| **CI** | Linux Node images — match `engines` |

Details: [`top-containers-k8s-wsl-2026.md`](./top-containers-k8s-wsl-2026.md) · [`../guides/docker-kubernetes-wsl.md`](../guides/docker-kubernetes-wsl.md).

---

## Decision tree

```text
What are you running?

UDS monorepo install / build / test / Storybook / Vite / Next dev?
  → Node.js >=20, prefer 22 LTS ⭐
  → pnpm 9 (not Bun as PM for this repo)

Publishing / consuming @uds/* libraries?
  → Assume Node toolchain for build; browser for UI

Production API with full Node packages / native addons?
  → Node 20/22 on container, VM, or Lambda Node ⭐

Need global ultra-low-latency edge logic (geo, auth gate, A/B)?
  → Cloudflare Workers ⭐ or Vercel Edge (if already on Vercel/Next)

Next.js app on Vercel?
  → Platform Node for server; Edge only for true edge-sized work

AWS-first org?
  → Lambda Node or container on ECS/EKS — pick one style per service

Team insists on Bun end-to-end?
  → Allowed for that app if CI proves Node-published libs still work
  → Do not force Bun PM onto UDS core packages

Deno-first team?
  → Deno for their services; keep UDS UI build on Node unless proven otherwise
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Node 22 LTS for local + CI; Cloudflare Workers for geo edge middleware; Node server for main API |
| **Domain** | Tech stack / runtime |
| **Why** | engines>=20; full Node for API; Workers for edge-shaped work only |
| **Rejected** | Bun as monorepo PM; Edge for heavy DB ORM without compat plan; Node 18 |
| **Debt risk** | Low if edge handlers stay WinterCG-ish |
| **Source** | docs/research/top-js-runtimes-2026.md |
```

---

## Recommended UDS defaults

| Context | Runtime | Notes |
|---------|---------|-------|
| **Monorepo / DS development** | **Node ≥20 (prefer 22)** | `package.json` engines |
| **CI (GitHub Actions)** | Node 22 (or 20) | Match engines; pnpm via Corepack |
| **Vite / Storybook / tsup** | Node | — |
| **Next.js Node server routes** | Node on host | — |
| **Next middleware / edge** | Edge runtime | Keep light |
| **Global edge utilities** | Cloudflare Workers | Optional |
| **AWS shops** | Lambda Node or containers | Org-dependent |
| **UI execution** | Browser | UDS CSS/React |

**Cross-links:** [`frontend-version-matrix-2026.md`](./frontend-version-matrix-2026.md) · [`top-meta-frameworks-2026.md`](./top-meta-frameworks-2026.md) · [`top-bundlers-build-tools-2026.md`](./top-bundlers-build-tools-2026.md) · [`top-hosting-2026.md`](./top-hosting-2026.md) · [`top-monorepo-package-managers-2026.md`](./top-monorepo-package-managers-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md) · [`top-databases-orms-2026.md`](./top-databases-orms-2026.md) · [`top-containers-k8s-wsl-2026.md`](./top-containers-k8s-wsl-2026.md)

---

## Serverless & connections (runtime-adjacent)

| Pattern | Runtime tip |
|---------|-------------|
| **Serverless + Postgres** | Pooler required (Neon/Supabase/PgBouncer) — runtime doesn’t fix connection storms |
| **Edge + DB** | Prefer HTTP database proxies / edge-friendly drivers |
| **Long-lived WS** | Prefer containers or specialized realtime hosts — not naive Lambda |
| **CPU-heavy image work** | Node server/Lambda with `sharp`; not Edge isolate |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Node ≥20, prefer 22, for UDS tooling | Node 18 for new work |
| Match CI Node to engines | “Any Node” on developer laptops only |
| Edge for edge-sized work | Full Express apps on Workers unchanged |
| Document prod runtime per service | Silent Bun-local-only scripts |
| WSL2 consistency on Windows when using Docker | Split-brain Windows path vs WSL path for the same repo carelessly |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Different Node majors per package without reason | Workspace-aligned engines |
| Edge route importing `fs` / huge Node SDK | Node runtime or slim edge API |
| Lambda without DB pooling | Pooler + fewer connections |
| “Production is Deno, CI is Node 18, laptop is Bun” | One documented matrix |
| Runtime choice used to excuse missing UI states | UDS loading/empty/error still mandatory |

---

## References

- Node.js release / LTS schedule  
- Bun & Deno official docs and compatibility notes  
- Cloudflare Workers runtime docs & Node compatibility  
- Vercel Edge / Next.js runtime options  
- AWS Lambda Node.js runtimes  
- WinterCG  
- UDS root `package.json` `engines`  
- Companions: version matrix, hosting, containers/WSL, CI/CD research

**Last research pass:** 2026-07-17
