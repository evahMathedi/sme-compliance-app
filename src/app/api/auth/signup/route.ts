import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { isValidPassword } from "@/lib/auth/password";
import { isValidEmail } from "@/lib/auth/email";

export async function POST(request: NextRequest) {
  try {
    const { email, password, confirmPassword } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    if (password != confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match" },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Email address invalid" },
        { status: 400 }
      );
    }

    if (!isValidPassword(password)) {
      return NextResponse.json(
        { error: "Password does not meet policy" },
        { status: 400 }
      );
    }

    //connecting to database
    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    // If there's an error but not a known type
    if (error) {
      // Type assertion for the message property
      const errorMessage = (error as any)?.message || String(error);

      if (errorMessage === "User already registered") {
        return NextResponse.json(
          { error: "User already registered" },
          { status: 409 }
        );
      }

      // Other signup errors
      console.error("Supabase signup error:", error);
      return NextResponse.json({ error: errorMessage }, { status: 500 });
    }

    const user = data?.user;

    if (!user) {
      return NextResponse.json({ error: "Signup failed" }, { status: 500 });
    }

    return NextResponse.json({
      message: "Signup successful. Check your email to confirm account.",
      user: data.user,
      access_token: data.session?.access_token || null, // optional, might be null if confirmation required
    });
  } catch (err) {
    console.error("Unexpected error during sign up:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
