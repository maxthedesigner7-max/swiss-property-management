// Reconstructed from the production build (module 840525).
import { TopBar } from "@/components/layout/TopBar";
import { TenantDetail } from "@/components/tenants/TenantDetail";

export const metadata = { title: "Tenant Details" };
async function TenantsPage({ params }) {
  const { id } = await params;
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Tenant Details" />
      <TenantDetail id={id} />
    </div>
  );
}
export default TenantsPage;
