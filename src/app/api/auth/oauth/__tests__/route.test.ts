// src/app/api/auth/callback/__tests__/route.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "../route";
import { createSupabaseMock } from "@/test-utils/mockSupabase";
import { create } from "domain";

vi.mock("@/utils/supabase/server");

describe("/api/auth/oauth", () => {
  let oauthRequest: any;
  let supabaseMock: ReturnType<typeof createSupabaseMock>;

  beforeEach(() => {
    supabaseMock = createSupabaseMock();
    vi.mocked(require("@/utils/supabase/server").createClient).mockReturnValue(
      supabaseMock
    );
  });

  it("should handle successful OAuth redirect", async () => {
    supabaseMock.seedAuth({
      url: "https://acounts.google.com/oauth/authorize?...",
    });

    const response = await POST(oauthRequest);
    const data = await response.json();

    expect(data.url).toBe("https://accounts.google.com/oauth/authorize?...");
  });

  it("should handle successful code exchange", async () => {
    const mockUser = { id: "123", email: "test@example.com" };
    supabaseMock.seedAuth({
      user: { mockUser },
      session: { access_token: "token123" },
    });

    // const response = await GET(oauthRequest);

    // expect(supabaseMock.auth.exchangeCodeForSession).toHaveBeenCalledWith(
    //   "oauth_code"
    // );
    // expect(response.status).toBe(302); // Redirect to dashboard
  });
});
