import { NextResponse } from "next/server";
import { ChecklistItem } from "@/types/db";
import { createClient } from "@/utils/supabase/server";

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

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = getSupabaseClient(req);

    // 2️⃣ Get logged-in user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 3️⃣ Parse request
    const { itemIndex, done } = await req.json();
    if (typeof itemIndex !== "number" || typeof done !== "boolean") {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    // 4️⃣ Fetch checklist
    const { data: checklist, error: fetchError } = await supabase
      .from("checklists")
      .select("id, user_id, items")
      .eq("id", id)
      .single<{ id: string; user_id: string; items: ChecklistItem[] }>();

    if (fetchError?.code === "PGRST116" || !checklist) {
      return NextResponse.json(
        { success: false, error: "Checklist not found" },
        { status: 404 }
      );
    }

    if (fetchError) {
      return NextResponse.json(
        { success: false, error: fetchError || "Unexpected error" },
        { status: 500 }
      );
    }

    // 5️⃣ Ownership check
    if (checklist.user_id !== user.id) {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    // 6️⃣ Validate item index
    const items = [...checklist.items];
    if (itemIndex < 0 || itemIndex >= items.length) {
      return NextResponse.json(
        { success: false, error: "Invalid item index" },
        { status: 400 }
      );
    }

    // 7️⃣ Update item
    items[itemIndex].done = done;

    // 8️⃣ Save updated checklist
    const { data, error: updateError } = await supabase
      .from("checklists")
      .update({ items })
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json(
        { success: false, error: updateError.message || "Failed to update" },
        { status: 500 }
      );
    }

    // 9️⃣ Success response
    return NextResponse.json({
      success: true,
      message: "Checklist item updated successfully",
      data,
    });
  } catch (err: any) {
    console.error("Error in toggle checklist:", err.message);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
