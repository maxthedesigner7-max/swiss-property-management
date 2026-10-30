import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { balanceOf } from "@/lib/payments";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
const checkoutSchema = z.object({ paymentId: z.string().min(1) });
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
/** Starts a Stripe card checkout for what the tenant still owes on one payment. */
export const POST = withErrorHandler(async (request) => {
  let body;
  const portalSession = await getPortalSession();
  if (!portalSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!stripe) {
    return NextResponse.json({ error: "Payment service not configured" }, { status: 503 });
  }
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing or invalid paymentId" }, { status: 400 });
  }
  const { paymentId } = parsed.data;
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  });
  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }
  if (payment.lease.tenant.id !== portalSession.tenantId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  // A part-paid bill is charged only the rest.
  const balance = balanceOf(payment);
  if (payment.status === "PAID" || balance <= 0) {
    return NextResponse.json({ error: "Already paid" }, { status: 400 });
  }
  const appUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const dueDate = new Date(payment.dueDate).toLocaleDateString("en-AE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  let checkout;
  try {
    checkout = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "aed",
            product_data: {
              name: `Rent — ${payment.lease.unit.property.name} Unit ${payment.lease.unit.unitNumber}`,
              description:
                payment.status === "PARTIAL" ? `Remaining balance, due ${dueDate}` : `Due ${dueDate}`,
            },
            unit_amount: Math.round(100 * balance),
          },
          quantity: 1,
        },
      ],
      metadata: { paymentId: payment.id, tenantId: portalSession.tenantId },
      success_url: `${appUrl}/portal/dashboard?tab=payments&paid=1`,
      cancel_url: `${appUrl}/portal/dashboard?tab=payments`,
    });
  } catch (error) {
    console.error("[stripe] Could not create checkout session:", error);
    return NextResponse.json(
      { error: "The card payment service is unavailable right now. Please try again later." },
      { status: 502 },
    );
  }
  await prisma.payment.update({ where: { id: paymentId }, data: { stripeSessionId: checkout.id } });
  return NextResponse.json({ url: checkout.url });
});
