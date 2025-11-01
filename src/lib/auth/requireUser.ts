import type { NextRequest } from "next/server";
import { verifyAccessToken } from "@/services/tokenService"; // now returns DecodedJwt
import type { AuthUser } from "@/lib/auth/auth.types";

export class AuthError extends Error {
  status = 401;
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "AuthError";
  }
}

function getAccessTokenFromRequest(request: NextRequest): string | null {
  // 1) Authorization: Bearer <token>
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice("Bearer ".length).trim();
  }

  // 2) ?accessToken=...
  const urlToken = request.nextUrl.searchParams.get("accessToken");
  if (urlToken) {
    return urlToken;
  }

  return null;
}

export async function requireUser(request: NextRequest): Promise<AuthUser> {
  const token = getAccessTokenFromRequest(request);
  if (!token) {
    throw new AuthError("Missing access token");
  }

  let payload;
  try {
    payload = await verifyAccessToken(token); // ✅ DecodedJwt
  } catch {
    throw new AuthError("Invalid or expired access token");
  }

  const user: AuthUser = {
    id: payload.sub,
    email: payload.email,
    name: null, // JWT does not store name
    email_verified: payload.email_verified ?? false,
    role: payload.role,
  };

  if (!user.email_verified) {
    throw new AuthError("Email not verified");
  }

  return user;
}
