import { createSupabaseMock } from "@/test-utils/mockSupabase";
import { describe, it, expect, vi, beforeEach } from "vitest";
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
      password: "SuperSecret123!",
      confirmPassword: "SuperSecret123!",
    }),
  } as any;
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/auth/signup", () => {
  it("should return 200, the new created user and email confirmation", async () => {
    // Seed successful auth response
    const mockUser = { id: "123", email: "test@example.com" };
    supabaseMock.seedAuth({
      data: { user: mockUser, session: null },
    });
    supabaseMock.seed("users", { data: [], error: null });

    const response = await POST(mockRequest);

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      message: "Signup successful",
      user: mockUser,
    });

    // ✅ Only assert on auth.signUp
    expect(supabaseMock.auth.signUp).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "SuperSecret123!",
    });
  });

  it("should return 400 if email or password is missing", async () => {
    supabaseMock.seedAuth({
      error: { message: "Email and password are required" },
    });

    const badRequest = {
      json: vi.fn().mockResolvedValue({
        email: "",
        password: "",
      }),
    } as any;

    const response = await POST(badRequest);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Email and password are required");
  });

  it("should return 400 if password and confirm password do not match", async () => {
    supabaseMock.seedAuth({
      error: { message: "Passwords do not match" },
    });

    const confirmPasswordRequest = {
      json: vi.fn().mockResolvedValue({
        email: "test@example.com",
        password: "SuperSecret123!",
        confirmPassword: "SuperSecret124!",
      }),
    } as any;

    const response = await POST(confirmPasswordRequest);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Passwords do not match");
  });

  it("should return 400 if email is invalid", async () => {
    const invalidEmailRequest = {
      json: vi.fn().mockResolvedValue({
        email: "not-an-email",
        password: "password123",
        confirmPassword: "password123",
      }),
    } as any;

    const response = await POST(invalidEmailRequest);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Email address invalid");
  });

  it("should return 400 if password is weak or invalid", async () => {
    supabaseMock.seedAuth({
      error: { message: "Password does not meet policy" },
    });

    const invalidPasswordRequest = {
      json: vi.fn().mockResolvedValue({
        email: "test@example.com",
        password: "weak",
        confirmPassword: "weak",
      }),
    } as any;

    const response = await POST(invalidPasswordRequest);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Password does not meet policy");
  });

  it("should return 409 if user already exists", async () => {
    supabaseMock.seedAuth({
      error: { message: "User already registered" },
    });

    const response = await POST(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(409);
    expect(json).toEqual({ error: "User already registered" });
  });

  it("should return 500 for unexpected Supabase errors", async () => {
    supabaseMock.seedAuth({
      error: { message: "Database connection failed" },
    });

    const response = await POST(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json).toEqual({ error: "Database connection failed" });
  });

  it("should return 500 for network errors", async () => {
    // Mock the signInWithPassword to throw an error
    supabaseMock.auth.signInWithPassword = vi
      .fn()
      .mockRejectedValue(new Error("Network error"));

    const response = await POST(mockRequest);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json).toEqual({ error: "Signup failed" });
  });
});
