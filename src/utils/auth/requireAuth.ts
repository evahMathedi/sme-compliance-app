import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import type { AuthUser } from "@/lib/auth/auth.types";
import type { Role } from "./rbac";

export async function requireAuth(
  request: NextRequest
): Promise<{ user: AuthUser } | NextResponse> {
  const supabase = createClient();

  // Get the access token (but it's Supabase-managed, so we don't decode it ourselves)
  // This line is optional now, since supabase.auth.getUser() checks the cookie internally
  const accessToken = request.cookies.get("sb-access-token")?.value;

  if (!accessToken) {
    return unauthorized();
  }

  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user) {
    return unauthorized();
  }

  const sbUser = data.user;

  // ✅ Build OUR AuthUser (normalize structure)
  const user: AuthUser = {
    id: sbUser.id,
    email: sbUser.email ?? "", // Supabase may return null
    name:
      (sbUser.user_metadata?.name as string | undefined) ??
      sbUser.email?.split("@")[0] ??
      null,
    email_verified: Boolean(sbUser.email_confirmed_at),
    role: (sbUser.user_metadata?.role as Role | undefined) ?? "user",
    avatar_url:
      (sbUser.user_metadata?.avatar_url as string | undefined) ?? null,
    // We don't have created_at / updated_at here (optional in AuthUser)
  };

  return { user };
}

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
