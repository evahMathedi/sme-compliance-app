import { NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/utils/supabase/routeClient";
import type { Database } from "@/types/database.types";

export async function GET() {
  try {
    // Use ANON KEY — no auth required
    const supabase = await createSupabaseRouteClient<Database>({
      supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    });

    const [projectStatusRes, regulationKeyRes, modalToneRes] =
      await Promise.all([
        supabase.rpc("enum_range", { enum_type: "project_status_enum" }),
        supabase.rpc("enum_range", { enum_type: "regulation_key_enum" }),
        supabase.rpc("enum_range", { enum_type: "modal_tone_enum" }),
      ]);

    if (
      projectStatusRes.error ||
      regulationKeyRes.error ||
      modalToneRes.error
    ) {
      return NextResponse.json(
        {
          error: "Failed to load enums",
          details: {
            statusError: projectStatusRes.error,
            regError: regulationKeyRes.error,
            toneError: modalToneRes.error,
          },
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        project_statuses: projectStatusRes.data,
        regulation_keys: regulationKeyRes.data,
        modal_tone: modalToneRes.data,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/enums error:", err);
    return NextResponse.json(
      { error: "Unexpected server error", details: (err as Error).message },
      { status: 500 }
    );
  }
}
