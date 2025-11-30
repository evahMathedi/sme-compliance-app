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

  // ---- Global token state ----
  const { rows: stateRows } = await db.query(`
    SELECT g.global_version, g.reason, g.updated_at,
           u.email AS updated_by_email
      FROM public.global_token_state g
      LEFT JOIN auth.users u ON g.updated_by = u.id
     WHERE g.id = TRUE
  `);
  const globalState = stateRows[0] ?? {};

  // ---- System metrics ----
  const { rows: stats } = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM public.refresh_tokens WHERE revoked_at IS NULL) AS active_sessions,
      (SELECT COUNT(*) FROM public.audit_logs WHERE action = 'user_logged_in' AND created_at > now() - interval '24 hours') AS recent_logins,
      (SELECT COUNT(*) FROM public.audit_logs WHERE action = 'login_rate_limited' AND created_at > now() - interval '24 hours') AS rate_limited,
      (SELECT COUNT(*) FROM public.audit_logs WHERE action = 'role_changed' AND created_at > now() - interval '24 hours') AS role_changes
  `);
  const s = stats[0] ?? {};

  // ---- Recent security events ----
  const { rows: events } = await db.query(`
    SELECT action, details, created_at
    FROM public.audit_logs
    WHERE action IN ('global_revoke', 'role_changed', 'session_refreshed')
    ORDER BY created_at DESC
    LIMIT 5
  `);

  // ---- Combined response ----
  return NextResponse.json({
    globalVersion: globalState.global_version ?? 1,
    reason: globalState.reason ?? "OK",
    updatedAt: globalState.updated_at ?? null,
    updatedBy: globalState.updated_by_email ?? "unknown",
    activeSessions: Number(s.active_sessions ?? 0),
    recentLogins: Number(s.recent_logins ?? 0),
    rateLimited: Number(s.rate_limited ?? 0),
    roleChanges: Number(s.role_changes ?? 0),
    recentEvents: events ?? [], // ✅ include the events here
  });
}
