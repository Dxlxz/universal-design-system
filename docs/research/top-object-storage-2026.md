# Top object storage (2026 research)

**Purpose:** Store and serve **files** (uploads, exports, media originals, static assets) with correct privacy, signed access, lifecycle, and CDN — without treating a bucket like a database or a secrets vault.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** UDS upload UX (dropzone, progress, error, empty) pairs with **presigned / signed URL** flows — browser → storage direct; app server mints short-lived credentials. Never put long-lived bucket secrets in the client.  
**Scope:** S3-compatible and cloud object stores; public vs private buckets; multipart; lifecycle/retention; virus-scan hooks; CDN in front. Not: Postgres BLOBs as primary store, not Git LFS as product CDN.

**Companions:** [`top-media-tools-2026.md`](./top-media-tools-2026.md) · [`top-dnd-file-upload-2026.md`](./top-dnd-file-upload-2026.md) · [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) · [`top-hosting-2026.md`](./top-hosting-2026.md) · [`top-security-tools-2026.md`](./top-security-tools-2026.md) · [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) · [`top-api-2026.md`](./top-api-2026.md) · [`top-cicd-2026.md`](./top-cicd-2026.md)

Sources: AWS S3 / Cloudflare R2 / GCS / Azure Blob docs 2025–2026; MinIO self-host guides; presigned URL security writeups; multipart upload best practices; bucket ransomware & public ACL incident postmortems; image/video pipeline patterns (ImageKit, Mux, Sharp).

---

## Storage layers (don’t confuse them)

| Layer | Job | Examples |
|-------|-----|----------|
| **Object store** | Durable bytes by key | S3, R2, GCS, Azure Blob, MinIO |
| **CDN / edge cache** | Fast public (or tokenized) reads | CloudFront, Cloudflare, Fastly |
| **App metadata DB** | Owner, mime, size, virus status, ACL | Postgres row per object |
| **Transform / media** | Resize, transcode, thumbnails | Sharp, ImageKit, Mux, mediaconvert |
| **Signed access** | Time-limited upload/download URLs | Presign / signed cookies / tokens |
| **Scan / policy** | Malware, DLP, retention | Lambda/Workers hooks, vendor scanners |

**Rule:** **Metadata in DB, bytes in object storage.** Don’t use the bucket as your only source of truth for permissions.

---

## Hard rules

| Rule | Why |
|------|-----|
| **Never store secrets in public buckets** | API keys, `.env`, private keys, session dumps — forever leak risk |
| **Default private buckets** | Public only for truly public assets with deliberate CDN design |
| **Signed URLs for direct browser upload** | Avoid proxying multi‑MB bodies through your API |
| **Short TTL on upload/download signatures** | Minutes, not days, unless product requires |
| **Content-Type + size limits server-side** | Client lies; enforce on presign and/or post-upload |
| **Virus/malware hook for untrusted uploads** | User content is hostile until proven otherwise |
| **Lifecycle rules from day one** | Incomplete multiparts, temp exports, old logs cost real money |
| **No long-lived access keys in frontend** | Public `NEXT_PUBLIC_` is public |
| **Least-privilege IAM** | Separate upload vs read vs admin roles |
| **Versioning / MFA delete when ransom risk** | Bucket compromise is a business continuity event |

---

## Top 10

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **[Cloudflare R2](https://developers.cloudflare.com/r2/)** | S3-compatible object store | Cost-aware, egress-friendly, Workers synergy | ⭐ **Default cost/edge-friendly** |
| **2** | **[Amazon S3](https://aws.amazon.com/s3/)** | Industry standard object store | AWS-native, richest features, compliance catalog | ⭐ **Default when on AWS** |
| **3** | **[Google Cloud Storage](https://cloud.google.com/storage)** | GCS buckets | GCP-native apps, strong IAM/analytics adjacency | ⭐ When on GCP |
| **4** | **[Azure Blob Storage](https://azure.microsoft.com/products/storage/blobs)** | Azure objects | Azure enterprise estates | ⭐ When on Azure |
| **5** | **[MinIO](https://min.io)** | Self-hosted S3-compatible | On-prem, air-gap, Kubernetes object layer | ⭐ Self-host / private cloud |
| **6** | **Supabase Storage** | S3-compatible productized | Supabase apps, RLS-shaped access | When already on Supabase |
| **7** | **Vercel Blob** | PaaS blob API | Tiny/simple uploads on Vercel | OK for small Next apps |
| **8** | **Backblaze B2** | Low-cost cloud objects | Archives, cost-sensitive backups | Strong archive/secondary |
| **9** | **Signed URL pattern** (any vendor) | Access design | Direct upload/download without public ACL | ⭐ **Default access pattern** |
| **10** | **CDN in front** (CloudFront / CF / Fastly) | Delivery | Public or tokenized media at edge | ⭐ Public/read-heavy assets |

**Honorable:** Wasabi, DigitalOcean Spaces, Linode/Akamai Object Storage, Garage/SeaweedFS (specialized), Uploadcare/Filestack (upload UX SaaS — not raw store), S3 Express One Zone (latency-specialized), Glacier/Coldline classes (archive tiers).

---

## Comparison matrix

| Store | S3 API | Egress economics | Edge synergy | Compliance depth | Ops debt | Lock-in feel |
|-------|--------|------------------|--------------|------------------|----------|--------------|
| **R2** | Yes | **Often best** (no egress to CF) | **Workers/CDN** | Good | Low | Cloudflare |
| **S3** | Native | Watch CloudFront design | CloudFront | **Deepest** | Low–Med | AWS |
| **GCS** | Different API (+ interop) | GCP networking | Cloud CDN | Strong | Low–Med | GCP |
| **Azure Blob** | Azure SDK/API | Azure CDN | Azure Front Door | Strong | Low–Med | Azure |
| **MinIO** | Yes | Your network | DIY | You own | **Med–High** | Low (API portable) |
| **Supabase Storage** | S3-compat | Project-tied | Via CDN options | Via Supabase | Low | Supabase |
| **Vercel Blob** | Proprietary easy API | Platform | Vercel | Platform | **Lowest** for tiny | Vercel |
| **B2** | S3-compat | Cheap storage | Via CDN partner | Good enough many cases | Low | Low–Med |

---

## Deep dives

### 1. Cloudflare R2 ⭐ default cost / edge-friendly

| | |
|--|--|
| **Pros** | S3-compatible API; attractive egress story especially with Cloudflare CDN/Workers; simple global product story |
| **Cons** | Feature surface smaller than full S3; multi-cloud enterprise processes may still mandate AWS |
| **Choose when** | CF stack, media/public assets, cost control on bandwidth |
| **Avoid when** | Org requires specific AWS-only compliance controls only available in S3 feature set |
| **Pair with** | Workers for auth’d signed URLs; Image resizing ecosystem; WAF on public routes |

---

### 2. Amazon S3 ⭐ default on AWS

| | |
|--|--|
| **Pros** | Gold standard features (lifecycle, replication, Object Lock, events, inventory), IAM, huge ecosystem |
| **Cons** | Egress + request pricing complexity; easy to misconfigure public ACLs (use Block Public Access) |
| **Choose when** | AWS is org cloud; need Object Lock, same-region processing (Lambda, Textract, etc.) |
| **Hardening** | Block Public Access on; bucket policies least privilege; optional Object Lock for WORM |

**Events:** S3 → SQS/Lambda for virus scan, thumbnail, metadata update.

---

### 3. Google Cloud Storage ⭐ GCP-native

| | |
|--|--|
| **Pros** | Strong IAM, classes (Standard/Nearline/Coldline/Archive), good analytics/data adjacency |
| **Cons** | Different SDK mental model than S3 if team is AWS-trained |
| **Choose when** | Cloud Run + GCP data stack |
| **Pattern** | V4 signed URLs; Cloud CDN for public |

---

### 4. Azure Blob Storage ⭐ Azure-native

| | |
|--|--|
| **Pros** | Native to Azure AD/RBAC, tiers, enterprise agreements |
| **Cons** | Cross-cloud S3 tooling less drop-in unless using gateways |
| **Choose when** | Azure is the estate |

---

### 5. MinIO ⭐ self-host S3 API

| | |
|--|--|
| **Pros** | S3-compatible, Kubernetes-friendly, on-prem/air-gap, dev parity with prod API |
| **Cons** | You own disks, upgrades, monitoring, durability design |
| **Choose when** | Regulated on-prem, private cloud, or local S3 for dev |
| **Avoid when** | Team has no capacity for storage ops — use managed R2/S3 |

---

### 6–8. Productized / PaaS blobs

| Pick | When |
|------|------|
| **Supabase Storage** | App already on Supabase; want policy-shaped access near Postgres |
| **Vercel Blob** | Small Next app, minimal ops, Vercel-centric |
| **B2** | Cold-ish data, backups, secondary replica, cost |

Don’t run **Supabase Storage + S3 + Vercel Blob** for the same product domain without a written split.

---

### 9. Signed URL pattern ⭐ default access design

| Flow | Behavior |
|------|----------|
| **Upload** | Client requests presign → server checks authz + quota + mime → returns URL → **browser PUTs direct to store** |
| **Download (private)** | Server checks authz → short-lived GET URL or authenticated proxy for tiny files |
| **Public** | Object public **or** CDN with cache; still no secrets in object body |

**UI (UDS):** progress on XHR/fetch upload; error states for 403/network; never show raw storage stack traces.

**Security extras:**

- Bind signature to **content-type**, **content-length**, and **key prefix** (`userId/...`)
- Prefer **POST policy** (S3) when you need form field constraints
- Rotate signing credentials; store secrets in Doppler/SSM — see secrets research

---

### 10. CDN in front ⭐ read-heavy / public media

| | |
|--|--|
| **Why** | Origin object stores are durable, not always optimal for global hot reads |
| **Pattern** | Private origin + CDN with signed cookies/URLs **or** public immutable assets under hashed names |
| **Cache keys** | Versioned keys (`.../v3/avatar.webp`) beat `?v=` chaos when possible |
| **Pair** | [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) · [`top-media-tools-2026.md`](./top-media-tools-2026.md) |

---

## Public vs private buckets

| Mode | Use for | Don’t use for |
|------|---------|----------------|
| **Private (default)** | User docs, invoices, PII-adjacent files, exports | — |
| **Public read** | Marketing images, truly public assets, OSS binaries with intent | Anything authz-sensitive |
| **Authenticated CDN** | Product media for logged-in tenants | Long-lived world-readable PII |

**Anti-pattern:** “Make the bucket public and put UUIDs in paths for security.” UUIDs are **not** authz.

---

## Multipart, lifecycle, retention

| Topic | Practice |
|-------|----------|
| **Multipart** | Required for large files; complete or abort; lifecycle **abort incomplete multiparts** (e.g. 7 days) |
| **Lifecycle** | Transition cold tiers; expire temp prefixes (`tmp/`, `exports/`); delete old previews |
| **Retention / Object Lock** | Compliance WORM when legally required — design before ransomware week |
| **Versioning** | Enable when overwrite risk or ransomware recovery matters; watch storage cost |
| **Inventory / metrics** | Know growth; alert on sudden egress |

---

## Virus scan & processing hooks

```text
Upload complete (S3 event / Worker / queue)
  → mark DB status: scanning
  → antivirus / content policy job
  → on clean: status ready + optional thumbnail pipeline
  → on dirty: quarantine prefix / delete + user-facing error
```

| Rule | Detail |
|------|--------|
| **Never serve “scanning” as public** | Gate download on status |
| **Async by default** | Don’t block HTTP request on full AV for large files |
| **Quarantine prefix** | Separate IAM so app can’t accidentally re-expose |
| **Thumbnails** | Generate from clean originals only |

See queues research for job runners; media research for transforms.

---

## Direct browser upload (UDS pairing)

| Step | UI (UDS) | Backend |
|------|----------|---------|
| 1 | Dropzone / file picker ([`top-dnd-file-upload-2026.md`](./top-dnd-file-upload-2026.md)) | Auth session required |
| 2 | Validate type/size client-side (UX only) | Re-validate on presign |
| 3 | Request upload slot | Create DB row `pending` + presign |
| 4 | Progress bar / cancel | Direct PUT/POST to store |
| 5 | Confirm complete | Head object / complete multipart; enqueue scan |
| 6 | Success / error / empty list | Signed download when ready |

**Do not** stream every upload through Next/Hono unless files are tiny or policy forces inspection inline.

---

## Decision tree

```text
Org cloud is AWS and compliance maps to S3?
  → S3 ⭐ + CloudFront as needed + Block Public Access

Cloudflare-first or egress-sensitive media?
  → R2 ⭐ + CF CDN/Workers signed URLs

GCP / Azure estate?
  → GCS ⭐ / Azure Blob ⭐ respectively

Need on-prem or air-gap S3 API?
  → MinIO ⭐

Already fully on Supabase and files are simple?
  → Supabase Storage

Tiny Next prototype, few files?
  → Vercel Blob OK — plan exit to R2/S3 if product sticks

User uploads from browser?
  → Private bucket + signed URL upload ⭐ always
  → never embed long-lived keys in client

Public marketing assets only?
  → Public read + CDN + hashed filenames
  → still no secrets in objects

Need AV / transforms?
  → Event/queue pipeline after upload; DB status for UI
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | R2 private buckets + Workers/Hono presigned uploads; CF CDN for public derivatives |
| **Domain** | Stack |
| **Why** | Egress-friendly, S3 API, pairs with edge auth for signed URLs |
| **Rejected** | Public bucket with “secret” paths — not authorization |
| **Debt risk** | Low — lifecycle rules + virus scan queue from day one |
| **Source** | docs/research/top-object-storage-2026.md |
```

---

## Recommended stacks with UDS

| App shape | Storage pick |
|-----------|--------------|
| **Default SaaS user uploads** | **R2 or S3** private + signed URLs |
| **AWS enterprise** | **S3** + CloudFront + event-driven scan |
| **CF full-stack** | **R2** + Workers |
| **GCP Cloud Run API** | **GCS** |
| **Self-host** | **MinIO** + reverse proxy + backups |
| **Supabase BaaS app** | Supabase Storage until exit needed |
| **Static design assets for docs** | Public CDN; not product PII store |
| **UDS package artifacts** | npm registry — not app object storage |

---

## Anti-patterns (hidden debt)

| Smell | Prefer |
|-------|--------|
| Secrets / dumps in a public bucket | Secrets manager; private store |
| Proxying 2GB uploads through Next serverless | Presigned direct upload |
| Public bucket + obscure paths as “security” | Authz + signed GET |
| No lifecycle on `tmp/` | Expire incomplete & temp prefixes |
| Only bytes in bucket, no DB metadata | Postgres (or similar) object registry |
| Same IAM key for CI, app, and humans | Least privilege roles |
| Serving files before AV completes | Status gate in UI + API |
| Dual S3 + R2 for same files “for HA” without replication plan | One primary + deliberate backup |
| Storing DB backups only in the same writable account without lock | Object Lock / separate account / immutability |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| R2 or S3 as default product store | Random third bucket vendor per feature |
| Signed URLs for browser upload | Long-lived keys in Vite/Next public env |
| Private by default | World-readable user documents |
| Lifecycle + abort incomplete multiparts | Infinite storage creep |
| DB metadata + status for UI | List-bucket as your app ACL |
| CDN for hot public/derived media | Hot-linking private buckets without tokens |
| Virus scan hooks for user content | Trust content-type from the client alone |

---

## Related research

| Doc | Why |
|-----|-----|
| [`top-media-tools-2026.md`](./top-media-tools-2026.md) | Images/video transforms, delivery |
| [`top-dnd-file-upload-2026.md`](./top-dnd-file-upload-2026.md) | Dropzone / Uppy UI patterns |
| [`top-dns-cdn-waf-2026.md`](./top-dns-cdn-waf-2026.md) | CDN and edge protection |
| [`top-hosting-2026.md`](./top-hosting-2026.md) | Where APIs that mint signatures run |
| [`top-security-tools-2026.md`](./top-security-tools-2026.md) | Scanning, CSP, supply chain |
| [`top-secrets-config-2026.md`](./top-secrets-config-2026.md) | Access keys and signing secrets |
| [`top-api-2026.md`](./top-api-2026.md) | Presign endpoints on your API |
| [`top-caching-queues-2026.md`](./top-caching-queues-2026.md) | Post-upload jobs |
| [`top-webhooks-integrations-2026.md`](./top-webhooks-integrations-2026.md) | Notify customers when exports are ready |

---

## References

- AWS S3 presigned URLs, multipart, Block Public Access, Object Lock documentation  
- Cloudflare R2 + Workers binding guides and egress positioning  
- GCS V4 signed URLs; Azure SAS / user delegation keys  
- MinIO Kubernetes and security hardening guides  
- OWASP / industry writeups on public bucket leaks  
- Direct-to-S3 browser upload patterns (official AWS + community 2025–2026)  

**Last research pass:** 2026-07-17
