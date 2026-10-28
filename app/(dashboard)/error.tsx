"use client";
// Reconstructed from the production build (module 580166).
import {
  ArrowsCounterClockwise,
  Warning,
} from "@phosphor-icons/react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
export default function RootError({ error, reset }) {
  useEffect(() => {
    console.error("Dashboard error boundary caught:", error);
  }, [error]);
  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] p-6 text-center space-y-4">
      <div className="w-16 h-16 bg-red-100 dark:bg-red-950/40 rounded-full flex items-center justify-center mb-4">
        <Warning className="w-8 h-8 text-red-600 dark:text-red-400" />
      </div>
      <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Something went wrong!</h2>
      <p className="text-zinc-500 dark:text-zinc-400 max-w-md">
        We encountered an error loading this section of the dashboard. Please try again.
      </p>
      <Button onClick={() => reset()} className="mt-4 gap-2">
        <ArrowsCounterClockwise className="w-4 h-4" />
        Try again
      </Button>
    </div>
  );
}
