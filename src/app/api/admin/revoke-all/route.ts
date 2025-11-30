import { NextRequest, NextResponse } from "next/server";
import db from "@/types/db";
import { requireAuth } from "@/utils/auth/requireAuth";
import { logAudit } from "@/services/auditService";
import { redis } from "@/utils/redis";
import { ROLES } from "@/utils/auth/rbac";

export async function POST(request: NextRequest) {
  // ✅ 1. Require authentication
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;

  const { user } = auth;

  // ✅ 2. Allow only admins
  if (user.role !== ROLES.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // ✅ 3. Parse reason from request body
  const { reason } = await request.json();

  // ✅ 4. Increment global version atomically
  const { rows } = await db.query<{ global_version: number }>(
    `
    UPDATE public.global_token_state
    SET global_version = global_version + 1,
        reason = $1,
        updated_by = $2,
        updated_at = NOW()
    RETURNING global_version;
    `,
    [reason ?? "Manual revoke", user.id]
  );

  const newVersion = rows[0]?.global_version ?? 1;

  // ✅ 5. Update Redis cache for immediate consistency
  await redis.set("global_token_version", newVersion);

  // ✅ 6. Log audit trail
  await logAudit(
    user.id,
    "global_revoke",
    {
      reason,
      new_global_version: newVersion,
    },
    request
  );

  return NextResponse.json({
    message: "All sessions invalidated",
    newVersion,
  });
}
