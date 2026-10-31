"use client";
import type { HTMLAttributes, PointerEvent } from "react";
import { cn } from "@/lib/utils";

/** Moves an interactive card's hover light to the pointer (read by .dash-card--interactive::before). */
export function trackSpotlight(event: PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
}

/** A dashboard surface. `interactive` adds a hover lift and a soft light that follows the pointer. */
export function DashCard({
  interactive = false,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      {...props}
      onPointerMove={interactive ? trackSpotlight : undefined}
      className={cn("dash-card", interactive && "dash-card--interactive", className)}
    >
      {children}
    </div>
  );
}
