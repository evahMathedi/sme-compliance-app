// src/app/api/projects/[id]/unarchive/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

type Params = { id: string };

async function authenticate(request: NextRequest) {
  const token = request.cookies.get("sb-access-token")?.value;
  if (!token) return { error: "Not authenticated", status: 401 };

  try {
    const user = await verifyAccessToken(token);
    if (!user?.sub) return { error: "Invalid user", status: 401 };
    return { userId: user.sub };
  } catch {
    return { error: "Invalid token", status: 401 };
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<Params> }
) {
  const { id } = await context.params;

  const auth = await authenticate(request);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  const { data, error } = await supabase.rpc("unarchive_project", {
    p_user_id: auth.userId,
    p_id: id,
  });

  if (error) {
    console.error("PATCH /projects/:id/unarchive RPC error:", error);

    if (
      error.message?.includes("not owned") ||
      error.message?.includes("row-level security")
    ) {
      return NextResponse.json(
        { error: "Not authorized to unarchive this project" },
        { status: 403 }
      );
    }

    if (error.message?.includes("not found")) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: error.message || "Failed to unarchive project" },
      { status: 500 }
    );
  }

  return NextResponse.json({ project: data }, { status: 200 });
}
