// Reconstructed from the production build (module 340296).
import { TopBar } from "@/components/layout/TopBar";
import { TenantForm } from "@/components/tenants/TenantForm";

export const metadata = { title: "Add Tenant" };
export default function NewPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Add Tenant" />
      <TenantForm />
    </div>
  );
}
