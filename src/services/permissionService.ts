import db from "@/types/db";
import { redis } from "@/utils/redis";
import { Role } from "@/utils/auth/rbac";

export async function getPermissionsForRole(role: string): Promise<string[]> {
  const cacheKey = `permissions:${role}`;
  const cached = await redis.get<string[]>(cacheKey);
  if (cached) return cached;

  const { rows } = await db.query<{ key: string }>(
    `
    SELECT p.key
    FROM public.permissions p
    JOIN public.role_permissions rp ON rp.permission_id = p.id
    JOIN public.roles r ON rp.role_id = r.id
    WHERE r.name = $1
    `,
    [role]
  );

  const perms = rows.map((r) => r.key);
  await redis.set(cacheKey, perms, { ex: 300 }); // cache 5 min
  return perms;
}

export async function roleHasPermission(
  role: Role | string | undefined,
  permission: string
): Promise<boolean> {
  // ✅ Defensive: no role means no permissions
  if (!role) return false;

  const perms = await getPermissionsForRole(role);
  return perms.includes(permission);
}
