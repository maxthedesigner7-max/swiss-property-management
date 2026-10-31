// Reconstructed from the production build (module 858722).
import { TopBar } from "@/components/layout/TopBar";
import { PropertyForm } from "@/components/properties/PropertyForm";
import { getActiveBrand } from "@/lib/brand";

export const metadata = { title: "Add Property" };
async function NewPage() {
  const a = await getActiveBrand();
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Add Property" />
      <PropertyForm defaultBrand={a ?? undefined} />
    </div>
  );
}
export default NewPage;
