"use client";
import {
  ArrowDownLeft,
  BookOpen,
  CalendarBlank,
  FilePlus,
  HouseLine,
  Scroll,
  UserPlus,
} from "@phosphor-icons/react";
import Link from "next/link";

interface QuickAction {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
}

const ACTIONS: QuickAction[] = [
  {
    label: "New lease",
    href: "/leases/new",
    icon: <FilePlus className="h-4 w-4 text-brand-ink" weight="duotone" />,
  },
  {
    label: "Add tenant",
    href: "/tenants/new",
    icon: <UserPlus className="h-4 w-4 text-brand-ink" weight="duotone" />,
  },
  {
    label: "New property",
    href: "/properties/new",
    icon: <HouseLine className="h-4 w-4 text-brand-ink" weight="duotone" />,
  },
  {
    label: "Hosting contracts",
    href: "/contracts",
    icon: <Scroll className="h-4 w-4 text-brand-ink" weight="duotone" />,
  },
  {
    label: "Import payments",
    href: "/payments/import",
    icon: <ArrowDownLeft className="h-4 w-4 text-brand-ink" weight="duotone" />,
  },
  {
    label: "Accounting",
    href: "/accounting",
    icon: <BookOpen className="h-4 w-4 text-brand-ink" weight="duotone" />,
  },
  {
    label: "Calendar",
    href: "/calendar",
    icon: <CalendarBlank className="h-4 w-4 text-brand-ink" weight="duotone" />,
  },
];

export function QuickActionsBar() {
  return (
    <div
      aria-label="Quick actions"
      className="dash-enter flex w-full flex-wrap items-center gap-2 overflow-x-auto rounded-xl border border-[var(--dash-card-border)] bg-[var(--surface-sunken)] p-2 shadow-xs"
    >
      <span className="shrink-0 px-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
        Quick actions
      </span>
      <div className="hidden h-4 w-px bg-zinc-200 sm:block dark:bg-white/10" />
      <div className="flex flex-wrap items-center gap-1.5">
        {ACTIONS.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[var(--dash-card-border)] bg-[var(--dash-card)] px-3 text-[12.5px] font-semibold text-zinc-900 shadow-xs transition-all hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-100 dark:hover:border-white/20 dark:hover:bg-white/10"
          >
            {action.icon}
            <span>{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
