// Reconstructed from the production build (module 732209).
import { CollectionsDashboard } from "@/components/collections/CollectionsDashboard";
import { TopBar } from "@/components/layout/TopBar";
export default function CollectionsPage() {
  return (
    <div className="flex h-full flex-col">
      <TopBar title="Collections" subtitle="Who owes what, and who's most likely to fall behind." />
      <CollectionsDashboard />
    </div>
  );
}
export const metadata = { title: "Collections | Swiss Properties" };
