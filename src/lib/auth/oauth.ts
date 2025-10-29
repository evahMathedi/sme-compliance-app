// /lib/auth/oauth.ts
export function buildGoogleAuthorizeUrl(redirectAfter: string = "/dashboard") {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  if (!origin) throw new Error("Cannot resolve window.origin");

  const exchangeUrl = `${origin}/auth/supabase/exchange?redirectedFrom=${encodeURIComponent(
    redirectAfter
  )}`;

  // Supabase builds the Google link internally and expects redirect_to param
  const authUrl = new URL(`${supabaseUrl}/auth/v1/authorize`);
  authUrl.searchParams.set("provider", "google");
  authUrl.searchParams.set("redirect_to", exchangeUrl);

  return authUrl.toString();
}
