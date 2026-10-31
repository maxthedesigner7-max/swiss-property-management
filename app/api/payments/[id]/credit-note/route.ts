import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { TaxDocumentError, issueCreditNote } from "@/lib/tax-documents";

const creditSchema = z.object({
  /** Amount to credit before VAT; VAT is credited in proportion. */
  netAmount: z.number().positive().max(1e7),
  reason: z.string().trim().min(3).max(500),
});

/** Issues a tax credit note against the bill's tax invoice and lowers the bill to match. */
export const POST = withErrorHandler(async (request, { params }) => {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id },
    select: { lease: { select: { unit: { select: { property: { select: { brand: true } } } } } } },
  });
  const brand = await getActiveBrand();
  if (!payment || (brand && payment.lease.unit.property.brand !== brand)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = creditSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter the amount to credit and a reason." }, { status: 400 });
  }
  try {
    const result = await issueCreditNote(id, { ...parsed.data, userName: session.user.name });
    await logAudit("CREATE", "TaxCreditNote", result.note.id, session.user.id, session.user.name, {
      number: result.note.number,
      paymentId: id,
      netAmount: parsed.data.netAmount,
      billRemoved: result.billRemoved,
    });
    return NextResponse.json(
      {
        id: result.note.id,
        number: result.note.number,
        totalAmount: Number(result.note.totalAmount),
        billRemoved: result.billRemoved,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof TaxDocumentError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
});
