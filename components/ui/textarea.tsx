import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex min-h-[80px] w-full rounded-xl border border-zinc-200 bg-[var(--dash-card)] px-3 py-2 text-sm text-zinc-900 shadow-sm transition-[border-color,box-shadow] placeholder:text-zinc-400 focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/15 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-zinc-100 dark:placeholder:text-zinc-500",
      className,
    )}
    ref={ref}
    {...props}
  />
  ),
);
Textarea.displayName = "Textarea";
