// /lib/auth/oauth.ts
export function buildGoogleAuthorizeUrl(redirectAfter: string = "/dashboard") {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  if (!origin) throw new Error("Cannot resolve window.origin");

  // Supabase will append ?code=... to whatever redirect_to you provide.
  // We embed redirectedFrom in redirect_to so your /auth/supabase/exchange can read it.
  const exchangeUrl = new URL(`${origin}/auth/supabase/exchange`);
  exchangeUrl.searchParams.set("redirectedFrom", redirectAfter);

  const authUrl = new URL(`${supabaseUrl}/auth/v1/authorize`);
  authUrl.searchParams.set("provider", "google");
  authUrl.searchParams.set("redirect_to", exchangeUrl.toString());

  // Optional: authUrl.searchParams.set("scopes", "email profile openid");
  return authUrl.toString();
}
