// Reconstructed from the production build (module 688673).
import { redirect } from "next/navigation";
import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { TopBar } from "@/components/layout/TopBar";
import { getActiveBrand } from "@/lib/brand";
import { getDashboardStats } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";
async function RootPage() {
  const a = await getActiveBrand();
  if (!a) {
    redirect("/workspace");
  }
  const [b, c, k, l] = await Promise.all([
    getDashboardStats(a),
    prisma.payment.findMany({
      where: { lease: { unit: { property: { brand: a } } } },
      include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.lease.findMany({
      where: { unit: { property: { brand: a } } },
      include: { tenant: true, unit: { include: { property: true } } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.maintenanceRequest.findMany({
      where: { unit: { property: { brand: a } } },
      include: { unit: { include: { property: true } } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);
  const m = JSON.parse(JSON.stringify(b));
  const n = JSON.parse(JSON.stringify(c));
  const o = JSON.parse(JSON.stringify(k));
  const p = JSON.parse(JSON.stringify(l));
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Dashboard" />
      <DashboardContent
        initialData={m}
        initialPayments={n}
        initialLeases={o}
        initialMaintenance={p}
      />
    </div>
  );
}
export default RootPage;
export const dynamic = "force-dynamic";
