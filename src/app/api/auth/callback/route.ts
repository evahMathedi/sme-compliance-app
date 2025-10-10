import { createClient } from "@/utils/supabase/server";
import { NextResponse, NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");

  //If there is a code, exchange it for a session
  if (code) {
    const supabase = createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("OAuth callback error:", error);
      return NextResponse.redirect(`${origin}/login?error=oauth_error`);
    }

    //Success - redirect to dashboard or intended page
    const intendedUrl = searchParams.get("next") || "/dashboard";
    return NextResponse.redirect(`${origin}${intendedUrl}`);
  }

  //No code means something went wrong
  return NextResponse.redirect(`${origin}/login?error=no_code`);
}
