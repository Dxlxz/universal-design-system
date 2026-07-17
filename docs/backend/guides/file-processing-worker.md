# File processing worker — async media/PDF pipeline

**Purpose:** After **presigned upload**, run **virus-safe, size-bounded** processing (thumbnail, PDF text, transcode) in a **worker**, with progress for the UI — never blocking the upload request on heavy CPU.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-object-storage-2026.md`](../../research/top-object-storage-2026.md) · [`top-dnd-file-upload-2026.md`](../../research/top-dnd-file-upload-2026.md) · [`top-caching-queues-2026.md`](../../research/top-caching-queues-2026.md) · [`top-media-tools-2026.md`](../../research/top-media-tools-2026.md) · [`top-background-job-ux-2026.md`](../../research/top-background-job-ux-2026.md) · [`top-security-tools-2026.md`](../../research/top-security-tools-2026.md)  
**Upload UX:** [`file-upload-presigned.md`](../../guides/file-upload-presigned.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Upload → object storage → job → derivatives | Multipart through your API as default |
| Explicit states: uploaded / processing / ready / failed | Spinner forever |
| Limits on type, size, time | Trusting `Content-Type` alone |
| Idempotent processing by `fileId` | Re-processing storms on every webhook |

---

## When to use

| Situation | Prefer |
|-----------|--------|
| Images, PDFs, short video derivatives | This pipeline ⭐ |
| Tiny text-only attachments | Optional inline |
| Huge video platform | Dedicated media service (Mux-class) |

**Do not use:** downloading untrusted files into the API process without limits; shelling out with unsanitized paths.

---

## Prerequisites

- Object storage (S3/R2/GCS) + presigned PUT flow.
- Queue + worker with enough disk/CPU (or serverless with time limits — know them).
- DB row for file metadata and status.
- Optional antivirus (ClamAV sidecar / provider).

---

## Architecture sketch

```text
Client ──presigned PUT──► Object storage
Client ──complete(fileId)──► API  →  status=uploaded
                                →  enqueue process:file
Worker:
  fetch object (stream) → validate magic bytes → process
  → write derivatives → status=ready | failed
UI polls or SSE progress
```

---

## Step-by-step

### 1. Metadata model

```text
files
  id, org_id, uploader_id
  bucket, object_key, bytes, content_type_declared
  content_type_detected?
  status  # pending_upload | uploaded | processing | ready | failed
  error_code?
  created_at, processed_at
file_derivatives
  file_id, kind  # thumb | preview | text
  object_key, bytes
```

### 2. Complete upload → enqueue

```ts
// sketch
await db.file.update({
  where: { id: fileId, orgId },
  data: { status: "uploaded" },
});
await fileQueue.add(
  "process",
  { fileId },
  { jobId: `file:process:${fileId}`, attempts: 3 },
);
```

### 3. Worker pipeline

```ts
async function processFile(fileId: string, job: Job) {
  const file = await db.file.findUniqueOrThrow({ where: { id: fileId } });
  await db.file.update({ where: { id: fileId }, data: { status: "processing" } });
  await job.updateProgress(5);

  const head = await storage.head(file.objectKey);
  if (head.contentLength > MAX_BYTES) throw permanent("too_large");

  const stream = await storage.getStream(file.objectKey);
  const detected = await sniffMime(stream); // magic bytes
  if (!ALLOWED.has(detected)) throw permanent("type_not_allowed");

  await job.updateProgress(30);
  // optional AV scan here

  if (detected.startsWith("image/")) {
    const thumb = await makeThumbnail(file);
    await storage.put(thumb.key, thumb.body);
    await saveDerivative(fileId, "thumb", thumb);
  }

  if (detected === "application/pdf") {
    // extract text carefully; page limits
  }

  await job.updateProgress(100);
  await db.file.update({
    where: { id: fileId },
    data: { status: "ready", contentTypeDetected: detected, processedAt: new Date() },
  });
}
```

### 4. Limits (defaults to tighten)

| Limit | Example |
|-------|---------|
| Max bytes | 10–50 MB product-dependent |
| Allowed MIME (detected) | images + pdf first |
| Timeout | 60–120s job lock; extend if needed |
| Pages / pixels | Cap decode size to avoid bombs |
| Concurrency | 1–2 heavy jobs per worker |

### 5. Progress to UI

- Poll `GET /files/:id` for status + progress if stored.  
- Or publish SSE events ([sse-notifications-api](./sse-notifications-api.md)).  
- Status = icon + label + color (processing / ready / failed).

### 6. Failure handling

```ts
// permanent errors: don't retry
// transient: throw for BullMQ retry
await db.file.update({
  where: { id: fileId },
  data: { status: "failed", errorCode: "type_not_allowed" },
});
```

Allow user **retry** only when safe (re-queue with same `jobId` after fix or new upload).

### 7. Security processing notes

- Prefer **stream** processing; avoid loading entire video into RAM.  
- Write temp files under unique dirs; delete in `finally`.  
- No ImageMagick with untrusted vectors without hardening — prefer modern safe libs.  
- Derivatives in separate prefix; never overwrite original until policy says so.

---

## Security notes

| Rule | Why |
|------|-----|
| Authz on complete + read | IDOR on files |
| Magic-byte sniff | MIME spoof |
| AV when threat model needs it | Malware drop |
| SSRF N/A for storage keys | Still validate key belongs to tenant |
| Signed **download** URLs short-lived | Leakage |
| Do not exec filename | Shell injection |

---

## Verify

- [ ] Oversized upload rejected before/at process.
- [ ] Spoofed extension wrong MIME fails safely.
- [ ] Worker crash leaves status retryable or failed, not hung forever (timeout job).
- [ ] Progress/failed UI states exist.
- [ ] Idempotent re-run with same `fileId` doesn’t duplicate chaos.
- [ ] Temp files cleaned.

```bash
# upload fixture + watch worker
pnpm tsx scripts/process-file-fixture.ts ./fixtures/sample.pdf
```

---

## Related guides

| Guide | Role |
|-------|------|
| [`file-upload-presigned.md`](../../guides/file-upload-presigned.md) | Client + presign |
| [`bullmq-workers.md`](./bullmq-workers.md) | Worker runtime |
| [`sse-notifications-api.md`](./sse-notifications-api.md) | Live progress |
| [`admin-export-job.md`](./admin-export-job.md) | Related async file generation |

---

## Decision block template

```text
Decision: Files = presigned upload + worker derivatives; status machine on file row
Rejected: heavy CPU in upload request; trust declared Content-Type alone
```
