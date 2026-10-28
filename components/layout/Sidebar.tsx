"use client";
// Reconstructed from the production build (module 490233).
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
  Wrench,
} from "@phosphor-icons/react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
const N = [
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
    items: [
      { label: "Properties", href: "/properties", icon: Buildings },
      { label: "Maintenance", href: "/maintenance", icon: Wrench },
    ],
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
const E = "sidebar_open_groups";
function y(e) {
  try {
    localStorage.setItem(E, JSON.stringify([...e]));
  } catch {}
}
export function Sidebar() {
  const e = usePathname();
  const s = useRouter();
  const [c, o] = useState(new Set(N.map((e) => e.id)));
  const [d, u] = useState(false);
  useEffect(() => {
    o(
      (function () {
        try {
          const e = localStorage.getItem(E);
          return new Set(e ? JSON.parse(e) : N.map((e) => e.id));
        } catch {
          return new Set(N.map((e) => e.id));
        }
      })(),
    );
  }, []);
  useEffect(() => {
    const t = N.find((t) =>
      t.items.some((t) => (t.href === "/" ? e === "/" : e.startsWith(t.href))),
    );
    if (t) {
      o((e) => {
        const a = new Set(e);
        a.add(t.id);
        y(a);
        return a;
      });
    }
  }, [e]);
  return (
    <aside
      className={cn(
        "relative flex flex-col border-r transition-[width] duration-300 ease-in-out h-full select-none",
        "bg-zinc-50 border-zinc-200",
        "dark:bg-zinc-950 dark:border-zinc-800",
        d ? "w-[60px]" : "w-[220px]",
      )}
    >
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 space-y-0.5 scrollbar-thin">
        {N.map((r) => {
          const n = r.items.some((t) => (t.href === "/" ? e === "/" : e.startsWith(t.href)));
          const l = c.has(r.id);
          const CU = r.icon;
          return (
            <div key={r.id}>
              <button
                onClick={() => {
                  if (d) {
                    const e = r.items[0];
                    if (e) {
                      s.push(e.href);
                    }
                  } else {
                    var e;
                    e = r.id;
                    o((t) => {
                      const a = new Set(t);
                      if (a.has(e)) {
                        a.delete(e);
                      } else {
                        a.add(e);
                      }
                      y(a);
                      return a;
                    });
                  }
                }}
                title={d ? r.label : undefined}
                className={cn(
                  "w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors",
                  "text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100",
                  "dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-900",
                  n && "text-zinc-600 dark:text-zinc-300",
                )}
              >
                <CU className="w-3.5 h-3.5 flex-shrink-0" weight="duotone" />
                {!d && (
                  <>
                    <span className="flex-1 text-left">{r.label}</span>
                    <CaretDown
                      className={cn(
                        "w-3 h-3 transition-transform duration-200",
                        l ? "rotate-0" : "-rotate-90",
                      )}
                    />
                  </>
                )}
              </button>
              {!d && l && (
                <div className="mt-0.5 ml-1 pl-3 border-l border-zinc-200 dark:border-zinc-800">
                  {r.items.map((r) => {
                    const CN = r.icon;
                    const l = r.href === "/" ? e === "/" : e.startsWith(r.href);
                    return (
                      <Link
                        key={r.href}
                        href={r.href}
                        title={d ? r.label : undefined}
                        className={cn(
                          "flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 mb-0.5",
                          l
                            ? "bg-blue-600 text-white shadow-sm shadow-blue-200 dark:shadow-blue-950/50"
                            : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200",
                        )}
                      >
                        <CN
                          className={cn(
                            "w-4 h-4 flex-shrink-0",
                            l ? "text-white" : "text-zinc-400 dark:text-zinc-500",
                          )}
                          weight="duotone"
                        />
                        {!d && <span className="truncate">{r.label}</span>}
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
          title={d ? "Sign Out" : undefined}
          className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-zinc-900 dark:hover:text-zinc-300 transition-colors"
        >
          <SignOut className="w-4 h-4 flex-shrink-0 text-zinc-400" weight="duotone" />
          {!d && <span>Sign Out</span>}
        </button>
      </div>
      <button
        onClick={() => u((e) => !e)}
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
            d ? "-rotate-90" : "rotate-90",
          )}
        />
      </button>
    </aside>
  );
}
