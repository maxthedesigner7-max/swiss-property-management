"use client";
import { Envelope, Globe, ShieldCheck } from "@phosphor-icons/react";
import Link from "next/link";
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

const LINK = "inline-flex items-center gap-1.5 transition-colors hover:text-brand-ink";

/** The footer at the end of every staff page: company, system status and help links. */
export function Footer() {
  const year = new Date().getFullYear();
  const healthy = useHealth();
  return (
    <footer className="border-t border-[var(--shell-border)] bg-[var(--shell-bg)] px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1480px] flex-col items-center justify-between gap-3 text-xs text-zinc-600 md:flex-row dark:text-zinc-400">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--shell-border)] bg-[#ffffff]">
            <img src="/brand/mark.png" alt="" className="h-4 w-auto" />
          </span>
          <span>
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">Swiss Properties L.L.C</span>
            {` · © ${year} · All rights reserved`}
          </span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <Link href="/reports" className={LINK}>
            <span
              aria-hidden="true"
              className={cn(
                "h-2 w-2 shrink-0 rounded-full",
                healthy === null ? "bg-zinc-300 dark:bg-zinc-600" : healthy ? "bg-emerald-500" : "bg-red-500",
              )}
            />
            {healthy === false ? "System issue detected" : "All systems operational"}
          </Link>
          <Link href="/audit" className={LINK}>
            <ShieldCheck className="h-3.5 w-3.5" />
            Security & audit
          </Link>
          <a href="mailto:info@swissproperties.ae" className={LINK}>
            <Envelope className="h-3.5 w-3.5" />
            Support
          </a>
          <a href="https://www.swissproperties.ae" target="_blank" rel="noreferrer" className={LINK}>
            <Globe className="h-3.5 w-3.5" />
            swissproperties.ae
          </a>
        </nav>
      </div>
    </footer>
  );
}
