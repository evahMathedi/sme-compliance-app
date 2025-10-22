import {
  describe,
  it,
  expect,
  vi,
  beforeAll,
  beforeEach,
  afterEach,
} from "vitest";
import { createSupabaseMock } from "@/test-utils/mockSupabase";
import { POST } from "../route"; // <-- Adjust path if needed

let supabaseMock: ReturnType<typeof createSupabaseMock>;

// Mock cookies just like login tests
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Make createClient return our mock instance
vi.mock("@/utils/supabase/server", () => ({
  createClient: vi.fn(() => supabaseMock),
}));

beforeAll(() => {
  supabaseMock = createSupabaseMock();
});

beforeEach(() => {
  supabaseMock.auth.__reset();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/auth/resend-verification", () => {
  /* ---------- PHASE 1: Validation (NO seedAuth) ---------- */

  it("returns 400 if email is missing", async () => {
    const req = new Request("http://localhost/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}), // no email
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Email is required");
  });

  /* ---------- PHASE 2: Supabase interaction (USE seedAuth) ---------- */

  it("returns 200 on successful resend", async () => {
    // Default mock: no mockError, no throw => success
    supabaseMock.seedAuth({}); // ensure no error state

    const req = new Request("http://localhost/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe("Verification email resent");
    expect(supabaseMock.auth.resend).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "signup",
        email: "test@example.com",
      })
    );
  });

  it("returns 500 if Supabase returns an error", async () => {
    supabaseMock.seedAuth({
      resendError: { message: "Failed to send email" },
    });

    const req = new Request("http://localhost/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("Failed to resend verification");
  });

  it("returns 500 if resend throws an exception", async () => {
    supabaseMock.seedAuth({
      throwError: { resend: true },
    });

    const req = new Request("http://localhost/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("An unexpected error occurred");
  });
});
