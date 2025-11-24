import { Role } from "@/utils/auth/rbac";
import { JwtPayload as DefaultJwtPayload } from "jsonwebtoken";
import type { LoginResponse } from "./authClient";

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  email_verified: boolean;
  // Extend with any additional fields returned from your backend

  // future-proof optional fields:
  role?: Role;
  role_version?: number;
  avatar_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DBUser {
  id: string;
  email: string;
  name: string | null;
  email_verified: boolean;
  role_version?: number;
  role: string | null;
  avatar_url: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isLoggingOut: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isManager: boolean;
  isUser: boolean;
  login: (email: string, password: string) => Promise<LoginResponse>;
  signup: (
    email: string,
    password: string,
    confirmPassword: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
  getAccessToken: () => string | null;
  clearSession: () => void;

  /** ✅ Add this */
  setUser: (user: AuthUser) => void;
}

export interface AppJwtPayload extends DefaultJwtPayload {
  sub: string;
  email: string;
  role: Role;
  email_verified?: boolean;
  role_version?: number;
  global_version?: number;
}

export interface JwtUser {
  sub: string;
  email: string;
  email_verified: boolean;
  role?: Role;
  role_version?: number;
  // extend with role/org if you want to embed minimal claims
}

export interface DecodedJwt {
  sub: string;
  email: string;
  email_verified: boolean;
  role_version?: number;
  role?: Role;
  iat: number;
  exp: number;
}

export interface TokenMeta {
  userAgent?: string | null;
  ip?: string | null;
}

export interface RefreshTokenRow {
  id: string;
  user_id: string;
  token_hash: string;
  issued_at: string; // timestamptz
  expires_at: string; // timestamptz
  revoked_at: string | null;
  user_agent: string | null;
  ip: string | null;
}
