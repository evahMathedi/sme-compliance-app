import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

/* ---------------------------------------------------------
 * Shared Types
 * ------------------------------------------------------- */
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

/* ---------------------------------------------------------
 * GET /api/projects/:id
 * ------------------------------------------------------- */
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

  const { data, error } = await supabase.rpc("get_project_by_id", {
    p_user_id: auth.userId,
    p_id: id,
  });

  if (error) {
    console.error("GET /projects/:id RPC error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch project" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ project: data }, { status: 200 });
}

/* ---------------------------------------------------------
 * PATCH /api/projects/:id
 * ------------------------------------------------------- */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<RouteParams> }
) {
  const { id } = await context.params;

  const auth = await authenticate(request);
  if ("error" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();

  /*
   * Normalize values
   * All optional RPC params must be:
   * - string | undefined
   * - enum | undefined
   * NEVER null (Supabase type system forbids null for optional)
   */
  const safeName =
    typeof body.name === "string" && body.name.trim().length > 0
      ? body.name.trim()
      : undefined;

  const safeDescription =
    typeof body.description === "string" && body.description.trim().length > 0
      ? body.description.trim()
      : undefined;

  const safeStatus =
    typeof body.status === "string" && body.status.length > 0
      ? (body.status as Database["public"]["Enums"]["project_status_enum"])
      : undefined;

  const safeRegulationId =
    typeof body.regulation_id === "string" && body.regulation_id.length > 0
      ? body.regulation_id
      : undefined;

  const supabase = await createSupabaseRouteClient<Database>({
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  type UpdateProjectArgs = Database["public"]["Functions"]["update_project"]["Args"];
  type PartialUpdateProjectArgs = Pick<UpdateProjectArgs, "p_user_id" | "p_id"> &
    Partial<Omit<UpdateProjectArgs, "p_user_id" | "p_id">>;

  const rpcPayload: PartialUpdateProjectArgs = {
    p_user_id: auth.userId,
    p_id: id,
    p_name: safeName,
    p_description: safeDescription,
    p_regulation_id: safeRegulationId,
  };

  if (safeStatus !== undefined) {
    rpcPayload.p_status = safeStatus;
  }

  const { data, error } = await supabase.rpc(
    "update_project",
    rpcPayload as Database["public"]["Functions"]["update_project"]["Args"]
  );

  if (error) {
    console.error("PATCH /projects/:id RPC error:", error);

    if (
      error.message?.includes("not owned by user") ||
      error.message?.includes("row-level security")
    ) {
      return NextResponse.json(
        { error: "Not authorized to update this project" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Failed to update project" },
      { status: 500 }
    );
  }

  return NextResponse.json({ project: data }, { status: 200 });
}

/* ---------------------------------------------------------
 * DELETE /api/projects/:id (archive)
 * ------------------------------------------------------- */
export async function DELETE(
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

  const { data, error } = await supabase.rpc("archive_project", {
    p_user_id: auth.userId,
    p_id: id,
  });

  if (error) {
    console.error("DELETE /projects/:id RPC error:", error);

    if (
      error.message?.includes("not owned by user") ||
      error.message?.includes("row-level security")
    ) {
      return NextResponse.json(
        { error: "Not authorized to archive this project" },
        { status: 403 }
      );
    }

    if (error.message?.includes("not found")) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: error.message || "Failed to archive project" },
      { status: 500 }
    );
  }

  return NextResponse.json({ project: data }, { status: 200 });
}
