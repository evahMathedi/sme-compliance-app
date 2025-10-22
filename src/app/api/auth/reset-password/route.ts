// src/app/api/auth/reset-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { validatePassword } from "@/lib/validation/auth";

export async function POST(request: NextRequest) {
  try {
    const { code, password, confirmPassword } = await request.json();

    if (!code)
      return NextResponse.json({ error: "Missing code" }, { status: 400 });
    if (!password)
      return NextResponse.json(
        { error: "Password is required" },
        { status: 400 }
      );
    if (!confirmPassword)
      return NextResponse.json(
        { error: "Confirm password is required" },
        { status: 400 }
      );
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match" },
        { status: 400 }
      );
    }

    // Run password policy validation
    const passwordErrors = validatePassword(password);
    if (passwordErrors.length > 0) {
      return NextResponse.json({ errors: passwordErrors }, { status: 400 });
    }

    const supabase = createClient();

    // 1) Turn the one-time recovery code into a session
    const { data: sessionData, error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError || !sessionData?.session?.access_token) {
      return NextResponse.json(
        { error: "Invalid or expired reset link" },
        { status: 400 }
      );
    }

    // 2) Update password on that session
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      console.error("updateUser error:", updateError);
      return NextResponse.json(
        { error: "Failed to update password" },
        { status: 500 }
      );
    }

    // 3) Clear any existing cookies to force a fresh login
    const res = NextResponse.json(
      { message: "Password updated. Please log in." },
      { status: 200 }
    );
    res.cookies.delete("sb-access-token");
    res.cookies.delete("sb-refresh-token");

    return res;
  } catch (err) {
    console.error("Unexpected error in reset-password:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
