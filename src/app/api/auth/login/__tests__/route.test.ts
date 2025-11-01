import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  beforeAll,
} from "vitest";
import { createSupabaseMock } from "@/test-utils/mockSupabase";
import { POST } from "../route";
import { ROLES } from "@/utils/auth/rbac";

const loginLimiterMock = vi.hoisted(() => ({
  limit: vi.fn(),
}));

vi.mock("@/utils/rateLimit", () => ({
  loginLimiter: loginLimiterMock,
}));

// ✅ Mock our services
vi.mock("@/services/userService", () => ({
  ensureUserFromSupabaseAuth: vi.fn(),
}));

vi.mock("@/services/tokenService", () => ({
  signAccessToken: vi.fn(),
  issueRefreshToken: vi.fn(),
  accessTokenExpiresInSeconds: vi.fn(() => 900),
}));

// ✅ Mock next/headers cookies()
const setCookieMock = vi.fn();
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    get: vi.fn(),
    set: setCookieMock,
    delete: vi.fn(),
  }),
}));

// ✅ Mock Supabase server client
let supabaseMock: ReturnType<typeof createSupabaseMock>;
vi.mock("@/utils/supabase/server", () => ({
  createClient: vi.fn(() => supabaseMock),
}));
vi.mock("@/utils/supabase/supabaseAdmin", () => ({
  get supabaseAdmin() {
    return supabaseMock;
  },
}));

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

const { ensureUserFromSupabaseAuth } = await import("@/services/userService");
const { signAccessToken, issueRefreshToken } = await import(
  "@/services/tokenService"
);

beforeAll(() => {
  supabaseMock = createSupabaseMock();
});

beforeEach(() => {
  supabaseMock.auth.__reset();
  vi.clearAllMocks();
  loginLimiterMock.limit.mockResolvedValue({
    success: true,
    remaining: 5,
    reset: Date.now() + 60_000,
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/auth/login (WITH VALIDATION)", () => {
  /* ---------- PHASE 1: VALIDATION ERRORS (400) ---------- */

  it("returns 400 with errors[] if email is missing", async () => {
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "Pass123!" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.errors).toBeDefined();
    expect(body.errors.length).toBeGreaterThan(0);
    expect(body.errors).toContain("Email is required");
  });

  it("returns 400 with errors[] if email format is invalid", async () => {
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "invalid-email", password: "Pass123!" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.errors).toContain("Email is not valid");
  });

  it("returns 400 if password is missing", async () => {
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.errors).toContain("Password is required");
  });

  it("returns 400 if password does not meet policy", async () => {
    const weakPassword = "abc";
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "test@example.com",
        password: weakPassword,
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

  /* ---------- PHASE 2: SUCCESS (200) ---------- */

  it("returns 200, sets cookies, and returns accessToken + user", async () => {
    const mockSupabaseUser = {
      id: "app-123",
      email: "test@gmail.com",
      name: "John Doe",
      role: ROLES.USER,
      avatar_url: null,
      email_verified: true,
      created_at: "2024-01-01T00:00:00.000Z",
      updated_at: "2024-01-01T00:00:00.000Z",
    };
    const mockSession = {
      access_token: "supabase-at",
      refresh_token: "supabase-rt",
    };

    supabaseMock.seedAuth({
      success: { user: mockSupabaseUser, session: mockSession },
    });

    (ensureUserFromSupabaseAuth as import("vitest").Mock).mockResolvedValue({
      id: "app-123",
      email: "test@gmail.com",
      name: "John Doe",
    });

    (signAccessToken as import("vitest").Mock).mockReturnValue(
      "our-access-token"
    );
    (issueRefreshToken as import("vitest").Mock).mockResolvedValue(
      "our-refresh-token"
    );

    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "test@gmail.com",
        password: "Password124!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toMatchObject({
      accessToken: "our-access-token",
      expiresIn: 900,
      user: {
        id: "app-123",
        email: "test@gmail.com",
        name: "John Doe",
      },
    });

    const cookies = getSetCookies(res);

    expect(
      cookies.some((c) => /^refresh_token=our-refresh-token/.test(c))
    ).toBe(true);
    expect(cookies.some((c) => /^rt_uid=app-123/.test(c))).toBe(true);
  });

  /* ---------- PHASE 3: SUPABASE ERROR CASCADE ---------- */

  it("returns 401 for invalid credentials from Supabase", async () => {
    supabaseMock.seedAuth({ invalidCredentials: true });

    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "Pass123!" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(401);
    expect(body.error).toBe("Invalid login credentials");
  });

  it("returns 403 if email not confirmed", async () => {
    supabaseMock.seedAuth({ emailNotConfirmed: true });

    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "Pass123!" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(403);
    expect(body.error).toBe("Email not confirmed");
  });

  it("returns 500 if Supabase returns an unknown error", async () => {
    supabaseMock.seedAuth({ supabaseDown: true });

    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "Pass123!" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("Authentication service unavailable");
  });

  it("returns 500 if Supabase returns malformed session", async () => {
    supabaseMock.seedAuth({
      success: {
        user: {
          id: "app-123",
          email: "test@gmail.com",
          name: "John Doe",
          role: ROLES.USER,
          avatar_url: null,
          email_verified: true,
          created_at: "2024-01-01T00:00:00.000Z",
          updated_at: "2024-01-01T00:00:00.000Z",
        },
      },
      session: null,
    });

    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "test@example.com",
        password: "ValidPass1!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("Login failed");
  });

  it("returns 500 if an unexpected exception occurs (try/catch path)", async () => {
    supabaseMock.seedAuth({ throwError: { signInWithPassword: true } });

    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "test@example.com",
        password: "ValidPass1!",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("An unexpected error occurred");
  });
});
