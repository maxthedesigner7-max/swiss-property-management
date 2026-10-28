// Reconstructed from the production build (module 449519).
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
const p = process.env.OWNER_JWT_SECRET;
if (!p) {
  throw Error("OWNER_JWT_SECRET environment variable is required");
}
const u = new TextEncoder().encode(p);
export async function signOwnerToken(e) {
  return new SignJWT({ ownerId: e })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(u);
}
export async function getOwnerSession() {
  const e = await cookies();
  const t = e.get("owner_token")?.value;
  if (!t) {
    return null;
  }
  try {
    const { payload } = await jwtVerify(t, u);
    const r = payload.ownerId;
    if (!(await prisma.propertyOwner.findUnique({ where: { id: r }, select: { id: true } }))) {
      return null;
    }
    return { ownerId: r };
  } catch {
    return null;
  }
}
