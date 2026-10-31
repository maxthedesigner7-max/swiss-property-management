// Reconstructed from the production build (module 4066).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { CacheKeys, cache } from "@/lib/cache";
import { getDashboardStats } from "@/lib/dashboard";
export const GET = withErrorHandler(async (request: Request) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const brand = await getActiveBrand();
  if (!brand) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  const load = async () => ({ stats: await getDashboardStats(brand) });
  // ?fresh=1 (sent right after the dashboard records a payment or bill) skips the 2-minute cache.
  if (new URL(request.url).searchParams.get("fresh") === "1") {
    const body = await load();
    await cache.set(CacheKeys.dashboard(brand), body, 120);
    return NextResponse.json(body);
  }
  return NextResponse.json(await cache.wrap(CacheKeys.dashboard(brand), load, 120));
});
