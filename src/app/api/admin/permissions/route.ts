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

  const { rows } = await db.query(`
    SELECT p.key AS permission, r.name AS role
    FROM public.role_permissions rp
    JOIN public.permissions p ON rp.permission_id = p.id
    JOIN public.roles r ON rp.role_id = r.id
    ORDER BY p.key, r.name;
  `);

  return NextResponse.json(rows);
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  if (user.role !== ROLES.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { role, permission, grant } = await request.json();

  if (!role || !permission) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  if (grant) {
    await db.query(
      `
      INSERT INTO public.role_permissions (role_id, permission_id)
      SELECT r.id, p.id
      FROM public.roles r, public.permissions p
      WHERE r.name = $1 AND p.key = $2
      ON CONFLICT DO NOTHING;
      `,
      [role, permission]
    );
  } else {
    await db.query(
      `
      DELETE FROM public.role_permissions
      WHERE role_id = (SELECT id FROM public.roles WHERE name = $1)
        AND permission_id = (SELECT id FROM public.permissions WHERE key = $2);
      `,
      [role, permission]
    );
  }

  await db.query(
    `INSERT INTO public.permission_audit (admin_id, action, details)
     VALUES ($1, 'permission_update', json_build_object('role',$2,'permission',$3,'grant',$4));`,
    [user.id, role, permission, grant]
  );

  return NextResponse.json({ success: true });
}
