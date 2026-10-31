import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { leasesToReview } from "@/lib/vat-return";

/** Active leases whose VAT treatment differs from the usual one for their unit type. */
export const GET = withErrorHandler(async () => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ data: await leasesToReview() }, { headers: { "Cache-Control": "no-store" } });
});
export const dynamic = "force-dynamic";
