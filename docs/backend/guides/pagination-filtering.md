# Pagination and filtering

**Purpose:** List endpoints that scale — **cursor pagination ⭐**, bounded limits, safe filters/sorts, and stable envelopes for data tables.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Research:** [`top-api-2026.md`](../../research/top-api-2026.md) · [`top-databases-orms-2026.md`](../../research/top-databases-orms-2026.md) · [`top-data-tables-virtual-2026.md`](../../research/top-data-tables-virtual-2026.md) · [`top-search-2026.md`](../../research/top-search-2026.md) · [`top-rate-limiting-abuse-2026.md`](../../research/top-rate-limiting-abuse-2026.md)  
**Backend research:** [`docs/backend/research/`](../research/)  
**Pair with:** [`zod-on-the-boundary.md`](./zod-on-the-boundary.md) · [`postgres-drizzle-starter.md`](./postgres-drizzle-starter.md) · UI: [`data-tables.md`](../../guides/data-tables.md)

---

## Goal

| Goal | Non-goal |
|------|----------|
| Cursor-based lists for large tables ⭐ | `OFFSET 100000` as default |
| Hard max `limit` | Unbounded `limit=999999` |
| Allowlisted sort/filter fields | Raw SQL `order by ${req.query.sort}` |
| Envelope the UI can page | Three competing list shapes |

---

## Defaults

| Decision | Default |
|----------|---------|
| Pagination style | **Cursor** ⭐ (keyset) |
| Default limit | 20 |
| Max limit | 100 (export = async job) |
| Sort | Allowlist; default `createdAt desc` + `id desc` |
| Filter | Explicit Zod fields; no free-form query language v1 |
| Total count | Optional / separate — don’t force `COUNT(*)` every list |

---

## Hard rules

1. **Always cap `limit`.**
2. **Never interpolate client sort keys into SQL.**
3. **Tenant scope every list** (app filter and/or RLS).
4. **Stable cursors** — encode opaque tokens; don’t expose raw SQL.
5. **OFFSET only** for small admin UIs or when product demands page numbers — document the cost.

---

## Step-by-step

### 1. Query schema

```ts
// modules/items/list-query.ts
import { z } from "zod";

export const listItemsQuery = z.object({
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(200).optional(),
  status: z.enum(["active", "archived"]).optional(),
  sort: z.enum(["createdAt", "name"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export type ListItemsQuery = z.infer<typeof listItemsQuery>;
```

### 2. Cursor payload

```ts
// lib/cursor.ts
import { z } from "zod";

const cursorSchema = z.object({
  createdAt: z.string().datetime(),
  id: z.string().uuid(),
});

export type CreatedAtIdCursor = z.infer<typeof cursorSchema>;

export function encodeCursor(c: CreatedAtIdCursor): string {
  return Buffer.from(JSON.stringify(c), "utf8").toString("base64url");
}

export function decodeCursor(token: string): CreatedAtIdCursor {
  try {
    const json = Buffer.from(token, "base64url").toString("utf8");
    return cursorSchema.parse(JSON.parse(json));
  } catch {
    // map to AppError VALIDATION_ERROR in caller
    throw new Error("Invalid cursor");
  }
}
```

Use signing (HMAC) if cursors must resist tampering for authorization-sensitive filters; always re-apply authz/tenant on the query.

### 3. Keyset SQL (Drizzle sketch)

```ts
import { and, desc, eq, lt, or, sql, ilike } from "drizzle-orm";
import { items } from "../../db/schema.js";
import { decodeCursor, encodeCursor } from "../../lib/cursor.js";
import type { ListItemsQuery } from "./list-query.js";
import type { Db } from "../../db/client.js";

export async function listItems(db: Db, tenantId: string, query: ListItemsQuery) {
  const limit = query.limit;
  const conditions = [eq(items.tenantId, tenantId)];

  if (query.status) conditions.push(eq(items.status, query.status));
  if (query.q) conditions.push(ilike(items.name, `%${escapeLike(query.q)}%`));

  if (query.cursor) {
    const c = decodeCursor(query.cursor);
    // createdAt desc, id desc
    conditions.push(
      or(
        lt(items.createdAt, new Date(c.createdAt)),
        and(eq(items.createdAt, new Date(c.createdAt)), lt(items.id, c.id)),
      )!,
    );
  }

  const rows = await db
    .select()
    .from(items)
    .where(and(...conditions))
    .orderBy(desc(items.createdAt), desc(items.id))
    .limit(limit + 1);

  const page = rows.slice(0, limit);
  const next = rows.length > limit ? page[page.length - 1] : undefined;

  return {
    data: page.map(toDto),
    page: {
      limit,
      nextCursor: next
        ? encodeCursor({
            createdAt: next.createdAt.toISOString(),
            id: next.id,
          })
        : undefined,
    },
  };
}

function escapeLike(s: string) {
  return s.replace(/([%_\\])/g, "\\$1");
}
```

### 4. Response envelope

```json
{
  "data": [ { "id": "...", "name": "..." } ],
  "page": {
    "limit": 20,
    "nextCursor": "eyJ..."
  }
}
```

Client: while `nextCursor` present, request `?cursor=...`.

### 5. Offset (when you must)

```ts
export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// offset = (page - 1) * limit  — OK for small tables only
```

Return `{ page, limit, total? }` if product needs page numbers; cache `total` carefully.

### 6. Sorting allowlist

```ts
import { asc, desc } from "drizzle-orm";

const sortColumns = {
  createdAt: items.createdAt,
  name: items.name,
} as const;

function orderByClause(sort: keyof typeof sortColumns, order: "asc" | "desc") {
  const col = sortColumns[sort];
  return order === "asc" ? asc(col) : desc(col);
}
```

Always add a unique tie-breaker (`id`) for deterministic pages.

### 7. Filtering patterns

| Pattern | Use |
|---------|-----|
| Equality enums | Status, type |
| Date range | `createdFrom` / `createdTo` ISO strings |
| Search `q` | `ILIKE` with escape; move to search engine when large — [`top-search-2026.md`](../../research/top-search-2026.md) |
| IDs list | Cap array length (e.g. max 50) |
| Boolean flags | Explicit `z.enum(['true','false']).transform` |

### 8. Indexes

For keyset on `(tenant_id, created_at desc, id desc)`:

```sql
CREATE INDEX items_tenant_created_id_idx
  ON items (tenant_id, created_at DESC, id DESC);
```

Match filter columns you use often (`status`) as composite prefixes when justified.

### 9. Export / huge lists

Don’t raise max limit to 10k. Use:

- Async job + file download
- Or cursor iteration server-side with rate limits

---

## Prisma sketch (cursor)

```ts
const rows = await prisma.item.findMany({
  where: {
    tenantId,
    status: query.status,
    ...(query.cursor
      ? {
          OR: [
            { createdAt: { lt: new Date(c.createdAt) } },
            { createdAt: new Date(c.createdAt), id: { lt: c.id } },
          ],
        }
      : {}),
  },
  orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  take: limit + 1,
});
```

---

## Verify checklist

- [ ] Zod enforces max limit
- [ ] Invalid cursor → 400 `VALIDATION_ERROR`
- [ ] Results are tenant-scoped (test with two tenants)
- [ ] Sort field injection impossible (allowlist only)
- [ ] `LIKE` metacharacters escaped
- [ ] Index exists for default keyset order
- [ ] UI empty state when `data.length === 0` — [`data-tables.md`](../../guides/data-tables.md)
- [ ] No default `SELECT *` over unbounded table without limit

---

## Security notes

| Topic | Practice |
|-------|----------|
| **DoS** | Cap limit; timeout slow queries; rate-limit expensive `q` |
| **IDOR** | Cursor must not grant cross-tenant reads — always re-filter tenant |
| **Data leak** | Don’t put PII-only filters in logs |
| **Timing** | Total counts on huge tables can be expensive — optional endpoint |

---

## Related

- Errors: [`error-handling-api.md`](./error-handling-api.md)
- RLS: [`rls-postgres.md`](./rls-postgres.md)
- Multi-tenant: [`top-multi-tenancy-2026.md`](../../research/top-multi-tenancy-2026.md)
