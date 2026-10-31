// Reconstructed from the production build (module 289369).
import { Suspense } from "react";
import { CalendarView } from "@/components/calendar/CalendarView";
import { TopBar } from "@/components/layout/TopBar";

export const metadata = { title: "Calendar" };
export default function CalendarPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Calendar" />
      <Suspense
        fallback={
          <div className="flex items-center justify-center flex-1 text-zinc-400 dark:text-zinc-500 text-sm">
            Loading calendar…
          </div>
        }
      >
        <CalendarView />
      </Suspense>
    </div>
  );
}
