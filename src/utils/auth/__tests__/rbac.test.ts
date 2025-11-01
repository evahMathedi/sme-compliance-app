import { vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import {
  withPermission,
  PERMISSIONS,
  withRole,
  ROLES,
  type Role,
} from "@/utils/auth/rbac";
import type { AuthUser } from "@/lib/auth/auth.types";
import { createSupabaseMock } from "@/test-utils/mockSupabase";

const roleHasPermissionMock = vi.hoisted(() =>
  vi.fn(async (role: Role | string | undefined, permission: string) => {
    return Boolean(role) && Boolean(permission);
  })
);

vi.mock("@/services/permissionService", () => ({
  roleHasPermission: roleHasPermissionMock,
}));

// Dummy handler
const okHandler = async () => new NextResponse("OK", { status: 200 });

const supabaseMock = createSupabaseMock();

vi.mock("@/utils/supabase/server", () => ({
  createClient: vi.fn(() => supabaseMock),
}));

beforeEach(() => {
  supabaseMock.auth.__reset();
  vi.clearAllMocks();
  roleHasPermissionMock.mockResolvedValue(false);
});

function seedAuthenticatedUser(role: Role) {
  const supabaseUser = {
    id: "u1",
    email: "test@example.com",
    user_metadata: {
      name: null,
      role,
      avatar_url: null,
    },
    email_confirmed_at: "2024-01-01T00:00:00.000Z",
  } as unknown as AuthUser;

  supabaseMock.seedAuth({
    success: {
      user: supabaseUser,
    },
  });
}

function makeReq(
  url = "http://localhost/api/test",
  { withToken = true }: { withToken?: boolean } = {}
) {
  const request = new NextRequest(url, {
    method: "GET",
  } satisfies RequestInit);

  if (withToken) {
    request.cookies.set("sb-access-token", "test-token");
  }

  return request;
}

describe("RBAC wrappers", () => {
  it("403 when role lacks permission", async () => {
    // authenticated user with role USER
    seedAuthenticatedUser(ROLES.USER);

    const route = withPermission(PERMISSIONS.USER_DELETE, okHandler);
    const res = await route(makeReq());
    expect(res.status).toBe(403);
  });

  it("200 when role has permission", async () => {
    // authenticated admin
    seedAuthenticatedUser(ROLES.ADMIN);
    roleHasPermissionMock.mockResolvedValue(true);

    const route = withPermission(PERMISSIONS.USER_DELETE, okHandler);
    const res = await route(makeReq());
    expect(res.status).toBe(200);
  });

  it("401 when not authenticated", async () => {
    // unauthenticated
    supabaseMock.seedAuth({ unauthenticated: true });

    const route = withRole(ROLES.ADMIN, okHandler);
    const res = await route(makeReq());
    expect(res.status).toBe(401);
  });
});
