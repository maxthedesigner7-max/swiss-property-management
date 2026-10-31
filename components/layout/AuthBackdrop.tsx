import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The full-screen midnight backdrop (the dashboard hero's look) behind the sign-in and password pages. */
export function AuthBackdrop({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("dash-hero dash-hero--flush flex min-h-screen items-center justify-center p-4", className)}>
      <span aria-hidden="true" className="dash-hero-glow -left-24 -top-32 h-96 w-96 bg-sky-400/30" />
      <span aria-hidden="true" className="dash-hero-glow -bottom-40 -right-24 h-[28rem] w-[28rem] bg-fuchsia-500/25 [animation-delay:-6s]" />
      <span aria-hidden="true" className="dash-hero-glow -top-40 left-1/3 h-80 w-80 bg-violet-500/30 [animation-delay:-11s]" />
      <span aria-hidden="true" className="dash-hero-glow bottom-10 left-10 h-64 w-64 bg-amber-400/15 [animation-delay:-3s]" />
      {/* The hero sets white text; the card inside reads in the normal text colours. */}
      <div className="contents text-zinc-900 dark:text-zinc-100">{children}</div>
    </div>
  );
}
