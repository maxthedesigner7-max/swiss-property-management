"use client";
import {
  Buildings,
  Calculator,
  CalendarDots,
  CaretDown,
  ChartBar,
  Chat,
  ClipboardText,
  CreditCard,
  FileText,
  GearSix,
  SignOut,
  Signature,
  SquaresFour,
  UserGear,
  Users,
  X,
} from "@phosphor-icons/react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useMobileNav } from "@/components/layout/MobileNav";
import { cn } from "@/lib/utils";
const NAV_GROUPS = [
  {
    id: "overview",
    label: "Overview",
    // Menu icons are black like the menu text (user 2026-11-01: black menu font, no mixed colours).
    iconClass: "text-zinc-950 dark:text-zinc-300",
    items: [
      { label: "Dashboard", href: "/", icon: SquaresFour },
      { label: "Calendar", href: "/calendar", icon: CalendarDots },
      { label: "Messages", href: "/messages", icon: Chat },
    ],
  },
  {
    id: "portfolio",
    label: "Portfolio",
    iconClass: "text-zinc-950 dark:text-zinc-300",
    items: [
      { label: "Properties", href: "/properties", icon: Buildings },
      { label: "Tenants", href: "/tenants", icon: Users },
      { label: "Leases", href: "/leases", icon: FileText },
      { label: "Contracts", href: "/contracts", icon: Signature },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    iconClass: "text-zinc-950 dark:text-zinc-300",
    items: [
      { label: "Payments", href: "/payments", icon: CreditCard },
      { label: "Accounting", href: "/accounting", icon: Calculator },
      { label: "Reports", href: "/reports", icon: ChartBar },
    ],
  },
  {
    id: "admin",
    label: "Admin",
    iconClass: "text-zinc-950 dark:text-zinc-300",
    items: [
      { label: "Audit Log", href: "/audit", icon: ClipboardText },
      { label: "Users", href: "/users", icon: UserGear },
      { label: "Account", href: "/account", icon: GearSix },
    ],
  },
];
// Closed groups are stored (not open ones), so a group added later starts open.
const CLOSED_GROUPS_KEY = "sidebar_closed_groups";
function saveClosedGroups(groups) {
  try {
    localStorage.setItem(CLOSED_GROUPS_KEY, JSON.stringify([...groups]));
  } catch {}
}
// "/account" must not light up on "/accounting".
const isActive = (href, pathname) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
/** One page link; icon-only with a tooltip when the sidebar is collapsed. */
// Rows are 40px; on shorter screens they step down (36, 32, 30px) so the whole menu still fits
// without scrolling down to 1280×720 (checked by scripts/ui-layout.mjs). The height ranges don't
// overlap because Tailwind doesn't guarantee the order of arbitrary media variants.
function NavLink({ item, active, collapsed, iconClass }) {
  const ItemIcon = item.icon;
  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 h-10 [@media(max-height:860px)_and_(min-height:781px)]:h-9 [@media(max-height:780px)_and_(min-height:731px)]:h-8 [@media(max-height:730px)]:h-[30px] rounded-lg text-[15px] font-medium transition-all duration-150",
        collapsed ? "justify-center w-10 mx-auto" : "px-3",
        // Black menu text on the light menu (light text in dark mode); the current page gets a
        // light blue background and a blue bar.
        active
          ? "relative bg-blue-50 text-zinc-950 font-semibold ring-1 ring-inset ring-blue-100 before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:rounded-full before:bg-primary dark:bg-blue-500/10 dark:text-white dark:ring-blue-400/15"
          : "text-zinc-950 hover:bg-zinc-200/60 hover:text-black dark:text-zinc-200 dark:hover:bg-zinc-900 dark:hover:text-white",
      )}
    >
      <ItemIcon
        className={cn("w-5 h-5 flex-shrink-0", active ? "text-primary dark:text-blue-300" : iconClass)}
        weight="duotone"
      />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}
/** The navigation groups and sign-out button, shared by the desktop sidebar and the phone drawer. */
function SidebarNav({ collapsed }) {
  const pathname = usePathname();
  const [closedGroups, setClosedGroups] = useState(new Set());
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
  const toggleGroup = (id) =>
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
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-2 scrollbar-thin">
        {NAV_GROUPS.map((group, index) => {
          const groupOpen = collapsed || !closedGroups.has(group.id);
          return (
            <div key={group.id} className={cn(index > 0 && (collapsed ? "mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800" : "mt-4 [@media(max-height:780px)]:mt-2"))}>
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={groupOpen}
                  className="group w-full flex items-center px-3 h-7 [@media(max-height:780px)]:h-6 mb-0.5 rounded-md text-xs font-semibold uppercase tracking-wider text-zinc-950 hover:text-black dark:text-zinc-300 dark:hover:text-white transition-colors"
                >
                  <span className="flex-1 text-left">{group.label}</span>
                  <CaretDown
                    className={cn(
                      "w-3 h-3 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-all duration-200",
                      groupOpen ? "rotate-0" : "-rotate-90 opacity-100",
                    )}
                  />
                </button>
              )}
              {groupOpen && (
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavLink key={item.href} item={item} active={isActive(item.href, pathname)} collapsed={collapsed} iconClass={group.iconClass} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="px-2 py-2 border-t border-zinc-200 dark:border-zinc-800">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          title={collapsed ? "Sign Out" : undefined}
          aria-label={collapsed ? "Sign Out" : undefined}
          className={cn(
            "flex items-center gap-3 h-10 [@media(max-height:860px)_and_(min-height:781px)]:h-9 [@media(max-height:780px)_and_(min-height:731px)]:h-8 [@media(max-height:730px)]:h-[30px] rounded-lg text-[15px] font-medium text-zinc-950 hover:bg-zinc-200/60 hover:text-black dark:text-zinc-200 dark:hover:bg-zinc-900 dark:hover:text-white transition-colors",
            collapsed ? "justify-center w-10 mx-auto" : "w-full px-3",
          )}
        >
          <SignOut className="w-5 h-5 flex-shrink-0 text-zinc-950 dark:text-zinc-300" weight="duotone" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </>
  );
}
/** The desktop sidebar (md and up); it can be collapsed to icons. */
export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <aside
      className={cn(
        "relative hidden md:flex flex-col border-r transition-[width] duration-300 ease-in-out h-full select-none",
        "bg-zinc-50 border-zinc-200",
        "dark:bg-zinc-950 dark:border-zinc-800",
        collapsed ? "w-[68px]" : "w-[240px]",
      )}
    >
      <SidebarNav collapsed={collapsed} />
      <button
        onClick={() => setCollapsed((value) => !value)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={cn(
          "absolute -right-3 top-5 z-20",
          "w-6 h-6 rounded-full flex items-center justify-center",
          "bg-white dark:bg-zinc-900",
          "border border-zinc-200 dark:border-zinc-800",
          "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800",
          "shadow-sm transition-colors",
        )}
      >
        <CaretDown
          className={cn(
            "w-3.5 h-3.5 transition-transform duration-300",
            collapsed ? "-rotate-90" : "rotate-90",
          )}
        />
      </button>
    </aside>
  );
}
/** Below md the same navigation slides in from the left, opened by the header's menu button. */
export function MobileSidebar() {
  const { open, setOpen } = useMobileNav();
  useEffect(() => {
    if (!open) {
      return;
    }
    const closeOnEscape = (event) => {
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
    <div className={cn("fixed inset-0 z-50 md:hidden", !open && "pointer-events-none")} inert={!open}>
      <div
        className={cn("absolute inset-0 bg-black/40 transition-opacity duration-200", open ? "opacity-100" : "opacity-0")}
        onClick={() => setOpen(false)}
      />
      <div
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn(
          "absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r shadow-xl transition-transform duration-200 select-none",
          "bg-zinc-50 border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between h-14 px-4 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-200">Menu</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="p-2 -mr-2 rounded-lg text-zinc-950 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <SidebarNav collapsed={false} />
      </div>
    </div>
  );
}
