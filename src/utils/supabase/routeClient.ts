// src/utils/supabase/routeClient.ts

import { createServerClient, type CookieOptionsWithName } from "@supabase/ssr";
import type {
  SupabaseClient,
  SupabaseClientOptions,
} from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database.types";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

type RouteClientOptions<SchemaName extends string> = {
  cookieOptions?: CookieOptionsWithName;
  cookieEncoding?: "raw" | "base64url";
  supabaseOptions?: SupabaseClientOptions<SchemaName>;
  supabaseKey?: string;
};

type CookieToSet = {
  name: string;
  value: string;
  options?: CookieOptionsWithName;
};

export async function createSupabaseRouteClient<
  DB = Database,
  SchemaName extends string &
    keyof Omit<DB, "__InternalSupabase"> = "public" extends keyof Omit<
    DB,
    "__InternalSupabase"
  >
    ? "public"
    : string & keyof Omit<DB, "__InternalSupabase">,
>(
  options: RouteClientOptions<SchemaName> = {}
): Promise<SupabaseClient<DB, SchemaName>> {
  const cookieStore = await cookies();

  const accessToken = cookieStore.get("sb-access-token")?.value ?? null;
  const supabaseKey =
    options.supabaseKey ?? requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const supabaseUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");

  return createServerClient<DB, SchemaName>(supabaseUrl, supabaseKey, {
    cookieOptions: options.cookieOptions,
    cookieEncoding: options.cookieEncoding,
    cookies: {
      getAll: async () =>
        cookieStore.getAll().map(({ name, value }) => ({ name, value })),
      setAll: async (cookiesToSet: CookieToSet[]) => {
        for (const { name, value, options } of cookiesToSet) {
          cookieStore.set({
            name,
            value,
            ...(options ?? {}),
          });
        }
      },
    },
  });
}
