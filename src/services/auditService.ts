import db from "@/types/db";
import { NextRequest } from "next/server";

type AuditDetails = Record<string, unknown>;

const FORWARDED_HEADER = "x-forwarded-for";

function extractClientIp(
  request: Request | NextRequest | undefined
): string | null {
  if (!request) return null;

  const forwarded = request.headers.get(FORWARDED_HEADER);
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    null
  );
}

export async function logAudit(
  userId: string | null,
  action: string,
  details: AuditDetails = {},
  request?: Request | NextRequest
): Promise<void> {
  try {
    const ip = extractClientIp(request);
    const userAgent = request?.headers.get("user-agent") ?? null;

    await db.query(
      `
      INSERT INTO public.audit_logs (user_id, action, details, ip_address, user_agent)
      VALUES ($1, $2, $3, $4, $5)
      `,
      [userId, action, details, ip, userAgent]
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unknown error writing audit log";
    console.error("Failed to write audit log:", message);
  }
}
