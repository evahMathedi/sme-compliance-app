// src/app/auth/supabase/exchange/route.ts
import { NextRequest, NextResponse } from "next/server";
import { ensureUserFromSupabaseAuth } from "@/services/userService";
import { issueRefreshToken, TokenReplayError } from "@/services/tokenService";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";


export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code");
    const redirectedFrom =
      request.nextUrl.searchParams.get("redirectedFrom") || "/dashboard";

    if (!code) {
      return NextResponse.redirect(
        new URL("/login?error=missing_code", request.url)
      );
    }

    // 1) Exchange Supabase session
    const supabase = await createSupabaseRouteClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data?.session?.access_token || !data.user) {
      return NextResponse.redirect(
        new URL("/login?error=exchange_failed", request.url)
      );
    }

    const sbUser = data.user;
   

    // 2) Make sure user exists in OUR DB
    const appUser = await ensureUserFromSupabaseAuth({
      id: sbUser.id,
      email: sbUser.email ?? null,
      email_confirmed_at: sbUser.email_confirmed_at ?? null,
      user_metadata: sbUser.user_metadata ?? null,
    });

    // 3) Issue OUR refresh token
    const refreshToken = await issueRefreshToken(appUser.id, {
      userAgent: request.headers.get("user-agent") ?? undefined,
      ip:
        request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
        request.headers.get("x-real-ip") ||
        request.headers.get("cf-connecting-ip") ||
        undefined,
    });

    // 4) Set cookies + redirect
    const res = NextResponse.redirect(new URL(redirectedFrom, request.url));
    const isProd = process.env.NODE_ENV === "production";

    res.cookies.set("refresh_token", refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/", // IMPORTANT
      maxAge: 60 * 60 * 24 * 30,
    });

    res.cookies.set("rt_uid", String(appUser.id), {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/", // IMPORTANT
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (err) {
    if (err instanceof TokenReplayError) {
      const res = NextResponse.redirect(
        new URL("/login?error=session_expired", request.url)
      );
      const isProd = process.env.NODE_ENV === "production";

      res.cookies.set("refresh_token", "", {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        path: "/",
        expires: new Date(0),
      });

      res.cookies.set("rt_uid", "", {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        path: "/",
        expires: new Date(0),
      });

      return res;
    }

    console.error("Unexpected error in /auth/supabase/exchange:", err);
    return NextResponse.redirect(
      new URL("/login?error=unexpected", request.url)
    );
  }
}
