interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 10_000;
const buckets = new Map<string, Bucket>();
let lastSweepAt = 0;

function sweepExpired(now: number) {
  for (const [key, bucket] of buckets) {
    if (now > bucket.resetAt) {
      buckets.delete(key);
    }
  }
}

function evictSoonestExpiring() {
  const excess = buckets.size - MAX_BUCKETS;
  if (excess <= 0) {
    return;
  }
  const byResetTime = [...buckets.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
  for (let index = 0; index < excess; index++) {
    buckets.delete(byResetTime[index][0]);
  }
}

/**
 * Fixed-window rate limiter kept in this server process's memory: allows `limit`
 * calls per `key` every `windowMs`.
 */
export function rateLimit({ key, limit, windowMs }: { key: string; limit: number; windowMs: number }) {
  const now = Date.now();
  if (now - lastSweepAt > 60_000) {
    lastSweepAt = now;
    sweepExpired(now);
  }
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > MAX_BUCKETS) {
      sweepExpired(now);
      evictSoonestExpiring();
    }
    return { allowed: true, retryAfterSeconds: 0, remaining: limit - 1 };
  }
  if (bucket.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
      remaining: 0,
    };
  }
  bucket.count++;
  return { allowed: true, retryAfterSeconds: 0, remaining: limit - bucket.count };
}
