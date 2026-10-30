"use client";
// Reconstructed from the production build (module 587392).
import {
  Envelope,
  Pulse,
  ShieldCheck,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
export function Footer() {
  const e = new Date().getFullYear();
  const [l, n] = useState(null);
  useEffect(() => {
    let e = false;
    async function t() {
      try {
        const t = await fetch("/api/health");
        const a = await t.json();
        if (!e) {
          n(t.ok && a.status === "ok");
        }
      } catch {
        if (!e) {
          n(false);
        }
      }
    }
    t();
    const a = setInterval(t, 6e4);
    return () => {
      e = true;
      clearInterval(a);
    };
  }, []);
  return (
    <footer className="hidden md:block w-full bg-zinc-50 dark:bg-zinc-900 shadow-[0_-4px_14px_rgba(24,24,27,0.06)] dark:shadow-[0_-4px_14px_rgba(0,0,0,0.35)] py-4 px-6 mt-auto relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-zinc-400 dark:text-zinc-600">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-zinc-600 dark:text-zinc-400">Swiss Properties</span>
          <span>
            {"© "}
            {e}
            {" Management System. All rights reserved."}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/reports"
            className="flex items-center gap-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <Pulse className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" weight="duotone" />
            {l !== null && (
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${l ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`}
                title={l ? "All systems operational" : "System issue detected"}
              />
            )}
            System Status
          </Link>
          <span className="w-px h-3 bg-zinc-200 dark:bg-zinc-800" />
          <Link
            href="/audit"
            className="flex items-center gap-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ShieldCheck
              className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500"
              weight="duotone"
            />
            Security & Audit
          </Link>
          <span className="w-px h-3 bg-zinc-200 dark:bg-zinc-800" />
          <a
            href="mailto:support@swissproperties.net"
            className="flex items-center gap-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <Envelope className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" weight="duotone" />
            Support Helpdesk
          </a>
        </div>
      </div>
    </footer>
  );
}
