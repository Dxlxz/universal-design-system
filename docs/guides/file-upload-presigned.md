# Presigned file upload (R2 / S3) + UDS UX

**Purpose:** Direct-to-object upload with **presigned URLs**, UDS dropzone / progress / error states, and a thin **server sign** route — without proxying multi‑MB bodies through the app or leaking bucket secrets to the browser.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-dnd-file-upload-2026.md`](../research/top-dnd-file-upload-2026.md) · [`top-object-storage-2026.md`](../research/top-object-storage-2026.md) · [`top-empty-loading-error-2026.md`](../research/top-empty-loading-error-2026.md) · [`top-secrets-config-2026.md`](../research/top-secrets-config-2026.md) · [`top-security-tools-2026.md`](../research/top-security-tools-2026.md) · [`top-media-tools-2026.md`](../research/top-media-tools-2026.md) · [`top-api-2026.md`](../research/top-api-2026.md)  
**Entry:** [`AGENTS.md`](../../AGENTS.md) · status = **icon + label + color** · motion tiers

---

## Goal

| Goal | Non-goal |
|------|----------|
| Browser → storage direct PUT/POST | Streaming every file through Next/Vite API by default |
| Short-lived presign from **server** | Long-lived access keys in `NEXT_PUBLIC_*` / `VITE_*` |
| Dropzone + progress + cancel + error | Color-only progress bar; emoji “✅ uploaded” |
| Metadata in DB; bytes in bucket | Bucket as sole ACL/permissions system |

---

## When to use

| Situation | Approach |
|-----------|----------|
| User avatars, attachments, exports, private docs | **Presigned upload** ⭐ |
| Files larger than ~1–5 MB or many concurrent | Direct-to-R2/S3 (not API proxy) |
| Tiny config import (&lt; ~1 MB) + virus pipeline on server | Optional **proxy** upload only if deliberate |
| Multi-file dashboard, resume, remote sources | **Uppy** ⭐ complex; else **react-dropzone** ⭐ simple |
| Very large video / flaky networks | Multipart + **tus** / resumable ([research](../research/top-dnd-file-upload-2026.md)) |

**Do not use:** public-write buckets, permanent signed URLs, or treating the dropzone as a list-reorder DnD library.

---

## Prerequisites

- Private bucket (R2 ⭐ cost/edge or S3 ⭐ AWS) — [`top-object-storage-2026.md`](../research/top-object-storage-2026.md).
- Server runtime with AWS SDK v3 (S3-compatible endpoint for R2).
- Auth session so only signed-in users can request presigns ([`auth-ui-uds.md`](./auth-ui-uds.md)).
- Postgres (or equivalent) for file **metadata** rows.
- UDS wired: Button, Alert, Card / `.uds-card`, `.uds-btn`, status tokens.
- IAM: least-privilege key or role that can `PutObject` (and optional multipart) only on allowed prefixes.

---

## Architecture sketch

```text
┌──────────────┐   1. POST /api/uploads/sign     ┌────────────────────┐
│  UDS client  │  { filename, contentType, size } │  App server        │
│  Dropzone    │ ───────────────────────────────► │  authz + Zod       │
│  Progress    │ ◄─────────────────────────────── │  mint presigned URL│
│  Alert       │   { uploadUrl, objectKey, … }    │  create DB row     │
└──────┬───────┘                                  └─────────┬──────────┘
       │ 2. PUT/POST bytes to uploadUrl                     │
       ▼                                                    ▼
┌──────────────┐                                  ┌────────────────────┐
│  R2 / S3     │  3. optional complete webhook    │  metadata row      │
│  private     │     or client → complete route   │  status pending→ok │
└──────────────┘                                  └────────────────────┘
```

**Rule:** Client never holds `AWS_SECRET_ACCESS_KEY` / R2 secret.

---

## Step-by-step

### 1. Bucket & env

```bash
# server only — illustrative names
S3_BUCKET=
S3_REGION=auto
S3_ENDPOINT=https://<accountid>.r2.cloudflarestorage.com   # R2; omit for AWS default
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
# optional public CDN base for *public* assets only
# ASSET_CDN_BASE=
```

- Default **private** bucket.
- CORS on bucket: allow your app origin, methods `PUT`/`POST`/`HEAD`, expose `ETag` if needed.
- Lifecycle: abort incomplete multiparts; expire temp prefixes.

### 2. Shared validation (Zod)

```ts
// illustrative limits — tune per product
import { z } from "zod";

export const MAX_BYTES = 25 * 1024 * 1024; // 25 MB
export const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
] as const;

export const signUploadSchema = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.enum(ALLOWED_TYPES),
  size: z.number().int().positive().max(MAX_BYTES),
});
```

Client MIME is a **hint**; server is authority. Optionally re-check magic bytes after upload (worker/queue).

### 3. Server sign route (sketch)

```ts
// Next Route Handler / Hono / tRPC mutation — shape only
// POST body → signUploadSchema.parse
// requireSession(); rate-limit per user
// objectKey = `uploads/${userId}/${ulid()}-${safeName}`
// PutObjectCommand + getSignedUrl(..., { expiresIn: 60–300 })
// insert FileRow { key, status: "pending", contentType, size, userId }
// return { uploadUrl, objectKey, headers?: { "Content-Type": contentType } }
```

**Never** return long-lived credentials. TTL minutes, not days.

### 4. Complete / confirm route (recommended)

After client PUT succeeds:

```text
POST /api/uploads/complete { objectKey }
→ verify row owner + pending
→ optional HeadObject size/type check
→ status = "ready" (or "scanning")
→ return public/read URL strategy (signed GET or CDN path if public)
```

For untrusted content: set `scanning`, enqueue malware scan, only then `ready` ([`top-object-storage-2026.md`](../research/top-object-storage-2026.md)).

### 5. UDS dropzone UI

**Library:** `react-dropzone` for simple single/multi; keep **native file input** as accessible path always.

```text
Card / .uds-card
  └─ Dropzone region (dashed border via border-border / status tokens)
       ├─ Icon + label “Drop files here or browse”
       ├─ Hint: types + max size (text-muted-foreground)
       ├─ Hidden <input type="file"> associated with label/button
       └─ File list:
            name · size · status Badge (icon+label+color)
            Progress (determinate if xhr/fetch progress available)
            Cancel Button · Retry Button
```

**Patterns:**

- Idle: neutral dashed zone; keyboard-focusable.
- Drag active: stronger border / `aria-dropeffect` patterns; no full-page invisible trap.
- Rejected (type/size): **instant** field/list error — UDS **0ms** safety tier; icon + label + color.
- Uploading: progress + “Uploading…” status; disable drop or queue next files deliberately.
- Success: status success; optional thumbnail later (don’t block on transforms).
- Error: status danger + retry; keep file in list.

Do **not** use list-reorder **dnd-kit** for file intake — different problem ([research](../research/top-dnd-file-upload-2026.md)).

### 6. Client upload flow (sketch)

```ts
// 1) const signed = await fetch("/api/uploads/sign", { method: "POST", body: JSON… })
// 2) const res = await fetch(signed.uploadUrl, {
//      method: "PUT",
//      body: file,
//      headers: { "Content-Type": file.type },
//      signal: abortController.signal,
//    })
// 3) if (!res.ok) → error state
// 4) await fetch("/api/uploads/complete", { body: { objectKey: signed.objectKey } })
```

Use `XMLHttpRequest` or a library if you need **upload progress events** (fetch progress is limited in some browsers). Wire `AbortController` to Cancel.

### 7. Download / display

- Private objects: short-lived **signed GET** from server when user opens file.
- Public assets: CDN URL only after deliberate public ACL/policy.
- Never expose listing of the whole bucket to the client.

### 8. Multipart (when needed)

If single PUT hits size limits (large video):

- Server initiates multipart, returns part URLs or a signed flow.
- Client uploads parts; server completes multipart.
- Prefer Uppy/tus when UX complexity grows — still **skin with UDS**, don’t ship stock dashboard CSS as brand.

---

## UDS UI states (required)

| State | UI contract |
|-------|-------------|
| **Idle** | Dropzone + browse; helper text for limits |
| **Accepting / drag-over** | Visible target; clear copy |
| **Validating** | Instant reject for type/size (0ms) |
| **Signing** | Brief pending on “Start upload” or auto after select |
| **Uploading** | Determinate progress if possible; status info + label |
| **Success** | status success icon + “Uploaded”; list updated |
| **Error** | status danger + why + Retry; partial list still usable |
| **Cancelled** | Neutral status + optional retry |
| **Empty library** | “No files yet” + one CTA upload ([empty research](../research/top-empty-loading-error-2026.md)) |
| **Loading library** | Skeleton rows, not blank panel |

Status **always** icon + label + color — never green bar alone.

**Motion:** progress chrome ≤150ms; reduced-motion → static bar or % text only.

---

## Security notes

| Rule | Why |
|------|-----|
| Secrets server-side only | Bucket keys in client = full exfil/write risk |
| Short presign TTL | Stolen URL window |
| Authz before sign | Anyone who can hit sign can fill your bill |
| Enforce contentType + max size on sign | Client lies |
| Random object keys + user prefix | Guessable paths / overwrite |
| Private by default | Public ACL incidents |
| Virus scan untrusted uploads | User content is hostile |
| Rate-limit sign endpoint | Abuse / cost attack |
| CORS least origin | Don’t `*` with credentials recklessly |
| No secrets in object body / public buckets | Common leak pattern |
| Complete step verifies ownership | Don’t mark arbitrary keys ready |

---

## Verify

- [ ] Upload works from UI: select + drag; keyboard browse path works.
- [ ] Oversize / bad type rejected **before** or **at** sign with clear Alert.
- [ ] Cancel aborts in-flight PUT; UI returns to recoverable state.
- [ ] Network failure shows error + retry (not infinite spinner).
- [ ] Server rejects unauthenticated sign; rejects oversize even if client bypassed.
- [ ] No `S3_SECRET` / R2 secret in client bundle.
- [ ] Bucket CORS restricted to app origins.
- [ ] Metadata row lifecycle: pending → ready (or failed).
- [ ] Reduced motion + focus-visible on dropzone controls.
- [ ] Banned-pattern pass (no emoji status, no dual upload kits).

Manual checklist:

```text
1. Sign as user A, upload file → appears in A’s list
2. User B cannot complete or read A’s objectKey
3. Expired presign fails safely in UI
4. Empty library state has one primary CTA
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`auth-ui-uds.md`](./auth-ui-uds.md) | Who may request presigns |
| [`trpc-query-uds.md`](./trpc-query-uds.md) | Typed sign/complete procedures |
| [`compose-fullstack-local.md`](./compose-fullstack-local.md) | Local MinIO optional for S3 API |
| [`docker-kubernetes-wsl.md`](./docker-kubernetes-wsl.md) | Local container notes |

---

## Decision block template

```text
Decision: Object store = R2 | S3 | MinIO (local)
Upload UX = react-dropzone | Uppy
Protocol = single PUT presign | multipart | tus
Why: …
Rejected: proxy-all-bytes through Next for large media
```
