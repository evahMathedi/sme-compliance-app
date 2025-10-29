import { NextRequest, NextResponse } from "next/server";
import { isValidEmail, validatePassword } from "@/lib/validation/auth";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";

export async function POST(request: NextRequest) {
  try {
    const { email, password, confirmPassword } = await request.json();

    const errors: string[] = [];

    // Validate Email
    if (!email || email.trim() === "") {
      errors.push("Email is required");
    } else if (!isValidEmail(email)) {
      errors.push("Not a valid email");
    }

    // Validate Password
    if (!password || password.trim() === "") {
      errors.push("Password is required");
    } else {
      const passwordErrors = validatePassword(password);
      errors.push(...passwordErrors);
    }

    // Validate Confirm Password
    if (!confirmPassword || confirmPassword.trim() === "") {
      errors.push("Confirm password is required");
    } else if (password !== confirmPassword) {
      errors.push("Passwords do not match");
    }

    // If any validation errors, return 400
    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    // Use a cookie-backed Supabase client so PKCE flow can persist state
    const supabase = await createSupabaseRouteClient();

    // ✅ Instead of /api/auth/callback, use /auth/supabase/exchange
    const origin = request.nextUrl.origin;
    const emailRedirectTo = `${origin}/auth/supabase/exchange?redirectedFrom=/dashboard`;

    // ✅ Sign up user with Supabase
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { role: "user" }, // store role in user_metadata
        emailRedirectTo,
      },
    });

    if (error) {
      if (error.message === "User already registered") {
        return NextResponse.json(
          { error: "User already registered" },
          { status: 409 }
        );
      }

      console.error("Supabase auth error during signup:", error);
      return NextResponse.json(
        { error: "Authentication service unavailable" },
        { status: 500 }
      );
    }

    // ✅ On successful signup, we do NOT log in user yet.
    // ✅ Supabase sends verification email
    // ✅ After verifying, Supabase will redirect user -> /auth/supabase/exchange
    // ✅ Then we will create the user in our DB and issue our tokens

    return NextResponse.json(
      {
        message:
          "Signup successful. Please check your email to verify your account.",
        user: data?.user ?? null,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Unexpected error during signup:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
