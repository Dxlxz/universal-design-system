import { randomUUID } from "node:crypto";
import type { JobName, JobHandlers } from "./jobs.js";

export type JobRecord = {
  id: string;
  name: JobName;
  payload: unknown;
  status: "queued" | "active" | "completed" | "failed";
  result?: unknown;
  error?: string;
  enqueuedAt: string;
  finishedAt?: string;
};

type QueueItem = {
  id: string;
  name: JobName;
  payload: unknown;
};

/**
 * In-process async queue for local demo / CI.
 * Swap for BullMQ when `REDIS_URL` is set — see README + docs/backend/guides/bullmq-workers.md.
 */
export class JobRunner {
  private queue: QueueItem[] = [];
  private running = false;
  private stopped = false;
  readonly jobs = new Map<string, JobRecord>();

  constructor(private readonly handlers: JobHandlers) {}

  enqueue(name: JobName, payload: unknown = {}): JobRecord {
    const id = randomUUID();
    const record: JobRecord = {
      id,
      name,
      payload,
      status: "queued",
      enqueuedAt: new Date().toISOString(),
    };
    this.jobs.set(id, record);
    this.queue.push({ id, name, payload });
    void this.pump();
    return record;
  }

  async pump(): Promise<void> {
    if (this.running || this.stopped) return;
    this.running = true;
    try {
      while (this.queue.length > 0 && !this.stopped) {
        const item = this.queue.shift()!;
        const record = this.jobs.get(item.id);
        if (!record) continue;
        record.status = "active";
        try {
          const handler = this.handlers[item.name];
          const result = await handler(item.payload as never);
          record.status = "completed";
          record.result = result;
          record.finishedAt = new Date().toISOString();
          console.log("[worker] completed", {
            id: item.id,
            name: item.name,
            result,
          });
        } catch (err) {
          record.status = "failed";
          record.error = err instanceof Error ? err.message : String(err);
          record.finishedAt = new Date().toISOString();
          console.error("[worker] failed", {
            id: item.id,
            name: item.name,
            error: record.error,
          });
        }
      }
    } finally {
      this.running = false;
    }
  }

  stop(): void {
    this.stopped = true;
  }
}
