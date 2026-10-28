// Reconstructed from the production build (module 303793).
export function isNearIdenticalText(e, t, a = 0.2) {
  const r = e.trim().toLowerCase().replace(/\s+/g, " ");
  const n = t.trim().toLowerCase().replace(/\s+/g, " ");
  if (r === n) {
    return true;
  }
  if (r === "" || n === "") {
    return false;
  }
  const i = Math.max(r.length, n.length);
  return (
    (function (e, t) {
      const a = e.length;
      const r = t.length;
      if (a === 0) {
        return r;
      }
      if (r === 0) {
        return a;
      }
      let n = Array.from({ length: r + 1 }, (e, t) => t);
      let i = Array(r + 1).fill(0);
      for (let o = 1; o <= a; o++) {
        i[0] = o;
        for (let a = 1; a <= r; a++) {
          i[a] = e[o - 1] === t[a - 1] ? n[a - 1] : 1 + Math.min(n[a - 1], n[a], i[a - 1]);
        }
        [n, i] = [i, n];
      }
      return n[r];
    })(r, n) /
      i <=
    a
  );
}
