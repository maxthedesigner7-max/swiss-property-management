// Reconstructed from the production build (module 135487).
export function addMonthsUTC(e, t) {
  const a = e.getUTCDate();
  const n = e.getUTCHours();
  const r = e.getUTCMinutes();
  const s = e.getUTCSeconds();
  const i = e.getUTCMilliseconds();
  const o = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth() + t, 1, n, r, s, i));
  const l = Math.min(
    a,
    new Date(Date.UTC(o.getUTCFullYear(), o.getUTCMonth() + 1, 0)).getUTCDate(),
  );
  return new Date(Date.UTC(o.getUTCFullYear(), o.getUTCMonth(), l, n, r, s, i));
}
