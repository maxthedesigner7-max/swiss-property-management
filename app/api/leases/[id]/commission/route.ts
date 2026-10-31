// Reconstructed from the production build (module 44444).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const c = z.object({
  commissionAmount: z.number().positive(),
  notes: z.string().max(2e3).optional().nullable(),
});
export const POST = withErrorHandler(async function POST(e, { params }) {
  let a;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    a = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const u = c.safeParse(a);
  if (!u.success) {
    return NextResponse.json({ error: u.error.flatten() }, { status: 400 });
  }
  const p = await prisma.lease.findUnique({
    where: { id: id },
    select: {
      agentName: true,
      commissionPaid: true,
      unit: { select: { propertyId: true, property: { select: { brand: true } } } },
      tenant: { select: { firstName: true, lastName: true } },
    },
  });
  if (!p) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const h = await getActiveBrand();
  if (h && p.unit.property.brand !== h) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  if (!p.agentName) {
    return NextResponse.json(
      { error: "Set an agent name in Edit Terms before recording a commission payout." },
      { status: 400 },
    );
  }
  if (p.commissionPaid) {
    return NextResponse.json(
      { error: "Commission has already been recorded as paid for this lease." },
      { status: 409 },
    );
  }
  const { commissionAmount, notes } = u.data;
  const f = new Date();
  const [v, w] = await prisma.$transaction([
    prisma.lease.update({
      where: { id: id },
      data: { commissionAmount: commissionAmount, commissionPaid: true, commissionPaidDate: f },
    }),
    prisma.journalEntry.create({
      data: {
        date: f,
        type: "EXPENSE",
        category: "Agent Commission",
        description: `Agent commission — ${p.agentName} (${p.tenant.firstName} ${p.tenant.lastName})`,
        amount: commissionAmount,
        vendor: p.agentName,
        propertyId: p.unit.propertyId,
        reference: id,
        notes: notes || null,
      },
    }),
  ]);
  return NextResponse.json({ lease: v, journalEntry: w }, { status: 201 });
});
