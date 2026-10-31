// Reconstructed from the production build (module 811354).
import { notFound } from "next/navigation";
import { ReceiptPreview } from "@/components/billing/ReceiptPreview";
import { TopBar } from "@/components/layout/TopBar";
import { getActiveBrand } from "@/lib/brand";
import { NOT_PAID_MESSAGE } from "@/lib/pdf/receipt-data";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Receipt" };
async function ReceiptsPage({ params }) {
  const { paymentId } = await params;
  const c = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  });
  if (!c) {
    notFound();
  }
  const j = await getActiveBrand();
  if (j && c.lease.unit.property.brand !== j) {
    notFound();
  }
  if (c.status !== "PAID") {
    return (
      <div className="flex flex-col h-full">
        <TopBar title="Receipt" />
        <p className="p-6 text-sm text-muted-foreground">{NOT_PAID_MESSAGE}</p>
      </div>
    );
  }
  const l = {
    id: c.id,
    amount: c.amount.toFixed(2),
    paidDate: c.paidDate?.toISOString() ?? null,
    dueDate: c.dueDate.toISOString(),
    receiptNumber: c.receiptNumber,
    receiptGeneratedAt: c.receiptGeneratedAt?.toISOString() ?? null,
    method: c.method,
    notes: c.notes,
    lease: {
      tenant: { firstName: c.lease.tenant.firstName, lastName: c.lease.tenant.lastName },
      unit: {
        unitNumber: c.lease.unit.unitNumber,
        property: {
          name: c.lease.unit.property.name,
          street: c.lease.unit.property.street,
          city: c.lease.unit.property.city,
          zip: c.lease.unit.property.zip,
          emirate: c.lease.unit.property.emirate,
        },
      },
      startDate: c.lease.startDate.toISOString(),
    },
  };
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Receipt" />
      <ReceiptPreview payment={l} />
    </div>
  );
}
export default ReceiptsPage;
export const dynamic = "force-dynamic";
