import { TopBar } from "@/components/layout/TopBar";
import { MaintenanceDetail } from "@/components/maintenance/MaintenanceDetail";

export default async function MaintenanceRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Maintenance Request" />
      <MaintenanceDetail id={id} />
    </div>
  );
}
