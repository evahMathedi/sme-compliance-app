import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export function createRateLimiter(
  limit: number,
  window: Duration,
  prefix: string
) {
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window),
    prefix,
  });
}

export const loginLimiter = createRateLimiter(5, "10 m", "login");
export const signupLimiter = createRateLimiter(3, "1 h", "signup");
export const bootstrapLimiter = createRateLimiter(30, "10 m", "bootstrap");
export const forgotPasswordLimiter = createRateLimiter(5, "10 m", "forgotpwd");
