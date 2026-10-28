// Reconstructed from the production build (module 591291).
import { NextResponse } from "next/server";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
function o(e) {
  const t = String(e.getDate()).padStart(2, "0");
  const r = String(e.getMonth() + 1).padStart(2, "0");
  const a = e.getFullYear();
  return `${t}/${r}/${a}`;
}
export async function GET() {
  const e = await getPortalSession();
  if (!e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await prisma.lease.findFirst({
    where: { tenantId: e.tenantId, status: "ACTIVE" },
    include: {
      payments: {
        where: { status: "PAID" },
        orderBy: { dueDate: "asc" },
        include: { lease: { include: { unit: { include: { property: true } }, tenant: true } } },
      },
    },
  });
  if (!t || t.payments.length === 0) {
    return NextResponse.json({ error: "No paid receipts found" }, { status: 404 });
  }
  const r = new Date().getFullYear();
  const s = t.payments
    .map((e) => {
      const { lease } = e;
      const r = `${lease.tenant.firstName} ${lease.tenant.lastName}`;
      const a = lease.unit.property.name;
      const n = lease.unit.unitNumber;
      const i = o(new Date(e.dueDate));
      const s = e.paidDate ? o(new Date(e.paidDate)) : "N/A";
      const l = Number(e.amount).toLocaleString("en-AE", { minimumFractionDigits: 2 });
      return `SWISS PROPERTIES
Payment Receipt

Receipt No: ${e.receiptNumber ?? e.id}
Tenant: ${r}
Property: ${a}
Unit: ${n}
Due Date: ${i}
Paid Date: ${s}
Amount: AED ${l}
Status: PAID`;
    })
    .join("\n\n---\n\n");
  return new NextResponse(s, {
    status: 200,
    headers: {
      "Content-Type": "text/plain",
      "Content-Disposition": `attachment; filename="receipts-${r}.txt"`,
    },
  });
}
