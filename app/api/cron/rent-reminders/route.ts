// Reconstructed from the production build (module 127374).
import { addDays, endOfDay, startOfDay } from "date-fns";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { sendRentDueReminderEmail } from "@/lib/email";
import { NotifyTemplates, sendTenantNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { sendPushToTenant } from "@/lib/push";
export const GET = withErrorHandler(async (e) => {
  const t = process.env.CRON_SECRET;
  const r = e.headers.get("authorization");
  if (!t || r !== `Bearer ${t}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const u = startOfDay(addDays(new Date(), 3));
  const c = endOfDay(u);
  const m = await prisma.payment.findMany({
    where: { status: "PENDING", dueDate: { gte: u, lte: c }, reminderSentAt: null },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  });
  let y = 0;
  let f = 0;
  for (let e of m) {
    const t = e.lease.tenant;
    if (!t.email) {
      f++;
      continue;
    }
    if (
      await sendRentDueReminderEmail({
        tenantEmail: t.email,
        tenantName: `${t.firstName} ${t.lastName}`,
        amount: Number(e.amount).toFixed(2),
        unitNumber: e.lease.unit.unitNumber,
        propertyName: e.lease.unit.property.name,
        dueDate: e.dueDate.toLocaleDateString("en-AE", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }),
        daysUntilDue: 3,
      })
    ) {
      await prisma.payment.update({ where: { id: e.id }, data: { reminderSentAt: new Date() } });
      sendPushToTenant(t.id, {
        title: "Rent Due in 3 Days",
        body: `AED ${Number(e.amount).toLocaleString()} for Unit ${e.lease.unit.unitNumber} is due on ${e.dueDate.toLocaleDateString("en-AE", { day: "2-digit", month: "short" })}.`,
        url: "/portal/dashboard?tab=payments",
        tag: "rent-reminder",
      }).catch(() => {});
      if (t.phone) {
        sendTenantNotification(
          t.phone,
          NotifyTemplates.rentDue({
            tenantName: `${t.firstName} ${t.lastName}`,
            amount: Number(e.amount).toFixed(2),
            unitNumber: e.lease.unit.unitNumber,
            propertyName: e.lease.unit.property.name,
            dueDate: e.dueDate.toLocaleDateString("en-AE", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            }),
            daysUntilDue: 3,
          }),
        ).catch(() => {});
      }
      y++;
    }
  }
  return NextResponse.json({ sent: y, skipped: f, total: m.length });
});
