"use client";
import type { CSSProperties, ReactNode } from "react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { DashCard } from "@/components/ui/dash-card";
import { cn } from "@/lib/utils";

export type StatTone = "blue" | "emerald" | "rose" | "amber" | "violet" | "sky" | "zinc";

// One accent for every icon chip (user 2026-11-01: no mixed colours); status colours live on badges.
const ACCENT_CHIP = "bg-brand-50 text-brand-500 ring-1 ring-inset ring-brand-100 dark:bg-brand-500/10 dark:text-brand-400 dark:ring-brand-400/20";
const TONE_CLASSES: Record<StatTone, string> = {
  blue: ACCENT_CHIP,
  emerald: ACCENT_CHIP,
  rose: ACCENT_CHIP,
  amber: ACCENT_CHIP,
  violet: ACCENT_CHIP,
  sky: ACCENT_CHIP,
  zinc: ACCENT_CHIP,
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
      <p className="mt-3 break-words font-display text-lg font-bold tracking-[-0.02em] text-zinc-950 sm:text-xl xl:text-2xl dark:text-zinc-50">
        {text ?? <AnimatedNumber value={value ?? 0} format={format} />}
      </p>
      <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
      {sub && <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{sub}</div>}
    </DashCard>
  );
}
