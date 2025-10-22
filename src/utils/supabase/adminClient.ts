// src/utils/supabase/adminClient.ts (server only)
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // ✅ Full backend access
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
