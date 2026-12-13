import "server-only";

/**
 * Fixed-window in-memory limiter. Good enough for a single instance;
 * on serverless each instance keeps its own window, which still blunts bursts.
 */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, { limit = 3, windowMs = 10 * 60_000, now = Date.now() } = {}) {
  const b = buckets.get(key);
  if (!b || b.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset <= now) buckets.delete(k);
    return { ok: true, remaining: limit - 1 };
  }
  if (b.count >= limit) return { ok: false, remaining: 0, retryAfterMs: b.reset - now };
  b.count++;
  return { ok: true, remaining: limit - b.count };
}

export function resetRateLimits() {
  buckets.clear();
}
