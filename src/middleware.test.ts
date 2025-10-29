// src/middleware.test.ts
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import type { AppJwtPayload, AuthUser } from "@/lib/auth/auth.types";
import * as verifyAccessTokenEdgeModule from "@/utils/auth/verifyAccessTokenEdge";

// ---- Mock rate limiters ----
type LimitResult = {
  success: boolean;
  remaining: number;
  reset: number;
};

type LimitFn = (identifier: string) => Promise<LimitResult>;

function createMockLimiter() {
  return { limit: vi.fn<LimitFn>() };
}

vi.mock("@/utils/rateLimit", () => ({
  loginLimiter: createMockLimiter(),
  signupLimiter: createMockLimiter(),
  refreshLimiter: createMockLimiter(),
  forgotPasswordLimiter: createMockLimiter(),
}));

const originalFetch = globalThis.fetch;

type BootstrapOptions = {
  ok?: boolean;
  user?: BootstrapUser;
};

type BootstrapUser = Partial<AuthUser> & Pick<AuthUser, "email_verified">;

function mockBootstrapResponse(options: BootstrapOptions = {}) {
  const { ok = true, user } = options;
  const payloadUser: BootstrapUser = user ?? { email_verified: true };
  const body = ok ? { user: payloadUser } : null;
  const response = new Response(JSON.stringify(body), {
    status: ok ? 200 : 401,
    headers: { "Content-Type": "application/json" },
  });
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  globalThis.fetch = fetchMock;
  return fetchMock;
}

beforeEach(() => {
  vi.clearAllMocks();
  globalThis.fetch = originalFetch;
});

afterEach(() => {
  vi.restoreAllMocks();
  globalThis.fetch = originalFetch;
});

// ---------------------------------------------------------------------
// ? CORE REDIRECT TESTS
// ---------------------------------------------------------------------
describe("middleware (auth & redirect logic)", () => {
  it("redirects unauthenticated users to /login", async () => {
    mockBootstrapResponse({ ok: false });

    const req = new NextRequest("http://localhost/dashboard");
    const res = await middleware(req);

    expect(res).toBeDefined();
    if (!res) throw new Error("Expected middleware to return a Response");
    expect(res.status).toBe(307);
    const location = res.headers.get("location");
    expect(location).toBeTruthy();
    const redirectParam = new URL(location!).searchParams.get("redirect");
    expect(redirectParam).toBe("/dashboard");
  });

  it("redirects unverified users to /verify-email", async () => {
    mockBootstrapResponse({ user: { email_verified: false } });

    const req = new NextRequest("http://localhost/dashboard");
    const res = await middleware(req);

    expect(res).toBeDefined();
    if (!res) throw new Error("Expected middleware to return a Response");
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost/verify-email");
  });

  it("passes through when authenticated", async () => {
    mockBootstrapResponse({ user: { email_verified: true } });

    const req = new NextRequest("http://localhost/dashboard");
    const res = await middleware(req);

    expect(res).toBeDefined();
    if (!res) throw new Error("Expected middleware to return a Response");
    expect(res.status).toBe(200);
  });
});

// ---------------------------------------------------------------------
// ? RATE LIMITING TESTS (Login Example)
// ---------------------------------------------------------------------
describe("middleware (rate limiting)", () => {
  it("blocks excessive login requests by IP", async () => {
    const { loginLimiter } = await import("@/utils/rateLimit");

    // mock the limit function directly
    vi.spyOn(loginLimiter, "limit").mockResolvedValueOnce({
      success: false,
      limit: 5,
      reset: Date.now() + 100,
      remaining: 0,
      pending: Promise.resolve(),
    });

    const req = new NextRequest("http://localhost/auth/login", {
      method: "POST",
    });
    const res = await middleware(req);

    expect(res).toBeDefined();
    if (!res) throw new Error("Expected middleware to return a Response");
    expect(res.status).toBe(429);
    const body = await res.json();
    expect(body.error).toMatch(/Too many requests/);
  });

  it("allows login if limiter succeeds", async () => {
    const { loginLimiter } = await import("@/utils/rateLimit");

    // mock the limit function directly
    vi.spyOn(loginLimiter, "limit").mockResolvedValueOnce({
      success: true,
      limit: 5,
      reset: Date.now() + 100,
      remaining: 4,
      pending: Promise.resolve(),
    });
    const req = new NextRequest("http://localhost/auth/login", {
      method: "POST",
    });
    const res = await middleware(req);

    expect(res).toBeUndefined();
  });
});

// ---------------------------------------------------------------------
// ? ROLE-BASED ACCESS TESTS
// ---------------------------------------------------------------------
describe("middleware (role-based access)", () => {
  it("redirects non-admin to /not-authorized on admin route", async () => {
    mockBootstrapResponse({ user: { email_verified: true } });

    const verifySpy = vi
      .spyOn(verifyAccessTokenEdgeModule, "verifyAccessTokenEdge")
      .mockReturnValue({
        sub: "user-123",
        email: "test@example.com",
        email_verified: true,
        role: "user",
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      } satisfies AppJwtPayload);

    const req = new NextRequest("http://localhost/admin", {
      headers: { cookie: "sb-access-token=fake.jwt.token" },
    });
    const res = await middleware(req);

    expect(res?.status).toBe(307);
    expect(res?.headers.get("location")).toBe(
      "http://localhost/components/not-authorized"
    );
    expect(verifySpy).toHaveBeenCalledWith("fake.jwt.token");
  });
});
