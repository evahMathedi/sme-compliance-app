import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

// 1) Mocks — must be defined BEFORE importing the route

// --- tokenService: only invalidateRefreshToken is used here
vi.mock("@/services/tokenService", () => {
  const mockInvalidate = vi.fn();
  return {
    invalidateRefreshToken: mockInvalidate,
  };
});

const { invalidateRefreshToken } = await import("@/services/tokenService");

// 2) Import the route AFTER mocks
import { POST } from "../route";

// Helper: extract Set-Cookie headers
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
    // ✅ TS knows this version has getSetCookie()
    return headers.getSetCookie();
  }

  // ✅ IMPORTANT: do NOT reuse `headers` from above.
  // ✅ Re-access from res to avoid TS narrowing to never.
  const single = res.headers.get("set-cookie");
  return single ? [single] : [];
}
beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/auth/logout (single-session)", () => {
  it("returns 200 and clears cookies when both cookies are missing (idempotent)", async () => {
    const req = new NextRequest("http://localhost/api/auth/logout", {
      method: "POST",
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe("Logged out");

    const cookies = getSetCookies(res);
    // Both cookies should be cleared
    expect(
      cookies.some(
        (c) => /^refresh_token=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
    expect(
      cookies.some(
        (c) => /^rt_uid=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);

    // No DB call when cookie(s) missing
    expect(invalidateRefreshToken).not.toHaveBeenCalled();
  });

  it("returns 200, revokes the specific refresh token, and clears cookies", async () => {
    const req = new NextRequest("http://localhost/api/auth/logout", {
      method: "POST",
      headers: {
        cookie: "refresh_token=abc123; rt_uid=user-42",
        "user-agent": "Vitest UA",
        "x-forwarded-for": "127.0.0.1",
      },
    });

    (invalidateRefreshToken as import("vitest").Mock).mockResolvedValue(
      undefined
    );

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe("Logged out");

    // DB called with this-session token + user
    expect(invalidateRefreshToken).toHaveBeenCalledWith("user-42", "abc123");

    // Cookies cleared
    const cookies = getSetCookies(res);
    expect(
      cookies.some(
        (c) => /^refresh_token=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
    expect(
      cookies.some(
        (c) => /^rt_uid=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
  });

  it("still returns 200 and clears cookies if DB invalidate fails", async () => {
    const req = new NextRequest("http://localhost/api/auth/logout", {
      method: "POST",
      headers: {
        cookie: "refresh_token=broke; rt_uid=user-99",
      },
    });

    (invalidateRefreshToken as import("vitest").Mock).mockRejectedValue(
      new Error("DB down")
    );

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe("Logged out");

    // Attempted to revoke
    expect(invalidateRefreshToken).toHaveBeenCalledWith("user-99", "broke");

    // Cookies still cleared to avoid sticky sessions
    const cookies = getSetCookies(res);
    expect(
      cookies.some(
        (c) => /^refresh_token=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
    expect(
      cookies.some(
        (c) => /^rt_uid=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
  });

  it("returns 200 and clears cookies when only one cookie is present (idempotent edge)", async () => {
    // Only rt_uid present, no refresh_token
    const req = new NextRequest("http://localhost/api/auth/logout", {
      method: "POST",
      headers: { cookie: "rt_uid=lonely-user" },
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe("Logged out");
    expect(invalidateRefreshToken).not.toHaveBeenCalled();

    const cookies = getSetCookies(res);
    expect(
      cookies.some(
        (c) => /^refresh_token=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
    expect(
      cookies.some(
        (c) => /^rt_uid=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
  });
});
