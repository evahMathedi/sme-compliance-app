import { NextRequest, NextResponse } from "next/server";
import db from "@/types/db";
import { requireAuth } from "@/utils/auth/requireAuth";
import { ROLES } from "@/utils/auth/rbac";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;

  const { user } = auth;
  if (user.role !== ROLES.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { rows } = await db.query(
    `
    SELECT g.global_version, g.reason, g.updated_at,
           u.email AS updated_by_email, u.name AS updated_by_name
      FROM public.global_token_state g
      LEFT JOIN auth.users u ON g.updated_by = u.id
     WHERE g.id = TRUE
    `
  );

  const row = rows[0];
  return NextResponse.json({
    globalVersion: row?.global_version ?? 1,
    reason: row?.reason ?? "No recorded event",
    updatedAt: row?.updated_at ?? null,
    updatedBy: row?.updated_by_name ?? row?.updated_by_email ?? "Unknown",
  });
}
