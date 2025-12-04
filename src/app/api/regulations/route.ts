import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("sb-access-token")?.value;
  if (!token)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const user = await verifyAccessToken(token);
  if (!user?.sub)
    return NextResponse.json({ error: "Invalid user" }, { status: 401 });

  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  const { data, error } = await supabase
    .from("regulations")
    .select("*")
    .order("name");

  if (error) {
    console.error("GET /regulations error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to load regulations" },
      { status: 500 }
    );
  }

  return NextResponse.json({ regulations: data ?? [] }, { status: 200 });
}
