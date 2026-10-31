// Reconstructed from the production build (module 651162).
import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { PropertiesList } from "@/components/properties/PropertiesList";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Properties" };
async function PropertiesPage() {
  const a = await getActiveBrand();
  if (!a) {
    redirect("/workspace");
  }
  const b = await prisma.property.findMany({
    where: { brand: a },
    include: { units: true },
    orderBy: { createdAt: "desc" },
  });
  const c = JSON.parse(JSON.stringify(b));
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Properties" />
      <PropertiesList initialProperties={c} />
    </div>
  );
}
export default PropertiesPage;
export const dynamic = "force-dynamic";
