import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getActiveBrand } from "@/lib/brand";
import { EXPENSE_CATEGORIES, firstIssueMessage, isExpenseCategory, parseDateRange } from "@/lib/expenses";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  propertyId: z.string().min(1),
  date: z.string().min(1),
  category: z.enum(EXPENSE_CATEGORIES),
  description: z.string().trim().min(1),
  amount: z.number().positive(),
  vatAmount: z.number().min(0).nullable().optional(),
  vendor: z.string().trim().nullable().optional(),
  notes: z.string().trim().nullable().optional(),
});

/** Lists the workspace's expenses for a year, month or from/to range, optionally per property or category. */
export const GET = withErrorHandler(async (request) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const range = parseDateRange(searchParams);
  if (!range) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
  }
  const propertyId = searchParams.get("propertyId");
  const category = searchParams.get("category");
  if (category && category !== "ALL" && !isExpenseCategory(category)) {
    return NextResponse.json({ error: "Unknown category" }, { status: 400 });
  }
  const brand = await getActiveBrand();
  if (!brand) {
    return NextResponse.json([]);
  }
  const expenses = await prisma.expense.findMany({
    where: {
      date: { gte: range.from, lt: range.to },
      property: { brand },
      ...(propertyId && propertyId !== "ALL" ? { propertyId } : {}),
      ...(category && isExpenseCategory(category) ? { category } : {}),
    },
    include: { property: { select: { name: true } } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(expenses);
});

export const POST = withErrorHandler(async (request) => {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const brand = await getActiveBrand();
  if (!brand) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstIssueMessage(parsed.error) }, { status: 400 });
  }
  const { date, vatAmount, vendor, notes, ...fields } = parsed.data;
  const day = new Date(date);
  if (isNaN(day.getTime())) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  if (vatAmount != null && vatAmount > fields.amount) {
    return NextResponse.json({ error: "VAT cannot be more than the amount" }, { status: 400 });
  }
  const property = await prisma.property.findUnique({
    where: { id: fields.propertyId },
    select: { brand: true },
  });
  if (!property || property.brand !== brand) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }
  const expense = await prisma.expense.create({
    data: {
      ...fields,
      date: day,
      vatAmount: vatAmount ?? null,
      vendor: vendor || null,
      notes: notes || null,
    },
    include: { property: { select: { name: true } } },
  });
  await logAudit("CREATE", "Expense", expense.id, session.user.id, session.user.name, {
    property: expense.property.name,
    category: expense.category,
    amount: Number(expense.amount),
  });
  return NextResponse.json(expense, { status: 201 });
});
