// Reconstructed from the production build (module 209946).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { daysOverdue } from "@/lib/arrears";
import { MAX_DUNNING_STAGE, nextDunningStep } from "@/lib/dunning";
import { NotifyTemplates, sendTenantNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { sendPushToTenant } from "@/lib/push";
export const GET = withErrorHandler(async (e) => {
  const t = process.env.CRON_SECRET;
  const r = e.headers.get("authorization");
  if (!t || r !== `Bearer ${t}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const s = new Date();
  const d = await prisma.payment.findMany({
    where: {
      status: "OVERDUE",
      dunningStage: { lt: MAX_DUNNING_STAGE },
      lease: { paymentPlans: { none: { status: "ACTIVE" } } },
    },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  });
  let p = 0;
  let c = 0;
  let m = 0;
  for (let e of d) {
    const t = daysOverdue(e.dueDate, s);
    const r = nextDunningStep(t, e.dunningStage);
    if (!r) {
      m++;
      continue;
    }
    const a = e.lease.tenant;
    const d = Number(e.amount).toFixed(2);
    const h = NotifyTemplates.paymentOverdue({
      tenantName: `${a.firstName} ${a.lastName}`,
      amount: d,
      unitNumber: e.lease.unit.unitNumber,
      propertyName: e.lease.unit.property.name,
      daysOverdue: t,
    });
    let y = "SYSTEM";
    let g = "SENT";
    if (r.action === "manager_alert") {
      await prisma.notification.create({
        data: {
          type: "PAYMENT_OVERDUE",
          title: `Escalation: ${a.firstName} ${a.lastName} — ${t} days overdue`,
          message: `AED ${d} for Unit ${e.lease.unit.unitNumber} at ${e.lease.unit.property.name} is ${t} days overdue and has reached the manager-alert stage.`,
          link: `/payments/${e.id}`,
          userId: null,
        },
      });
      y = "SYSTEM";
    } else {
      const e = await sendTenantNotification(a.phone, h);
      if (e === "whatsapp") {
        y = "WHATSAPP";
      } else {
        if (e === "sms") {
          y = "SMS";
        } else {
          y = "SYSTEM";
          g = "FAILED";
        }
      }
      if (r.action === "notify_push") {
        await sendPushToTenant(a.id, { title: "Rent overdue", body: h, url: "/portal/dashboard" });
      }
    }
    await prisma.$transaction([
      prisma.collectionActivity.create({
        data: { paymentId: e.id, stage: r.stage, channel: y, outcome: g, detail: r.label },
      }),
      prisma.payment.update({ where: { id: e.id }, data: { dunningStage: r.stage } }),
    ]);
    if (g === "SENT") {
      p++;
    } else {
      c++;
    }
  }
  return NextResponse.json({
    processed: d.length,
    fired: p,
    failed: c,
    skipped: m,
    at: s.toISOString(),
  });
});
export const dynamic = "force-dynamic";
