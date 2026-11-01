import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Colour only where it means something: good (paid), critical (overdue), warning (pending), neutral. */
export type PillTone = "good" | "critical" | "warning" | "neutral";

const TONES: Record<PillTone, string> = {
  good: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  critical: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  warning: "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  neutral: "bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-300",
};
const DOTS: Record<PillTone, string> = {
  good: "bg-emerald-600 dark:bg-emerald-400",
  critical: "bg-red-600 dark:bg-red-400",
  warning: "bg-amber-600 dark:bg-amber-400",
  neutral: "bg-zinc-500",
};

/** A rounded label: a status always has words (and a dot or icon), never colour alone. */
export function Pill({
  tone,
  icon,
  dot = false,
  small = false,
  className,
  children,
}: {
  tone: PillTone;
  icon?: ReactNode;
  dot?: boolean;
  small?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-full font-semibold [&_svg]:h-3 [&_svg]:w-3",
        small ? "h-[22px] gap-1.5 px-2.5 text-xs" : "h-6 gap-1 px-2.5 text-[12.5px]",
        TONES[tone],
        className,
      )}
    >
      {dot && <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", DOTS[tone])} />}
      {icon}
      {children}
    </span>
  );
}
