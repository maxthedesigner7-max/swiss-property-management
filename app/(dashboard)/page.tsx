// Reconstructed from the production build (module 688673).
import { redirect } from "next/navigation";
import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { TopBar } from "@/components/layout/TopBar";
import { getActiveBrand } from "@/lib/brand";
import { getDashboardStats } from "@/lib/dashboard";
async function RootPage() {
  const a = await getActiveBrand();
  if (!a) {
    redirect("/workspace");
  }
  const b = await getDashboardStats(a);
  const m = JSON.parse(JSON.stringify(b));
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Dashboard" />
      <DashboardContent initialData={m} />
    </div>
  );
}
export default RootPage;
export const dynamic = "force-dynamic";
