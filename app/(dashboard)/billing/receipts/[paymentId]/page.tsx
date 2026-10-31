import { notFound } from "next/navigation";
import { ReceiptPreview } from "@/components/billing/ReceiptPreview";
import { TopBar } from "@/components/layout/TopBar";
import { getActiveBrand } from "@/lib/brand";
import { getCompany } from "@/lib/company";
import { NOT_PAID_MESSAGE, receiptDataFor } from "@/lib/pdf/receipt-data";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Receipt" };

/** The receipt on screen: the same data and layout as the PDF. */
async function ReceiptsPage({ params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      lease: { include: { tenant: true, unit: { include: { property: true } } } },
      taxInvoice: { select: { number: true } },
    },
  });
  if (!payment) {
    notFound();
  }
  const brand = await getActiveBrand();
  if (brand && payment.lease.unit.property.brand !== brand) {
    notFound();
  }
  const receipt = await receiptDataFor(payment);
  if (!receipt) {
    return (
      <div className="flex flex-col h-full">
        <TopBar title="Receipt" />
        <p className="p-6 text-sm text-muted-foreground">{NOT_PAID_MESSAGE}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Receipt" />
      <ReceiptPreview receipt={receipt} company={await getCompany()} />
    </div>
  );
}
export default ReceiptsPage;
export const dynamic = "force-dynamic";
