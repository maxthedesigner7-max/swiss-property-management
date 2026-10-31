"use client";
import type { CSSProperties, ReactNode } from "react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { DashCard } from "@/components/ui/dash-card";
import { cn } from "@/lib/utils";

export type StatTone = "blue" | "emerald" | "rose" | "amber" | "violet" | "sky" | "zinc";

// Formal look (2026-11-01): one quiet grey chip for every tone; colour is kept for status badges.
const NEUTRAL_CHIP = "bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-200 dark:bg-white/[0.06] dark:text-zinc-300 dark:ring-white/10";
const TONE_CLASSES: Record<StatTone, string> = {
  blue: NEUTRAL_CHIP,
  emerald: NEUTRAL_CHIP,
  rose: NEUTRAL_CHIP,
  amber: NEUTRAL_CHIP,
  violet: NEUTRAL_CHIP,
  sky: NEUTRAL_CHIP,
  zinc: NEUTRAL_CHIP,
};

/**
 * A page's headline figure in the dashboard's tile style: gradient icon chip, a value that counts
 * up (or plain text when it isn't a single number), a label, and optional badge and footnote.
 */
export function StatTile({
  index = 0,
  tone,
  icon,
  label,
  value,
  format = (number) => String(Math.round(number)),
  text,
  badge,
  sub,
  className,
}: {
  index?: number;
  tone: StatTone;
  icon: ReactNode;
  label: ReactNode;
  /** Counted up from 0 on mount and animated on change. */
  value?: number;
  format?: (value: number) => string;
  /** Shown as-is instead of `value` (for figures like "2 / 5"). */
  text?: ReactNode;
  badge?: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  return (
    <DashCard interactive className={cn("dash-enter flex min-w-0 flex-col p-4 sm:p-5", className)} style={{ "--i": index } as CSSProperties}>
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-xl [&_svg]:h-[18px] [&_svg]:w-[18px]",
            TONE_CLASSES[tone],
          )}
        >
          {icon}
        </span>
        {badge}
      </div>
      <p className="mt-3 truncate text-lg font-semibold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-50">
        {text ?? <AnimatedNumber value={value ?? 0} format={format} />}
      </p>
      <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
      {sub && <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{sub}</div>}
    </DashCard>
  );
}
