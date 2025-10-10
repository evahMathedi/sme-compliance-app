import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const supabase = createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.message === "Email not confirmed") {
        return NextResponse.json(
          { error: "Email not confirmed" },
          { status: 403 }
        );
      }

      if (error.message === "Invalid login credentials") {
        return NextResponse.json(
          { error: "Invalid login credentials" },
          { status: 401 }
        );
      }

      console.error("Supabase auth error:", error);
      return NextResponse.json(
        { error: "Authentication service unavailable" },
        { status: 500 }
      );
    }

    if (!data?.user || !data?.session.access_token) {
      return NextResponse.json({ error: "Login failed" }, { status: 500 });
    }

    return NextResponse.json({
      message: "Login successful",
      user: data.user,
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token, // optional but useful for Postman testing
    });
  } catch (err) {
    console.error("Unexpected error during login:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
