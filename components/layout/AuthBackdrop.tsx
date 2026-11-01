"use client";
import { ChartLineUp, LockSimple, Receipt, UsersThree } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: ChartLineUp, title: "Rent collection at a glance", text: "What is billed, paid and overdue for every property." },
  { icon: Receipt, title: "VAT-ready documents", text: "Receipts, tax invoices and credit notes, numbered for you." },
  { icon: UsersThree, title: "Portals for tenants and owners", text: "Statements, receipts and messages in one place." },
];

/**
 * The sign-in and password pages: the form on the left (with a soft orange wash), and on large
 * screens a dark brand panel on the right (orange glow, faint dot grid, the logo mark).
 */
export function AuthBackdrop({ children, className }: { children: ReactNode; className?: string }) {
  const year = new Date().getFullYear();
  return (
    <div className="grid min-h-screen bg-[var(--dash-canvas)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="relative flex min-h-screen flex-col overflow-hidden px-6 py-7 sm:px-10">
        <div aria-hidden="true" className="auth-wash pointer-events-none absolute inset-x-0 top-0 h-80" />
        <div className="relative">
          <img src="/logo_cropped.png" alt="Swiss Properties" className="h-9 w-auto dark:rounded-md dark:bg-[#ffffff] dark:p-1" />
        </div>
        <main className="relative flex flex-1 items-center justify-center py-10">
          <div className={cn("dash-enter w-full max-w-[400px] text-zinc-950 dark:text-zinc-50", className)}>{children}</div>
        </main>
        <footer className="relative flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <span>© {year} Swiss Properties L.L.C</span>
          <span className="inline-flex items-center gap-1.5">
            <LockSimple className="h-3.5 w-3.5" />
            Secure staff access
          </span>
        </footer>
      </div>

      <aside aria-hidden="true" className="auth-panel relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="auth-glow" />
        <div className="auth-dots" />
        <img src="/brand/mark.png" alt="" className="pointer-events-none absolute -bottom-20 -right-16 w-[460px] opacity-[0.07] grayscale invert" />
        <p className="relative inline-flex items-center gap-2 text-[13px] font-semibold tracking-wide text-white/80">
          <span className="h-2 w-2 rounded-full bg-brand-500" />
          Swiss Properties L.L.C
        </p>
        <div className="relative max-w-xl">
          <h2 className="font-display text-[34px] font-bold leading-[1.15] tracking-[-0.02em] [text-wrap:balance] xl:text-[40px]">
            The Peak of Luxury Living,
            <span className="block text-brand-400">managed in one place.</span>
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">
            Properties, tenants, leases, rent and VAT for Swiss Properties — the whole portfolio on one screen.
          </p>
          <ul className="mt-10 space-y-5">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex items-start gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-brand-400 ring-1 ring-inset ring-white/10 backdrop-blur-sm">
                  <feature.icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-[15px] font-semibold">{feature.title}</span>
                  <span className="mt-0.5 block text-sm text-white/65">{feature.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-white/55">www.swissproperties.ae</p>
      </aside>
    </div>
  );
}
