// Reconstructed from the production build (module 20596).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { rankVendors, suggestPriority } from "@/lib/maintenance-triage";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const d = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  category: z.enum(["PLUMBING", "ELECTRICAL", "HVAC", "STRUCTURAL", "APPLIANCE", "OTHER"]),
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const a = d.safeParse(t);
  if (!a.success) {
    return NextResponse.json({ error: a.error.flatten() }, { status: 400 });
  }
  const { title, description, category } = a.data;
  const p = suggestPriority({ title: title, description: description, category: category });
  const g = await prisma.vendor.findMany({
    select: {
      id: true,
      name: true,
      trade: true,
      phone: true,
      ratings: { select: { rating: true } },
    },
  });
  const h = g.map((e) => {
    const t = e.ratings.length;
    const a =
      t > 0 ? Math.round((e.ratings.reduce((e, t) => e + t.rating, 0) / t) * 100) / 100 : null;
    return { id: e.id, name: e.name, trade: e.trade, avgRating: a, ratingCount: t };
  });
  const R = rankVendors(h, category);
  const m = new Map(g.map((e) => [e.id, e.phone]));
  return NextResponse.json(
    {
      suggestedPriority: p.priority,
      reason: p.reason,
      signals: p.signals,
      suggestedVendors: R.slice(0, 5).map((e) => ({
        id: e.id,
        name: e.name,
        trade: e.trade,
        phone: m.get(e.id) ?? null,
        avgRating: e.avgRating,
        ratingCount: e.ratingCount,
        isSpecialist: e.isSpecialist,
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
});
export const dynamic = "force-dynamic";
