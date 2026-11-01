"use client";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Bell,
  CaretDown,
  Chat,
  CheckCircle,
  Clock,
  DownloadSimple,
  FileText,
  GearSix,
  MagnifyingGlass,
  Plus,
  SignOut,
  Warning,
  Wrench,
} from "@phosphor-icons/react";
import { formatDistanceToNow } from "date-fns";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MobileNavButton } from "@/components/layout/MobileNav";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BUSINESS_TIME_ZONE } from "@/lib/dates";
import { cn, getInitials } from "@/lib/utils";

interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  read: boolean;
  createdAt: string;
}

const ICON_BUTTON =
  "relative grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white";
const OUTLINE_BUTTON =
  "inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] border border-[#dadddb] bg-[var(--shell-bg)] px-3.5 text-sm font-semibold text-zinc-950 shadow-[0_1px_2px_rgb(16_24_20/0.05)] transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-white/15 dark:text-zinc-100 dark:hover:bg-white/5";

function NotificationIcon({ type }: { type: string }) {
  const wrap = (className: string, icon: React.ReactNode) => (
    <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", className)}>{icon}</div>
  );
  switch (type) {
    case "PAYMENT_OVERDUE":
      return wrap("bg-red-100 dark:bg-red-950/40", <Warning className="h-4 w-4 text-red-600 dark:text-red-400" weight="duotone" />);
    case "LEASE_EXPIRING":
      return wrap("bg-orange-100 dark:bg-orange-950/40", <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" weight="duotone" />);
    case "MAINTENANCE_PENDING":
      return wrap("bg-amber-100 dark:bg-amber-950/40", <Wrench className="h-4 w-4 text-amber-600 dark:text-amber-400" weight="duotone" />);
    case "PAYMENT_RECEIVED":
      return wrap("bg-emerald-100 dark:bg-emerald-950/40", <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" weight="duotone" />);
    case "LEASE_CREATED":
      return wrap("bg-brand-100 dark:bg-brand-950/40", <FileText className="h-4 w-4 text-brand-600 dark:text-brand-400" weight="duotone" />);
    default:
      return null;
  }
}

/** The bell: unread count, and a panel listing recent notifications (polled every minute). */
function Notifications() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch("/api/notifications");
        if (!response.ok) {
          return;
        }
        const body = await response.json();
        if (cancelled) {
          return;
        }
        setNotifications(body.notifications ?? []);
        setUnreadCount(body.unreadCount ?? 0);
      } catch {}
    };
    fetch("/api/notifications/generate", { method: "POST" })
      .catch(() => {})
      .finally(load);
    const timer = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    if (!open) {
      return;
    }
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);
  const markAllRead = async () => {
    await fetch("/api/notifications/mark-all-read", { method: "POST" });
    setNotifications((list) => list.map((item) => ({ ...item, read: true })));
    setUnreadCount(0);
  };
  const openNotification = async (notification: AppNotification) => {
    if (!notification.read) {
      await fetch(`/api/notifications/${notification.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: true }),
      });
      setNotifications((list) => list.map((item) => (item.id === notification.id ? { ...item, read: true } : item)));
      setUnreadCount((count) => Math.max(0, count - 1));
    }
    setOpen(false);
    if (notification.link) {
      router.push(notification.link);
    }
  };
  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={ICON_BUTTON}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1 top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[var(--shell-bg)]"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className="fixed inset-x-2 top-16 z-50 flex max-h-[480px] flex-col overflow-hidden rounded-xl border border-[var(--shell-border)] bg-[var(--dash-card)] shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--shell-border)] px-4 py-3">
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Notifications</span>
            {notifications.some((item) => !item.read) && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-semibold text-brand-ink transition-colors hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="flex-1 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                <Bell className="h-8 w-8 text-zinc-300" weight="duotone" />
                <p className="text-sm text-zinc-500">All caught up! No notifications.</p>
              </div>
            ) : (
              <ul>
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => openNotification(notification)}
                      className={cn(
                        "flex w-full items-start gap-3 border-b border-[var(--shell-border)] px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-zinc-50 dark:hover:bg-white/5",
                        !notification.read && "bg-brand-soft hover:bg-brand-soft",
                      )}
                    >
                      <NotificationIcon type={notification.type} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold leading-snug text-zinc-900 dark:text-zinc-100">{notification.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{notification.message}</p>
                        <p className="mt-1 text-[11px] text-zinc-500">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      {!notification.read && <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-fill" />}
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

/** Opens the command palette (also Ctrl/⌘+K), styled as the top bar's search field. */
function SearchButton() {
  const [shortcut, setShortcut] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) {
      setShortcut("⌘K");
    }
  }, []);
  return (
    <button
      type="button"
      onClick={() => document.dispatchEvent(new Event("open-command-palette"))}
      aria-label="Search"
      className="flex h-10 min-w-0 items-center gap-2.5 rounded-[10px] border border-[var(--shell-border)] bg-[var(--shell-bg)] text-left text-sm text-zinc-500 transition-colors hover:border-zinc-300 max-sm:w-10 max-sm:justify-center sm:flex-1 sm:px-3 sm:max-w-[460px] dark:text-zinc-400 dark:hover:border-white/20"
    >
      <MagnifyingGlass className="h-[18px] w-[18px] shrink-0" />
      <span className="hidden truncate sm:inline">Search tenants, units, leases, payments…</span>
      <kbd className="ml-auto hidden shrink-0 rounded-md border border-[var(--shell-border)] bg-[var(--surface-sunken)] px-1.5 py-0.5 font-sans text-[11px] font-semibold text-zinc-600 sm:inline dark:text-zinc-400">
        {shortcut}
      </kbd>
    </button>
  );
}

/** Downloads this month's portfolio report (PDF) for the active workspace. */
function ExportButton() {
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const parts = new Intl.DateTimeFormat("en-CA", { timeZone: BUSINESS_TIME_ZONE, year: "numeric", month: "numeric" }).formatToParts(new Date());
      const year = parts.find((part) => part.type === "year")?.value ?? "";
      const month = parts.find((part) => part.type === "month")?.value ?? "";
      const response = await fetch(`/api/reports/pdf?month=${month}&year=${year}`);
      if (!response.ok) {
        throw new Error("Failed to generate the report");
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `portfolio-report-${year}-${month.padStart(2, "0")}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert("The report could not be downloaded. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={download} disabled={busy} title="Download this month's portfolio report (PDF)" className={cn(OUTLINE_BUTTON, "hidden lg:inline-flex")}>
      <DownloadSimple className="h-[18px] w-[18px]" />
      {busy ? "Exporting…" : "Export"}
    </button>
  );
}

/** Avatar, name and role; opens a menu with account settings and sign-out. */
export function AccountMenu() {
  const { data } = useSession();
  const name = data?.user?.name ?? "User";
  const role = data?.user?.role ? data.user.role.charAt(0) + data.user.role.slice(1).toLowerCase() : "";
  const itemClass =
    "flex w-full cursor-pointer select-none items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-zinc-800 outline-none data-[highlighted]:bg-zinc-100 dark:text-zinc-200 dark:data-[highlighted]:bg-white/5";
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={`Account menu, ${name}`}
          className="flex h-11 shrink-0 items-center gap-2.5 rounded-[10px] pl-1 pr-1 transition-colors hover:bg-zinc-100 lg:pr-1.5 dark:hover:bg-white/5"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-[13px] font-bold text-brand-ink">
            {getInitials(name)}
          </span>
          <span className="hidden text-left leading-tight lg:block">
            <span className="block max-w-[140px] truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">{name}</span>
            <span className="block text-xs text-zinc-600 dark:text-zinc-400">{role}</span>
          </span>
          <CaretDown className="hidden h-4 w-4 text-zinc-500 lg:block dark:text-zinc-400" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="dash-pop z-50 min-w-[220px] rounded-xl border border-[var(--shell-border)] bg-[var(--dash-card)] p-1.5 shadow-lg"
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">{name}</p>
            {data?.user?.email && <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">{data.user.email}</p>}
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-[var(--shell-border)]" />
          <DropdownMenu.Item asChild>
            <Link href="/account" className={itemClass}>
              <GearSix className="h-[18px] w-[18px]" />
              Account settings
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={itemClass} onSelect={() => signOut({ callbackUrl: "/login" })}>
            <SignOut className="h-[18px] w-[18px]" />
            Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** Whether the app's scroll area (#app-scroll) has moved down, so the top bar can cast a shadow. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const area = document.getElementById("app-scroll");
    if (!area) {
      return;
    }
    const update = () => setScrolled(area.scrollTop > 4);
    update();
    area.addEventListener("scroll", update, { passive: true });
    return () => area.removeEventListener("scroll", update);
  }, []);
  return scrolled;
}

/**
 * The top bar beside the sidebar: search, export, new lease, messages, theme, notifications, account.
 * It stays pinned while the page scrolls underneath (frosted glass, see .app-topbar).
 */
export function GlobalHeader() {
  const scrolled = useScrolled();
  return (
    <header
      data-scrolled={scrolled}
      className="app-topbar sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-[var(--shell-border)] px-3 sm:gap-3 md:px-6 lg:px-8"
    >
      <MobileNavButton />
      <Link href="/" aria-label="Dashboard" className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-[var(--shell-border)] bg-[#ffffff] lg:hidden">
        <img src="/brand/mark.png" alt="" className="h-[22px] w-auto" />
      </Link>
      <SearchButton />
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <ExportButton />
        <Link
          href="/leases/new"
          aria-label="New lease"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-[0_1px_2px_rgb(16_24_20/0.08),0_4px_12px_-4px_rgb(227_112_22/0.45)] transition-[background-color,box-shadow] hover:bg-primary/90 hover:shadow-[0_1px_2px_rgb(16_24_20/0.08),0_8px_18px_-6px_rgb(227_112_22/0.55)] sm:px-3.5"
        >
          <Plus className="h-[18px] w-[18px]" weight="bold" />
          <span className="hidden sm:inline">New lease</span>
        </Link>
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-[var(--shell-border)] sm:block" />
        <Link href="/messages" aria-label="Messages" className={cn(ICON_BUTTON, "hidden sm:grid")}>
          <Chat className="h-5 w-5" />
        </Link>
        <div className="hidden sm:block">
          <ThemeToggle />
        </div>
        <Notifications />
        <AccountMenu />
      </div>
    </header>
  );
}
