import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "./requireAuth";
import { AuthUser } from "@/lib/auth/auth.types";

/* =========================
   Roles (single source of truth)
   ========================= */
export const ROLES = {
  USER: "user",
  MANAGER: "manager",
  ADMIN: "admin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/* =========================
   Permissions (single source of truth)
   Use DOMAIN:ACTION naming: e.g., "DASHBOARD:CREATE"
   ========================= */
export const PERMISSIONS = {
  DASHBOARD_CREATE: "DASHBOARD:CREATE",
  USER_DELETE: "USER:DELETE",
  REPORTS_VIEW: "REPORTS:VIEW",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/* =========================
   Policy map: Permission -> Allowed Roles
   Change ONE place, entire app updates.
   ========================= */
export const PERMISSION_ROLE_MAP: Record<Permission, Role[]> = {
  [PERMISSIONS.DASHBOARD_CREATE]: [ROLES.ADMIN, ROLES.MANAGER],
  [PERMISSIONS.USER_DELETE]: [ROLES.ADMIN],
  [PERMISSIONS.REPORTS_VIEW]: [ROLES.ADMIN, ROLES.MANAGER, ROLES.USER],
};

/* =========================
   Core check
   ========================= */
export function roleHasPermission(
  role: Role | undefined,
  permission: Permission
): boolean {
  if (!role) return false;
  const allowed = PERMISSION_ROLE_MAP[permission] ?? [];
  return allowed.includes(role);
}

/* =========================
   Middleware-style requirePermission (manual use)
   Returns { user } on success OR a NextResponse (401/403) on failure.
   ========================= */
export async function requirePermission(
  request: NextRequest,
  permission: Permission
): Promise<{ user: AuthUser } | NextResponse> {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth; // 401

  const { user } = auth;
  const role = user.role;
  if (!roleHasPermission(role, permission)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return { user };
}

/* =========================
   Route wrappers (ergonomic)
   ========================= */
export function withPermission(
  permission: Permission,
  handler: (user: AuthUser, request: NextRequest) => Promise<NextResponse>
) {
  return async function (request: NextRequest) {
    const result = await requirePermission(request, permission);
    if (result instanceof NextResponse) return result;
    return handler(result.user, request);
  };
}

export function withPermissions(
  permissions: Permission[],
  handler: (user: AuthUser, request: NextRequest) => Promise<NextResponse>
) {
  return async function (request: NextRequest) {
    const auth = await requireAuth(request);
    if (auth instanceof NextResponse) return auth; // 401

    const { user } = auth;
    const role = user.role;

    const ok = permissions.every((p) => roleHasPermission(role, p));
    if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    return handler(user, request);
  };
}

/* =========================
   Role wrappers (sometimes simpler)
   ========================= */
export function withRole(
  requiredRole: Role,
  handler: (user: AuthUser, request: NextRequest) => Promise<NextResponse>
) {
  return async function (request: NextRequest) {
    const auth = await requireAuth(request);
    if (auth instanceof NextResponse) return auth;

    const { user } = auth;
    const role = user.role;

    if (role !== requiredRole) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return handler(user, request);
  };
}

export function withRoles(
  allowedRoles: Role[],
  handler: (user: AuthUser, request: NextRequest) => Promise<NextResponse>
) {
  return async function (request: NextRequest) {
    const auth = await requireAuth(request);
    if (auth instanceof NextResponse) return auth;

    const { user } = auth;
    const role = user.role;

    if (!role || !allowedRoles.includes(role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return handler(user, request);
  };
}
