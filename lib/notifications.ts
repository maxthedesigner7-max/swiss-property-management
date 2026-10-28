// Reconstructed from the production build (module 553123).
import { sendLeaseExpiringEmail, sendPaymentOverdueEmail } from "@/lib/email";
import { NotifyTemplates, sendTenantNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
function o(e, t) {
  return Math.floor((t.getTime() - e.getTime()) / 864e5);
}
export async function generateNotifications() {
  const e = new Date();
  const t = new Date(e.getTime() + 2592e6);
  const a = new Date(e.getTime() - 864e5);
  const s = new Date(e.getTime() - 2592e6);
  await prisma.notification.deleteMany({ where: { createdAt: { lt: s } } });
  let l = 0;
  for (let t of await prisma.payment.findMany({
    where: { status: { in: ["PENDING", "OVERDUE"] }, dueDate: { lt: e } },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  })) {
    await prisma.payment.update({ where: { id: t.id }, data: { status: "OVERDUE" } });
    const a = "Payment Overdue";
    if (
      await prisma.notification.findFirst({
        where: { type: "PAYMENT_OVERDUE", title: a, link: `/payments/${t.id}` },
      })
    ) {
      continue;
    }
    const s = t.lease.tenant;
    const p = t.lease.unit;
    const d = o(t.dueDate, e);
    const u = Number(t.amount).toLocaleString("en-AE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    await prisma.notification.create({
      data: {
        type: "PAYMENT_OVERDUE",
        title: a,
        message: `Payment of AED ${u} from ${s.firstName} ${s.lastName} for Unit ${p.unitNumber} (${p.property.name}) is overdue by ${d} day${d !== 1 ? "s" : ""}`,
        link: `/payments/${t.id}`,
      },
    });
    l++;
    if (s.email) {
      try {
        await sendPaymentOverdueEmail({
          tenantEmail: s.email,
          tenantName: `${s.firstName} ${s.lastName}`,
          amount: u,
          unitNumber: p.unitNumber,
          propertyName: p.property.name,
          daysOverdue: d,
        });
      } catch {}
    }
    if (s.phone) {
      sendTenantNotification(
        s.phone,
        NotifyTemplates.paymentOverdue({
          tenantName: `${s.firstName} ${s.lastName}`,
          amount: u,
          unitNumber: p.unitNumber,
          propertyName: p.property.name,
          daysOverdue: d,
        }),
      ).catch(() => {});
    }
  }
  for (let a of await prisma.lease.findMany({
    where: { status: "ACTIVE", endDate: { gte: e, lte: t } },
    include: { tenant: true, unit: { include: { property: true } } },
  })) {
    const e = "Lease Expiring Soon";
    if (
      await prisma.notification.findFirst({
        where: { type: "LEASE_EXPIRING", title: e, link: `/leases/${a.id}` },
      })
    ) {
      continue;
    }
    const t = a.tenant;
    const i = a.unit;
    const s = a.endDate
      ? new Intl.DateTimeFormat("en-AE", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }).format(new Date(a.endDate))
      : "unknown";
    await prisma.notification.create({
      data: {
        type: "LEASE_EXPIRING",
        title: e,
        message: `${t.firstName} ${t.lastName}'s lease for Unit ${i.unitNumber}, ${i.property.name} expires on ${s}`,
        link: `/leases/${a.id}`,
      },
    });
    l++;
    if (t.email) {
      try {
        await sendLeaseExpiringEmail({
          tenantEmail: t.email,
          tenantName: `${t.firstName} ${t.lastName}`,
          unitNumber: i.unitNumber,
          propertyName: i.property.name,
          endDate: s,
        });
      } catch {}
    }
  }
  for (let t of await prisma.maintenanceRequest.findMany({
    where: { status: { in: ["OPEN", "IN_PROGRESS"] }, reportedDate: { lt: a } },
    include: { unit: { include: { property: true } } },
  })) {
    const a = "Maintenance Overdue";
    if (
      await prisma.notification.findFirst({
        where: { type: "MAINTENANCE_PENDING", title: a, link: `/maintenance/${t.id}` },
      })
    ) {
      continue;
    }
    const r = t.unit;
    const i = o(t.reportedDate, e);
    await prisma.notification.create({
      data: {
        type: "MAINTENANCE_PENDING",
        title: a,
        message: `${t.title} at Unit ${r.unitNumber}, ${r.property.name} has been open for ${i} day${i !== 1 ? "s" : ""}`,
        link: `/maintenance/${t.id}`,
      },
    });
    l++;
  }
  return l;
}
