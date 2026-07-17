import { z } from "zod";

export const pingPayloadSchema = z.object({}).optional();
export const echoPayloadSchema = z.object({
  message: z.string().min(1).max(500),
});

export type JobName = "ping" | "echo";

export type JobHandlers = {
  ping: (payload: z.infer<typeof pingPayloadSchema>) => Promise<unknown>;
  echo: (payload: z.infer<typeof echoPayloadSchema>) => Promise<unknown>;
};

export const handlers: JobHandlers = {
  async ping() {
    return { pong: true, at: new Date().toISOString() };
  },
  async echo(payload) {
    const parsed = echoPayloadSchema.parse(payload ?? {});
    return { echo: parsed.message, at: new Date().toISOString() };
  },
};
