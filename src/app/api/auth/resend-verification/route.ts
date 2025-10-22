// src/app/api/auth/resend-verification/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const supabase = createClient();
    const callbackUrl = new URL("/api/auth/callback", request.url).toString();

    // Supabase v2 resend endpoint
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: callbackUrl,
      },
    });

    if (error) {
      console.error("Resend verification error:", error);
      return NextResponse.json(
        { error: "Failed to resend verification" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Verification email resent" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Unexpected error during resend:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
