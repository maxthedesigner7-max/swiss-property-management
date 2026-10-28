// Reconstructed from the production build (module 38339).
const t = new Map();
let r = 0;
function a(e) {
  for (let [r, a] of t) {
    if (e > a.resetAt) {
      t.delete(r);
    }
  }
}
export function rateLimit(e) {
  const { key, limit, windowMs } = e;
  const o = Date.now();
  if (o - r > 6e4) {
    r = o;
    a(o);
  }
  const l = t.get(key);
  return !l || o > l.resetAt
    ? (t.set(key, { count: 1, resetAt: o + windowMs }),
      t.size > 1e4 &&
        (a(o),
        !(function () {
          const e = t.size - 1e4;
          if (e <= 0) {
            return;
          }
          const r = [...t.entries()].sort((e, t) => e[1].resetAt - t[1].resetAt);
          for (let a = 0; a < e; a++) {
            t.delete(r[a][0]);
          }
        })()),
      { allowed: true, retryAfterSeconds: 0, remaining: limit - 1 })
    : l.count >= limit
      ? {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((l.resetAt - o) / 1e3)),
          remaining: 0,
        }
      : (l.count++, { allowed: true, retryAfterSeconds: 0, remaining: limit - l.count });
}
