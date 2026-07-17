import { createMiddleware } from "hono/factory";
import { randomUUID } from "node:crypto";

export type RequestIdVariables = {
  requestId: string;
};

/** Attach `requestId` to context + response header for correlation. */
export const requestIdMiddleware = createMiddleware<{
  Variables: RequestIdVariables;
}>(async (c, next) => {
  const incoming = c.req.header("x-request-id")?.trim();
  const requestId =
    incoming && incoming.length > 0 && incoming.length <= 128
      ? incoming
      : randomUUID();
  c.set("requestId", requestId);
  await next();
  c.header("x-request-id", requestId);
});
