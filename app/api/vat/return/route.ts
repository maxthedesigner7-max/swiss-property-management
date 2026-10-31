import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getCompany } from "@/lib/company";
import { returnDueDate, taxPeriodContaining, uaeDayStart, uaeIsoDate } from "@/lib/vat";
import { buildVatReturn, vatReturnCsv } from "@/lib/vat-return";

/**
 * GET ?date=YYYY-MM-DD — the tax period containing that day (default: the current one),
 * or ?from=YYYY-MM-DD&to=YYYY-MM-DD (to exclusive). &format=csv for a download.
 * Company-wide (both brands file under one TRN).
 */
export const GET = withErrorHandler(async (request) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const company = await getCompany();
  const isoDate = /^\d{4}-\d{2}-\d{2}$/;
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  let period;
  if (fromParam && toParam) {
    if (!isoDate.test(fromParam) || !isoDate.test(toParam)) {
      return NextResponse.json({ error: "Dates must be YYYY-MM-DD" }, { status: 400 });
    }
    period = { from: uaeDayStart(fromParam), to: uaeDayStart(toParam) };
    if (period.to <= period.from) {
      return NextResponse.json({ error: "The end date must be after the start date" }, { status: 400 });
    }
  } else {
    const dateParam = searchParams.get("date");
    if (dateParam && !isoDate.test(dateParam)) {
      return NextResponse.json({ error: "Dates must be YYYY-MM-DD" }, { status: 400 });
    }
    period = taxPeriodContaining(dateParam ? uaeDayStart(dateParam) : new Date(), company);
  }
  const data = await buildVatReturn(period.from, period.to);
  if (searchParams.get("format") === "csv") {
    return new NextResponse(vatReturnCsv(data), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="vat-return-${uaeIsoDate(period.from)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }
  // The periods around this one, for the period picker.
  const periods = [];
  let cursor = taxPeriodContaining(new Date(), company);
  for (let index = 0; index < 8; index++) {
    periods.push({ from: uaeIsoDate(cursor.from), to: uaeIsoDate(cursor.to), dueDate: uaeIsoDate(returnDueDate(cursor.to)) });
    cursor = taxPeriodContaining(new Date(cursor.from.getTime() - 24 * 3600 * 1000), company);
  }
  return NextResponse.json({ ...data, periods }, { headers: { "Cache-Control": "no-store" } });
});
export const dynamic = "force-dynamic";
