import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const portalJwtSecret = process.env.PORTAL_JWT_SECRET;
if (!portalJwtSecret) {
  throw Error("PORTAL_JWT_SECRET environment variable is required");
}
const signingKey = new TextEncoder().encode(portalJwtSecret);

export async function signPortalToken(tenantId: string) {
  return new SignJWT({ tenantId }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(signingKey);
}

/** The tenant logged in to the tenant portal, or null. */
export async function getPortalSession(): Promise<{ tenantId: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("portal_token")?.value;
  if (!token) {
    return null;
  }
  try {
    const { payload } = await jwtVerify(token, signingKey);
    const tenantId = payload.tenantId as string;
    if (!(await prisma.tenant.findUnique({ where: { id: tenantId }, select: { id: true } }))) {
      return null;
    }
    return { tenantId };
  } catch {
    return null;
  }
}
