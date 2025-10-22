import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// ✅ Mock requireUser and AuthError
vi.mock("@/lib/auth/requireUser", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/auth/requireUser")>();
  return {
    ...actual,
    requireUser: vi.fn(),
  };
});

import { requireUser, AuthError } from "@/lib/auth/requireUser";
import { GET } from "../route";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("/api/auth/me", () => {
  it("returns 200 and the user object if authenticated", async () => {
    const fakeUser = {
      id: "u1",
      email: "test@example.com",
      name: "Test User",
      email_verified: true,
      role: "user",
      avatar_url: null,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    };

    (requireUser as ReturnType<typeof vi.fn>).mockResolvedValueOnce(fakeUser);

    const req = new NextRequest("http://localhost/api/auth/me");
    const res = await GET(req);
    const body = await res.json();
    5;

    expect(res.status).toBe(200);
    expect(body).toEqual({ user: fakeUser });
    expect(requireUser).toHaveBeenCalledOnce();
  });

  it("returns AuthError response with proper status and message", async () => {
    (requireUser as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new AuthError("Unauthorized")
    );

    const req = new NextRequest("http://localhost/api/auth/me");
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(401);
    expect(body).toEqual({ user: null, error: "Unauthorized" });
  });

  it("returns 500 for unexpected errors", async () => {
    (requireUser as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error("Boom")
    );

    const req = new NextRequest("http://localhost/api/auth/me");
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body).toEqual({ user: null, error: "Server error" });
  });
});
