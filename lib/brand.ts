// Reconstructed from the production build (module 325912).
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
const d = ["SWISS_PROPERTIES", "SWISS_HOMES"];
export const ACTIVE_BRAND_COOKIE = "active-brand";
export function isBrand(e) {
  return !!e && d.includes(e);
}
export async function getActiveBrand() {
  const e = await cookies();
  const t = e.get(ACTIVE_BRAND_COOKIE)?.value;
  return isBrand(t) ? t : null;
}
export async function leaseInActiveBrand(e) {
  const t = await getActiveBrand();
  if (!t) {
    return false;
  }
  const a = await prisma.lease.findUnique({
    where: { id: e },
    select: { unit: { select: { property: { select: { brand: true } } } } },
  });
  return !!a && a.unit.property.brand === t;
}
