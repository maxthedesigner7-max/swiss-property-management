// Reconstructed from the production build (module 286307).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { ACTIVE_BRAND_COOKIE, isBrand } from "@/lib/brand";
export const POST = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await e.json().catch(() => ({}));
  const a = t?.brand;
  if (!isBrand(a)) {
    return NextResponse.json({ error: "Invalid workspace" }, { status: 400 });
  }
  const s = NextResponse.json({ brand: a });
  s.cookies.set(ACTIVE_BRAND_COOKIE, a, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 31536e3,
  });
  return s;
});
