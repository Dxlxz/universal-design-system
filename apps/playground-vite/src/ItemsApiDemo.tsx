import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Label,
  Skeleton,
  StatusDanger,
  StatusSuccess,
  Text,
} from "@uds/react";

type Item = {
  id: string;
  name: string;
  createdAt: string;
};

type ApiError = {
  code: string;
  message: string;
  requestId?: string;
  details?: unknown;
};

/** Proxied via Vite → @uds/api (see vite.config.ts). */
const API = "/api";

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as ApiError;
    const id = body.requestId ? ` (${body.requestId})` : "";
    return `${body.code ?? "ERROR"}: ${body.message ?? res.statusText}${id}`;
  } catch {
    return `HTTP ${res.status} ${res.statusText}`;
  }
}

/**
 * Day-one full-stack demo: list + create items against `pnpm dev:api`
 * with empty / loading / error states (UDS facade only).
 */
export function ItemsApiDemo() {
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch(`${API}/v1/items`);
      if (!res.ok) {
        throw new Error(await parseError(res));
      }
      const json = (await res.json()) as { data: Item[] };
      setItems(json.data ?? []);
      setStatus("ready");
    } catch (e) {
      setStatus("error");
      setError(
        e instanceof Error
          ? e.message
          : "Could not load items. Is the API running? (`pnpm dev:api` or `pnpm day1`)",
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const res = await fetch(`${API}/v1/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        throw new Error(await parseError(res));
      }
      setName("");
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Live API — items</CardTitle>
        <CardDescription>
          Full-stack day-one slice: Vite UI → proxy →{" "}
          <code className="text-xs">@uds/api</code> on :8787. JSON not UI; async
          trio required.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {status === "loading" ? (
          <div className="flex flex-col gap-2" role="status" aria-live="polite">
            <Text size="caption" tone="muted">
              Loading items…
            </Text>
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : null}

        {status === "error" ? (
          <Alert variant="danger" title="Could not load items" icon={<StatusDanger />}>
            <p>{error}</p>
            <p className="mt-2 text-sm">
              Start the stack with <code className="text-xs">pnpm day1</code> (API
              + Vite) or run <code className="text-xs">pnpm dev:api</code> in
              another terminal.
            </p>
            <Button className="mt-3" variant="outline" size="sm" onClick={() => void load()}>
              Retry
            </Button>
          </Alert>
        ) : null}

        {status === "ready" && items.length === 0 ? (
          <EmptyState
            title="No items yet"
            description="Create your first item via the reference API. Empty states teach the next action."
            action={
              <Text size="caption" tone="muted">
                Use the form below
              </Text>
            }
          />
        ) : null}

        {status === "ready" && items.length > 0 ? (
          <ul className="divide-y divide-border rounded-md border border-border">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
              >
                <span className="font-medium text-foreground">{item.name}</span>
                <Text size="caption" tone="muted" as="span">
                  {new Date(item.createdAt).toLocaleString()}
                </Text>
              </li>
            ))}
          </ul>
        ) : null}

        {status === "ready" ? (
          <Alert variant="success" title="API connected" icon={<StatusSuccess />}>
            List endpoint returned successfully. Errors use stable{" "}
            <code className="text-xs">code</code> from{" "}
            <code className="text-xs">@uds/validation</code>.
          </Alert>
        ) : null}

        <form className="flex flex-col gap-3 border-t border-border pt-4" onSubmit={onCreate}>
          {formError ? (
            <Alert variant="danger" title="Could not create" icon={<StatusDanger />}>
              {formError}
            </Alert>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="item-name">New item name</Label>
            <Input
              id="item-name"
              name="name"
              value={name}
              onChange={(ev) => setName(ev.target.value)}
              placeholder="e.g. Demo widget"
              autoComplete="off"
              disabled={status === "loading"}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void load()}
              disabled={status === "loading"}
            >
              Refresh
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={saving || !name.trim() || status === "error"}
              isPending={saving}
              pendingLabel="Saving…"
            >
              Add item
            </Button>
          </div>
        </form>
      </CardContent>
      <CardFooter>
        <Text size="caption" tone="muted">
          Proxy: <code className="text-xs">/api/*</code> →{" "}
          <code className="text-xs">http://127.0.0.1:8787/*</code>
        </Text>
      </CardFooter>
    </Card>
  );
}
