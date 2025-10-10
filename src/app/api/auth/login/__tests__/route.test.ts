import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createSupabaseMock } from "@/test-utils/mockSupabase";
import { POST } from "../route";

// Create the mock ONCE at module level
const supabaseMock = createSupabaseMock();

let mockRequest: any;

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Mock returns the SAME instance every time
vi.mock("@/utils/supabase/server", () => ({
  createClient: vi.fn(() => supabaseMock),
}));

beforeEach(() => {
  // Reset the auth mock state before each test
  supabaseMock.auth.__reset();

  // Default request body
  mockRequest = {
    json: vi.fn().mockResolvedValue({
      email: "test@example.com",
      password: "password123",
    }),
  };
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/auth/login", () => {
  it("should return 200 and user data on successful login", async () => {
    const mockUser = { id: "123", email: "test@example.com" };

    supabaseMock.seedAuth({
      data: { user: mockUser, session: null },
    });

    const response = await POST(mockRequest);
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result).toMatchObject({
      message: "Login successful",
      user: mockUser,
    });
  });

  it("should return 403 if email is not confirmed", async () => {
    supabaseMock.seedAuth({
      error: { message: "Email not confirmed" },
    });

    const response = await POST(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(403);
    expect(json).toEqual({ error: "Email not confirmed" });
  });

  it("should return 401 for invalid credentials", async () => {
    supabaseMock.seedAuth({
      error: { message: "Invalid login credentials" },
    });

    const response = await POST(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json).toEqual({ error: "Invalid login credentials" });
  });

  it("should return 400 if email or password is missing", async () => {
    const badRequest = {
      json: vi.fn().mockResolvedValue({
        email: "",
        password: "",
      }),
    } as any;

    const response = await POST(badRequest);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json).toEqual({ error: "Email and password are required" });
  });

  it("should return 500 for unexpected Supabase errors", async () => {
    supabaseMock.seedAuth({
      error: { message: "Database connection failed" },
    });

    const response = await POST(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json).toEqual({ error: "Authentication service unavailable" });
  });

 it("should return 500 for network errors", async () => {
    // Mock the signInWithPassword to throw an error
    supabaseMock.auth.signInWithPassword = vi
      .fn()
      .mockRejectedValue(new Error("Network error"));

    const response = await POST(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json).toEqual({ error: "An unexpected error occurred" });
  }); 
});
