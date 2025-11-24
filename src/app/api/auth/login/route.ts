import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/utils/supabase/supabaseAdmin";
import { ensureUserFromSupabaseAuth } from "@/services/userService";
import {
  signAccessToken,
  issueRefreshToken,
  accessTokenExpiresInSeconds,
} from "@/services/tokenService";
import { validateCredentials } from "@/lib/validation/auth";
import type { AuthUser } from "@/lib/auth/auth.types";
import { loginLimiter } from "@/utils/rateLimit";
import { setAccessTokenCookie } from "@/utils/auth/cookies";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";

    // ✅ Rate limiting section
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      request.headers.get("cf-connecting-ip") ||
      "unknown";

    const limiterKey = `${ip}:${email.toLowerCase()}`;

    const { success, remaining, reset } = await loginLimiter.limit(limiterKey);

    if (!success) {
      return NextResponse.json(
        {
          error: "Too many login attempts. Try again later.",
          remaining,
          reset,
        },
        { status: 429 }
      );
    }

    // ✅ 1) Validate input
    const errors = validateCredentials(email, password);
    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    // ✅ 2) Sign in with Supabase (admin client)
    const { data, error } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Handle specific Supabase messages
      if (error.message === "Email not confirmed") {
        return NextResponse.json(
          { error: "Email not confirmed" },
          { status: 403 }
        );
      }

      if (error.message === "Invalid login credentials") {
        return NextResponse.json(
          { error: "Invalid login credentials" },
          { status: 401 }
        );
      }

      console.error("Supabase auth error:", error);
      return NextResponse.json(
        { error: "Authentication service unavailable" },
        { status: 500 }
      );
    }

    const session = data?.session;
    const supabaseUser = data?.user;

    if (!supabaseUser || !session?.access_token) {
      return NextResponse.json({ error: "Login failed" }, { status: 500 });
    }

    // ✅ 3) Ensure user exists in your DB and get AuthUser
    const appUser: AuthUser = await ensureUserFromSupabaseAuth({
      id: supabaseUser.id,
      email: supabaseUser.email ?? null,
      email_confirmed_at: supabaseUser.email_confirmed_at as string | null,
      user_metadata: supabaseUser.user_metadata as Record<
        string,
        unknown
      > | null,
    });

    // ✅ 4) Issue your own access token (JWT) - now takes full AuthUser
    const accessToken = await signAccessToken(appUser);
    const expiresIn = accessTokenExpiresInSeconds();

    // ✅ 5) Issue your own refresh token (DB-based)
    const refreshToken = await issueRefreshToken(appUser.id, {
      userAgent: request.headers.get("user-agent") ?? undefined,
      ip,
    });

    // ✅ 6) Build response JSON
    const response = NextResponse.json(
      {
        accessToken,
        expiresIn,
        user: appUser, // ✅ return the FULL AuthUser
      },
      { status: 200 }
    );

    setAccessTokenCookie(response, accessToken);

    // ✅ 7) Set refresh cookies
    const isProd = process.env.NODE_ENV === "production";

    response.cookies.set("refresh_token", refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/", // ✅ must be "/" so middleware & bootstrap can see it
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    response.cookies.set("rt_uid", String(appUser.id), {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/", // ✅ same reason
      maxAge: 60 * 60 * 24 * 30,
    });

    console.log("🧩 Sending cookies", response.cookies.getAll());

    return response;
  } catch (err) {
    console.error("Unexpected error during login:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
