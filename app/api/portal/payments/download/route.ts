import { NextResponse } from "next/server";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
function formatDate(date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}
export const GET = withErrorHandler(async function GET() {
  const session = await getPortalSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // All of the tenant's paid payments, including those on earlier leases (a renewal
  // starts a new lease, and the receipts from before it must stay downloadable).
  const paidPayments = await prisma.payment.findMany({
    where: { status: "PAID", lease: { tenantId: session.tenantId } },
    orderBy: { dueDate: "asc" },
    include: { lease: { include: { unit: { include: { property: true } }, tenant: true } } },
  });
  if (paidPayments.length === 0) {
    return NextResponse.json({ error: "No paid receipts found" }, { status: 404 });
  }
  const year = new Date().getFullYear();
  const receipts = paidPayments
    .map((payment) => {
      const { lease } = payment;
      const tenantName = `${lease.tenant.firstName} ${lease.tenant.lastName}`;
      const propertyName = lease.unit.property.name;
      const unitNumber = lease.unit.unitNumber;
      const dueDate = formatDate(new Date(payment.dueDate));
      const paidDate = payment.paidDate ? formatDate(new Date(payment.paidDate)) : "N/A";
      const amount = Number(payment.amount).toLocaleString("en-AE", { minimumFractionDigits: 2 });
      return `SWISS PROPERTIES
Payment Receipt

Receipt No: ${payment.receiptNumber ?? payment.id}
Tenant: ${tenantName}
Property: ${propertyName}
Unit: ${unitNumber}
Due Date: ${dueDate}
Paid Date: ${paidDate}
Amount: AED ${amount}
Status: PAID`;
    })
    .join("\n\n---\n\n");
  return new NextResponse(receipts, {
    status: 200,
    headers: {
      "Content-Type": "text/plain",
      "Content-Disposition": `attachment; filename="receipts-${year}.txt"`,
    },
  });
});
