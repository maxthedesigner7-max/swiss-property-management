import Redis from "ioredis";

let redis: Redis | null = null;

/** Lazily connects to Redis. Without REDIS_URL caching is disabled and every call is a no-op. */
function getRedis() {
  if (!process.env.REDIS_URL) {
    return null;
  }
  if (!redis) {
    redis = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      lazyConnect: true,
    });
    redis.on("error", (error) => {
      console.warn("[redis] connection error:", error.message);
    });
  }
  return redis;
}

/** JSON cache on Redis. Every operation swallows Redis errors, so a cache outage never breaks a request. */
export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const client = getRedis();
    if (!client) {
      return null;
    }
    try {
      const raw = await client.get(key);
      if (raw === null) {
        return null;
      }
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  async set(key: string, value: unknown, ttlSeconds = 300) {
    const client = getRedis();
    if (client) {
      try {
        await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
      } catch {}
    }
  },
  async del(key: string) {
    const client = getRedis();
    if (client) {
      try {
        await client.del(key);
      } catch {}
    }
  },
  async delPattern(pattern: string) {
    const client = getRedis();
    if (client) {
      try {
        let cursor = "0";
        do {
          const [nextCursor, keys] = await client.scan(cursor, "MATCH", pattern, "COUNT", 100);
          cursor = nextCursor;
          if (keys.length > 0) {
            await client.del(...keys);
          }
        } while (cursor !== "0");
      } catch {}
    }
  },
  /** Returns the cached value, or computes, stores and returns it. */
  async wrap<T>(key: string, compute: () => Promise<T>, ttlSeconds = 300): Promise<T> {
    const cached = await cache.get<T>(key);
    if (cached !== null) {
      return cached;
    }
    const value = await compute();
    await cache.set(key, value, ttlSeconds);
    return value;
  },
};

export const CacheKeys = {
  dashboard: (brand: string) => `dashboard:summary:${brand}`,
  navSummary: (brand: string) => `nav:summary:${brand}`,
  properties: (brand?: string | null) => `properties:list:${brand ?? "all"}`,
  property: (propertyId: string) => `property:${propertyId}`,
  tenants: () => "tenants:list",
  payments: (page: number | string) => `payments:page:${page}`,
  reportSummary: (propertyId: string, month: string, year: string, brand: string) =>
    `report:summary:${brand}:${propertyId}:${month}:${year}`,
  cashflow: (scope: string) => `cashflow:${scope}`,
};
