// src/app/api/auth/callback/__tests__/route.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "../route";
import { createSupabaseMock } from "@/test-utils/mockSupabase";

vi.mock("@/utils/supabase/server");

describe("/api/auth/callback", () => {
  let supabaseMock: ReturnType<typeof createSupabaseMock>;

  beforeEach(() => {
    supabaseMock = createSupabaseMock();
    vi.mocked(require("@/utils/supabase/server").createClient).mockReturnValue(
      supabaseMock
    );
  });

  it("should handle successful OAuth callback", async () => {
    // Mock successful code exchange
    supabaseMock.auth.exchangeCodeForSession = vi.fn().mockResolvedValue({
      data: { user: { id: "123" }, session: {} },
      error: null,
    });

    const request = new Request(
      "http://localhost:3000/api/auth/callback?code=oauth_code"
    );
    const response = await GET(request as any);

    expect(response.status).toBe(302); // Redirect
    expect(response.headers.get("location")).toContain("/dashboard");
  });

  it("should handle OAuth callback error", async () => {
    supabaseMock.auth.exchangeCodeForSession = vi.fn().mockResolvedValue({
      data: null,
      error: { message: "Invalid code" },
    });

    const request = new Request(
      "http://localhost:3000/api/auth/callback?code=invalid_code"
    );
    const response = await GET(request as any);

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toContain(
      "/login?error=oauth_error"
    );
  });
});
