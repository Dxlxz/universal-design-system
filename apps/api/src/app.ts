import { Hono } from "hono";
import { cors } from "hono/cors";
import { ZodError } from "zod";
import { AppError, type ApiErrorBody } from "@uds/validation";
import {
  requestIdMiddleware,
  type RequestIdVariables,
} from "./middleware/request-id.js";
import { healthRoutes } from "./routes/health.js";
import { itemsRoutes } from "./routes/v1/items.js";

export type AppEnv = {
  Variables: RequestIdVariables;
};

export function createApp() {
  const app = new Hono<AppEnv>();

  // Local playgrounds may call API directly; Vite day-one path prefers /api proxy.
  app.use(
    "*",
    cors({
      origin: [
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:3001",
        "http://localhost:3001",
      ],
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
      exposeHeaders: ["X-Request-Id"],
    }),
  );

  app.use("*", requestIdMiddleware);

  app.route("/", healthRoutes);
  app.route("/v1/items", itemsRoutes);

  app.notFound((c) => {
    const body: ApiErrorBody = {
      code: "NOT_FOUND",
      message: "Not found",
      requestId: c.get("requestId") ?? "unknown",
    };
    return c.json(body, 404);
  });

  app.onError((err, c) => {
    const requestId = c.get("requestId") ?? "unknown";

    if (err instanceof AppError) {
      const body: ApiErrorBody = {
        code: err.code,
        message: err.expose ? err.message : "Internal server error",
        requestId,
        ...(err.details !== undefined && err.expose
          ? { details: err.details }
          : {}),
      };
      return c.json(body, err.status as 400);
    }

    if (err instanceof ZodError) {
      const body: ApiErrorBody = {
        code: "VALIDATION_ERROR",
        message: "Invalid request",
        requestId,
        details: err.flatten(),
      };
      return c.json(body, 400);
    }

    console.error("[api] unhandled error", { requestId, err });
    const body: ApiErrorBody = {
      code: "INTERNAL",
      message: "Internal server error",
      requestId,
    };
    return c.json(body, 500);
  });

  return app;
}
