// src/app/api/dashboard/summary/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("sb-access-token")?.value;

    if (!accessToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    let authUser;
    try {
      authUser = await verifyAccessToken(accessToken);
    } catch (error) {
      console.error("Token verification failed:", error);
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const supabase = await createSupabaseRouteClient<Database>({
      supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    });

    const { data, error } = await supabase.rpc("get_user_projects", {
      p_user_id: authUser.sub,
    });

    if (error) {
      console.error("GET /api/dashboard/summary RPC error:", error);
      return NextResponse.json(
        { error: error.message || "Failed to load dashboard summary" },
        { status: 500 }
      );
    }

    const projects = (data || []) as ProjectRow[];

    const activeProjects = projects.filter((p) => !p.archived).length;
    const archivedProjects = projects.filter((p) => p.archived).length;

    // TODO: Replace with real queries once tasks/audits/risks exist
    const tasksDueThisWeek = 0;
    const ongoingAudits = 0;
    const highRiskItems = 0;

    return NextResponse.json(
      {
        activeProjects,
        archivedProjects,
        tasksDueThisWeek,
        ongoingAudits,
        highRiskItems,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/dashboard/summary unexpected error:", err);
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
