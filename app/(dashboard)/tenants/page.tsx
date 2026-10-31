// Reconstructed from the production build (module 962131).
import { TopBar } from "@/components/layout/TopBar";
import { TenantsList } from "@/components/tenants/TenantsList";

export const metadata = { title: "Tenants" };
export default function TenantsPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Tenants" />
      <TenantsList />
    </div>
  );
}
