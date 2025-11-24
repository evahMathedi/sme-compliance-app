// /middleware.ts
import { NextRequest, NextResponse } from "next/server";
import {
  loginLimiter,
  signupLimiter,
  forgotPasswordLimiter,
} from "@/utils/rateLimit";
import { Role, ROLES } from "./utils/auth/rbac";

type GlobalWithBuffer = typeof globalThis & {
  Buffer?: {
    from(
      data: string,
      encoding: string
    ): { toString(encoding: string): string };
  };
  atob?: (data: string) => string;
};

type TokenPayload = {
  sub?: unknown;
  email?: unknown;
  role?: unknown;
  exp?: unknown;
  email_verified?: unknown;
  [key: string]: unknown;
};

function toStringWithFallback(value: unknown, fallback = ""): string {
  if (value === undefined || value === null) return fallback;
  const s = String(value);
  return s || fallback;
}

function resolveEmailVerified(payload: TokenPayload | null): boolean {
  if (payload && typeof payload.email_verified === "boolean")
    return payload.email_verified;
  return true;
}

////////////////////////////////////////////////////////////////////////////////
// 1) PROTECTED ROUTES CONFIG
////////////////////////////////////////////////////////////////////////////////
const PROTECTED_PATHS = [
  "/dashboard",
  "/api/dashboard",
  "/api/user",
  "/api/projects",
  "/app",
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
  const real = req.headers.get("x-real-ip");
  if (real) return real;
  if (process.env.NODE_ENV === "development") return "127.0.0.1";
  return "unknown";
}

function tooMany(reset: number, remaining: number) {
  return NextResponse.json(
    { error: "Too many requests. Please try again later.", remaining, reset },
    { status: 429 }
  );
}

function decodeBase64UrlToString(b64url: string): string {
  let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";

  try {
    const g = globalThis as GlobalWithBuffer;
    if (g.atob) return g.atob(b64);
  } catch {}

  const g = globalThis as GlobalWithBuffer;
  if (g.Buffer) return g.Buffer.from(b64, "base64").toString("utf-8");

  return "";
}

function redirectToLogin(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/"))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL("/login", request.url);
  url.searchParams.set(
    "redirect",
    request.nextUrl.pathname + (request.nextUrl.search || "")
  );
  return NextResponse.redirect(url);
}

function redirectToVerifyEmail(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/"))
    return NextResponse.json({ error: "Email not verified" }, { status: 403 });

  return NextResponse.redirect(new URL("/verify-email", request.url));
}

////////////////////////////////////////////////////////////////////////////////
// 3) AUTH CHECK (cookies only)
// NOTE: Removed "unverified" because verification is handled via JWT decode
////////////////////////////////////////////////////////////////////////////////
async function checkSessionAndVerification(
  req: NextRequest
): Promise<"ok" | "unauthenticated"> {
  const accessToken = req.cookies.get("sb-access-token")?.value;
  const refreshToken = req.cookies.get("refresh_token")?.value;
  const refreshUserId = req.cookies.get("rt_uid")?.value;

  // If refresh cookies exist, ALWAYS consider authenticated.
  // Even if access token is missing.
  if (refreshToken && refreshUserId) {
    return "ok";
  }

  // If BOTH access & refresh missing, user is logged out.
  if (!accessToken && !refreshToken && !refreshUserId) {
    return "unauthenticated";
  }

  // Otherwise, fall back to ok
  return "ok";
}

////////////////////////////////////////////////////////////////////////////////
// 4) MIDDLEWARE
////////////////////////////////////////////////////////////////////////////////
export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/api/auth/bootstrap")
    return NextResponse.next();

  const path = request.nextUrl.pathname;

  // Root route → redirect to dashboard or login
  if (path === "/") {
    const token = request.cookies.get("sb-access-token")?.value;
    return NextResponse.redirect(
      new URL(token ? "/dashboard" : "/login", request.url)
    );
  }

  // Redirect /dashboard/admin → include default tab
  if (path === "/dashboard/admin") {
    const url = request.nextUrl.clone();
    if (!url.searchParams.get("tab")) {
      url.searchParams.set("tab", "security");
      return NextResponse.redirect(url);
    }
  }

  // --- Rate limiting (unchanged, from your code) ---
  if (path === "/api/auth/login") {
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

  if (path === "/api/auth/signup") {
    const ip = getIp(request);
    const ipRes = await signupLimiter.limit(ip);
    if (!ipRes.success) return tooMany(ipRes.reset, ipRes.remaining);
  }

  if (path === "/api/auth/forgot-password") {
    const ip = getIp(request);
    const r = await forgotPasswordLimiter.limit(ip);
    if (!r.success) return tooMany(r.reset, r.remaining);
  }

  // PROTECTED ROUTES
  if (isProtectedRoute(path)) {
    const status = await checkSessionAndVerification(request);
    if (status === "unauthenticated") return redirectToLogin(request);

    const accessToken = request.cookies.get("sb-access-token")?.value;

    // Minimal user hydration (unchanged)
    let minimalUser: {
      id: string;
      email: string;
      role: string;
      email_verified: boolean;
    } | null = null;
    let exp: number | null = null;

    if (accessToken) {
      try {
        const parts = accessToken.split(".");
        if (parts.length === 3) {
          const json = decodeBase64UrlToString(parts[1]);
          const payload = JSON.parse(json || "{}");

          minimalUser = {
            id: toStringWithFallback(payload.sub),
            email: toStringWithFallback(payload.email),
            role: toStringWithFallback(payload.role, "user"),
            email_verified: resolveEmailVerified(payload),
          };

          exp = typeof payload.exp === "number" ? payload.exp : null;

          // enforce email verification
          if (!minimalUser.email_verified) {
            return redirectToVerifyEmail(request);
          }
        }
      } catch {}
    }

    // Role restrictions (unchanged)
    const requiredRoles = getRequiredRoles(path);
    if (requiredRoles && minimalUser) {
      const userRole = minimalUser.role;
      if (!requiredRoles.includes(ROLES.USER)) {
        return NextResponse.redirect(
          new URL("/components/not-authorized", request.url)
        );
      }
    }

    // Forward Authorization header to API routes
    const requestHeaders = new Headers(request.headers);
    if (accessToken) {
      requestHeaders.set("Authorization", `Bearer ${accessToken}`);
    }

    const res = NextResponse.next({
      request: { headers: requestHeaders },
    });

    if (minimalUser) res.headers.set("x-user", JSON.stringify(minimalUser));
    if (exp) res.headers.set("x-exp", String(exp));

    return res;
  }

  return NextResponse.next();
}

////////////////////////////////////////////////////////////////////////////////
// 5) ROUTE ROLES
////////////////////////////////////////////////////////////////////////////////
const ROLE_RULES: Record<string, Role[]> = {
  "/dashboard/admin": ["admin"],
  "/manager": ["manager", "admin"],
  "/app": ["user", "manager", "admin"],
};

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
    "/",
    "/api/auth/login",
    "/api/auth/signup",
    "/api/auth/refresh",
    "/api/auth/forgot-password",
    "/api/enums",
    "/app/:path*",
    "/manager/:path*",
    "/dashboard/:path*",
    "/api/dashboard/:path*",
    "/api/user/:path*",
    "/api/projects/:path*",
  ],
  runtime: "nodejs",
};
