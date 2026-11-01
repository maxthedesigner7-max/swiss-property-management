import { redirect } from "next/navigation";
import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { getActiveBrand } from "@/lib/brand";
import { getDashboardStats } from "@/lib/dashboard";

export const metadata = { title: "Dashboard" };

/** The dashboard: title bar, key figures, property cards, rent chart and collections. */
async function RootPage() {
  const brand = await getActiveBrand();
  if (!brand) {
    redirect("/workspace");
  }
  const stats = await getDashboardStats(brand);
  return (
    <div className="flex h-full flex-col">
      <DashboardContent initialData={JSON.parse(JSON.stringify(stats))} />
    </div>
  );
}
export default RootPage;
export const dynamic = "force-dynamic";
