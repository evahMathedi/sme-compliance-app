import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";


export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> } // ✅ Promise
) {
  const { id: projectId } = await context.params;

  const token = req.cookies.get("sb-access-token")?.value;
  if (!token)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  // Fetch Obligations with their parent Clause and child Tasks
  const { data, error } = await supabase
    .from("obligations")
    .select(
      `
      *,
      clause:clauses (
        clause_key,
        order_index
      ),
      owner:profiles (*),
      tasks (
      *,
      evidence (*),
      assignee:profiles!tasks_assignee_id_fkey (*)
      ),
      evidence (*)
    `
    )
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ obligations: data });
}
