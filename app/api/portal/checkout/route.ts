// Reconstructed from the production build (module 70714).
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
const d = z.object({ paymentId: z.string().min(1) });
const p = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
export const POST = withErrorHandler(async (e) => {
  let t;
  const r = await getPortalSession();
  if (!r) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!p) {
    return NextResponse.json({ error: "Payment service not configured" }, { status: 503 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const i = d.safeParse(t);
  if (!i.success) {
    return NextResponse.json({ error: "Missing or invalid paymentId" }, { status: 400 });
  }
  const { paymentId } = i.data;
  const l = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  });
  if (!l) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }
  if (l.lease.tenant.id !== r.tenantId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (l.status === "PAID") {
    return NextResponse.json({ error: "Already paid" }, { status: 400 });
  }
  const u = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const c = Math.round(100 * Number(l.amount));
  const h = await p.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "aed",
          product_data: {
            name: `Rent — ${l.lease.unit.property.name} Unit ${l.lease.unit.unitNumber}`,
            description: `Due ${new Date(l.dueDate).toLocaleDateString("en-AE", { day: "2-digit", month: "long", year: "numeric" })}`,
          },
          unit_amount: c,
        },
        quantity: 1,
      },
    ],
    metadata: { paymentId: l.id, tenantId: r.tenantId },
    success_url: `${u}/portal/dashboard?tab=payments&paid=1`,
    cancel_url: `${u}/portal/dashboard?tab=payments`,
  });
  await prisma.payment.update({ where: { id: paymentId }, data: { stripeSessionId: h.id } });
  return NextResponse.json({ url: h.url });
});
