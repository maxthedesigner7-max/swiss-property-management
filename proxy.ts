// Reconstructed from the production build (proxy module 294824).
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
const ra = new Map();
let ri = 0;
function ro(e) {
  for (let [t, r] of ra) {
    if (e > r.resetAt) {
      ra.delete(t);
    }
  }
}
let rs = 0;
const rl = { expensive: 30, mutation: 120, read: 600 };
const rc = new Set(["GET", "HEAD", "OPTIONS"]);
// Pages that work without signing in. The password pages must be here: people use them
// precisely when they can't sign in (they were redirected to the login page before).
const ru = new Set([
  "/auth/signin",
  "/auth/error",
  "/portal/login",
  "/owner/login",
  "/login",
  "/forgot-password",
  "/reset-password",
  "/portal/forgot-password",
  "/portal/reset-password",
  "/owner/forgot-password",
  "/owner/reset-password",
  "/sw.js",
  "/manifest.json",
  "/portal-manifest.json",
  "/robots.txt",
]);
const rd = new Set(["SWISS_PROPERTIES", "SWISS_HOMES"]);
export async function proxy(e) {
  const { pathname } = e.nextUrl;
  if (pathname.startsWith("/_next/") || pathname.startsWith("/favicon")) {
    return NextResponse.next();
  }
  if (pathname.startsWith("/api/")) {
    const t = (function (e) {
      let t;
      let r;
      let n;
      const { pathname: a } = e.nextUrl;
      if (a.startsWith("/api/cron/") || a === "/api/health") {
        return null;
      }
      const i = (function (e) {
        const { pathname: t, searchParams } = e.nextUrl;
        return t.startsWith("/api/reports/") || searchParams.get("format") === "csv"
          ? "expensive"
          : rc.has(e.method)
            ? "read"
            : "mutation";
      })(e);
      const o = rl[i];
      const s = (function (e) {
        const { key, limit, windowMs } = e;
        const a = Date.now();
        if (a - ri > 6e4) {
          ri = a;
          ro(a);
        }
        const i = ra.get(key);
        return !i || a > i.resetAt
          ? (ra.set(key, { count: 1, resetAt: a + windowMs }),
            ra.size > 1e4 &&
              (ro(a),
              (function () {
                const e = ra.size - 1e4;
                if (e <= 0) {
                  return;
                }
                const t = [...ra.entries()].sort((e, t) => e[1].resetAt - t[1].resetAt);
                for (let r = 0; r < e; r++) {
                  ra.delete(t[r][0]);
                }
              })()),
            { allowed: true, retryAfterSeconds: 0, remaining: limit - 1 })
          : i.count >= limit
            ? {
                allowed: false,
                retryAfterSeconds: Math.max(1, Math.ceil((i.resetAt - a) / 1e3)),
                remaining: 0,
              }
            : (i.count++, { allowed: true, retryAfterSeconds: 0, remaining: limit - i.count });
      })({
        key: `api:${i}:${(n = (r = e.headers.get("x-real-ip")?.trim()) || null) || ((t = Date.now()) - rs < 6e4 || ((rs = t), console.error("[client-ip] No X-Real-IP on an incoming request — rate limiting has fallen back to a single shared bucket for all such callers. Check that proxy.php still sets it.")), "unidentified")}`,
        limit: o,
        windowMs: 6e4,
      });
      return s.allowed
        ? null
        : NextResponse.json(
            { error: "Too many requests. Please slow down and try again shortly." },
            {
              status: 429,
              headers: {
                "Retry-After": String(s.retryAfterSeconds),
                "X-RateLimit-Limit": String(o),
                "X-RateLimit-Remaining": "0",
                "Cache-Control": "no-store",
              },
            },
          );
    })(e);
    return t || NextResponse.next();
  }
  if (ru.has(pathname)) {
    return NextResponse.next();
  }
  // The portals have no page at their bare address; without this, /portal and /owner fell
  // through to the staff sign-in.
  if (pathname === "/portal" || pathname === "/owner") {
    const t = e.nextUrl.clone();
    t.pathname = `${pathname}/dashboard`;
    return NextResponse.redirect(t);
  }
  if (pathname.startsWith("/owner/")) {
    if (!e.cookies.get("owner_token")?.value) {
      const t = e.nextUrl.clone();
      t.pathname = "/owner/login";
      t.search = "";
      return NextResponse.redirect(t);
    }
    return NextResponse.next();
  }
  if (pathname.startsWith("/portal/")) {
    if (!e.cookies.get("portal_token")?.value) {
      const t = e.nextUrl.clone();
      t.pathname = "/portal/login";
      t.search = "";
      return NextResponse.redirect(t);
    }
    return NextResponse.next();
  }
  const staffToken = await getToken({ req: e, secret: process.env.NEXTAUTH_SECRET });
  const staffId = staffToken?.id;
  const account = staffId
    ? await prisma.user.findUnique({
        where: { id: staffId },
        select: { id: true, sessionVersion: true },
      })
    : null;
  const accountExists =
    staffId != null && !!account && (staffToken?.sessionVersion ?? 0) === account.sessionVersion;
  if (!accountExists) {
    const r = e.nextUrl.clone();
    r.pathname = "/login";
    r.searchParams.set("callbackUrl", pathname);
    const response = NextResponse.redirect(r);
    if (staffToken) {
      // The account was deleted: drop its session cookie (plain, secure and chunked forms).
      for (const { name } of e.cookies.getAll()) {
        if (/^(__Secure-)?next-auth\.session-token(\.\d+)?$/.test(name)) {
          response.cookies.delete(name);
        }
      }
    }
    return response;
  }
  if (pathname !== "/workspace") {
    const t = e.cookies.get("active-brand")?.value;
    if (!t || !rd.has(t)) {
      const t = e.nextUrl.clone();
      t.pathname = "/workspace";
      t.search = "";
      return NextResponse.redirect(t);
    }
  }
  return NextResponse.next();
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp)$).*)",
  ],
};
