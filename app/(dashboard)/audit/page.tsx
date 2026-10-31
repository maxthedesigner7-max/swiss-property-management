// Reconstructed from the production build (module 234137).
import { Suspense } from "react";
import { AuditLogPage } from "@/components/audit/AuditLogPage";

export const metadata = { title: "Audit Log" };
export default function AuditPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-zinc-500 dark:text-zinc-400">Loading audit log…</div>}
    >
      <AuditLogPage />
    </Suspense>
  );
}
