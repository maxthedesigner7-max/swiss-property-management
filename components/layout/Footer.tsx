"use client";
import { Envelope, Globe, ShieldCheck } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** System health from /api/health: null until the first check answers. */
function useHealth() {
  const [healthy, setHealthy] = useState<boolean | null>(null);
  useEffect(() => {
    let cancelled = false;
    async function check() {
      try {
        const response = await fetch("/api/health");
        const body = await response.json();
        if (!cancelled) {
          setHealthy(response.ok && body.status === "ok");
        }
      } catch {
        if (!cancelled) {
          setHealthy(false);
        }
      }
    }
    check();
    const timer = setInterval(check, 60_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);
  return healthy;
}

/** Whether page content continues below the footer (so it can cast a soft shadow upwards). */
function useMoreBelow() {
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  useEffect(() => {
    const area = document.getElementById("app-scroll");
    if (!area) {
      return;
    }
    const update = () => setMore(area.scrollTop + area.clientHeight < area.scrollHeight - 4);
    update();
    area.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // Pages grow after their data loads: watch the content's size too.
    const observer = new ResizeObserver(update);
    const main = area.querySelector("main");
    if (main) {
      observer.observe(main);
    }
    return () => {
      area.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, [pathname]);
  return more;
}

const LINK = "inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-brand-ink";

/**
 * The footer, pinned to the bottom of the screen like the top bar (frosted glass over the page
 * scrolling underneath): company, system status and help links.
 */
export function Footer() {
  const year = new Date().getFullYear();
  const healthy = useHealth();
  const moreBelow = useMoreBelow();
  return (
    <footer
      data-more={moreBelow}
      className="app-bar app-footbar sticky bottom-0 z-20 flex h-11 shrink-0 items-center border-t border-[var(--shell-border)] px-3 text-xs text-zinc-600 md:h-12 md:px-6 lg:px-8 dark:text-zinc-300"
    >
      <div className="flex w-full min-w-0 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--shell-border)] bg-[#ffffff]">
            <img src="/brand/mark.png" alt="" className="h-4 w-auto" />
          </span>
          <span className="truncate">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">Swiss Properties L.L.C</span>
            <span className="hidden sm:inline">{` · © ${year} · All rights reserved`}</span>
          </span>
        </div>
        <nav aria-label="Footer" className="flex shrink-0 items-center gap-x-5">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap" title={healthy === false ? "System issue detected" : "All systems operational"}>
            <span
              aria-hidden="true"
              className={cn(
                "h-2 w-2 shrink-0 rounded-full",
                healthy === null ? "bg-zinc-300 dark:bg-zinc-600" : healthy ? "bg-emerald-500" : "bg-red-500",
              )}
            />
            <span className="hidden md:inline">{healthy === false ? "System issue detected" : "All systems operational"}</span>
            <span className="md:hidden">{healthy === false ? "Issue" : "Online"}</span>
          </span>
          <Link href="/audit" className={cn(LINK, "hidden lg:inline-flex")}>
            <ShieldCheck className="h-3.5 w-3.5" />
            Security & audit
          </Link>
          <a href="mailto:info@swissproperties.ae" className={LINK}>
            <Envelope className="h-3.5 w-3.5" />
            Support
          </a>
          <a href="https://www.swissproperties.ae" target="_blank" rel="noreferrer" className={cn(LINK, "hidden xl:inline-flex")}>
            <Globe className="h-3.5 w-3.5" />
            swissproperties.ae
          </a>
        </nav>
      </div>
    </footer>
  );
}
