import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import type { Checklist } from "@/types/db";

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

// GET - fetch single checklist
export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = getSupabaseClient(req);

    // 1️⃣ Auth check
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

    // 2️⃣ Fetch checklist
    const { data: checklist, error } = await supabase
      .from("checklists")
      .select("*")
      .eq("id", id)
      .single<Checklist>();

    if (error?.code === "PGRST116" || !checklist) {
      return NextResponse.json(
        { success: false, error: "Checklist not found" },
        { status: 404 }
      );
    }

    if (error) {
      return NextResponse.json(
        { success: false, error: error || error },
        { status: 500 }
      );
    }

    // 3️⃣ Ownership check
    if (checklist.user_id !== user.id) {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: checklist });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - remove single checklist
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = getSupabaseClient(req);

    // 1️⃣ Auth check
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

    // 2️⃣ Fetch checklist to confirm ownership
    const { data: checklist, error: fetchError } = await supabase
      .from("checklists")
      .select("user_id")
      .eq("id", id)
      .single<Checklist>();

    if (fetchError?.code === "PGRST116" || !checklist) {
      return NextResponse.json(
        { success: false, error: "Checklist not found" },
        { status: 404 }
      );
    }

    if (fetchError) {
      return NextResponse.json(
        { success: false, error: fetchError || fetchError },
        { status: 500 }
      );
    }

    if (checklist.user_id !== user.id) {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    // 3️⃣ Delete checklist
    const {
      data,
      error: deleteError,
      count,
    } = await supabase
      .from("checklists")
      .delete({ count: "exact" })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("*");

    if (deleteError) {
      return NextResponse.json(
        { success: false, error: deleteError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Checklist deleted successfully",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// 🟨 PATCH - Update an existing checklist
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = getSupabaseClient(req);
  const body = await req.json();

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

  // Ensure checklist belongs to this user
  const { data: checklist, error: fetchError } = await supabase
    .from("checklists")
    .select("user_id")
    .eq("id", id)
    .single();


  if (fetchError?.code === "PGRST116" || !checklist) {
    return NextResponse.json(
      { success: false, error: "Checklist not found" },
      { status: 404 }
    );
  }

  if (checklist.user_id !== user.id) {
    return NextResponse.json(
      { success: false, error: "Forbidden" },
      { status: 403 }
    );
  }

  // Apply update
  const { data: updated, error: updateError } = await supabase
    .from("checklists")
    .update({
      ...(body.title && { title: body.title }),
      ...(body.summary && { summary: body.summary }),
      ...(body.items && { items: body.items }),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (updateError) {
    return NextResponse.json(
      { success: false, error: updateError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Checklist updated successfully",
    data: updated,
  });
}
