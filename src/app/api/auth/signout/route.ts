import { NextRequest, NextResponse } from "next/server";
import { invalidateRefreshToken } from "@/services/tokenService";

// Helper: parse cookies manually
function parseCookies(req: Request | NextRequest): Record<string, string> {
  const cookieHeader = req.headers.get("cookie") || "";
  const cookies: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (!key) continue;
    cookies[key] = rest.join("=");
  }
  return cookies;
}

// Helper: build response that clears cookies
function buildClearedResponse(message = "Logged out") {
  const res = NextResponse.json({ message }, { status: 200 });
  const isProd = process.env.NODE_ENV === "production";

  const expiredCookie = {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/", // ✅ IMPORTANT: must match original path
    expires: new Date(0),
  // Clear access + refresh + uid cookies
  };

  res.cookies.set("refresh_token", "", expiredCookie);

  // Clear access + refresh + uid cookies
  res.cookies.set("sb-access-token", "", expiredCookie);
  res.cookies.set("rt_uid", "", expiredCookie);

  return res;
}

export async function POST(request: NextRequest) {
  const cookies = parseCookies(request);
  const refreshToken = cookies["refresh_token"];
  const userId = cookies["rt_uid"];

  if (!refreshToken || !userId) {
    return buildClearedResponse();
  }

  try {
    await invalidateRefreshToken(userId, refreshToken);
  } catch (err) {
    console.error("logout: failed to invalidate refresh token:", err);
  }

  return buildClearedResponse();
}
