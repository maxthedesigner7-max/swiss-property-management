import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { CacheKeys, cache } from "@/lib/cache";
import { getNavSummary } from "@/lib/dashboard";

/** Menu counts and this month's rent for the app shell (sidebar badges and rent card). */
export const GET = withErrorHandler(async () => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const brand = await getActiveBrand();
  if (!brand) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  return NextResponse.json(await cache.wrap(CacheKeys.navSummary(brand), () => getNavSummary(brand), 60));
});
