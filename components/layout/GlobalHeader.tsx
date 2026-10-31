"use client";
// Reconstructed from the production build (module 900772).
import {
  Bell,
  Buildings,
  CaretUpDown,
  CheckCircle,
  Clock,
  FileText,
  House,
  MagnifyingGlass,
  Warning,
  Wrench,
} from "@phosphor-icons/react";
import { formatDistanceToNow } from "date-fns";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MobileNavButton } from "@/components/layout/MobileNav";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getInitials } from "@/lib/utils";
const w = {
  SWISS_PROPERTIES: {
    label: "Swiss Properties",
    icon: <Buildings className="w-3.5 h-3.5" weight="duotone" />,
  },
  SWISS_HOMES: { label: "Swiss Homes", icon: <House className="w-3.5 h-3.5" weight="duotone" /> },
};
function Z({ activeBrand }) {
  const a = useRouter();
  if (!activeBrand) {
    return null;
  }
  const n = w[activeBrand];
  return (
    <button
      onClick={() => a.push("/workspace")}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors text-xs font-medium"
      title="Switch workspace"
    >
      {n.icon}
      <span className="hidden md:inline">{n.label}</span>
      <CaretUpDown className="w-3 h-3 text-zinc-400" />
    </button>
  );
}
function CJ({ type }) {
  switch (type) {
    case "PAYMENT_OVERDUE":
      return (
        <div className="w-9 h-9 rounded-full bg-red-100 dark:bg-red-950/40 flex items-center justify-center shrink-0">
          <Warning className="w-4 h-4 text-red-600 dark:text-red-400" weight="duotone" />
        </div>
      );
    case "LEASE_EXPIRING":
      return (
        <div className="w-9 h-9 rounded-full bg-orange-100 dark:bg-orange-950/40 flex items-center justify-center shrink-0">
          <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" weight="duotone" />
        </div>
      );
    case "MAINTENANCE_PENDING":
      return (
        <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center shrink-0">
          <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-400" weight="duotone" />
        </div>
      );
    case "PAYMENT_RECEIVED":
      return (
        <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center shrink-0">
          <CheckCircle
            className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
            weight="duotone"
          />
        </div>
      );
    case "LEASE_CREATED":
      return (
        <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
          <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" weight="duotone" />
        </div>
      );
  }
}
function N() {
  const e = useRouter();
  const [n, l] = useState(false);
  const [s, c] = useState([]);
  const [o, d] = useState(0);
  const u = useRef(null);
  useEffect(() => {
    let e = false;
    const t = async () => {
      try {
        const t = await fetch("/api/notifications");
        if (!t.ok) {
          return;
        }
        const a = await t.json();
        if (e) {
          return;
        }
        c(a.notifications ?? []);
        d(a.unreadCount ?? 0);
      } catch {}
    };
    fetch("/api/notifications/generate", { method: "POST" })
      .catch(() => {})
      .finally(t);
    const a = setInterval(t, 6e4);
    return () => {
      e = true;
      clearInterval(a);
    };
  }, []);
  useEffect(() => {
    if (n) {
      document.addEventListener("mousedown", e);
      return () => document.removeEventListener("mousedown", e);
    }
    function e(e) {
      if (u.current && !u.current.contains(e.target)) {
        l(false);
      }
    }
  }, [n]);
  const m = async () => {
    await fetch("/api/notifications/mark-all-read", { method: "POST" });
    c((e) => e.map((e) => ({ ...e, read: true })));
    d(0);
  };
  const h = async (t) => {
    if (!t.read) {
      await fetch(`/api/notifications/${t.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: true }),
      });
      c((e) => e.map((e) => (e.id === t.id ? { ...e, read: true } : e)));
      d((e) => Math.max(0, e - 1));
    }
    l(false);
    if (t.link) {
      e.push(t.link);
    }
  };
  return (
    <div className="relative" ref={u}>
      <button
        onClick={() => l((e) => !e)}
        className="relative p-2 rounded-full hover:bg-zinc-100 transition-colors text-zinc-500 dark:hover:bg-zinc-800"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" weight="duotone" />
        {o > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-0.5 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center leading-none ring-2 ring-zinc-50 dark:ring-zinc-900">
            {o > 99 ? "99+" : o}
          </span>
        )}
      </button>
      {n && (
        <div className="fixed inset-x-2 top-14 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 max-h-[480px] bg-white border border-zinc-100 rounded-xl shadow-lg z-50 flex flex-col overflow-hidden dark:bg-zinc-900 dark:border-zinc-800">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
              Notifications
            </span>
            {s.some((e) => !e.read) && (
              <button
                onClick={m}
                className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="overflow-y-auto flex-1">
            {s.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
                <Bell className="w-8 h-8 text-zinc-300" weight="duotone" />
                <p className="text-sm text-zinc-500">All caught up! No notifications.</p>
              </div>
            ) : (
              <ul>
                {s.map((e) => (
                  <li key={e.id}>
                    <button
                      onClick={() => h(e)}
                      className={`w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors border-b border-zinc-50 dark:border-zinc-800 last:border-b-0 ${!e.read ? "bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/60" : ""}`}
                    >
                      <CJ type={e.type} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
                          {e.title}
                        </p>
                        <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2 leading-relaxed">
                          {e.message}
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-1">
                          {formatDistanceToNow(new Date(e.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      {!e.read && (
                        <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
export function GlobalHeader({ activeBrand }) {
  const { data } = useSession();
  const r = data?.user?.name ?? "User";
  return (
    <header className="h-14 bg-zinc-50 dark:bg-zinc-900 flex items-center justify-between px-3 md:px-6 shrink-0 z-10 relative shadow-[0_4px_14px_rgba(24,24,27,0.06)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
      <div className="flex items-center gap-2 md:gap-4">
        <MobileNavButton />
        <Link href="/" className="flex items-center gap-2">
          <img
            src="/logo_cropped.png"
            alt="Swiss Properties"
            className="h-7 md:h-8 w-auto object-contain"
          />
        </Link>
        <Z activeBrand={activeBrand ?? null} />
      </div>
      <div className="flex items-center gap-1.5 md:gap-4">
        <button
          onClick={() => document.dispatchEvent(new Event("open-command-palette"))}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-200 text-zinc-400 hover:bg-zinc-50 hover:text-zinc-600 transition-colors text-sm dark:border-zinc-800 dark:hover:bg-zinc-800"
          aria-label="Open command palette"
        >
          <MagnifyingGlass className="w-4 h-4" weight="duotone" />
          <span className="hidden sm:inline text-xs text-zinc-400">Go to…</span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-zinc-200 text-xs text-zinc-400 font-mono dark:border-zinc-800">
            ⌘K
          </kbd>
        </button>
        <div className="hidden sm:block">
          <ThemeToggle />
        </div>
        <N />
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8 ring-2 ring-blue-500/20 ring-offset-2 ring-offset-zinc-50 dark:ring-offset-zinc-900">
            <AvatarFallback className="bg-linear-to-br from-blue-500 to-indigo-600 text-white text-xs font-semibold">
              {getInitials(r)}
            </AvatarFallback>
          </Avatar>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-none">{r}</p>
            <p className="text-xs text-zinc-500 mt-1">
              {data?.user?.role
                ? data.user.role.charAt(0) + data.user.role.slice(1).toLowerCase()
                : ""}
            </p>
          </div>
        </div>
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-blue-500/35 to-transparent" />
    </header>
  );
}
