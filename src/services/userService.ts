// userService.ts

// 1) Import the canonical shape we want to return
import type { AuthUser } from "@/lib/auth/auth.types";
import type { DBUser } from "@/lib/auth/auth.types";
import db from "@/types/db";
import { Role } from "@/utils/auth/rbac";
// assume you have a DB query helper
const validRoles: Role[] = ["user", "manager", "admin"];

// 2) Supabase user shape
interface SupabaseAuthUser {
  id: string;
  email: string | null;
  email_confirmed_at: string | null;
  user_metadata: Record<string, unknown> | null;
}

// IMPORTANT: make sure your `public.users` table includes ALL these columns:
// id, email, name, email_verified, role, avatar_url, created_at, updated_at

export async function ensureUserFromSupabaseAuth(
  authUser: SupabaseAuthUser
): Promise<AuthUser> {
  const email = authUser.email ?? "";
  if (!email) throw new Error("Supabase auth user has no email");

  // 1) Try exact ID match (preferred)
  let res = await db.query<DBUser>(`SELECT * FROM public.users WHERE id = $1`, [
    authUser.id,
  ]);
  if (res.rows[0]) {
    return mapDbUserToAuthUser(res.rows[0]);
  }

  // 2) Try by email (legacy accounts)
  res = await db.query(`SELECT * FROM public.users WHERE email = $1`, [email]);
  if (res.rows[0]) {
    // (Optional) You could backfill the ID if you want 1:1 with Supabase
    // but returning as-is is fine
    return mapDbUserToAuthUser(res.rows[0]);
  }

  // 3) Create new row (FIRST login or signup via Supabase)
  const nameCandidate =
    (authUser.user_metadata?.["name"] as string | undefined) ?? null;

  const emailVerified = Boolean(authUser.email_confirmed_at);

  const insert = await db.query<DBUser>(
    `INSERT INTO public.users (id, email, name, email_verified)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [authUser.id, email, nameCandidate, emailVerified]
  );

  return mapDbUserToAuthUser(insert.rows[0]);
}

// 4) Normalize the row from DB into the canonical AuthUser shape
function mapDbUserToAuthUser(row: DBUser): AuthUser {
  // ✅ Normalize role
  const role: Role =
    row.role && validRoles.includes(row.role as Role)
      ? (row.role as Role)
      : "user";

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    email_verified: row.email_verified,
    role,
    avatar_url: row.avatar_url ?? null,
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : (row.created_at ?? undefined),
    updated_at:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : (row.updated_at ?? undefined),
  };
}
