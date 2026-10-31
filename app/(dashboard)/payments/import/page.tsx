// Reconstructed from the production build (module 501405).
import { Suspense } from "react";
import { BulkImportPage } from "@/components/payments/BulkImportPage";

export const metadata = { title: "Import Payments" };
export default function ImportPage() {
  return (
    <Suspense fallback={<div className="p-6 text-zinc-500 dark:text-zinc-400">Loading...</div>}>
      <BulkImportPage />
    </Suspense>
  );
}
