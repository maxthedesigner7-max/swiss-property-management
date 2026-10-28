"use client";
// Reconstructed from the production build (module 166509).
import { use, useEffect, useState } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { TenantForm } from "@/components/tenants/TenantForm";
export default function EditPage({ params }) {
  const { id } = use(params);
  const [l, s] = useState(null);
  useEffect(() => {
    fetch(`/api/tenants/${id}`)
      .then((e) => e.json())
      .then(s);
  }, [id]);
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Edit Tenant" />
      {l ? (
        <TenantForm tenant={l} />
      ) : (
        <div className="p-6 animate-pulse">
          <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
        </div>
      )}
    </div>
  );
}
