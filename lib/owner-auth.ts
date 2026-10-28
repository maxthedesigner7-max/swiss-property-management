import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const ownerJwtSecret = process.env.OWNER_JWT_SECRET;
if (!ownerJwtSecret) {
  throw Error("OWNER_JWT_SECRET environment variable is required");
}
const signingKey = new TextEncoder().encode(ownerJwtSecret);

export async function signOwnerToken(ownerId: string) {
  return new SignJWT({ ownerId }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(signingKey);
}

/** The property owner logged in to the investor portal, or null. */
export async function getOwnerSession(): Promise<{ ownerId: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("owner_token")?.value;
  if (!token) {
    return null;
  }
  try {
    const { payload } = await jwtVerify(token, signingKey);
    const ownerId = payload.ownerId as string;
    if (!(await prisma.propertyOwner.findUnique({ where: { id: ownerId }, select: { id: true } }))) {
      return null;
    }
    return { ownerId };
  } catch {
    return null;
  }
}
