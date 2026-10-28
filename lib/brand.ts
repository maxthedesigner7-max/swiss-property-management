import type { Brand } from "@prisma/client";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const BRANDS: string[] = ["SWISS_PROPERTIES", "SWISS_HOMES"];

export const ACTIVE_BRAND_COOKIE = "active-brand";

export function isBrand(value: string | null | undefined): value is Brand {
  return !!value && BRANDS.includes(value);
}

/** The workspace chosen on /workspace, or null if none has been picked yet. */
export async function getActiveBrand(): Promise<Brand | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(ACTIVE_BRAND_COOKIE)?.value;
  return isBrand(value) ? value : null;
}

/** Whether the lease belongs to a property in the active workspace. */
export async function leaseInActiveBrand(leaseId: string) {
  const activeBrand = await getActiveBrand();
  if (!activeBrand) {
    return false;
  }
  const lease = await prisma.lease.findUnique({
    where: { id: leaseId },
    select: { unit: { select: { property: { select: { brand: true } } } } },
  });
  return !!lease && lease.unit.property.brand === activeBrand;
}
