// Reconstructed from the production build (module 263955).
import Redis from "ioredis";
let n = null;
function r() {
  return process.env.REDIS_URL
    ? (n ||
        (n = new Redis(process.env.REDIS_URL, {
          maxRetriesPerRequest: 2,
          enableOfflineQueue: false,
          lazyConnect: true,
        })).on("error", (e) => {
          console.warn("[redis] connection error:", e.message);
        }),
      n)
    : null;
}
export const cache = {
  async get(e) {
    const t = r();
    if (!t) {
      return null;
    }
    try {
      const n = await t.get(e);
      if (n === null) {
        return null;
      }
      return JSON.parse(n);
    } catch {
      return null;
    }
  },
  async set(e, t, n = 300) {
    const a = r();
    if (a) {
      try {
        await a.set(e, JSON.stringify(t), "EX", n);
      } catch {}
    }
  },
  async del(e) {
    const t = r();
    if (t) {
      try {
        await t.del(e);
      } catch {}
    }
  },
  async delPattern(e) {
    const t = r();
    if (t) {
      try {
        let n = "0";
        do {
          const [r, a] = await t.scan(n, "MATCH", e, "COUNT", 100);
          n = r;
          if (a.length > 0) {
            await t.del(...a);
          }
        } while (n !== "0");
      } catch {}
    }
  },
  async wrap(e, t, n = 300) {
    const r = await cache.get(e);
    if (r !== null) {
      return r;
    }
    const s = await t();
    await cache.set(e, s, n);
    return s;
  },
};
export const CacheKeys = {
  dashboard: (e) => `dashboard:summary:${e}`,
  properties: (e) => `properties:list:${e ?? "all"}`,
  property: (e) => `property:${e}`,
  tenants: () => "tenants:list",
  payments: (e) => `payments:page:${e}`,
  reportSummary: (e, t, n, r) => `report:summary:${r}:${e}:${t}:${n}`,
  cashflow: (e) => `cashflow:${e}`,
};
