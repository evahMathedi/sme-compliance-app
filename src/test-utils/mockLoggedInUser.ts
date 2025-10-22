import { createSupabaseMock } from "@/test-utils/mockSupabase";
import type { AuthUser } from "@/lib/auth/auth.types";

type MockAuthError = string | Error | { message: string } | null;

export function mockLoggedInUser(
  supabaseMock: ReturnType<typeof createSupabaseMock>,
  user: AuthUser,
  error?: MockAuthError
) {
  supabaseMock.auth.__setMockUser(user);
  supabaseMock.auth.__setMockError(error ?? null);

  // override getUser to return expected shape
  supabaseMock.auth.getUser = vi.fn().mockResolvedValue({
    data: { user },
    error: error ?? null,
  });

  console.log("Mocked logged-in user:", user);
  console.log("Auth error:", error);
}
