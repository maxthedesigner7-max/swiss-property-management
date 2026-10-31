// Reconstructed from the production build (module 513529).
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PortalDashboard } from "@/components/portal/PortalDashboard";
import { getPortalSession } from "@/lib/portal-auth";

export const metadata = { title: "My Home" };
async function DashboardPage() {
  if (!(await getPortalSession())) {
    redirect("/portal/login");
  }
  return (
    <Suspense
      fallback={
        <div className="p-6 animate-pulse">
          <div className="h-48 bg-gray-200 rounded-lg" />
        </div>
      }
    >
      <PortalDashboard />
    </Suspense>
  );
}
export default DashboardPage;
