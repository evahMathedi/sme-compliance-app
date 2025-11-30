import { NextRequest, NextResponse } from "next/server";
import {
  rotateRefreshToken,
  signAccessToken,
  accessTokenExpiresInSeconds,
  TokenReplayError,
} from "@/services/tokenService";
import db from "@/types/db";
import type { AuthUser, DBUser } from "@/lib/auth/auth.types";
import { Role } from "@/utils/auth/rbac";
import { bootstrapLimiter } from "@/utils/rateLimit";
import { logAudit } from "@/services/auditService";
import { setAccessTokenCookie } from "@/utils/auth/cookies";

const validRoles: Role[] = ["user", "manager", "admin"];

// ✅ Reuse the same helper to normalize DB row to AuthUser
function mapDbUserToAuthUser(row: DBUser): AuthUser {
  const normalizedRole: Role =
    row.role && validRoles.includes(row.role as Role)
      ? (row.role as Role)
      : "user";
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    email_verified: row.email_verified,
    role: normalizedRole,
    role_version: row.role_version,
    avatar_url: row.avatar_url ?? null,
    created_at:
      typeof row.created_at === "string"
        ? row.created_at
        : row.created_at.toISOString(),
    updated_at:
      typeof row.updated_at === "string"
        ? row.updated_at
        : row.updated_at.toISOString(),
  };
}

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

// Replace your existing bootstrap GET handler with this

export async function GET(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      request.headers.get("cf-connecting-ip") ||
      "unknown";

    const uid = request.cookies.get("rt_uid")?.value ?? "anonymous";
    const limiterKey = `${ip}:${uid}`;

    const { success, remaining, reset } =
      await bootstrapLimiter.limit(limiterKey);
    if (!success) {
      return NextResponse.json(
        {
          error: "Too many refresh attempts. Please slow down.",
          remaining,
          reset,
        },
        { status: 429 }
      );
    }

    // ✅ 1) Parse cookies
    const cookies = parseCookies(request);
    const presentedRefresh = cookies["refresh_token"];
    const userId = cookies["rt_uid"];

    if (!presentedRefresh || !userId) {
      console.log("❌ [bootstrap] Missing cookies:", {
        presentedRefresh: !!presentedRefresh,
        userId: !!userId,
      });
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    console.log("✅ [bootstrap] Cookies found, attempting token rotation");

    // ✅ 2) Rotate refresh token
    let newRefresh: string;
    try {
      newRefresh = await rotateRefreshToken(userId, presentedRefresh, {
        userAgent: request.headers.get("user-agent") ?? undefined,
        ip:
          request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
          request.headers.get("x-real-ip") ||
          undefined,
      });
      console.log("✅ [bootstrap] Token rotation successful");
    } catch (err) {
      // Handle TokenReplayError specifically
      if (err instanceof TokenReplayError) {
        console.error(
          "🚨 [bootstrap] TOKEN REPLAY DETECTED - clearing cookies"
        );
        const res = NextResponse.json(
          { error: "Session invalidated. Please log in again." },
          { status: 401 }
        );
        res.cookies.set("refresh_token", "", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          expires: new Date(0),
        });
        res.cookies.set("rt_uid", "", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          expires: new Date(0),
        });
        res.cookies.set("sb-access-token", "", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          expires: new Date(0),
        });
        return res;
      }

      // For other errors, log but don't clear cookies yet
      console.error("❌ [bootstrap] Token rotation failed:", err);
      console.error("Error type:", err?.constructor?.name);
      console.error(
        "Error message:",
        err instanceof Error ? err.message : String(err)
      );

      // Return error but DON'T clear cookies for non-replay errors
      return NextResponse.json(
        { error: "Token refresh failed. Please try again." },
        { status: 500 }
      );
    }

    // ✅ 3) Fetch user from DB
    const { rows } = await db.query<DBUser>(
      `SELECT 
        id,
        email,
        name,
        email_verified,
        role,
        avatar_url,
        created_at,
        updated_at
      FROM public.users WHERE id = $1`,
      [userId]
    );

    const dbUser = rows[0];
    if (!dbUser) {
      console.error("❌ [bootstrap] User not found:", userId);
      throw new Error("User not found during bootstrap");
    }

    // 3b) Fetch user role via RPC
    await db.query(`SET request.jwt.claim.sub = '${userId}';`);
    const { rows: roleRows } = await db.query<{
      role_name: string;
      role_version: number;
    }>(
      `
      SELECT r.name AS role_name, ur.role_version
      FROM public.user_roles ur
      JOIN public.roles r ON ur.role_id = r.id
      WHERE ur.user_id = $1
      LIMIT 1;
      `,
      [userId]
    );

    const roleFromDb = roleRows[0]?.role_name ?? "user";
    dbUser.role = roleFromDb;

    // ✅ 4) Normalize to AuthUser shape
    const user: AuthUser = mapDbUserToAuthUser(dbUser);

    // ✅ 5) Issue new access token
    const accessToken = await signAccessToken(user);

    // ✅ 6) Build response
    const res = NextResponse.json(
      {
        accessToken,
        expiresIn: accessTokenExpiresInSeconds(),
        user,
      },
      { status: 200 }
    );

    setAccessTokenCookie(res, accessToken);

    // ✅ 7) Set rotated refresh cookies
    const isProd = process.env.NODE_ENV === "production";
    res.cookies.set("refresh_token", newRefresh, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    res.cookies.set("rt_uid", String(user.id), {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    await logAudit(
      user.id,
      "session_refreshed",
      {
        old_refresh_token: presentedRefresh,
        new_refresh_token: newRefresh,
        role: user.role,
        role_version: user.role_version,
      },
      request
    );

    console.log("✅ [bootstrap] Complete success");
    return res;
  } catch (err) {
    console.error("🔥 [bootstrap] Unexpected error:", err);
    console.error(
      "Error stack:",
      err instanceof Error ? err.stack : "No stack"
    );

    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
