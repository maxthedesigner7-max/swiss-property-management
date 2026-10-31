import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { creditNotePdf, pdfResponseHeaders } from "@/lib/pdf/tax-document-data";
import { prisma } from "@/lib/prisma";

export const GET = withErrorHandler(async (request, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const note = await prisma.taxCreditNote.findUnique({ where: { id }, include: { invoice: true } });
  const brand = await getActiveBrand();
  if (!note || (brand && note.invoice.brand !== brand)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(await creditNotePdf(note)), { headers: pdfResponseHeaders(note.number) });
});
export const runtime = "nodejs";
