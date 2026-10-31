"use client";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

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
      onPointerMove={
        interactive
          ? (event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
              event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
            }
          : undefined
      }
      className={cn("dash-card", interactive && "dash-card--interactive", className)}
    >
      {children}
    </div>
  );
}
