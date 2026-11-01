"use client";
import {
  Buildings,
  Calculator,
  CalendarDots,
  CaretDown,
  CaretUpDown,
  ChartBar,
  Chat,
  ClipboardText,
  CreditCard,
  FileText,
  GearSix,
  Signature,
  SquaresFour,
  UserGear,
  Users,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { axisAmount, percentOf } from "@/components/dashboard/format";
import { useMobileNav } from "@/components/layout/MobileNav";
import { type NavSummary, useNavSummary, useWorkspaceName } from "@/components/layout/WorkspaceContext";
import { cn } from "@/lib/utils";

type BadgeKey = keyof NavSummary["counts"];
type NavItem = { label: string; href: string; icon: typeof SquaresFour; badge?: BadgeKey };

const NAV_GROUPS: { id: string; label: string; items: NavItem[] }[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/", icon: SquaresFour },
      { label: "Calendar", href: "/calendar", icon: CalendarDots },
      { label: "Messages", href: "/messages", icon: Chat },
    ],
  },
  {
    id: "portfolio",
    label: "Portfolio",
    items: [
      { label: "Properties", href: "/properties", icon: Buildings, badge: "properties" },
      { label: "Tenants", href: "/tenants", icon: Users, badge: "tenants" },
      { label: "Leases", href: "/leases", icon: FileText, badge: "leases" },
      { label: "Contracts", href: "/contracts", icon: Signature },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    items: [
      { label: "Payments", href: "/payments", icon: CreditCard, badge: "overduePayments" },
      { label: "Accounting", href: "/accounting", icon: Calculator },
      { label: "Reports", href: "/reports", icon: ChartBar },
    ],
  },
  {
    id: "admin",
    label: "Admin",
    items: [
      { label: "Audit Log", href: "/audit", icon: ClipboardText },
      { label: "Users", href: "/users", icon: UserGear },
      { label: "Account", href: "/account", icon: GearSix },
    ],
  },
];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Closed groups are stored (not open ones), so a group added later starts open.
const CLOSED_GROUPS_KEY = "sidebar_closed_groups";
function saveClosedGroups(groups: Set<string>) {
  try {
    localStorage.setItem(CLOSED_GROUPS_KEY, JSON.stringify([...groups]));
  } catch {}
}
// "/account" must not light up on "/accounting".
const isActive = (href: string, pathname: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

// Rows are 40px; on shorter screens they step down (36, 32, 30px) so the whole menu still fits
// without scrolling down to 1280×720 (checked by scripts/ui-layout.mjs). The height ranges don't
// overlap because Tailwind doesn't guarantee the order of arbitrary media variants.
const ROW_HEIGHT =
  "h-10 [@media(max-height:860px)_and_(min-height:781px)]:h-9 [@media(max-height:780px)_and_(min-height:731px)]:h-8 [@media(max-height:730px)]:h-[30px]";

/** A count beside a menu item; overdue payments are shown in red. */
function NavBadge({ kind, value }: { kind: BadgeKey; value: number | undefined }) {
  if (!value) {
    return null;
  }
  return kind === "overduePayments" ? (
    <span className="ml-auto shrink-0 rounded-full bg-red-50 px-2 py-px text-[11.5px] font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">
      {value} overdue
    </span>
  ) : (
    <span className="ml-auto shrink-0 rounded-full bg-zinc-100 px-2 py-px text-[11.5px] font-semibold tabular-nums text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
      {value.toLocaleString("en-US")}
    </span>
  );
}

/** One page link; icon-only with a tooltip when the sidebar is collapsed. Black text; the current
 * page on the light orange tint with an orange icon and a bar at the sidebar's edge. */
function NavLink({ item, active, collapsed, counts }: { item: NavItem; active: boolean; collapsed: boolean; counts?: NavSummary["counts"] }) {
  const ItemIcon = item.icon;
  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-[10px] text-[15px] font-medium transition-colors duration-150",
        ROW_HEIGHT,
        collapsed ? "mx-auto w-10 justify-center" : "px-3",
        active
          ? "relative bg-brand-soft font-semibold text-zinc-950 dark:text-white before:absolute before:top-1/2 before:h-[22px] before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-brand-fill"
          : "text-zinc-950 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/5 dark:hover:text-white",
        active && (collapsed ? "before:-left-[14px]" : "before:-left-2"),
      )}
    >
      <ItemIcon className={cn("h-5 w-5 flex-shrink-0", active && "text-brand-fill")} />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && item.badge && <NavBadge kind={item.badge} value={counts?.[item.badge]} />}
    </Link>
  );
}

/** This month's rent at the foot of the menu (shown on tall screens only, so the menu always fits). */
function RentCard({ rent }: { rent: NavSummary["rent"] }) {
  const monthName = MONTH_NAMES[Number(rent.month.slice(5, 7)) - 1] ?? "This month";
  const share = Math.min(100, percentOf(rent.collected, rent.billed));
  return (
    <div className="mx-3 mb-3 flex flex-col gap-2 rounded-xl border border-[var(--shell-border)] bg-[var(--surface-sunken)] p-3.5 [@media(max-height:939px)]:hidden">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold text-zinc-950 dark:text-zinc-100">{monthName} rent</span>
        <span className="text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
          AED {axisAmount(rent.collected)} / {axisAmount(rent.billed)}
        </span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10"
        role="progressbar"
        aria-label={`${monthName} rent collected`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={share}
      >
        <div className="h-full rounded-full bg-brand-fill" style={{ width: `${share}%` }} />
      </div>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">
        {rent.billed > 0 ? `${share}% collected` : "No rent due this month"}
        {" · "}
        <Link href="/payments" className="font-semibold text-brand-ink hover:underline">
          View payments
        </Link>
      </p>
    </div>
  );
}

/** The workspace at the top of the menu: logo mark, name, and a link to switch workspace. */
function WorkspaceSwitch({ collapsed, className }: { collapsed: boolean; className?: string }) {
  const name = useWorkspaceName();
  return (
    <Link
      href="/workspace"
      title="Switch workspace"
      aria-label={collapsed ? `Switch workspace (${name})` : undefined}
      className={cn(
        "flex h-16 shrink-0 items-center gap-2.5 transition-colors hover:bg-zinc-50 dark:hover:bg-white/5",
        collapsed ? "justify-center" : "px-3.5",
        className,
      )}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-[var(--shell-border)] bg-[#ffffff]">
        <img src="/brand/mark.png" alt="" className="h-[22px] w-auto" />
      </span>
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="sr-only">Switch workspace: </span>
            <span className="block truncate font-display text-[15px] font-bold tracking-[-0.01em] text-zinc-950 dark:text-zinc-50">{name}</span>
            <span className="block truncate text-[11.5px] text-zinc-600 dark:text-zinc-400">Property management</span>
          </span>
          <CaretUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
        </>
      )}
    </Link>
  );
}

/** The navigation groups, shared by the desktop sidebar and the phone drawer. */
function SidebarNav({ collapsed, showRentCard }: { collapsed: boolean; showRentCard: boolean }) {
  const pathname = usePathname();
  const summary = useNavSummary();
  const [closedGroups, setClosedGroups] = useState<Set<string>>(new Set());
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CLOSED_GROUPS_KEY);
      setClosedGroups(new Set(stored ? JSON.parse(stored) : []));
    } catch {}
  }, []);
  // The group holding the current page is always open.
  useEffect(() => {
    const current = NAV_GROUPS.find((group) => group.items.some((item) => isActive(item.href, pathname)));
    if (current) {
      setClosedGroups((groups) => {
        if (!groups.has(current.id)) {
          return groups;
        }
        const next = new Set(groups);
        next.delete(current.id);
        saveClosedGroups(next);
        return next;
      });
    }
  }, [pathname]);
  const toggleGroup = (id: string) =>
    setClosedGroups((groups) => {
      const next = new Set(groups);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      saveClosedGroups(next);
      return next;
    });
  return (
    <>
      <nav aria-label="Sections" className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-2 scrollbar-thin">
        {NAV_GROUPS.map((group, index) => {
          const groupOpen = collapsed || !closedGroups.has(group.id);
          return (
            <div
              key={group.id}
              className={cn(index > 0 && (collapsed ? "mt-2 border-t border-[var(--shell-border)] pt-2" : "mt-4 [@media(max-height:780px)]:mt-2"))}
            >
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={groupOpen}
                  className="group mb-0.5 flex h-7 w-full items-center rounded-md px-3 text-[11px] font-bold uppercase tracking-[0.07em] text-zinc-600 transition-colors hover:text-zinc-950 [@media(max-height:780px)]:h-6 dark:text-zinc-400 dark:hover:text-white"
                >
                  <span className="flex-1 text-left">{group.label}</span>
                  <CaretDown
                    className={cn(
                      "h-3 w-3 opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-visible:opacity-100",
                      groupOpen ? "rotate-0" : "-rotate-90 opacity-100",
                    )}
                  />
                </button>
              )}
              {groupOpen && (
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavLink key={item.href} item={item} active={isActive(item.href, pathname)} collapsed={collapsed} counts={summary?.counts} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      {showRentCard && !collapsed && summary && <RentCard rent={summary.rent} />}
    </>
  );
}

/** The desktop sidebar (lg and up), full height beside the top bar; it can be collapsed to icons. */
export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <aside
      className={cn(
        "relative hidden h-full shrink-0 select-none flex-col border-r border-[var(--shell-border)] bg-[var(--shell-bg)] transition-[width] duration-300 ease-in-out lg:flex",
        collapsed ? "w-[68px]" : "w-[240px]",
      )}
    >
      <WorkspaceSwitch collapsed={collapsed} className="border-b border-[var(--shell-border)]" />
      <SidebarNav collapsed={collapsed} showRentCard={true} />
      <button
        onClick={() => setCollapsed((value) => !value)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={cn(
          "absolute -right-3 top-[52px] z-20 flex h-6 w-6 items-center justify-center rounded-full",
          "border border-[var(--shell-border)] bg-[var(--shell-bg)] text-zinc-600 shadow-sm transition-colors",
          "hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800",
        )}
      >
        <CaretDown className={cn("h-3.5 w-3.5 transition-transform duration-300", collapsed ? "-rotate-90" : "rotate-90")} />
      </button>
    </aside>
  );
}

/** Below lg (phones and tablets) the same navigation slides in from the left, opened by the top bar's menu button. */
export function MobileSidebar() {
  const { open, setOpen } = useMobileNav();
  useEffect(() => {
    if (!open) {
      return;
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, setOpen]);
  return (
    <div className={cn("fixed inset-0 z-50 lg:hidden", !open && "pointer-events-none")} inert={!open}>
      <div
        className={cn("absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200", open ? "opacity-100" : "opacity-0")}
        onClick={() => setOpen(false)}
      />
      <div
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn(
          "absolute inset-y-0 left-0 flex w-72 max-w-[85vw] select-none flex-col border-r border-[var(--shell-border)] bg-[var(--shell-bg)] shadow-xl transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex shrink-0 items-center border-b border-[var(--shell-border)] pr-2">
          <WorkspaceSwitch collapsed={false} className="min-w-0 flex-1" />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-2 text-zinc-950 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <SidebarNav collapsed={false} showRentCard={false} />
      </div>
    </div>
  );
}
