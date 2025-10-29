// /middleware.ts
import { NextRequest, NextResponse } from "next/server";
import {
  loginLimiter,
  signupLimiter,
  refreshLimiter,
  forgotPasswordLimiter,
} from "@/utils/rateLimit";
import { Role } from "./utils/auth/rbac";
import { verifyAccessTokenEdge } from "@/utils/auth/verifyAccessTokenEdge";

////////////////////////////////////////////////////////////////////////////////
// 1) PROTECTED ROUTES CONFIG
////////////////////////////////////////////////////////////////////////////////
const PROTECTED_PATHS = [
  "/dashboard",
  "/api/dashboard",
  "/api/user",
  "/api/projects",
  "/app",
  "/admin",
  "/manager",
];

function isProtectedRoute(path: string) {
  return PROTECTED_PATHS.some((p) => path === p || path.startsWith(p + "/"));
}

////////////////////////////////////////////////////////////////////////////////
// 2) UTILS
////////////////////////////////////////////////////////////////////////////////
function getIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp;

  if (process.env.NODE_ENV === "development") return "127.0.0.1";
  return "unknown";
}

function tooMany(reset: number, remaining: number) {
  return NextResponse.json(
    { error: "Too many requests. Please try again later.", remaining, reset },
    { status: 429 }
  );
}

function redirectToLogin(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL("/login", request.url);
  url.searchParams.set(
    "redirect",
    request.nextUrl.pathname + (request.nextUrl.search || "")
  );
  return NextResponse.redirect(url);
}

function redirectToVerifyEmail(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Email not verified" }, { status: 403 });
  }
  return NextResponse.redirect(new URL("/verify-email", request.url));
}

////////////////////////////////////////////////////////////////////////////////
// 3) AUTH CHECK via /auth/bootstrap
////////////////////////////////////////////////////////////////////////////////
async function checkSessionAndVerification(
  req: NextRequest
): Promise<"ok" | "unauthenticated" | "unverified"> {
  if (req.nextUrl.pathname === "/auth/bootstrap") return "ok";

  try {
    const res = await fetch(`${req.nextUrl.origin}/auth/bootstrap`, {
      method: "GET",
      headers: {
        cookie: req.headers.get("cookie") ?? "",
        accept: "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) return "unauthenticated";

    const data = await res.json();
    if (!data?.user) return "unauthenticated";
    if (data.user.email_verified === false) return "unverified";
    //if (data.user.role !== "admin") return "forbidden";

    return "ok";
  } catch {
    return "unauthenticated";
  }
}

////////////////////////////////////////////////////////////////////////////////
// 4) MIDDLEWARE
////////////////////////////////////////////////////////////////////////////////
export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // RATE LIMITING
  if (path === "/auth/login") {
    const ip = getIp(request);
    const ipRes = await loginLimiter.limit(ip);
    if (!ipRes.success) return tooMany(ipRes.reset, ipRes.remaining);

    try {
      const body = await request.clone().json();
      const email = body?.email?.toLowerCase().trim();
      if (email) {
        const emailRes = await loginLimiter.limit(`email:${email}`);
        if (!emailRes.success)
          return tooMany(emailRes.reset, emailRes.remaining);
      }
    } catch {}
  }

  if (path === "/auth/signup") {
    const ip = getIp(request);
    const ipRes = await signupLimiter.limit(ip);
    if (!ipRes.success) return tooMany(ipRes.reset, ipRes.remaining);
  }

  if (path === "/auth/refresh") {
    const ip = getIp(request);
    const ipRes = await refreshLimiter.limit(ip);
    if (!ipRes.success) return tooMany(ipRes.reset, ipRes.remaining);
  }

  if (path === "/auth/forgot-password") {
    const ip = getIp(request);
    const r = await forgotPasswordLimiter.limit(ip);
    if (!r.success) return tooMany(r.reset, r.remaining);
  }

  // PROTECTED ROUTES
  if (isProtectedRoute(path)) {
    const status = await checkSessionAndVerification(request);

    if (status === "unauthenticated") {
      return redirectToLogin(request);
    }
    if (status === "unverified") {
      return redirectToVerifyEmail(request);
    }

    // ROLE-BASED PROTECTION
    const requiredRoles = getRequiredRoles(path);
    if (requiredRoles) {
      const accessToken = request.cookies.get("sb-access-token")?.value;
      let minimalUser: {
        id: string;
        email: string;
        role: string;
        email_verified?: boolean;
      } | null = null;
      let exp: number | null = null;

      // if (!accessToken) {
      //   return redirectToLogin(request);
      // }

      try {
        if (accessToken) {
          const payload = verifyAccessTokenEdge(accessToken);

          if (payload) {
            // Construct a **minimal** user payload — no PII beyond what your app already shows in UI
            minimalUser = {
              id: payload.sub,
              email: payload.email,
              role: payload.role,
              email_verified: payload.email_verified ?? true,
            };
            exp = typeof payload.exp === "number" ? payload.exp : null;
          }

          const userRole = (payload as { role?: Role }).role ?? "user";

          if (!requiredRoles.includes(userRole)) {
            return NextResponse.redirect(
              new URL("/components/not-authorized", request.url)
            );
          }
        }
      } catch {
        // ignore; headers simply will not be set
      }

      const res = NextResponse.next();

      // Attach only if present
      if (minimalUser) res.headers.set("x-user", JSON.stringify(minimalUser));
      if (exp) res.headers.set("x-exp", String(exp));

      return res;
    }

    return NextResponse.next();
  }
}

////////////////////////////////////////////////////////////////////////////////
// 5) ROUTES AND WHO CAN ACCESS THEM
////////////////////////////////////////////////////////////////////////////////
const ROLE_RULES: Record<string, Role[]> = {
  "/admin": ["admin"],
  "/manager": ["manager", "admin"],
  "/app": ["user", "manager", "admin"], // all logged-in users
};

// ✅ Utility to find which rule matches a path
function getRequiredRoles(pathname: string): Role[] | null {
  const rule = Object.entries(ROLE_RULES).find(([prefix]) =>
    pathname.startsWith(prefix)
  );
  return rule ? rule[1] : null;
}

////////////////////////////////////////////////////////////////////////////////
// 6) MATCHER
////////////////////////////////////////////////////////////////////////////////
export const config = {
  matcher: [
    "/api/auth/login",
    "/api/auth/signup",
    "/api/auth/refresh",
    "/api/auth/forgot-password",
    "/app/:path*",
    "/admin/:path*",
    "/manager/:path*",
    "/dashboard/:path*",
    "/api/dashboard/:path*",
    "/api/user/:path*",
    "/api/projects/:path*",
  ],
};

////////////////////////////////////////////////////////////////////////////////
// 7) EXPORT HELPERS
////////////////////////////////////////////////////////////////////////////////
export {
  isProtectedRoute,
  checkSessionAndVerification,
  redirectToLogin,
  redirectToVerifyEmail,
};
