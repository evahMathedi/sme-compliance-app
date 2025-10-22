import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const supabase = createClient();
    // The link in the email should land on your client page:
    const redirectTo = new URL("/auth/reset-password", request.url).toString();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo, // Supabase will append ?code=...
    });

    if (error) {
      // Do NOT leak whether an email exists; log for ops, but respond generically
      console.error("resetPasswordForEmail error:", error);
      return NextResponse.json(
        { error: "Failed to initiate password reset" },
        { status: 500 }
      );
    }

    // Generic success
    return NextResponse.json(
      { message: "If that email exists, a reset link has been sent." },
      { status: 200 }
    );
  } catch (err) {
    console.error("Unexpected error in forgot-password:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
