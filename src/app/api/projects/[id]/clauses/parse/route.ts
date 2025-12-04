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
 * POST /api/projects/:id/clauses/parse
 * ------------------------------------------------------- */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await context.params;

  if (!projectId || !/^[0-9a-f-]{36}$/i.test(projectId)) {
    return NextResponse.json(
      { error: "Invalid project ID format" },
      { status: 400 }
    );
  }

  const auth = await authenticate(request);
  if ("error" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  /* -----------------------------------------------------
   * Step 1: Resolve Project + Regulation (Owner-Scoped)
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

  if (!projectRow.regulation_id) {
    return NextResponse.json(
      { error: "Project has no regulation assigned" },
      { status: 400 }
    );
  }

  /* -----------------------------------------------------
   * Step 2: Trigger Deterministic Clause Parsing
   * --------------------------------------------------- */
  const { data: parsedCount, error: parseError } = await supabase.rpc(
    "parse_project_regulation_clauses",
    {
      p_project_id: projectId,
      p_regulation_id: projectRow.regulation_id,
    }
  );

  if (parseError) {
    console.error("Clause parse error:", parseError);
    return NextResponse.json(
      { error: parseError.message || "Failed to parse clauses" },
      { status: 500 }
    );
  }

  /* -----------------------------------------------------
   * Success
   * --------------------------------------------------- */
  return NextResponse.json(
    {
      success: true,
      projectId,
      regulationId: projectRow.regulation_id,
      clauses_created: Number(parsedCount),
    },
    { status: 200 }
  );
}
