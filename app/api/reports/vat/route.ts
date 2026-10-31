import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getCompany } from "@/lib/company";
import { taxPeriodContaining, uaeDayStart, uaeIsoDate } from "@/lib/vat";
import { buildVatReturn, vatReturnCsv } from "@/lib/vat-return";

/**
 * Older VAT report URL (?from&to inclusive, &format=csv). Now built from issued tax
 * invoices and credit notes like /api/vat/return; kept for existing links.
 */
export const GET = withErrorHandler(async (request) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const isoDate = /^\d{4}-\d{2}-\d{2}$/;
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  const current = taxPeriodContaining(new Date(), await getCompany());
  const from = fromParam && isoDate.test(fromParam) ? uaeDayStart(fromParam) : current.from;
  const to =
    toParam && isoDate.test(toParam) ? new Date(uaeDayStart(toParam).getTime() + 24 * 3600 * 1000) : current.to;
  if (to <= from) {
    return NextResponse.json({ error: "The end date must be after the start date" }, { status: 400 });
  }
  const data = await buildVatReturn(from, to);
  if (searchParams.get("format") === "csv") {
    return new NextResponse(vatReturnCsv(data), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="vat-return-${uaeIsoDate(from)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }
  return NextResponse.json(
    {
      period: { from: uaeIsoDate(from), to: uaeIsoDate(new Date(to.getTime() - 1)) },
      outputVat: data.boxes.box12DueTax,
      inputVat: data.boxes.box13Recoverable,
      netVatPayable: data.boxes.box14Payable,
      invoiceCount: data.invoices.length,
      creditNoteCount: data.creditNotes.length,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
});
export const dynamic = "force-dynamic";
