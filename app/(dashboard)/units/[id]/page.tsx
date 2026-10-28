// Reconstructed from the production build (module 452948).
import { TopBar } from "@/components/layout/TopBar";
import { UnitDetail } from "@/components/properties/UnitDetail";
async function UnitsPage({ params }) {
  const { id } = await params;
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Unit Details" />
      <UnitDetail id={id} />
    </div>
  );
}
export default UnitsPage;
