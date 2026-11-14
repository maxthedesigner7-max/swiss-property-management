let lastWarningAt = 0;

/**
 * Identifies the caller for rate limiting: the client IP that proxy.php forwards
 * in X-Real-IP. Without it every caller shares one bucket, so warn (at most once
 * a minute) when the header is missing.
 */
export function clientKey(request: Request): string {
  return clientKeyFromIp(request.headers.get("x-real-ip"));
}

/**
 * The same key from an X-Real-IP value read some other way (next-auth's authorize()
 * gets headers as a plain object, not a Request). Never use X-Forwarded-For here:
 * the client can set it, so a new value per attempt would dodge every per-IP limit.
 */
export function clientKeyFromIp(realIp: string | string[] | null | undefined): string {
  const ip = (Array.isArray(realIp) ? realIp[0] : realIp)?.trim() || null;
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
