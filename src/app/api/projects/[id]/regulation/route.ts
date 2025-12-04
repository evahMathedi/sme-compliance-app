import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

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
  context: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await context.params;

  if (!projectId) {
    return NextResponse.json({ error: "Missing project ID" }, { status: 400 });
  }

  const auth = await authenticate(request);
  if ("error" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  });

  const { data, error } = await supabase.rpc("get_project_regulation", {
    p_user_id: auth.userId,
    p_project_id: projectId,
  });

  if (error) {
    if (error.message?.includes("access")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(
      { error: error.message || "Failed to fetch regulation" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Regulation not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ regulation: data }, { status: 200 });
}
