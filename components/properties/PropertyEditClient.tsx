"use client";
// Reconstructed from the production build (module 651743).
import { useEffect, useState } from "react";
import { PropertyForm } from "@/components/properties/PropertyForm";
export function PropertyEditClient({ id }) {
  const [r, s] = useState(null);
  useEffect(() => {
    fetch(`/api/properties/${id}`)
      .then((e) => e.json())
      .then(s);
  }, [id]);
  return r ? (
    <PropertyForm property={r} />
  ) : (
    <div className="p-6 animate-pulse">
      <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
    </div>
  );
}
