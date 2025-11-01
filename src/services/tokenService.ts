import crypto from "crypto";
import jwt, { SignOptions } from "jsonwebtoken";
import bcrypt from "bcrypt";
import db from "../db";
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

const JWT_SECRET = mustGet("JWT_SECRET"); // long, random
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
    // add "role", "org", etc. sparingly if needed
  };

  const opts: SignOptions = {
    algorithm: "HS256",
    expiresIn: ACCESS_TOKEN_TTL, // seconds
  };

  return jwt.sign(payload, JWT_SECRET, opts);
}

export async function verifyAccessToken(token: string): Promise<AppJwtPayload> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AppJwtPayload;

    const currentGlobalVersion = await getCurrentGlobalVersion();

    if (decoded.global_version !== currentGlobalVersion) {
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
export async function rotateRefreshToken(
  userId: string,
  presentedRaw: string,
  meta: TokenMeta = {}
): Promise<string> {
  const client = await db.getClient();
  try {
    await client.begin();

    // Fetch a small window of active tokens for this user to compare against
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

    // Find matching token row
    let matched: RefreshTokenRow | null = null;
    for (const row of rows) {
      const ok = await bcrypt.compare(presentedRaw, row.token_hash);
      if (ok) {
        matched = row;
        break;
      }
    }

    if (!matched) {
      // No matching active token -> likely replay (stolen old token)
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
    return newRaw;
  } catch (err) {
    await client.rollback();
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
