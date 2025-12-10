import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

type RouteParams = { id: string };

/* ---------------------------------------------------------
 * Shared Auth Helper
 * ------------------------------------------------------- */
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
  req: NextRequest,
  context: { params: Promise<RouteParams> }
) {
  const { id: obligationId } = await context.params;

  // 1. Auth Check
  const token = req.cookies.get("sb-access-token")?.value;
  if (!token)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // 2. Parse Body
  const body = await req.json();
  const { status } = body;

  // 3. Supabase Client
  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  // 4. Update
  const { data, error } = await supabase
    .from("obligations")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", obligationId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ obligation: data });
}
