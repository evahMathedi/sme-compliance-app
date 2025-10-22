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

// ------- Core API client wrapper -------

async function apiClient<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    credentials: "include", // IMPORTANT for HttpOnly refresh token
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const message = data?.message || res.statusText || "Request failed";
    throw new AuthError(message, res.status);
  }

  return data as T;
}

// ------- Public authClient functions -------

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  return apiClient<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signup(
  email: string,
  password: string
): Promise<SignupResponse> {
  return apiClient<SignupResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(): Promise<LogoutResponse> {
  return apiClient<LogoutResponse>("/auth/signout", {
    method: "POST",
  });
}

export async function refresh(): Promise<RefreshResponse> {
  return apiClient<RefreshResponse>("/auth/refresh", {
    method: "POST",
  });
}

export async function bootstrap(): Promise<BootstrapResponse> {
  return apiClient<BootstrapResponse>("/auth/bootstrap", {
    method: "GET",
  });
}
