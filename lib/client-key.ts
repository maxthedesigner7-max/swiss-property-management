// Reconstructed from the production build (module 790296).
let t = 0;
export function clientKey(e) {
  let r;
  let a;
  const n = (a = e.headers.get("x-real-ip")?.trim()) || null;
  return (
    n ||
    ((r = Date.now()) - t < 6e4 ||
      ((t = r),
      console.error(
        "[client-ip] No X-Real-IP on an incoming request — rate limiting has fallen back to a single shared bucket for all such callers. Check that proxy.php still sets it.",
      )),
    "unidentified")
  );
}
