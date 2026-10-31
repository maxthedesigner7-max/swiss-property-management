// Reconstructed from the production build (module 979884).
import { TopBar } from "@/components/layout/TopBar";
import { LeasesList } from "@/components/leases/LeasesList";

export const metadata = { title: "Leases" };
export default function LeasesPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Leases" />
      <LeasesList />
    </div>
  );
}
