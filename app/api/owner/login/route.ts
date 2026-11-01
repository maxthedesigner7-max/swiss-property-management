// Reconstructed from the production build (module 754292).
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { clientKey } from "@/lib/client-key";
import { signOwnerToken } from "@/lib/owner-auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { withErrorHandler } from "@/lib/api-handler";
export const POST = withErrorHandler(async function POST(e) {
  let t;
  const r = rateLimit({ key: `owner-login:${clientKey(e)}`, limit: 5, windowMs: 9e5 });
  if (!r.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(r.retryAfterSeconds) } },
    );
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const { email, password } = t;
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }
  const c = await prisma.propertyOwner.findFirst({
    where: { email: { equals: String(email).trim(), mode: "insensitive" } },
  });
  if (!c || !c.portalPassword || !(await bcrypt.compare(password, c.portalPassword))) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  const p = await signOwnerToken(c.id, c.sessionVersion);
  const h = NextResponse.json({
    owner: {
      id: c.id,
      firstName: c.firstName,
      lastName: c.lastName,
      email: c.email,
      company: c.company,
    },
  });
  h.cookies.set("owner_token", p, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 604800,
  });
  return h;
});
