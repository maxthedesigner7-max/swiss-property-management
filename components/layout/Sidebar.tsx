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
  Files,
  FileText,
  GearSix,
  House,
  SignOut,
  Signature,
  SquaresFour,
  UserGear,
  Users,
  X,
} from "@phosphor-icons/react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMobileNav } from "@/components/layout/MobileNav";
import { cn } from "@/lib/utils";
const NAV_GROUPS = [
  {
    id: "core",
    label: "Overview",
    icon: House,
    items: [
      { label: "Dashboard", href: "/", icon: SquaresFour },
      { label: "Calendar", href: "/calendar", icon: CalendarDots },
    ],
  },
  {
    id: "people",
    label: "People & Leases",
    icon: Users,
    items: [
      { label: "Tenants", href: "/tenants", icon: Users },
      { label: "Leases", href: "/leases", icon: FileText },
    ],
  },
  {
    id: "documents",
    label: "Documents",
    icon: Files,
    items: [{ label: "Contracts", href: "/contracts", icon: Signature }],
  },
  {
    id: "finance",
    label: "Finance",
    icon: CreditCard,
    items: [
      { label: "Payments", href: "/payments", icon: CreditCard },
      { label: "Accounting", href: "/accounting", icon: Calculator },
    ],
  },
  {
    id: "properties",
    label: "Properties",
    icon: Buildings,
    items: [{ label: "Properties", href: "/properties", icon: Buildings }],
  },
  {
    id: "comms",
    label: "Communications",
    icon: Chat,
    items: [{ label: "Messages", href: "/messages", icon: Chat }],
  },
  {
    id: "admin",
    label: "Admin",
    icon: GearSix,
    items: [
      { label: "Reports", href: "/reports", icon: ChartBar },
      { label: "Audit Log", href: "/audit", icon: ClipboardText },
      { label: "Users", href: "/users", icon: UserGear },
      { label: "Account", href: "/account", icon: GearSix },
    ],
  },
];
const OPEN_GROUPS_KEY = "sidebar_open_groups";
function saveOpenGroups(groups) {
  try {
    localStorage.setItem(OPEN_GROUPS_KEY, JSON.stringify([...groups]));
  } catch {}
}
const isActive = (href, pathname) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
/** The navigation groups and sign-out button, shared by the desktop sidebar and the phone drawer. */
function SidebarNav({ collapsed }) {
  const pathname = usePathname();
  const router = useRouter();
  const [openGroups, setOpenGroups] = useState(new Set(NAV_GROUPS.map((group) => group.id)));
  useEffect(() => {
    setOpenGroups(
      (function () {
        try {
          const stored = localStorage.getItem(OPEN_GROUPS_KEY);
          return new Set(stored ? JSON.parse(stored) : NAV_GROUPS.map((group) => group.id));
        } catch {
          return new Set(NAV_GROUPS.map((group) => group.id));
        }
      })(),
    );
  }, []);
  useEffect(() => {
    const current = NAV_GROUPS.find((group) => group.items.some((item) => isActive(item.href, pathname)));
    if (current) {
      setOpenGroups((groups) => {
        const next = new Set(groups);
        next.add(current.id);
        saveOpenGroups(next);
        return next;
      });
    }
  }, [pathname]);
  return (
    <>
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 space-y-0.5 scrollbar-thin">
        {NAV_GROUPS.map((group) => {
          const groupActive = group.items.some((item) => isActive(item.href, pathname));
          const groupOpen = openGroups.has(group.id);
          const GroupIcon = group.icon;
          return (
            <div key={group.id}>
              <button
                onClick={() => {
                  if (collapsed) {
                    const first = group.items[0];
                    if (first) {
                      router.push(first.href);
                    }
                  } else {
                    setOpenGroups((groups) => {
                      const next = new Set(groups);
                      if (next.has(group.id)) {
                        next.delete(group.id);
                      } else {
                        next.add(group.id);
                      }
                      saveOpenGroups(next);
                      return next;
                    });
                  }
                }}
                title={collapsed ? group.label : undefined}
                className={cn(
                  "w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors",
                  "text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100",
                  "dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-900",
                  groupActive && "text-zinc-600 dark:text-zinc-300",
                )}
              >
                <GroupIcon className="w-3.5 h-3.5 flex-shrink-0" weight="duotone" />
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left">{group.label}</span>
                    <CaretDown
                      className={cn(
                        "w-3 h-3 transition-transform duration-200",
                        groupOpen ? "rotate-0" : "-rotate-90",
                      )}
                    />
                  </>
                )}
              </button>
              {!collapsed && groupOpen && (
                <div className="mt-0.5 ml-1 pl-3 border-l border-zinc-200 dark:border-zinc-800">
                  {group.items.map((item) => {
                    const ItemIcon = item.icon;
                    const active = isActive(item.href, pathname);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 mb-0.5",
                          active
                            ? "bg-blue-600 text-white shadow-sm shadow-blue-200 dark:shadow-blue-950/50"
                            : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200",
                        )}
                      >
                        <ItemIcon
                          className={cn(
                            "w-4 h-4 flex-shrink-0",
                            active ? "text-white" : "text-zinc-400 dark:text-zinc-500",
                          )}
                          weight="duotone"
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="px-2 py-3 border-t border-zinc-200 dark:border-zinc-800">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          title={collapsed ? "Sign Out" : undefined}
          className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-zinc-900 dark:hover:text-zinc-300 transition-colors"
        >
          <SignOut className="w-4 h-4 flex-shrink-0 text-zinc-400" weight="duotone" />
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
        collapsed ? "w-[60px]" : "w-[220px]",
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
          "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800",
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
          <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Menu</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="p-2 -mr-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <SidebarNav collapsed={false} />
      </div>
    </div>
  );
}
