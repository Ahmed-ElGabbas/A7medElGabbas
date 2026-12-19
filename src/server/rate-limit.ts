import "server-only";
import { createHmac } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { ipAddress } from "@vercel/functions";
import { requireEnv } from "@/server/env";
import { HttpError } from "@/server/errors";

const globalForLimits = globalThis as unknown as { __hits?: Map<string, number[]> };
const hits = (globalForLimits.__hits ??= new Map<string, number[]>());

const redisConfigured = () =>
  Boolean(process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL);

/**
 * Allows `limit` attempts per visitor in any `windowSeconds`.
 *
 * Counted in Upstash Redis, which every function instance shares. When Redis is
 * not configured or does not answer, this instance counts on its own instead:
 * weaker, but nobody is locked out and the limit never disappears.
 */
export function rateLimit(name: string, limit: number, windowSeconds: number) {
  let redis: Ratelimit | undefined;
  const shared = () =>
    (redis ??= new Ratelimit({
      redis: Redis.fromEnv({ retry: { retries: 1 } }),
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      prefix: `portfolio:${name}`,
      // The library lets requests through when Redis is slow; see below instead.
      timeout: 0,
    }));

  const withRedis = async <T>(task: (limiter: Ratelimit) => Promise<T>): Promise<T | null> => {
    if (!redisConfigured()) return null;
    try {
      return await Promise.race([
        task(shared()),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("timed out")), 2000).unref(),
        ),
      ]);
    } catch (error) {
      console.error(`[rate-limit] ${name}: Redis failed, counting in memory`, error);
      return null;
    }
  };

  return {
    /** Counts one attempt, or throws a 429 when there were too many. */
    async consume(who: string, message: string) {
      const key = anonymise(who);
      const now = Date.now();
      const result = (await withRedis((limiter) => limiter.limit(key))) ?? countHere(key, now);
      if (result.success) return;

      const seconds = Math.max(1, Math.ceil((result.reset - now) / 1000));
      throw new HttpError(429, message, { "Retry-After": String(seconds) });
    },

    /** Forgets a visitor's attempts, after one of them succeeded. */
    async reset(who: string) {
      const key = anonymise(who);
      hits.delete(`${name}:${key}`);
      await withRedis((limiter) => limiter.resetUsedTokens(key));
    },
  };

  function countHere(key: string, now: number) {
    const windowMs = windowSeconds * 1000;
    // ponytail: swept in full only past 10,000 visitors, plenty for a fallback.
    if (hits.size > 10_000) hits.clear();

    const recent = (hits.get(`${name}:${key}`) ?? []).filter((time) => time > now - windowMs);
    const success = recent.length < limit;
    if (success) recent.push(now);
    hits.set(`${name}:${key}`, recent);
    return { success, reset: recent[0] + windowMs };
  }
}

/** The visitor's address. Vercel sets this header itself, so it cannot be forged there. */
export function clientIp(request: Request): string | null {
  return ipAddress(request) ?? (request.headers.get("x-forwarded-for")?.split(",")[0].trim() || null);
}

/** Redis stores this digest, never an address. */
const anonymise = (value: string) =>
  createHmac("sha256", requireEnv("JWT_SECRET")).update(value).digest("hex").slice(0, 32);
