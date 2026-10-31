// Reconstructed from the production build (module 172836).
import { TopBar } from "@/components/layout/TopBar";
import { PropertyDetail } from "@/components/properties/PropertyDetail";

export const metadata = { title: "Property Details" };
async function PropertiesPage({ params }) {
  const { id } = await params;
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Property Details" />
      <PropertyDetail id={id} />
    </div>
  );
}
export default PropertiesPage;
