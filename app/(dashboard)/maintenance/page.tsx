import { TopBar } from "@/components/layout/TopBar";
import { MaintenanceList } from "@/components/maintenance/MaintenanceList";

export default function MaintenancePage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Maintenance" subtitle="Repair requests from tenants and staff" />
      <MaintenanceList />
    </div>
  );
}
