import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

/* ---------------------------------------------------------
 * Auth Helper (Same Pattern You Already Use)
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

/* ---------------------------------------------------------
 * GET /api/projects/:projectId/clauses
 * ------------------------------------------------------- */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await context.params;

  const auth = await authenticate(request);
  if ("error" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  /* -----------------------------------------------------
   * Step 1: Ownership Validation via Project
   * --------------------------------------------------- */
  const { data: projects, error: projectError } = await supabase.rpc(
    "get_project_by_id",
    {
      p_user_id: auth.userId,
      p_id: projectId,
    }
  );

  const projectRow = projects?.[0];

  if (projectError || !projectRow) {
    return NextResponse.json(
      { error: "Project not found or not owned by user" },
      { status: 404 }
    );
  }

  /* -----------------------------------------------------
   * Step 2: Fetch Clauses (Ordered)
   * --------------------------------------------------- */
  const { data: clauses, error: clausesError } = await supabase
    .from("clauses")
    .select(
      `
        id,
        regulation_id,
        project_id,
        clause_key,
        title,
        body,
        order_index,
        created_at
      `
    )
    .eq("project_id", projectId)
    .order("order_index", { ascending: true });

  if (clausesError) {
    console.error("Clauses fetch error:", clausesError);
    return NextResponse.json(
      { error: clausesError.message || "Failed to fetch clauses" },
      { status: 500 }
    );
  }

  /* -----------------------------------------------------
   * Success
   * --------------------------------------------------- */
  return NextResponse.json(
    {
      projectId,
      total: clauses?.length ?? 0,
      clauses: clauses ?? [],
    },
    { status: 200 }
  );
}
