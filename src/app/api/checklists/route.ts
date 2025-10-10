import { createClient } from "@/utils/supabase/server";
import { NewChecklist } from "@/types/db";
import { NextResponse } from "next/server";
import type { GetChecklistsResponse, PostChecklistResponse } from "@/types/api";
import { NewChecklistSchema } from "@/types/schemas/checklist";

// Helper to get Supabase client with Bearer token
function getSupabaseClient(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    // Allow tests to run without auth
    if (process.env.NODE_ENV === "test") {
      return createClient(); // no token
    }
    throw new Error("Missing or invalid Authorization header");
  }

  const token = authHeader.slice(7);
  return createClient(token);
}

// POST - create checklist
export async function POST(
  req: Request
): Promise<NextResponse<PostChecklistResponse>> {
  try {
    const supabase = getSupabaseClient(req);

    // Ensure user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body: NewChecklist = await req.json();
    console.log("🧾 Request body before validation:", body);

    // ✅ Validate input with Zod
    const result = NewChecklistSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const validData = result.data;

    //Continue only if valid
    const { data, error } = await supabase
      .from("checklists")
      .insert({
        ...validData,
        user_id: user.id,
        items: validData.items,
      }) // associate checklist with user
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET - list checklists
export async function GET(
  req: Request
): Promise<NextResponse<GetChecklistsResponse>> {
  try {
    const supabase = getSupabaseClient(req);

    // Get authenticated user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Fetch checklists for this user only
    const { data: checklists, error } = await supabase
      .from("checklists")
      .select("*")
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: checklists });
  } catch (error) {
    // console.error("Unexpected error in GET /api/checklists:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
