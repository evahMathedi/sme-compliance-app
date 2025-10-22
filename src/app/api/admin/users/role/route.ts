import { NextRequest, NextResponse } from "next/server";
import { withRole, ROLES, Role } from "@/utils/auth/rbac";
import { createAdminClient } from "@/utils/supabase/adminClient";

export const POST = withRole(
  ROLES.ADMIN,
  async (adminUser, request: NextRequest) => {
    const { userId, role } = await request.json();

    if (!userId || !role) {
      return NextResponse.json(
        { error: "userId and role are required" },
        { status: 400 }
      );
    }
    if (!Object.values(ROLES).includes(role as Role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Requires service role or admin privileges (ensure your createClient can elevate or call Admin REST)
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      user_metadata: { role },
    });

    if (error) {
      console.error("Role update error:", error);
      return NextResponse.json(
        { error: "Failed to update role" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Role updated", userId, role });
  }
);
