import { NextRequest, NextResponse } from "next/server";
import { requireUser, AuthError } from "@/lib/auth/requireUser";
import type { AuthUser } from "@/lib/auth/auth.types";

export async function GET(request: NextRequest) {
  try {
    const user: AuthUser = await requireUser(request);

    // ✅ No DB needed if you just return basic user
    // ✅ `user` already has id, email, email_verified, role, name (null), etc.

    return NextResponse.json({ user }, { status: 200 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { user: null, error: err.message },
        { status: err.status }
      );
    }

    console.error("Unexpected error in /api/auth/me:", err);
    return NextResponse.json(
      { user: null, error: "Server error" },
      { status: 500 }
    );
  }
}
