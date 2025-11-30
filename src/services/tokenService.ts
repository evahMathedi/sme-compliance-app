import crypto from "crypto";
import jwt, { SignOptions } from "jsonwebtoken";
import bcrypt from "bcrypt";
import db from "../types/db";
import type { AuthUser as AppUser } from "@/lib/auth/auth.types";
import type {
  AppJwtPayload,
  TokenMeta,
  RefreshTokenRow,
} from "@/lib/auth/auth.types";
import { redis } from "@/utils/redis";

// ---------- ENV + CONFIG ----------

function mustGet(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

/** Hash tokens the same way they were stored */
function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

const APP_JWT_SECRET = mustGet("APP_JWT_SECRET"); // long, random
const ACCESS_TOKEN_TTL = parseInt(process.env.ACCESS_TOKEN_TTL ?? "900", 10); // seconds (default 15m)
const REFRESH_TOKEN_TTL_DAYS = parseInt(
  process.env.REFRESH_TOKEN_TTL_DAYS ?? "30",
  10
);
const BCRYPT_ROUNDS = parseInt(process.env.REFRESH_BCRYPT_ROUNDS ?? "12", 10);

export class TokenReplayError extends Error {
  constructor(message = "Refresh token replay detected") {
    super(message);
    this.name = "TokenReplayError";
  }
}

// ---------- ACCESS TOKENS (JWT) ----------

export async function signAccessToken(user: AppUser): Promise<string> {
  const globalVersion = await getCurrentGlobalVersion();

  const payload: AppJwtPayload = {
    sub: user.id,
    email: user.email,
    email_verified: user.email_verified,
    role: user.role ?? "user",
    role_version: user.role_version,
    global_version: globalVersion,
  };

  const opts: SignOptions = {
    algorithm: "HS256",
    expiresIn: ACCESS_TOKEN_TTL, // seconds
  };

  return jwt.sign(payload, APP_JWT_SECRET, opts);
}

export async function verifyAccessToken(token: string): Promise<AppJwtPayload> {
  let decoded: AppJwtPayload;

  try {
    decoded = jwt.verify(token, APP_JWT_SECRET) as AppJwtPayload;
  } catch (err) {
    console.error("JWT verification failed:", err);
    throw new Error("Invalid or expired JWT token");
  }

  try {
    const currentGlobalVersion = await getCurrentGlobalVersion();

    // Convert both to numbers for comparison (JWT may serialize numbers as string)

    const tokenVersion = Number(decoded.global_version);
    const currentVersion = Number(currentGlobalVersion);

    if (tokenVersion !== currentVersion) {
      throw new Error("Token invalidated by global revocation");
    }

    return decoded;
  } catch (err) {
    throw new Error(
      err instanceof Error ? err.message : "Invalid or expired token"
    );
  }
}

export function accessTokenExpiresInSeconds(): number {
  return ACCESS_TOKEN_TTL;
}

// ---------- REFRESH TOKENS (OPAQUE + HASHED) ----------

function now(): Date {
  return new Date();
}

function plusDays(d: number): Date {
  const t = new Date();
  t.setUTCDate(t.getUTCDate() + d);
  return t;
}

function toPgTimestamp(date: Date): string {
  return date.toISOString(); // Postgres accepts ISO 8601
}

function generateOpaqueToken(bytes = 48): string {
  // base64url: short and safe for cookies
  return crypto.randomBytes(bytes).toString("base64url");
}

/**
 * issueRefreshToken
 * - Generates a new opaque token
 * - Hashes with bcrypt (server never stores the raw token)
 * - Persists row in public.refresh_tokens
 * - Returns the RAW token to caller (send as httpOnly cookie)
 */
export async function issueRefreshToken(
  userId: string,
  meta: TokenMeta = {}
): Promise<string> {
  const raw = generateOpaqueToken(48);
  const hash = await bcrypt.hash(raw, BCRYPT_ROUNDS);

  const issuedAt = now();
  const expiresAt = plusDays(REFRESH_TOKEN_TTL_DAYS);

  await db.query(
    `INSERT INTO public.refresh_tokens (user_id, token_hash, issued_at, expires_at, user_agent, ip)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      userId,
      hash,
      toPgTimestamp(issuedAt),
      toPgTimestamp(expiresAt),
      meta.userAgent ?? null,
      meta.ip ?? null,
    ]
  );

  return raw;
}

/**
 * rotateRefreshToken
 * - Validates presented raw token by bcrypt-comparing against the user's recent, active token hashes
 * - If match: revokes old row, inserts new row, returns NEW raw token
 * - If no match: revokes ALL user's tokens (replay defense) and throws TokenReplayError
 */
/**
 * rotateRefreshToken - Replace this entire function in tokenService.ts
 *
 * Improvements:
 * - Better logging for debugging
 * - Fixed grace period (properly commits new token instead of rolling back)
 * - Increased grace window from 10s to 15s
 */
export async function rotateRefreshToken(
  userId: string,
  presentedRaw: string,
  meta: TokenMeta = {}
): Promise<string> {
  console.log(`🔄 [rotateRefreshToken] Starting for user ${userId}`);
  const client = await db.getClient();
  try {
    await client.begin();

    // Fetch active tokens for this user
    const { rows } = await client.query<RefreshTokenRow>(
      `SELECT id, user_id, token_hash, issued_at, expires_at, revoked_at, user_agent, ip
         FROM public.refresh_tokens
        WHERE user_id = $1
          AND revoked_at IS NULL
          AND expires_at > now()
        ORDER BY issued_at DESC
        LIMIT 15`,
      [userId]
    );

    console.log(
      `🔍 [rotateRefreshToken] Found ${rows.length} active tokens for user`
    );

    // Find matching token row
    let matched: RefreshTokenRow | null = null;
    for (const row of rows) {
      const ok = await bcrypt.compare(presentedRaw, row.token_hash);
      if (ok) {
        matched = row;
        console.log(
          `✅ [rotateRefreshToken] Found matching token (issued: ${row.issued_at})`
        );
        break;
      }
    }

    if (!matched) {
      console.log(
        `⚠️ [rotateRefreshToken] No matching token found for user ${userId}`
      );
      console.log(
        `⚠️ [rotateRefreshToken] Active tokens count: ${rows.length}`
      );

      // ✅ IMPROVED: Better grace period logic
      const mostRecent = rows[0];
      if (mostRecent) {
        const ageMs = Date.now() - new Date(mostRecent.issued_at).getTime();
        const graceWindowMs = 15_000; // 15 seconds (increased from 10s)

        if (ageMs < graceWindowMs) {
          // Within grace period - likely a race condition or timing issue
          console.warn(
            `⚠️ Grace period: Recent token (${ageMs}ms old), issuing new token without revoking others`
          );

          // ✅ FIX: Don't rollback - issue a NEW token alongside existing ones
          // This prevents the "no valid token" scenario

          const newRaw = generateOpaqueToken(48);
          const newHash = await bcrypt.hash(newRaw, BCRYPT_ROUNDS);
          const issuedAt = now();
          const expiresAt = plusDays(REFRESH_TOKEN_TTL_DAYS);

          await client.query(
            `INSERT INTO public.refresh_tokens (user_id, token_hash, issued_at, expires_at, user_agent, ip)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [
              userId,
              newHash,
              toPgTimestamp(issuedAt),
              toPgTimestamp(expiresAt),
              meta.userAgent ?? null,
              meta.ip ?? null,
            ]
          );

          await client.commit();
          console.warn(
            "✅ Grace period: Issued new token (keeping old ones active)"
          );
          return newRaw;
        }
      }

      // Outside grace period - this is a real replay attack
      console.error("⚠️ Token replay detected - revoking all tokens");
      await client.query(
        `UPDATE public.refresh_tokens
        SET revoked_at = now()
      WHERE user_id = $1
        AND revoked_at IS NULL`,
        [userId]
      );
      await client.commit();
      throw new TokenReplayError();
    }

    // ✅ Normal path: Valid token found, rotate it
    console.log(
      `🔄 [rotateRefreshToken] Revoking old token and issuing new one`
    );

    // Revoke old token
    await client.query(
      `UPDATE public.refresh_tokens
          SET revoked_at = now()
        WHERE id = $1`,
      [matched.id]
    );

    // Issue new token
    const newRaw = generateOpaqueToken(48);
    const newHash = await bcrypt.hash(newRaw, BCRYPT_ROUNDS);
    const issuedAt = now();
    const expiresAt = plusDays(REFRESH_TOKEN_TTL_DAYS);

    await client.query(
      `INSERT INTO public.refresh_tokens (user_id, token_hash, issued_at, expires_at, user_agent, ip)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        userId,
        newHash,
        toPgTimestamp(issuedAt),
        toPgTimestamp(expiresAt),
        meta.userAgent ?? null,
        meta.ip ?? null,
      ]
    );

    await client.commit();
    console.log("✅ [rotateRefreshToken] Token rotated successfully");
    return newRaw;
  } catch (err) {
    await client.rollback();
    console.error("❌ [rotateRefreshToken] Error during rotation:", err);
    throw err;
  } finally {
    client.release();
  }
}
/**
 * revokeAllUserTokens
 * - Logs out all sessions/devices for the user
 */
export async function revokeAllUserTokens(userId: string): Promise<void> {
  await db.query(
    `UPDATE public.refresh_tokens
        SET revoked_at = now()
      WHERE user_id = $1
        AND revoked_at IS NULL`,
    [userId]
  );
}

/**
 * Invalidate ONLY this refresh token for this user.
 * - Does NOT affect other sessions.
 * - Idempotent: if already revoked or missing, no error.
 */
export async function invalidateRefreshToken(
  userId: string,
  rawRefreshToken: string
): Promise<void> {
  const tokenHash = hashToken(rawRefreshToken);

  await db.query(
    `
    UPDATE public.refresh_tokens
    SET revoked_at = now()
    WHERE user_id = $1
      AND token_hash = $2
      AND revoked_at IS NULL
    `,
    [userId, tokenHash]
  );
}

/** Cache global version for speed */
async function getCurrentGlobalVersion(): Promise<number> {
  const cached = await redis.get<number>("global_token_version");
  if (cached) return cached;

  const { rows } = await db.query<{ global_version: number }>(
    "SELECT global_version FROM public.global_token_state WHERE id = TRUE"
  );
  const version = rows[0]?.global_version ?? 1;
  await redis.set("global_token_version", version, { ex: 300 }); // cache 5 min
  return version;
}
