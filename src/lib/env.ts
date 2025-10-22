import { z } from "zod";

// ✅ Define expected environment variables
const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(10, "Anon key too short"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10, "Missing service role key"),
  OPENAI_API_KEY: z.string().startsWith("sk-", "Invalid OpenAI key"),
  PORT: z.string().optional(),
});

// 🧠 Parse & validate process.env
const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.table(parsed.error.flatten().fieldErrors);
  throw new Error("Environment validation failed. Check your .env.local file.");
}

export const env = parsed.data;
