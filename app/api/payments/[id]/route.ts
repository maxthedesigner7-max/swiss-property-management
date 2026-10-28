// Reconstructed from the production build (module 716245).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { sendPaymentReceivedEmail } from "@/lib/email";
import { PaymentAmountError, reconcileAmountPaid } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { generateReceiptNumber } from "@/lib/receipt-number";
const w = z.object({
  amount: z.number().positive().optional(),
  amountPaid: z.number().min(0).optional().nullable(),
  dueDate: z.string().optional(),
  paidDate: z.string().optional().nullable(),
  status: z.enum(["PENDING", "PAID", "OVERDUE", "PARTIAL"]).optional(),
  method: z.enum(["BANK_TRANSFER", "CASH", "CARD", "CHEQUE"]).optional().nullable(),
  notes: z.string().optional().nullable(),
});
export async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.payment.findUnique({
    where: { id: id },
    include: {
      lease: { include: { tenant: true, unit: { include: { property: true } } } },
      documents: true,
    },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const u = await getActiveBrand();
  return u && o.lease.unit.property.brand !== u
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(o);
}
export async function PATCH(e, { params }) {
  let a;
  let o;
  const m = await getServerSession(authOptions);
  if (!m) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    a = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const f = w.safeParse(a);
  if (!f.success) {
    return NextResponse.json({ error: f.error.flatten() }, { status: 400 });
  }
  const { dueDate, paidDate, ...v } = f.data;
  const g = await prisma.payment.findUnique({
    where: { id: id },
    select: {
      amount: true,
      amountPaid: true,
      status: true,
      lease: { select: { unit: { select: { property: { select: { brand: true } } } } } },
    },
  });
  if (!g) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const E = await getActiveBrand();
  if (E && g.lease.unit.property.brand !== E) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (f.data.status === "PAID") {
    try {
      await generateReceiptNumber(id);
    } catch (e) {
      console.error("[payments] Failed to generate receipt number:", e);
      return NextResponse.json(
        {
          error:
            "Couldn't generate a receipt number due to a conflict — please try marking this payment as paid again.",
        },
        { status: 409 },
      );
    }
  }
  try {
    o = reconcileAmountPaid({
      amount: v.amount ?? Number(g.amount),
      amountPaid: v.amountPaid ?? Number(g.amountPaid),
      status: v.status ?? g.status,
    });
  } catch (e) {
    if (e instanceof PaymentAmountError) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    throw e;
  }
  const A = await prisma.payment.update({
    where: { id: id },
    data: {
      ...v,
      amountPaid: o,
      ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
      ...(undefined !== paidDate ? { paidDate: paidDate ? new Date(paidDate) : null } : {}),
    },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  });
  if (f.data.status === "PAID") {
    try {
      await logAudit("UPDATE", "Payment", id, m.user.id, m.user.name, { status: "PAID" });
    } catch {}
  }
  if (f.data.status === "PAID" && A.lease.tenant.email) {
    try {
      const e = Number(A.amount).toLocaleString("en-AE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      await sendPaymentReceivedEmail({
        tenantEmail: A.lease.tenant.email,
        tenantName: `${A.lease.tenant.firstName} ${A.lease.tenant.lastName}`,
        amount: e,
        unitNumber: A.lease.unit.unitNumber,
        propertyName: A.lease.unit.property.name,
        receiptNumber: A.receiptNumber,
      });
    } catch {}
  }
  return NextResponse.json(A);
}
export async function DELETE(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.payment.findUnique({
    where: { id: id },
    select: { lease: { select: { unit: { select: { property: { select: { brand: true } } } } } } },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const u = await getActiveBrand();
  return u && o.lease.unit.property.brand !== u
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : (await prisma.payment.delete({ where: { id: id } }), NextResponse.json({ success: true }));
}
