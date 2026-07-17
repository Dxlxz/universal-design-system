import { handlers } from "./jobs.js";
import { JobRunner } from "./runner.js";

/**
 * Demo worker process.
 *
 * Default: in-process JobRunner (no Redis).
 * Production path: when REDIS_URL is set, wire BullMQ Worker/Queue
 * per docs/backend/guides/bullmq-workers.md — keep this demo free of
 * Redis so `pnpm typecheck` / CI stay dependency-light.
 */

const redisUrl = process.env.REDIS_URL?.trim();

if (redisUrl) {
  console.warn(
    "[worker] REDIS_URL is set, but this skeleton still runs the in-process demo runner.\n" +
      "  Swap JobRunner for BullMQ using docs/backend/guides/bullmq-workers.md.",
  );
} else {
  console.log(
    "[worker] demo mode — in-process JobRunner (no Redis). Set REDIS_URL only after swapping to BullMQ.",
  );
}

const runner = new JobRunner(handlers);

// Seed demo jobs so `pnpm --filter @uds/worker dev` shows activity.
const ping = runner.enqueue("ping", {});
const echo = runner.enqueue("echo", { message: "hello from @uds/worker" });

console.log("[worker] enqueued", { ping: ping.id, echo: echo.id });

const shutdown = () => {
  console.log("[worker] shutting down");
  runner.stop();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Keep process alive briefly for demo / watch mode observation.
if (process.env.WORKER_EXIT_AFTER_MS) {
  const ms = Number(process.env.WORKER_EXIT_AFTER_MS);
  setTimeout(() => shutdown(), Number.isFinite(ms) ? ms : 500);
}
