// utils/supabase/routeClient.ts
import { createClient } from "@supabase/supabase-js";

export function createRouteClient(accessToken?: string) {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // ✅ Server-side, trusted
    {
      global: {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      },
    }
  );
  return supabase;
}
