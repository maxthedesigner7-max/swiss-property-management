// Reconstructed from the production build (module 595988).
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
const d = process.env.PORTAL_JWT_SECRET;
if (!d) {
  throw Error("PORTAL_JWT_SECRET environment variable is required");
}
const p = new TextEncoder().encode(d);
export async function signPortalToken(e) {
  return new SignJWT({ tenantId: e })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(p);
}
export async function getPortalSession() {
  const e = await cookies();
  const t = e.get("portal_token")?.value;
  if (!t) {
    return null;
  }
  try {
    const { payload } = await jwtVerify(t, p);
    const r = payload.tenantId;
    if (!(await prisma.tenant.findUnique({ where: { id: r }, select: { id: true } }))) {
      return null;
    }
    return { tenantId: r };
  } catch {
    return null;
  }
}
