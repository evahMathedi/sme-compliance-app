import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// ✅ Ensure required env vars exist
process.env.JWT_SECRET = "test-secret";

// ✅ 1) MOCKS — MUST be defined BEFORE importing the route

// --- Mock tokenService ---
vi.mock("@/services/tokenService", () => {
  const mockRotate = vi.fn();
  const mockSign = vi.fn();
  const mockExpiresIn = vi.fn(() => 900);

  class MockTokenReplayError extends Error {}

  return {
    rotateRefreshToken: mockRotate,
    signAccessToken: mockSign,
    accessTokenExpiresInSeconds: mockExpiresIn,
    TokenReplayError: MockTokenReplayError,
  };
});

// --- Mock DB ---
vi.mock("@/db", () => {
  return {
    __esModule: true,
    default: {
      query: vi.fn(),
    },
  };
});

// ✅ 2) Import route and mocks AFTER mocks
import { GET } from "../route";
import db from "@/db";
const queryMock = db.query as import("vitest").Mock;
import {
  rotateRefreshToken,
  signAccessToken,
  TokenReplayError,
} from "@/services/tokenService";
import { NextRequest } from "next/server";

// ✅ Helper: get Set-Cookie headers from Response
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

describe("/api/auth/bootstrap", () => {
  /* ---------- PHASE 1: Missing cookies ---------- */

  it("returns 401 if refresh_token or rt_uid is missing", async () => {
    // Case 1: both missing
    let req = new NextRequest("http://localhost/api/auth/bootstrap", {
      method: "GET",
    });
    let res = await GET(req);
    let body = await res.json();
    expect(res.status).toBe(401);
    expect(body.error).toBe("Not authenticated");

    // Case 2: refresh_token present, rt_uid missing
    req = new NextRequest("http://localhost/api/auth/bootstrap", {
      method: "GET",
      headers: {
        cookie: "refresh_token=abc",
      },
    });
    res = await GET(req);
    body = await res.json();
    expect(res.status).toBe(401);
    expect(body.error).toBe("Not authenticated");

    // Case 3: rt_uid present, refresh_token missing
    req = new NextRequest("http://localhost/api/auth/bootstrap", {
      method: "GET",
      headers: {
        cookie: "rt_uid=user-123",
      },
    });
    res = await GET(req);
    body = await res.json();
    expect(res.status).toBe(401);
    expect(body.error).toBe("Not authenticated");
  });

  /* ---------- PHASE 2: Success ---------- */

  it("returns 200, sets new cookies, and returns new access token + user", async () => {
    const req = new NextRequest("http://localhost/api/auth/bootstrap", {
      method: "GET",
      headers: {
        cookie: "refresh_token=old-refresh; rt_uid=user-123",
        "user-agent": "VitestUserAgent",
        "x-forwarded-for": "127.0.0.1",
      },
    });

    (rotateRefreshToken as import("vitest").Mock).mockResolvedValue(
      "new-refresh"
    );
    const mockDbUser = {
      id: "user-123",
      email: "test@example.com",
      name: null,
      email_verified: false,
      role: null,
      avatar_url: null,
      created_at: new Date("2024-01-01T00:00:00.000Z"),
      updated_at: new Date("2024-01-01T00:00:00.000Z"),
    };
    queryMock.mockResolvedValueOnce({ rows: [mockDbUser] });
    queryMock.mockResolvedValueOnce({ rows: [] });
    queryMock.mockResolvedValueOnce({
      rows: [{ role_name: "user", role_version: 1 }],
    });
    (signAccessToken as import("vitest").Mock).mockReturnValue(
      "our-access-token"
    );
    const expectedUser = {
      id: "user-123",
      email: "test@example.com",
      name: null,
      email_verified: false,
      role: "user",
      avatar_url: null,
      created_at: "2024-01-01T00:00:00.000Z",
      updated_at: "2024-01-01T00:00:00.000Z",
    };

    const res = await GET(req);
    const body = await res.json();

    if (res.status !== 200) {
      console.log("Response for bootstrap:", res.status, await res.text());
    }

    expect(res.status).toBe(200);
    expect(body).toEqual({
      accessToken: "our-access-token",
      expiresIn: 900,
      user: expectedUser,
    });

    const setCookies = getSetCookies(res);
    expect(setCookies.some((c) => /^refresh_token=new-refresh/.test(c))).toBe(
      true
    );
    expect(setCookies.some((c) => /^rt_uid=user-123/.test(c))).toBe(true);

    expect(rotateRefreshToken).toHaveBeenCalledWith(
      "user-123",
      "old-refresh",
      expect.objectContaining({
        userAgent: "VitestUserAgent",
        ip: "127.0.0.1",
      })
    );
    expect(signAccessToken).toHaveBeenCalledWith(expectedUser);
  });

  /* ---------- PHASE 3: TokenReplayError ---------- */

  it("returns 401 and clears cookies on TokenReplayError", async () => {
    const req = new NextRequest("http://localhost/api/auth/bootstrap", {
      method: "GET",
      headers: {
        cookie: "refresh_token=stolen; rt_uid=user-123",
      },
    });

    (rotateRefreshToken as import("vitest").Mock).mockImplementation(() => {
      throw new TokenReplayError("Replay!");
    });

    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(401);
    expect(body.error).toBe("Session invalidated. Please log in again.");

    const setCookies = getSetCookies(res);
    expect(
      setCookies.some(
        (c) => /^refresh_token=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
    expect(
      setCookies.some(
        (c) => /^rt_uid=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
  });

  /* ---------- PHASE 4: User not found ---------- */

  it("returns 500 if user is not found in DB", async () => {
    const req = new NextRequest("http://localhost/api/auth/bootstrap", {
      method: "GET",
      headers: {
        cookie: "refresh_token=valid; rt_uid=user-123",
      },
    });

    (rotateRefreshToken as import("vitest").Mock).mockResolvedValue(
      "new-refresh"
    );
    queryMock.mockResolvedValueOnce({ rows: [] });

    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("An unexpected error occurred");
  });

  /* ---------- PHASE 5: Unexpected Error ---------- */

  it("returns 500 on unexpected error and clears cookies", async () => {
    const req = new NextRequest("http://localhost/api/auth/bootstrap", {
      method: "GET",
      headers: {
        cookie: "refresh_token=valid; rt_uid=user-123",
      },
    });

    (rotateRefreshToken as import("vitest").Mock).mockImplementation(() => {
      throw new Error("Unexpected boom");
    });

    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("An unexpected error occurred");

    const setCookies = getSetCookies(res);
    expect(
      setCookies.some(
        (c) => /^refresh_token=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
    expect(
      setCookies.some(
        (c) => /^rt_uid=/.test(c) && /Expires=Thu, 01 Jan 1970/.test(c)
      )
    ).toBe(true);
  });
});
