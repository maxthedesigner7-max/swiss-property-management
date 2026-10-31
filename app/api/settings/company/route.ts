import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { clearCompanyCache, getCompany } from "@/lib/company";
import { prisma } from "@/lib/prisma";
import { normalizeTrn, uaeDayStart, uaeIsoDate } from "@/lib/vat";

const settingsSchema = z
  .object({
    legalName: z.string().trim().min(2).max(200),
    address: z.string().trim().min(5).max(300),
    phone: z.string().trim().min(5).max(40),
    email: z.string().trim().email().max(200),
    website: z.string().trim().max(200),
    vatRegistered: z.boolean(),
    trn: z.string().trim().max(30).nullable().optional(),
    vatEffectiveDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .optional(),
    vatReturnPeriod: z.enum(["MONTHLY", "QUARTERLY"]),
    vatPeriodStartMonth: z.number().int().min(1).max(12),
  })
  .superRefine((value, context) => {
    if (value.trn && !normalizeTrn(value.trn)) {
      context.addIssue({ code: "custom", path: ["trn"], message: "A TRN has 15 digits." });
    }
    if (value.vatRegistered && (!value.trn || !value.vatEffectiveDate)) {
      context.addIssue({
        code: "custom",
        path: ["vatRegistered"],
        message: "To switch VAT on, enter the TRN and the registration's effective date.",
      });
    }
  });

function serialize(company: Awaited<ReturnType<typeof getCompany>>) {
  return {
    ...company,
    vatEffectiveDate: company.vatEffectiveDate ? uaeIsoDate(company.vatEffectiveDate) : null,
  };
}

export const GET = withErrorHandler(async () => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(serialize(await getCompany()), { headers: { "Cache-Control": "no-store" } });
});

/** Admins only: company details and the VAT registration. */
export const PUT = withErrorHandler(async (request) => {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only admins can change company and VAT settings." }, { status: 403 });
  }
  const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: issue?.message ?? "Invalid settings", field: issue?.path?.[0] }, { status: 400 });
  }
  const { trn, vatEffectiveDate, ...fields } = parsed.data;
  const before = await getCompany();
  const data = {
    ...fields,
    trn: trn ? normalizeTrn(trn) : null,
    vatEffectiveDate: vatEffectiveDate ? uaeDayStart(vatEffectiveDate) : null,
    updatedBy: session.user.name ?? session.user.email ?? null,
  };
  // Once tax invoices exist, the TRN and VAT start date they were issued under are fixed.
  const issued = await prisma.taxInvoice.count();
  if (issued > 0) {
    const trnChanged = before.trn && data.trn !== before.trn;
    const dateChanged =
      before.vatEffectiveDate && data.vatEffectiveDate?.getTime() !== new Date(before.vatEffectiveDate).getTime();
    if (trnChanged || dateChanged || !data.vatRegistered) {
      return NextResponse.json(
        {
          error: `${issued} tax invoice${issued === 1 ? " has" : "s have"} already been issued under this registration, so the TRN, effective date and VAT status can't be changed here.`,
        },
        { status: 409 },
      );
    }
  }
  const saved = await prisma.companySettings.upsert({
    where: { id: "default" },
    create: { id: "default", ...data },
    update: data,
  });
  clearCompanyCache();
  await logAudit("UPDATE", "CompanySettings", "default", session.user.id, session.user.name, {
    changed: Object.keys(data).filter(
      (key) => JSON.stringify((before as Record<string, unknown>)[key]) !== JSON.stringify((data as Record<string, unknown>)[key]),
    ),
    vatRegistered: data.vatRegistered,
  });
  return NextResponse.json(serialize(saved));
});
