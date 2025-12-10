import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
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

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // ✅ MUST await params
  const { id: projectId } = await params;

  const auth = await authenticate(req);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  console.log("p_user_id", auth.userId);
  console.log("p_project_id", projectId);

  const supabase = await createSupabaseRouteClient({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  const { data, error } = await supabase.rpc("generate_project_clauses", {
    p_user_id: auth.userId,
    p_project_id: projectId,
  });

  if (error) {
    console.error("generate_project_clauses error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ clauses: data }, { status: 200 });
}
