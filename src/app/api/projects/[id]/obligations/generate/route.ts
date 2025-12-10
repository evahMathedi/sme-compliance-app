import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params;

  // 1. Auth Check
  const token = req.cookies.get("sb-access-token")?.value;
  if (!token)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await verifyAccessToken(token);
  if (!user)
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });

  // 2. Supabase Client
  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  // 3. Call the Generator RPC
  const { error } = await supabase.rpc("generate_baseline_obligations", {
    p_project_id: projectId,
    p_user_id: user.sub,
  });

  if (error) {
    console.error("Obligation generation failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
