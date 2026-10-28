let lastWarningAt = 0;

/**
 * Identifies the caller for rate limiting: the client IP that proxy.php forwards
 * in X-Real-IP. Without it every caller shares one bucket, so warn (at most once
 * a minute) when the header is missing.
 */
export function clientKey(request: Request): string {
  const ip = request.headers.get("x-real-ip")?.trim() || null;
  if (ip) {
    return ip;
  }
  const now = Date.now();
  if (now - lastWarningAt >= 60_000) {
    lastWarningAt = now;
    console.error(
      "[client-ip] No X-Real-IP on an incoming request — rate limiting has fallen back to a single shared bucket for all such callers. Check that proxy.php still sets it.",
    );
  }
  return "unidentified";
}
