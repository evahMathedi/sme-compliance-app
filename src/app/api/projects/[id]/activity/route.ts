import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

type RouteParams = { id: string };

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

export async function GET(
  request: NextRequest,
  context: { params: Promise<RouteParams> }
) {
  const { id } = await context.params;

  const auth = await authenticate(request);
  if ("error" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  const { data, error } = await supabase.rpc("get_project_activity", {
    p_user_id: auth.userId,
    p_project_id: id,
  });

  if (error) {
    console.error("GET /projects/:id/activity RPC error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch activity" },
      { status: 500 }
    );
  }

  return NextResponse.json({ activity: data ?? [] }, { status: 200 });
}
