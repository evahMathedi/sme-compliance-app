import { redis } from "@/utils/redis";
import db from "@/types/db";

export async function logAudit(
  userId: string,
  action: string,
  details: Record<string, unknown>,
  request?: Request
) {
  const ip = request?.headers.get("x-forwarded-for")?.split(",")[0];
  const ua = request?.headers.get("user-agent");
  await db.query(
    `INSERT INTO public.audit_logs (user_id, action, details, ip_address, user_agent)
     VALUES ($1, $2, $3, $4, $5)`,
    [userId, action, details, ip, ua]
  );
  // optional: push to Redis stream for live dashboard
  await redis.xadd("audit_stream", "*", { userId, action });
}
