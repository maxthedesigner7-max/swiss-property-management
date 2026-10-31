// Reconstructed from the production build (module 781251).
import { Suspense } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { ReportsContent } from "@/components/reports/ReportsContent";

export const metadata = { title: "Reports" };
export default function ReportsPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Reports" />
      <Suspense
        fallback={
          <div className="flex-1 p-6 animate-pulse">
            <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
          </div>
        }
      >
        <ReportsContent />
      </Suspense>
    </div>
  );
}
