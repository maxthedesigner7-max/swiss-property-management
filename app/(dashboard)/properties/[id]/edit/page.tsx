// Reconstructed from the production build (module 62549).
import { TopBar } from "@/components/layout/TopBar";
import { PropertyEditClient } from "@/components/properties/PropertyEditClient";
async function EditPage({ params }) {
  const { id } = await params;
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Edit Property" />
      <PropertyEditClient id={id} />
    </div>
  );
}
export default EditPage;
