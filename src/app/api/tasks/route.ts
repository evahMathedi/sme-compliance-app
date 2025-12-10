import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

export async function POST(req: NextRequest) {
  const auth = await authenticate(req); // Use your existing auth helper
  if ("error" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await req.json();
  const { obligation_id, title, description, due_date } = body;

  if (!obligation_id || !title) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  const { data, error } = await supabase.rpc("create_task", {
    p_obligation_id: obligation_id,
    p_title: title,
    p_description: description || null,
    p_due_date: due_date || null,
    p_assignee_id: auth.userId, // Default assignee
    p_user_id: auth.userId, // ✅ NEW: Explicitly pass the creator ID
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ task: data }, { status: 201 });
}

// Helper (copy from your other routes if not exported shared)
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
