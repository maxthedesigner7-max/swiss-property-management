// Reconstructed from the production build (module 34510).
import { TopBar } from "@/components/layout/TopBar";
import { LeaseDetail } from "@/components/leases/LeaseDetail";

export const metadata = { title: "Lease Details" };
async function LeasesPage({ params }) {
  const { id } = await params;
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Lease Details" />
      <LeaseDetail id={id} />
    </div>
  );
}
export default LeasesPage;
