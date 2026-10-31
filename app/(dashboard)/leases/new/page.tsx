// Reconstructed from the production build (module 759577).
import { Suspense } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { LeaseForm } from "@/components/leases/LeaseForm";

export const metadata = { title: "New Lease" };
export default function NewPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="New Lease" />
      <Suspense
        fallback={
          <div className="p-6 animate-pulse">
            <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
          </div>
        }
      >
        <LeaseForm />
      </Suspense>
    </div>
  );
}
