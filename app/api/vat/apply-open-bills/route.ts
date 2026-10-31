import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getCompany } from "@/lib/company";
import { prisma } from "@/lib/prisma";
import { restampLeaseBillsVat } from "@/lib/vat";

/**
 * Re-prices open bills (nothing received, no tax invoice) on every active lease by its
 * VAT treatment and the VAT registration — e.g. after VAT is switched on, when bills
 * scheduled months ahead were created without VAT. Body { dryRun: true } previews.
 * Admins only; all brands (one TRN).
 */
export const POST = withErrorHandler(async (request) => {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only admins can re-price bills for VAT." }, { status: 403 });
  }
  const body = await request.json().catch(() => ({}));
  const dryRun = body?.dryRun === true;
  const company = await getCompany();
  const leases = await prisma.lease.findMany({
    where: { status: "ACTIVE" },
    select: { id: true, vatTreatment: true, vatRate: true, unit: { select: { property: { select: { brand: true } } } } },
  });
  let bills = 0;
  let leasesChanged = 0;
  let vatDelta = 0;
  for (const row of leases) {
    const lease = { id: row.id, vatTreatment: row.vatTreatment, vatRate: row.vatRate, brand: row.unit.property.brand };
    const result = dryRun
      ? await restampLeaseBillsVat(prisma, lease, company, { dryRun: true })
      : await prisma.$transaction((tx) => restampLeaseBillsVat(tx, lease, company));
    if (result.changed > 0) {
      leasesChanged++;
      bills += result.changed;
      vatDelta += result.vatDelta;
    }
  }
  vatDelta = Math.round(100 * vatDelta) / 100;
  if (!dryRun && bills > 0) {
    await logAudit("VAT_REPRICE", "Payment", "open-bills", session.user.id, session.user.name, {
      bills,
      leases: leasesChanged,
      vatDelta,
    });
  }
  return NextResponse.json({ dryRun, bills, leases: leasesChanged, vatDelta });
});
