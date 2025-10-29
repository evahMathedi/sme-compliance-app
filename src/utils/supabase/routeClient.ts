import { createServerClient, type CookieOptionsWithName } from "@supabase/ssr";
import type { SupabaseClientOptions } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import type { Supabase } from "@/types/supabase";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

type RouteClientOptions<SchemaName extends string> = {
  cookieOptions?: CookieOptionsWithName;
  cookieEncoding?: "raw" | "base64url";
  supabaseOptions?: SupabaseClientOptions<SchemaName>;
};

export async function createSupabaseRouteClient<
  DB = Supabase.Database,
  SchemaName extends string &
    keyof Omit<DB, "__InternalSupabase"> = "public" extends keyof Omit<
    DB,
    "__InternalSupabase"
  >
    ? "public"
    : string & keyof Omit<DB, "__InternalSupabase">,
>(options: RouteClientOptions<SchemaName> = {}) {
  const cookieStore = await cookies();

  return createServerClient<DB, SchemaName>(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      ...(options.supabaseOptions ?? {}),
      cookieOptions: options.cookieOptions,
      cookieEncoding: options.cookieEncoding,
      cookies: {
        getAll: async () =>
          cookieStore.getAll().map(({ name, value }) => ({ name, value })),
        setAll: async (cookiesToSet) => {
          for (const { name, value, options: cookieOptions } of cookiesToSet) {
            cookieStore.set({
              name,
              value,
              ...(cookieOptions ?? {}),
            });
          }
        },
      },
    }
  );
}
