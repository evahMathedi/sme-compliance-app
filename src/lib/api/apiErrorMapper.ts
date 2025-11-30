export type ApiErrorTone = "info" | "warning" | "danger";

export interface ApiErrorResult {
  message: string;
  tone: ApiErrorTone;
  status?: number;
  raw?: unknown;
}

interface ApiErrorPayload {
  error?: unknown;
  status?: unknown;
}

const isApiErrorPayload = (value: unknown): value is ApiErrorPayload =>
  typeof value === "object" && value !== null && "error" in value;

/**
 * Normalizes ANY API / fetch / backend error into a UI-safe shape.
 */
export function mapApiError(error: unknown): ApiErrorResult {
  // --------------------------
  // Fetch/network failure
  // --------------------------
  if (error instanceof TypeError) {
    return {
      message: "Network error. Please check your connection.",
      tone: "danger",
      raw: error,
    };
  }

  // --------------------------
  // Explicit Error object
  // --------------------------
  if (error instanceof Error) {
    return {
      message: error.message || "Something went wrong",
      tone: "danger",
      raw: error,
    };
  }

  // --------------------------
  // JSON API error format
  // --------------------------
  if (isApiErrorPayload(error)) {
    const status = typeof error.status === "number" ? error.status : undefined;
    const message =
      typeof error.error === "string"
        ? error.error
        : "Unexpected error occurred";

    // Map by HTTP-ish status
    if (status === 401) {
      return {
        message: "Session expired. Please log in again.",
        tone: "warning",
        status,
        raw: error,
      };
    }

    if (status === 403) {
      return {
        message: "You are not authorized to perform this action.",
        tone: "danger",
        status,
        raw: error,
      };
    }

    if (status === 404) {
      return {
        message: "Requested resource was not found.",
        tone: "info",
        status,
        raw: error,
      };
    }

    if (typeof status === "number" && status >= 500) {
      return {
        message: "Server error. Please try again later.",
        tone: "danger",
        status,
        raw: error,
      };
    }

    return {
      message,
      tone: "danger",
      status,
      raw: error,
    };
  }

  // --------------------------
  // Fallback
  // --------------------------
  return {
    message: "An unknown error occurred.",
    tone: "danger",
    raw: error,
  };
}
