import type { Brand } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getActiveBrand } from "@/lib/brand";
import { EXPENSE_CATEGORIES, firstIssueMessage } from "@/lib/expenses";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  propertyId: z.string().min(1).optional(),
  date: z.string().min(1).optional(),
  category: z.enum(EXPENSE_CATEGORIES).optional(),
  description: z.string().trim().min(1).optional(),
  amount: z.number().positive().optional(),
  vatAmount: z.number().min(0).nullable().optional(),
  vendor: z.string().trim().nullable().optional(),
  notes: z.string().trim().nullable().optional(),
});

/** Loads an expense only if it belongs to a property in the given workspace. */
async function findOwnExpense(id: string, brand: Brand) {
  const expense = await prisma.expense.findUnique({
    where: { id },
    include: { property: { select: { brand: true } } },
  });
  return expense && expense.property.brand === brand ? expense : null;
}

export const PATCH = withErrorHandler(async (request, { params }) => {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const brand = await getActiveBrand();
  if (!brand) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  const { id } = await params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstIssueMessage(parsed.error) }, { status: 400 });
  }
  const existing = await findOwnExpense(id, brand);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { date, vendor, notes, ...fields } = parsed.data;
  const day = date ? new Date(date) : undefined;
  if (day && isNaN(day.getTime())) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  const amount = fields.amount ?? Number(existing.amount);
  const existingVat = existing.vatAmount == null ? null : Number(existing.vatAmount);
  const vatAmount = fields.vatAmount !== undefined ? fields.vatAmount : existingVat;
  if (vatAmount != null && vatAmount > amount) {
    return NextResponse.json({ error: "VAT cannot be more than the amount" }, { status: 400 });
  }
  if (fields.propertyId && fields.propertyId !== existing.propertyId) {
    const property = await prisma.property.findUnique({
      where: { id: fields.propertyId },
      select: { brand: true },
    });
    if (!property || property.brand !== brand) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  // An owner's decision covers the expense as it was; changing what is charged, or the period
  // it falls in, sends it back for approval.
  const chargeChanged =
    (fields.amount !== undefined && fields.amount !== Number(existing.amount)) ||
    (fields.vatAmount !== undefined && fields.vatAmount !== existingVat) ||
    (fields.propertyId !== undefined && fields.propertyId !== existing.propertyId) ||
    (fields.category !== undefined && fields.category !== existing.category) ||
    (day !== undefined && day.getTime() !== existing.date.getTime());
  const expense = await prisma.expense.update({
    where: { id },
    data: {
      ...fields,
      ...(day ? { date: day } : {}),
      ...(vendor !== undefined ? { vendor: vendor || null } : {}),
      ...(notes !== undefined ? { notes: notes || null } : {}),
      ...(chargeChanged && existing.approvalStatus !== "PENDING"
        ? { approvalStatus: "PENDING", approvalNotes: null, approvedAt: null, approvedByOwnerId: null }
        : {}),
    },
    include: { property: { select: { name: true } } },
  });
  await logAudit("UPDATE", "Expense", id, session.user.id, session.user.name, parsed.data);
  return NextResponse.json(expense);
});

export const DELETE = withErrorHandler(async (_request, { params }) => {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const brand = await getActiveBrand();
  if (!brand) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  const { id } = await params;
  const existing = await findOwnExpense(id, brand);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await prisma.expense.delete({ where: { id } });
  await logAudit("DELETE", "Expense", id, session.user.id, session.user.name, {
    description: existing.description,
    amount: Number(existing.amount),
  });
  return NextResponse.json({ success: true });
});
