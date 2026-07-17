/** Stable machine-readable error codes for API envelopes. */
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL"
  | "NOT_READY"
  | "DEPENDENCY_UNAVAILABLE";

/**
 * Domain error thrown by handlers; HTTP layer maps to a stable JSON envelope.
 * Never put stack traces or secrets in `message` / `details` for clients.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;
  readonly expose: boolean;

  constructor(
    code: ErrorCode,
    message: string,
    status = 400,
    details?: unknown,
    expose = true,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
    this.expose = expose;
  }
}

/** Registry metadata — docs: docs/backend/guides/error-code-registry.md */
export const ERROR_CODE_REGISTRY: Record<
  ErrorCode,
  { status: number; summary: string }
> = {
  VALIDATION_ERROR: { status: 400, summary: "Request failed schema validation" },
  UNAUTHORIZED: { status: 401, summary: "Authentication required" },
  FORBIDDEN: { status: 403, summary: "Authenticated but not allowed" },
  NOT_FOUND: { status: 404, summary: "Resource missing" },
  CONFLICT: { status: 409, summary: "Conflict / unique / version" },
  RATE_LIMITED: { status: 429, summary: "Too many requests" },
  INTERNAL: { status: 500, summary: "Unexpected server error" },
  NOT_READY: { status: 503, summary: "Process up, not ready" },
  DEPENDENCY_UNAVAILABLE: { status: 503, summary: "Downstream dependency down" },
};

/** Factory helpers for common cases. */
export const Errors = {
  validation: (message: string, details?: unknown) =>
    new AppError("VALIDATION_ERROR", message, 400, details),
  unauthorized: (message = "Authentication required") =>
    new AppError("UNAUTHORIZED", message, 401),
  forbidden: (message = "Forbidden") =>
    new AppError("FORBIDDEN", message, 403),
  notFound: (message = "Not found") =>
    new AppError("NOT_FOUND", message, 404),
  conflict: (message: string, details?: unknown) =>
    new AppError("CONFLICT", message, 409, details),
  rateLimited: (message = "Too many requests") =>
    new AppError("RATE_LIMITED", message, 429),
  internal: (message = "Internal server error") =>
    new AppError("INTERNAL", message, 500, undefined, false),
  notReady: (message = "Service not ready") =>
    new AppError("NOT_READY", message, 503),
  dependencyUnavailable: (message = "Dependency unavailable") =>
    new AppError("DEPENDENCY_UNAVAILABLE", message, 503),
};

/** Client-safe error body (pair with honest HTTP status). */
export type ApiErrorBody = {
  code: string;
  message: string;
  requestId: string;
  details?: unknown;
};
