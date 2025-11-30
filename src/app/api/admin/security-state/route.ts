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

  const [{ rows: globalRows }, { rows: auditRows }] = await Promise.all([
    db.query(
      `
      SELECT g.global_version, g.reason, g.updated_at, g.updated_by, u.email AS updated_by_email
      FROM public.global_token_state g
      LEFT JOIN public.users u ON g.updated_by = u.id
      WHERE g.id = TRUE;
      `
    ),
    db.query(
      `
      SELECT action, details, created_at, ip_address, user_agent
      FROM public.audit_logs
      WHERE action IN ('global_revoke', 'session_refreshed', 'user_logged_in', 'role_changed')
      ORDER BY created_at DESC
      LIMIT 10;
      `
    ),
  ]);

  const global = globalRows[0];
  const audits = auditRows ?? [];

  return NextResponse.json({ global, audits });
}
