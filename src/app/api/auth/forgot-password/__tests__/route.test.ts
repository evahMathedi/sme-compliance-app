import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

// --- Mock Supabase client ---
const resetPasswordForEmailMock = vi.fn();

vi.mock("@/utils/supabase/server", () => ({
  createClient: vi.fn(() => ({
    auth: {
      resetPasswordForEmail: resetPasswordForEmailMock,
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

describe("/api/auth/forgot-password", () => {
  /* ---------- PHASE 1: Validation ---------- */

  it("returns 400 if email is missing", async () => {
    const req = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({}),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Email is required");
  });

  /* ---------- PHASE 2: Supabase error ---------- */
  it("returns 500 if Supabase.resetPasswordForEmail fails", async () => {
    resetPasswordForEmailMock.mockResolvedValueOnce({
      error: { message: "Invalid email" },
    });

    const req = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "user@example.com" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(resetPasswordForEmailMock).toHaveBeenCalledWith("user@example.com", {
      redirectTo: expect.stringContaining("/auth/reset-password"),
    });

    expect(res.status).toBe(500);
    expect(body.error).toBe("Failed to initiate password reset");
  });

  /* ---------- PHASE 3: Success ---------- */

  it("returns 200 and a generic success message on success", async () => {
    resetPasswordForEmailMock.mockResolvedValueOnce({ error: null });

    const req = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "user@example.com" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe(
      "If that email exists, a reset link has been sent."
    );
  });

  /* ---------- PHASE 4: Unexpected Error ---------- */

  it("returns 500 on unexpected exception", async () => {
    resetPasswordForEmailMock.mockImplementationOnce(() => {
      throw new Error("Network down");
    });

    const req = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "user@example.com" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("An unexpected error occurred");
  });
});
