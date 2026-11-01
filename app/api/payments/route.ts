import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { generateNotifications } from "@/lib/notifications";
import { finishPaidPayment } from "@/lib/payment-recording";
import { PaymentAmountError, resolvePaymentChange } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { getCompany } from "@/lib/company";
import { BUSINESS_TIME_ZONE } from "@/lib/dates";
import { ensureTaxInvoice } from "@/lib/tax-documents";
import { vatInTotal } from "@/lib/vat";
import { withErrorHandler } from "@/lib/api-handler";
const createSchema = z.object({
  leaseId: z.string(),
  amount: z.number().positive(),
  amountPaid: z.number().min(0).optional().nullable(),
  dueDate: z.string(),
  paidDate: z.string().optional().nullable(),
  status: z.enum(["PENDING", "PAID", "OVERDUE", "PARTIAL"]).default("PENDING"),
  method: z.enum(["BANK_TRANSFER", "CASH", "CARD", "CHEQUE"]).optional().nullable(),
  notes: z.string().optional().nullable(),
  force: z.boolean().optional(),
});
const statusFilterSchema = z.enum(["PENDING", "PAID", "OVERDUE", "PARTIAL"]).optional();
export const GET = withErrorHandler(async function GET(request) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const statusFilter = statusFilterSchema.safeParse(searchParams.get("status") ?? undefined);
  if (!statusFilter.success) {
    return NextResponse.json({ error: "Invalid status filter" }, { status: 400 });
  }
  const status = statusFilter.data;
  const leaseId = searchParams.get("leaseId");
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const pageSize = Math.min(500, Math.max(1, parseInt(searchParams.get("pageSize") ?? "50", 10) || 50));
  const skip = (page - 1) * pageSize;
  const brand = await getActiveBrand();
  if (!brand) {
    return NextResponse.json({ data: [], total: 0, page: page, pageSize: pageSize });
  }
  const where = {
    lease: { unit: { property: { brand: brand } } },
    ...(status ? { status: status } : {}),
    ...(leaseId ? { leaseId: leaseId } : {}),
  };
  // Once per listing, not once per page.
  if (page === 1) {
    generateNotifications().catch(() => {});
  }
  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where: where,
      include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
      // id breaks ties so paging never repeats or skips rows that share a value.
      orderBy: [{ dueDate: "desc" }, { id: "asc" }],
      skip: skip,
      take: pageSize,
    }),
    prisma.payment.count({ where: where }),
  ]);
  return NextResponse.json({ data: payments, total: total, page: page, pageSize: pageSize });
});
/** Issues the bill's tax invoice if one is due now; a failure never fails the request (the daily job retries). */
async function issueInvoiceQuietly(paymentId: string) {
  try {
    await ensureTaxInvoice(paymentId);
  } catch (error) {
    console.error("[payments] tax invoice failed for", paymentId, error);
  }
}
export const POST = withErrorHandler(async function POST(request) {
  let body;
  let resolved;
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { dueDate: dueDateText, paidDate, force, ...fields } = parsed.data;
  const dueDate = new Date(dueDateText);
  const brand = await getActiveBrand();
  const lease = await prisma.lease.findUnique({
    where: { id: fields.leaseId },
    select: { vatTreatment: true, vatRate: true, unit: { select: { property: { select: { brand: true } } } } },
  });
  if (!lease || (brand && lease.unit.property.brand !== brand)) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  // The amount entered is the total the tenant owes; on a VAT-able bill it includes VAT.
  const vat = vatInTotal(fields.amount, dueDate, { ...lease, brand: lease.unit.property.brand }, await getCompany());
  if (!force) {
    // Months are counted in the UAE: a bill due at midnight there is stored as 20:00 UTC the day
    // before, so UTC months would match the next month's bill and miss this month's.
    const [year, month] = new Intl.DateTimeFormat("en-CA", { timeZone: BUSINESS_TIME_ZONE, year: "numeric", month: "2-digit" })
      .format(dueDate)
      .split("-")
      .map(Number);
    const UAE_OFFSET_MS = 4 * 3600e3; // UTC+4 all year (no daylight saving)
    const monthStart = new Date(Date.UTC(year, month - 1, 1) - UAE_OFFSET_MS);
    const nextMonthStart = new Date(Date.UTC(year, month, 1) - UAE_OFFSET_MS);
    if (
      await prisma.payment.findFirst({
        where: { leaseId: fields.leaseId, dueDate: { gte: monthStart, lt: nextMonthStart } },
        select: { id: true },
      })
    ) {
      const monthName = dueDate.toLocaleString("en-AE", { month: "long", year: "numeric", timeZone: BUSINESS_TIME_ZONE });
      return NextResponse.json(
        {
          error: `A bill already exists for this lease in ${monthName}. Mark that bill as paid instead, or choose "Add anyway" to record a second one.`,
          code: "DUPLICATE_MONTH",
        },
        { status: 409 },
      );
    }
  }
  try {
    resolved = resolvePaymentChange(
      { amount: fields.amount, amountPaid: 0, status: "PENDING", paidDate: null },
      { amountPaid: fields.amountPaid, status: fields.status, paidDate: paidDate ? new Date(paidDate) : undefined },
    );
  } catch (error) {
    if (error instanceof PaymentAmountError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
  const created = await prisma.payment.create({
    data: { ...fields, ...vat, amountPaid: resolved.amountPaid, dueDate: dueDate, paidDate: resolved.paidDate },
  });
  await issueInvoiceQuietly(created.id);
  if (created.status === "PAID") {
    await logAudit("CREATE", "Payment", created.id, session.user.id, session.user.name, { status: "PAID" });
    await finishPaidPayment(created.id);
    const withReceipt = await prisma.payment.findUnique({ where: { id: created.id } });
    return NextResponse.json(withReceipt ?? created, { status: 201 });
  }
  return NextResponse.json(created, { status: 201 });
});
