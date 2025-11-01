import { supabaseAdmin } from "../supabase/supabaseAdmin";

export async function syncUserMetadata(userId: string) {
  type RoleQuery = {
    role_version: number;
    roles: { name: string };
  };

  const { data } = await supabaseAdmin
    .from("user_roles")
    .select("role_version, roles(name)")
    .eq("user_id", userId)
    .single<RoleQuery>();

  if (!data) return;

  await supabaseAdmin.auth.admin.updateUserById(userId, {
    user_metadata: {
      role: data.roles.name,
      role_version: data.role_version,
    },
  });
}
