// lib/auth/authClient.ts
import type { AuthUser } from "./auth.types";

// ------- Types based on your backend responses -------

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface SignupResponse {
  message: string;
  user: AuthUser | null;
}

export interface RefreshResponse {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface BootstrapResponse {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface LogoutResponse {
  message: string;
}

// ------- Custom error type for clarity -------

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

type ErrorPayload = {
  error?: unknown;
  message?: unknown;
};

function extractErrorMessage(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const { error, message } = payload as ErrorPayload;
  if (typeof error === "string") return error;
  if (typeof message === "string") return message;
  return undefined;
}

// ------- Core API client wrapper -------

async function apiClient<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      credentials: "include",
    });

    const contentType = res.headers.get("content-type") || "";
    const raw = await res.text();
    const data = contentType.includes("application/json")
      ? (raw ? (JSON.parse(raw) as unknown) : null)
      : null;

    if (!res.ok) {
      const message =
        extractErrorMessage(data) ||
        raw ||
        res.statusText ||
        "Request failed";
      console.error("AuthClient HTTP error:", {
        url,
        status: res.status,
        message,
      });
      throw new AuthError(String(message), res.status);
    }

    return (data as T) ?? ({} as T);
  } catch (err) {
    if (!(err instanceof AuthError)) {
      console.error("Fetch failed before response:", {
        url,
        err,
      });
    }
    throw err;
  }
}

// ------- Public authClient functions -------

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  return apiClient<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signup(
  email: string,
  password: string,
  confirmPassword: string
): Promise<SignupResponse> {
  return apiClient<SignupResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password, confirmPassword }),
  });
}

export async function logout(): Promise<LogoutResponse> {
  return apiClient<LogoutResponse>("/api/auth/signout", {
    method: "POST",
  });
}

export async function bootstrap(): Promise<BootstrapResponse> {
  return apiClient<BootstrapResponse>("/api/auth/bootstrap", {
    method: "GET",
  });
}
