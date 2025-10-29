import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockSignUp, mockCreateSupabaseRouteClient } = vi.hoisted(() => {
  const signUp = vi.fn();
  const createClient = vi.fn(() => ({
    auth: {
      signUp,
    },
  }));
  return { mockSignUp: signUp, mockCreateSupabaseRouteClient: createClient };
});

vi.mock("@/utils/supabase/routeClient", () => ({
  createSupabaseRouteClient: mockCreateSupabaseRouteClient,
}));

// ✅ 2) Use real email/password validation (no mocks needed)
import { POST } from "../route";

beforeEach(() => {
  vi.clearAllMocks();
  mockSignUp.mockReset();
  mockCreateSupabaseRouteClient.mockClear();
});

describe("/api/auth/signup (NEW VERSION)", () => {
  /* ---------- PHASE 1: VALIDATION ---------- */

  it("returns 400 if email is missing", async () => {
    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        password: "Password123!",
        confirmPassword: "Password123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.errors).toContain("Email is required");
  });

  it("returns 400 if email is invalid", async () => {
    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: "invalid-email",
        password: "Password123!",
        confirmPassword: "Password123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.errors).toContain("Not a valid email");
  });

  it("returns 400 if password is missing", async () => {
    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        confirmPassword: "Password123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.errors).toContain("Password is required");
  });

  it("returns 400 with all password policy errors", async () => {
    const weakPassword = "abc"; // too short, no uppercase, no number, no special char
    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: weakPassword,
        confirmPassword: weakPassword,
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.errors).toEqual(
      expect.arrayContaining([
        "Password must be at least 8 characters long",
        "Password must include at least one uppercase letter",
        "Password must include at least one number",
        "Password must include at least one special character",
      ])
    );
  });

  it("returns 400 if confirmPassword is missing", async () => {
    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "Password123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.errors).toContain("Confirm password is required");
  });

  it("returns 400 if passwords do not match", async () => {
    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "Password123!",
        confirmPassword: "Different123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.errors).toContain("Passwords do not match");
  });

  /* ---------- PHASE 2: SUPABASE INTERACTION ---------- */

  it("returns 200 on successful signup", async () => {
    const mockUser = { id: "sb-123", email: "test@example.com" };

    mockSignUp.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    });

    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "Password123!",
        confirmPassword: "Password123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe(
      "Signup successful. Please check your email to verify your account."
    );
    expect(body.user).toEqual(mockUser);
  });

  it("returns 409 if user already registered", async () => {
    mockSignUp.mockResolvedValue({
      data: null,
      error: { message: "User already registered" },
    });

    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "Password123!",
        confirmPassword: "Password123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body.error).toBe("User already registered");
  });

  it("returns 500 if Supabase returns unknown error", async () => {
    mockSignUp.mockResolvedValue({
      data: null,
      error: { message: "Weird error" },
    });

    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "Password123!",
        confirmPassword: "Password123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("Authentication service unavailable");
  });

  /* ---------- PHASE 3: UNEXPECTED EXCEPTION ---------- */

  it("returns 500 if an exception is thrown", async () => {
    mockSignUp.mockImplementation(() => {
      throw new Error("Boom");
    });

    const req = new NextRequest("http://localhost/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "Password123!",
        confirmPassword: "Password123!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("An unexpected error occurred");
  });
});
