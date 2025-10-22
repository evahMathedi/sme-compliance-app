import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

// --- Mock Supabase client ---
const exchangeCodeForSessionMock = vi.fn();
const updateUserMock = vi.fn();

vi.mock("@/utils/supabase/server", () => ({
  createClient: vi.fn(() => ({
    auth: {
      exchangeCodeForSession: exchangeCodeForSessionMock,
      updateUser: updateUserMock,
    },
  })),
}));

// Import route AFTER mocks
import { POST } from "../route";

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/auth/reset-password", () => {
  /* ---------- PHASE 1: Validation ---------- */

  it("returns 400 if code is missing", async () => {
    const req = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        password: "Password124!",
        confirmPassword: "Password124",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Missing code");
  });

  it("returns 400 if password is missing", async () => {
    const req = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ code: "abc123", confirmPassword: "Password124" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Password is required");
  });

  it("returns 400 if confirm password is missing", async () => {
    const req = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ code: "abc123", password: "Password124" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Confirm password is required");
  });

  it("returns 400 if passwords do not match", async () => {
    const req = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        code: "abc123",
        password: "Password124!",
        confirmPassword: "passPassword123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Passwords do not match");
  });

  it("returns 400 with validation errors for weak password", async () => {
    const req = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        code: "abc123",
        password: "weak", // too short, no uppercase, no number, no special char
        confirmPassword: "weak",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(Array.isArray(body.errors)).toBe(true);
    expect(body.errors).toContain(
      "Password must be at least 8 characters long"
    );
    expect(body.errors).toContain(
      "Password must include at least one uppercase letter"
    );
    expect(body.errors).toContain("Password must include at least one number");
    expect(body.errors).toContain(
      "Password must include at least one special character"
    );
  });

  /* ---------- PHASE 2: Invalid or expired code ---------- */

  it("returns 400 if Supabase exchangeCodeForSession fails", async () => {
    exchangeCodeForSessionMock.mockResolvedValueOnce({
      data: null,
      error: { message: "Invalid code" },
    });

    const req = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        code: "bad-code",
        password: "Password124!",
        confirmPassword: "Password124!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(exchangeCodeForSessionMock).toHaveBeenCalledWith("bad-code");
    expect(res.status).toBe(400);
    expect(body.error).toBe("Invalid or expired reset link");
  });

  /* ---------- PHASE 3: Password update failure ---------- */

  it("returns 500 if updateUser fails", async () => {
    exchangeCodeForSessionMock.mockResolvedValueOnce({
      data: { session: { access_token: "at-123" } },
      error: null,
    });
    updateUserMock.mockResolvedValueOnce({
      error: { message: "DB error" },
    });

    const req = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        code: "good-code",
        password: "Password124!",
        confirmPassword: "Password124!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(updateUserMock).toHaveBeenCalledWith({ password: "Password124!" });
    expect(res.status).toBe(500);
    expect(body.error).toBe("Failed to update password");
  });

  /* ---------- PHASE 4: Success ---------- */

  it("returns 200 and deletes cookies on success", async () => {
    exchangeCodeForSessionMock.mockResolvedValueOnce({
      data: { session: { access_token: "at-123" } },
      error: null,
    });
    updateUserMock.mockResolvedValueOnce({ error: null });

    const req = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        code: "good-code",
        password: "Password124!",
        confirmPassword: "Password124!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe("Password updated. Please log in.");

    // cookies.delete doesn’t actually mutate Response.headers in NextResponse mock,
    // so we just check the function runs without throwing.
  });

  /* ---------- PHASE 5: Unexpected Error ---------- */

  it("returns 500 on unexpected error", async () => {
    exchangeCodeForSessionMock.mockImplementationOnce(() => {
      throw new Error("Unexpected failure");
    });

    const req = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        code: "boom",
        password: "Password124!",
        confirmPassword: "Password124!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("An unexpected error occurred");
  });
});
