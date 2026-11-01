import { sendLeaseExpiringEmail, sendPaymentOverdueEmail } from "@/lib/email";
import { NotifyTemplates, sendTenantNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
function daysBetween(from: Date, to: Date) {
  return Math.floor((to.getTime() - from.getTime()) / 864e5);
}
/**
 * Daily notification sweep: marks past-due payments OVERDUE and creates a dashboard
 * notification for each overdue payment and lease expiring within 30 days (each only
 * once; tenants are also emailed/messaged about them). Notifications older than 30 days
 * are deleted. Returns how many notifications were created.
 */
export async function generateNotifications() {
  const now = new Date();
  const in30Days = new Date(now.getTime() + 2592e6);
  const thirtyDaysAgo = new Date(now.getTime() - 2592e6);
  await prisma.notification.deleteMany({ where: { createdAt: { lt: thirtyDaysAgo } } });
  // Maintenance requests were removed from the app (2026-11-01): clear their old alerts, whose
  // links pointed at a page that no longer exists.
  await prisma.notification.deleteMany({ where: { type: "MAINTENANCE_PENDING" } });
  let createdCount = 0;
  for (let payment of await prisma.payment.findMany({
    where: { status: { in: ["PENDING", "OVERDUE"] }, dueDate: { lt: now } },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  })) {
    // Conditional: the bill may have been paid since it was read (the sweep also runs in the
    // background when the payments list opens) and must not be flipped back to OVERDUE.
    const marked = await prisma.payment.updateMany({
      where: { id: payment.id, status: { in: ["PENDING", "OVERDUE"] } },
      data: { status: "OVERDUE" },
    });
    if (marked.count === 0) {
      continue;
    }
    const title = "Payment Overdue";
    if (
      await prisma.notification.findFirst({
        where: { type: "PAYMENT_OVERDUE", title: title, link: `/payments/${payment.id}` },
      })
    ) {
      continue;
    }
    const tenant = payment.lease.tenant;
    const unit = payment.lease.unit;
    const daysOverdue = daysBetween(payment.dueDate, now);
    const amount = Number(payment.amount).toLocaleString("en-AE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    await prisma.notification.create({
      data: {
        type: "PAYMENT_OVERDUE",
        title: title,
        message: `Payment of AED ${amount} from ${tenant.firstName} ${tenant.lastName} for Unit ${unit.unitNumber} (${unit.property.name}) is overdue by ${daysOverdue} day${daysOverdue !== 1 ? "s" : ""}`,
        link: `/payments/${payment.id}`,
      },
    });
    createdCount++;
    if (tenant.email) {
      try {
        await sendPaymentOverdueEmail({
          tenantEmail: tenant.email,
          tenantName: `${tenant.firstName} ${tenant.lastName}`,
          amount: amount,
          unitNumber: unit.unitNumber,
          propertyName: unit.property.name,
          daysOverdue: daysOverdue,
        });
      } catch {}
    }
    if (tenant.phone) {
      sendTenantNotification(
        tenant.phone,
        NotifyTemplates.paymentOverdue({
          tenantName: `${tenant.firstName} ${tenant.lastName}`,
          amount: amount,
          unitNumber: unit.unitNumber,
          propertyName: unit.property.name,
          daysOverdue: daysOverdue,
        }),
      ).catch(() => {});
    }
  }
  for (let lease of await prisma.lease.findMany({
    where: { status: "ACTIVE", endDate: { gte: now, lte: in30Days } },
    include: { tenant: true, unit: { include: { property: true } } },
  })) {
    const title = "Lease Expiring Soon";
    if (
      await prisma.notification.findFirst({
        where: { type: "LEASE_EXPIRING", title: title, link: `/leases/${lease.id}` },
      })
    ) {
      continue;
    }
    const tenant = lease.tenant;
    const unit = lease.unit;
    const endDate = lease.endDate
      ? new Intl.DateTimeFormat("en-AE", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }).format(new Date(lease.endDate))
      : "unknown";
    await prisma.notification.create({
      data: {
        type: "LEASE_EXPIRING",
        title: title,
        message: `${tenant.firstName} ${tenant.lastName}'s lease for Unit ${unit.unitNumber}, ${unit.property.name} expires on ${endDate}`,
        link: `/leases/${lease.id}`,
      },
    });
    createdCount++;
    if (tenant.email) {
      try {
        await sendLeaseExpiringEmail({
          tenantEmail: tenant.email,
          tenantName: `${tenant.firstName} ${tenant.lastName}`,
          unitNumber: unit.unitNumber,
          propertyName: unit.property.name,
          endDate: endDate,
        });
      } catch {}
    }
  }
  return createdCount;
}
