import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { leaseInActiveBrand } from "@/lib/brand";
import { nextInstallments } from "@/lib/payment-schedule";
import { prisma } from "@/lib/prisma";
export const POST = withErrorHandler(async (request, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!(await leaseInActiveBrand(id))) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const lease = await prisma.lease.findUnique({
    where: { id: id },
    include: { payments: { orderBy: { dueDate: "desc" }, take: 1 } },
  });
  if (!lease) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  if (lease.endDate) {
    return NextResponse.json(
      { error: "Only open-ended leases can generate next payment" },
      { status: 400 },
    );
  }
  const [next] = nextInstallments(lease, lease.payments[0]?.dueDate ?? null, null, 1);
  if (!next) {
    return NextResponse.json({ error: "No further installment to generate" }, { status: 400 });
  }
  const payment = await prisma.payment.create({ data: next });
  return NextResponse.json(payment, { status: 201 });
});
