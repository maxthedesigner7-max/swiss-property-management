import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { getDashboardStats } from "@/lib/dashboard";

export const metadata = { title: "Dashboard" };

/** The dashboard: its hero banner replaces the usual page title bar. */
async function RootPage() {
  const brand = await getActiveBrand();
  if (!brand) {
    redirect("/workspace");
  }
  const [stats, session] = await Promise.all([getDashboardStats(brand), getServerSession(authOptions)]);
  return (
    <div className="flex h-full flex-col">
      <DashboardContent initialData={JSON.parse(JSON.stringify(stats))} userName={session?.user?.name ?? null} />
    </div>
  );
}
export default RootPage;
export const dynamic = "force-dynamic";
