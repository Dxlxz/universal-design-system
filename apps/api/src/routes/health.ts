import { Hono } from "hono";
import { healthResponseSchema } from "@uds/validation";
import type { RequestIdVariables } from "../middleware/request-id.js";

export const healthRoutes = new Hono<{ Variables: RequestIdVariables }>();

healthRoutes.get("/health", (c) => {
  const body = healthResponseSchema.parse({
    status: "ok",
    service: "@uds/api",
    time: new Date().toISOString(),
  });
  return c.json(body);
});
