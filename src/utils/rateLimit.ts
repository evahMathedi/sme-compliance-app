import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// ─────────────────────────────────────────────
// ✅ Safe Redis initialization
// ─────────────────────────────────────────────
const isDev = process.env.NODE_ENV === "development";

let redis: Redis | null = null;

if (!isDev) {
  try {
    redis = Redis.fromEnv();
  } catch (err) {
    console.warn("⚠️ Failed to init Upstash Redis:", err);
    redis = null;
  }
} else {
  console.log("🧩 Using dev-safe rate limiters (no Upstash Redis connected)");
}

/**
 * Dev-safe rate limiter factory.
 * If Redis is unavailable (dev mode or error), returns a mock limiter
 * that always allows requests.
 */
export function createRateLimiter(
  limit: number,
  window: Duration,
  prefix: string
) {
  if (!redis) {
    return {
      async limit(_key: string) {
        // Always allow in dev — avoids "Too Many Requests" or Redis errors
        return {
          success: true,
          remaining: 9999,
          reset: Date.now() + 60_000,
        };
      },
    } as unknown as Ratelimit;
  }

  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window),
    prefix,
  });
}

// ─────────────────────────────────────────────
// ✅ Export your limiters (unchanged usage)
// ─────────────────────────────────────────────
export const loginLimiter = createRateLimiter(5, "10 m", "login");
export const signupLimiter = createRateLimiter(3, "1 h", "signup");
export const projectLimiter = createRateLimiter(5, "1 h", "project");
export const bootstrapLimiter = createRateLimiter(30, "10 m", "bootstrap");
export const forgotPasswordLimiter = createRateLimiter(5, "10 m", "forgotpwd");
