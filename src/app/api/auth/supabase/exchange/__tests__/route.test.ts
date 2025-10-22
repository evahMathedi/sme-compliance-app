import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { GET } from "../route";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => {
  const exchangeMock = vi.fn();
  const ensureUserMock = vi.fn();
  const issueRefreshTokenMock = vi.fn();
  class TokenReplayError extends Error {}
  return {
    exchangeMock,
    ensureUserMock,
    issueRefreshTokenMock,
    TokenReplayError,
  };
});

// ✅ Mock supabaseAdmin.auth.exchangeCodeForSession
vi.mock("@/utils/supabase/supabaseAdmin", () => ({
  supabaseAdmin: {
    auth: {
      exchangeCodeForSession: mocks.exchangeMock,
    },
  },
}));

// ✅ Mock ensureUserFromSupabaseAuth
vi.mock("@/services/userService", () => ({
  ensureUserFromSupabaseAuth: mocks.ensureUserMock,
}));

// ✅ Mock tokenService
vi.mock("@/services/tokenService", () => ({
  issueRefreshToken: (userId: string, meta: unknown) =>
    mocks.issueRefreshTokenMock(userId, meta),
  TokenReplayError: mocks.TokenReplayError,
}));

const {
  exchangeMock,
  ensureUserMock,
  issueRefreshTokenMock,
  TokenReplayError,
} = mocks;

// ✅ Helpers
function hasGetSetCookie(
  headers: Response["headers"]
): headers is Response["headers"] & { getSetCookie: () => string[] } {
  return (
    "getSetCookie" in headers &&
    typeof (headers as { getSetCookie?: unknown }).getSetCookie === "function"
  );
}

export function getSetCookies(res: Response): string[] {
  const headers = res.headers;
  if (hasGetSetCookie(headers)) {
    return headers.getSetCookie();
  }
  const single = res.headers.get("set-cookie");
  return single ? [single] : [];
}

beforeEach(() => {
  vi.clearAllMocks();
  exchangeMock.mockReset();
  ensureUserMock.mockReset();
  issueRefreshTokenMock.mockReset();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/auth/supabase/exchange", () => {
  /* ---------- PHASE 1: Missing code param ---------- */
  it("redirects to /login?error=missing_code if no code param", async () => {
    const req = new NextRequest("http://localhost/api/auth/supabase/exchange", {
      method: "GET",
    });

    const res = await GET(req);

    expect(res.status).toBe(307);
    const location = res.headers.get("Location");
    expect(location).toContain("/login?error=missing_code");
  });

  /* ---------- PHASE 2: Exchange failure ---------- */
  it("redirects to /login?error=exchange_failed if Supabase exchange fails", async () => {
    exchangeMock.mockResolvedValueOnce({
      data: { session: null, user: null },
      error: { message: "Bad code" },
    });

    const req = new NextRequest(
      "http://localhost/api/auth/supabase/exchange?code=abc",
      {
        method: "GET",
      }
    );

    const res = await GET(req);

    expect(exchangeMock).toHaveBeenCalledWith("abc");
    expect(res.status).toBe(307);
    const location = res.headers.get("Location");
    expect(location).toContain("/login?error=exchange_failed");
  });

  /* ---------- PHASE 3: Success ---------- */
  it("sets cookies and redirects to /dashboard by default", async () => {
    // 1) Mock Supabase exchange
    const supabaseUser = {
      id: "sb-123",
      email: "test@example.com",
      email_confirmed_at: "2024-01-01T00:00:00Z",
      user_metadata: {},
    };
    exchangeMock.mockResolvedValueOnce({
      data: {
        session: { access_token: "supabase-access" },
        user: supabaseUser,
      },
      error: null,
    });

    // 2) Mock ensureUser
    ensureUserMock.mockResolvedValueOnce({
      id: "app-123",
      email: "test@example.com",
      email_verified: true,
      role: "user",
    });

    // 3) Mock refresh token
    issueRefreshTokenMock.mockResolvedValueOnce("our-refresh-token");

    const req = new NextRequest(
      "http://localhost/api/auth/supabase/exchange?code=abc",
      {
        method: "GET",
        headers: {
          "user-agent": "VitestUserAgent",
          "x-forwarded-for": "127.0.0.1",
        },
      }
    );

    const res = await GET(req);

    // ✅ Redirect
    expect(res.status).toBe(307);
    const location = res.headers.get("Location");
    expect(location).toBe("http://localhost/dashboard");

    // ✅ Cookies
    const cookies = getSetCookies(res);
    expect(
      cookies.some((c) => /^refresh_token=our-refresh-token/.test(c))
    ).toBe(true);
    expect(cookies.some((c) => /^rt_uid=app-123/.test(c))).toBe(true);

    // ✅ ensureUser called correctly
    expect(ensureUserMock).toHaveBeenCalledWith({
      id: "sb-123",
      email: "test@example.com",
      email_confirmed_at: "2024-01-01T00:00:00Z",
      user_metadata: {},
    });

    // ✅ issueRefreshToken called
    expect(issueRefreshTokenMock).toHaveBeenCalledWith(
      "app-123",
      expect.any(Object)
    );
  });

  /* ---------- PHASE 4: Unexpected error ---------- */
  it("redirects to /login?error=unexpected on unexpected error", async () => {
    exchangeMock.mockImplementationOnce(() => {
      throw new Error("Boom");
    });

    const req = new NextRequest(
      "http://localhost/api/auth/supabase/exchange?code=abc",
      {
        method: "GET",
      }
    );

    const res = await GET(req);

    expect(res.status).toBe(307);
    const location = res.headers.get("Location");
    expect(location).toContain("/login?error=unexpected");
  });

  it("redirects to ?redirectedFrom when provided", async () => {
    const supabaseUser = {
      id: "sb-123",
      email: "test@example.com",
      email_confirmed_at: "2024-01-01T00:00:00Z",
      user_metadata: {},
    };

    exchangeMock.mockResolvedValueOnce({
      data: {
        session: { access_token: "supabase-access" },
        user: supabaseUser,
      },
      error: null,
    });
    ensureUserMock.mockResolvedValueOnce({
      id: "app-123",
      email: "test@example.com",
      email_verified: true,
      role: "user",
    });
    issueRefreshTokenMock.mockResolvedValueOnce("our-refresh-token");

    const req = new NextRequest(
      "http://localhost/api/auth/supabase/exchange?code=abc&redirectedFrom=/settings",
      {
        method: "GET",
      }
    );

    const res = await GET(req);
    expect(res.headers.get("Location")).toBe("http://localhost/settings");
  });
});
