// Reconstructed from the production build (module 850953).
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { clientKey } from "@/lib/client-key";
import { signPortalToken } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { withErrorHandler } from "@/lib/api-handler";
export const POST = withErrorHandler(async function POST(e) {
  let t;
  const r = rateLimit({ key: `portal-login:${clientKey(e)}`, limit: 5, windowMs: 9e5 });
  if (!r.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(r.retryAfterSeconds) } },
    );
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const u = t;
  const d = typeof u?.email == "string" ? u.email : undefined;
  const c = typeof u?.password == "string" ? u.password : undefined;
  if (!d || !c) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const p = await prisma.tenant.findFirst({
    where: { email: { equals: d.trim(), mode: "insensitive" } },
  });
  if (!p || !p.portalPassword || !(await bcrypt.compare(c, p.portalPassword))) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  const h = await signPortalToken(p.id, p.sessionVersion);
  const f = NextResponse.json({ ok: true });
  f.cookies.set("portal_token", h, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 604800,
    path: "/",
  });
  return f;
});
