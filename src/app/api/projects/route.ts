// src/app/api/projects/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";
import { verifyAccessToken } from "@/services/tokenService";

/* ---------------------------------------------------------
 * GET /api/projects
 * ------------------------------------------------------- */
export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("sb-access-token")?.value;
    if (!accessToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Verify your custom JWT
    let authUser;
    try {
      authUser = await verifyAccessToken(accessToken);
    } catch (error) {
      console.error("verifyAccessToken failed:", error);
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    if (!authUser?.sub) {
      return NextResponse.json({ error: "Invalid user" }, { status: 401 });
    }

    // Service-role Supabase client
    const supabase = await createSupabaseRouteClient<Database>({
      supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    });

    const { data, error } = await supabase.rpc("get_user_projects", {
      p_user_id: authUser.sub,
    });

    if (error) {
      console.error("GET /projects RPC error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ projects: data ?? [] }, { status: 200 });
  } catch (err) {
    console.error("GET /projects unexpected error:", err);
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}

/* ---------------------------------------------------------
 * POST /api/projects
 * ------------------------------------------------------- */
export async function POST(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("sb-access-token")?.value;
    if (!accessToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Verify your custom JWT
    let authUser;
    try {
      authUser = await verifyAccessToken(accessToken);
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    if (!authUser?.sub) {
      return NextResponse.json({ error: "Invalid user" }, { status: 401 });
    }

    const { name, regulation_key, status, description } = await request.json();

    // Basic required field validation
    if (!name || !regulation_key) {
      return NextResponse.json(
        { error: "Missing required fields: name, regulation_key" },
        { status: 400 }
      );
    }

    // Normalize values
    const safeName = name.trim();

    const safeDescription =
      typeof description === "string" && description.trim().length > 0
        ? description.trim()
        : undefined;

    // Safe enums
    const safeStatus = (
      status && status.length > 0 ? status : "not_started"
    ) as Database["public"]["Enums"]["project_status_enum"];

    const safeRegulation =
      regulation_key as Database["public"]["Enums"]["regulation_key_enum"];

    // Service-role client
    const supabase = await createSupabaseRouteClient<Database>({
      supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    });

    const { data, error } = await supabase.rpc("create_project", {
      p_user_id: authUser.sub, // required uuid
      p_name: safeName, // required text
      p_regulation: safeRegulation, // required enum

      // Optional enums: MUST NOT send null.
      // Omit the param entirely when not set.
      ...(safeStatus ? { p_status: safeStatus } : {}),

      // Optional text: NULL is fine.
      p_description: safeDescription,
    });

    if (error) {
      console.error("POST /projects RPC error:", error);
      return NextResponse.json(
        { error: error.message || "Failed to create project" },
        { status: 500 }
      );
    }

    return NextResponse.json({ project: data }, { status: 201 });
  } catch (err) {
    console.error("POST /projects unexpected error:", err);
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
