import { z } from "zod";

/** Liveness / simple health response — no dependency checks. */
export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.string().min(1),
  time: z.string().datetime(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

/** Optional readiness when you check deps (DB, Redis, etc.). */
export const readinessResponseSchema = z.object({
  status: z.enum(["ready", "not_ready"]),
  checks: z.record(z.enum(["up", "down"])).optional(),
  time: z.string().datetime(),
});

export type ReadinessResponse = z.infer<typeof readinessResponseSchema>;
