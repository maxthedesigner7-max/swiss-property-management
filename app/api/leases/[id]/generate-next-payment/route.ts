// Reconstructed from the production build (module 402060).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { leaseInActiveBrand } from "@/lib/brand";
import { addMonthsUTC } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
export const POST = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!(await leaseInActiveBrand(id))) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const l = await prisma.lease.findUnique({
    where: { id: id },
    include: { payments: { orderBy: { dueDate: "desc" }, take: 1 } },
  });
  if (!l) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  if (l.endDate) {
    return NextResponse.json(
      { error: "Only open-ended leases can generate next payment" },
      { status: 400 },
    );
  }
  const d = l.payments[0];
  const c = d ? addMonthsUTC(new Date(d.dueDate), 1) : new Date(l.startDate);
  const p = await prisma.payment.create({
    data: { leaseId: id, amount: l.rentAmount, dueDate: c, status: "PENDING" },
  });
  return NextResponse.json(p, { status: 201 });
});
